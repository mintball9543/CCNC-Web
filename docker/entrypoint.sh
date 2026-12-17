#!/bin/sh
# 컨테이너 시작 시: DB·업로드 백업 → DB 마이그레이션 → (최초 1회) 시드 → (컨테이너당 1회) 빌드 → 서버 실행
set -e

# root 로 시작하면 데이터 폴더 소유자를 node 로 맞춘 뒤 node 계정으로 다시 실행한다.
# (docker compose cp 로 넣은 DB·업로드 파일은 root 소유가 되어, 그대로 두면 저장·삭제가 실패한다)
if [ "$(id -u)" = "0" ]; then
  mkdir -p /app/data
  chown -R node:node /app/data
  # 백업 폴더는 PC 폴더(./backups)와 연결될 수 있어 소유자 변경이 안 되어도 넘어간다.
  mkdir -p /app/backups && chown node:node /app/backups 2>/dev/null || true
  exec env HOME=/home/node setpriv --reuid=node --regid=node --init-groups "$0" "$@"
fi

mkdir -p /app/data

# 마이그레이션 전에 DB 와 업로드 파일(사진·첨부)을 백업한다. (BACKUP_DIR 이 PC 의 ./backups 와 연결되어 있으면 PC 에 바로 남는다)
# 백업이 실패해도 서버는 띄운다.
if [ -n "$BACKUP_DIR" ]; then
  node scripts/backup-db.mjs start || echo "! 백업 실패 (서버는 계속 시작)"
fi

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
  # 마이그레이션은 위에서 했으므로 prebuild(의존성 확인·마이그레이션)를 거치지 않고 바로 빌드한다
  npx --no-install next build
fi

# 서버가 떠 있는 동안 하루에 한 번 백업한다. (BACKUP_INTERVAL 초, 기본 86400)
if [ -n "$BACKUP_DIR" ]; then
  (
    while sleep "${BACKUP_INTERVAL:-86400}"; do
      # 백업이 성공한 날만 안 쓰는 업로드 파일을 정리한다 (지운 파일은 방금 만든 백업에 남는다, TECH-020)
      if node scripts/backup-db.mjs daily; then
        npx --no-install tsx scripts/cleanup-uploads.ts || echo "! 업로드 파일 정리 실패"
      else
        echo "! 백업 실패"
      fi
    done
  ) &
fi

# Mailgun 발송 차단 목록(반송·스팸 신고 주소)을 매월 한 번 비운다. (처리방침 고지, ISSUES.md TECH-019)
# 시작할 때와 하루 한 번 확인해 이번 달에 아직 안 비웠을 때만 실행한다. 키가 없으면 아무것도 하지 않는다.
if [ -n "$MAILGUN_API_KEY" ]; then
  node scripts/purge-mailgun-suppressions.mjs --if-due || echo "! Mailgun 차단 목록 정리 실패 (내일 다시 시도)"
  (
    while sleep 86400; do
      node scripts/purge-mailgun-suppressions.mjs --if-due || echo "! Mailgun 차단 목록 정리 실패 (내일 다시 시도)"
    done
  ) &
fi

exec "$@"
