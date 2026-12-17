# syntax=docker/dockerfile:1
#
# 충청남도 탄소중립지원센터 웹사이트 — 단일 컨테이너(Node.js + SQLite 파일 DB)
# 실행 방법은 README.md 의 'Docker 로 실행' 참고.
#
# Next.js 빌드는 이미지를 만들 때 한 번만 한다(GitHub Actions 가 main 에 병합될 때마다 만들어 ghcr.io 에 올림).
# 운영 서버는 완성된 이미지를 받아 켜기만 하므로 서버에서 빌드하느라 메모리를 쓰지 않는다. (ISSUES.md TECH-021)
# 이미지는 빈 DB 로 빌드되므로, 서버가 켜질 때 시작 스크립트가 공개 페이지 캐시를 비워 실제 DB 내용으로 다시 만든다.

ARG NODE_VERSION=22

# ── 1단계: 빌드 ─────────────────────────────────────────────
FROM node:${NODE_VERSION}-bookworm-slim AS build
ENV NEXT_TELEMETRY_DISABLED=1
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci --include=dev
COPY . .

# 빌드용 빈 DB (공개 페이지를 미리 만들 때만 쓰고 버린다)
RUN DATABASE_URL=file:/tmp/build/ccnc.db npx tsx src/lib/db/migrate.ts \
    && DATABASE_URL=file:/tmp/build/ccnc.db UPLOAD_DIR=/tmp/build/uploads npx next build

# 시작 스크립트에서 쓰는 TypeScript 명령(마이그레이션·시드·업로드 정리)을 실행 파일 하나씩으로 묶는다.
# 실행 이미지에는 tsx 등 개발용 패키지가 없기 때문이다. DB 드라이버는 Next 실행 파일에 들어 있는 것을 쓴다.
RUN npx esbuild src/lib/db/migrate.ts src/lib/db/seed.ts scripts/cleanup-uploads.ts \
      --bundle --platform=node --target=node22 --format=cjs --outdir=dist-scripts \
      --entry-names=[name] --out-extension:.js=.cjs --external:@libsql/client --log-level=warning

# ── 2단계: 실행 ─────────────────────────────────────────────
FROM node:${NODE_VERSION}-bookworm-slim
ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    PORT=3000 \
    HOSTNAME=0.0.0.0
WORKDIR /app

# Next 실행 파일(server.js + 필요한 node_modules만), 정적 파일, 공개 폴더
COPY --from=build --chown=node:node /app/.next/standalone ./
COPY --from=build --chown=node:node /app/.next/static ./.next/static
COPY --from=build --chown=node:node /app/public ./public
# 시작 스크립트가 쓰는 것: 마이그레이션 SQL, 시드 사진, 묶은 명령, 백업·Mailgun 정리 스크립트
COPY --from=build --chown=node:node /app/drizzle ./drizzle
COPY --from=build --chown=node:node /app/src/lib/db/seed-assets ./src/lib/db/seed-assets
COPY --from=build --chown=node:node /app/dist-scripts ./dist-scripts
COPY --from=build --chown=node:node /app/scripts/backup-db.mjs /app/scripts/purge-mailgun-suppressions.mjs ./scripts/
COPY --from=build --chown=node:node /app/package.json ./package.json

COPY docker/entrypoint.sh /usr/local/bin/ccnc-entrypoint
# Windows 에서 CRLF 로 받아진 경우에도 실행되도록 줄바꿈을 LF 로 맞춘다.
RUN sed -i 's/\r$//' /usr/local/bin/ccnc-entrypoint \
    && chmod +x /usr/local/bin/ccnc-entrypoint \
    && mkdir -p /app/data \
    && chown node:node /app /app/data

# 시작 스크립트가 데이터 폴더 소유자를 맞춘 뒤 node 계정으로 바꿔 실행한다.
# DB 파일(data/ccnc.db)과 업로드 파일(data/uploads)이 모두 여기에 저장된다.
VOLUME ["/app/data"]
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=5s --start-period=60s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:'+process.env.PORT+'/robots.txt').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"
ENTRYPOINT ["ccnc-entrypoint"]
CMD ["node", "server.js"]
