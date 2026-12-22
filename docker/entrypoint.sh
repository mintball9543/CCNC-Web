#!/bin/sh
# 컨테이너 시작 시: DB·업로드 백업 → DB 마이그레이션 → (최초 1회) 시드 → 서버 실행 → 공개 페이지 캐시 비우기
# (Next 빌드는 이미지를 만들 때 이미 했다. Dockerfile 참고)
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
node dist-scripts/migrate.cjs

# 시드는 최초 1회만 실행한다. (샘플 팝업을 다시 만들지 않도록 표식 파일 사용)
if [ ! -f /app/data/.seeded ]; then
  echo "• 최초 실행: 관리자 계정·기본 데이터 생성"
  node dist-scripts/seed.cjs
  touch /app/data/.seeded
fi

# 사이트 주소: 미리 빌드한 이미지는 서버를 켤 때 SITE_URL 을 읽는다. .env 의 NEXT_PUBLIC_SITE_URL 을 그대로 넘긴다.
export SITE_URL="${SITE_URL:-$NEXT_PUBLIC_SITE_URL}"

# 이미지는 빈 DB 로 빌드되어 있으므로, 서버가 뜨면 공개 페이지 캐시를 비워 실제 DB 내용으로 다시 만들게 한다.
# 이번 실행에만 쓰는 무작위 토큰으로 서버의 /api/internal/refresh-cache 를 부른다. (ISSUES.md TECH-021)
CACHE_REFRESH_TOKEN="$(node -e "process.stdout.write(require('crypto').randomBytes(32).toString('hex'))")"
export CACHE_REFRESH_TOKEN
(
  node -e "
    const url = 'http://127.0.0.1:' + process.env.PORT + '/api/internal/refresh-cache';
    const headers = { 'x-refresh-token': process.env.CACHE_REFRESH_TOKEN };
    (async () => {
      for (let i = 0; i < 120; i++) {
        try {
          const r = await fetch(url, { method: 'POST', headers });
          if (r.ok) { console.log('• 공개 페이지 캐시 비움 (실제 DB 내용으로 다시 만듦)'); return; }
        } catch {}
        await new Promise((ok) => setTimeout(ok, 500));
      }
      console.error('! 공개 페이지 캐시 비우기 실패 — 컨테이너를 다시 시작하세요');
    })();
  "
) &

# 기후·탄소 뉴스 수집: 켠 지 1분 뒤와 그 뒤 1시간마다(NEWS_COLLECT_INTERVAL 초) 등록된 출처를 읽는다.
# (언론사 RSS 에는 최근 글 50개만 있어, 글이 많은 곳은 두 시간이면 밀려난다)
# 가져온 글은 관리자가 검토해 게시하기 전까지 홈페이지에 나오지 않는다. (ISSUES.md FEAT-021)
(
  sleep 60
  while true; do
    node -e "
      fetch('http://127.0.0.1:' + process.env.PORT + '/api/internal/collect-news', {
        method: 'POST',
        headers: { 'x-refresh-token': process.env.CACHE_REFRESH_TOKEN },
      })
        .then(async (r) => {
          if (!r.ok) throw new Error('HTTP ' + r.status);
          const { added, failed } = await r.json();
          console.log('• 뉴스 수집: 새 글 ' + added + '건' + (failed.length ? ', 읽지 못한 출처 ' + failed.join(', ') : ''));
        })
        .catch((e) => console.error('! 뉴스 수집 실패', e.message));
    " || true
    sleep "${NEWS_COLLECT_INTERVAL:-3600}"
  done
) &

# 서버가 떠 있는 동안 하루에 한 번 백업한다. (BACKUP_INTERVAL 초, 기본 86400)
if [ -n "$BACKUP_DIR" ]; then
  (
    while sleep "${BACKUP_INTERVAL:-86400}"; do
      # 백업이 성공한 날만 안 쓰는 업로드 파일을 정리한다 (지운 파일은 방금 만든 백업에 남는다, TECH-020)
      if node scripts/backup-db.mjs daily; then
        node dist-scripts/cleanup-uploads.cjs || echo "! 업로드 파일 정리 실패"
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
