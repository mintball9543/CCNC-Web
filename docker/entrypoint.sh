#!/bin/sh
# 컨테이너 시작 시: DB 마이그레이션 → (최초 1회) 시드 → (컨테이너당 1회) 빌드 → 서버 실행
set -e

# root 로 시작하면 데이터 폴더 소유자를 node 로 맞춘 뒤 node 계정으로 다시 실행한다.
# (docker compose cp 로 넣은 DB·업로드 파일은 root 소유가 되어, 그대로 두면 저장·삭제가 실패한다)
if [ "$(id -u)" = "0" ]; then
  mkdir -p /app/data
  chown -R node:node /app/data
  exec env HOME=/home/node setpriv --reuid=node --regid=node --init-groups "$0" "$@"
fi

mkdir -p /app/data

echo "• 데이터베이스 마이그레이션"
npx --no-install tsx src/lib/db/migrate.ts

# 시드는 최초 1회만 실행한다. (샘플 팝업을 다시 만들지 않도록 표식 파일 사용)
if [ ! -f /app/data/.seeded ]; then
  echo "• 최초 실행: 관리자 계정·기본 데이터 생성"
  npx --no-install tsx src/lib/db/seed.ts
  touch /app/data/.seeded
fi

# 공개 페이지를 실제 DB 내용으로 미리 만들기 위해 빌드는 DB 준비 뒤에 한다.
# 컨테이너를 새로 만들면(docker compose up -d --build / --force-recreate) 다시 빌드된다.
if [ ! -f /app/.next/BUILD_ID ]; then
  echo "• 빌드 (첫 시작 시 몇 분 걸립니다)"
  npm run build
fi

exec "$@"
