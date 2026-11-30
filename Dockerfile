# syntax=docker/dockerfile:1
#
# 충청남도 탄소중립지원센터 웹사이트 — 단일 컨테이너(Node.js + SQLite 파일 DB)
# 실행 방법은 README.md 의 'Docker 로 실행' 참고.
#
# Next.js 빌드는 이미지가 아니라 컨테이너 첫 시작 때 실제 DB 로 한다.
# 메인 화면 등 공개 페이지는 빌드할 때 DB 내용으로 미리 만들어 두므로(최대 1일 캐시),
# 빈 DB 로 이미지를 빌드하면 시작 직후 메인 비주얼·게시글이 비어 보이기 때문이다.

ARG NODE_VERSION=22
FROM node:${NODE_VERSION}-bookworm-slim

ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    PORT=3000 \
    HOSTNAME=0.0.0.0

WORKDIR /app
COPY docker/entrypoint.sh /usr/local/bin/ccnc-entrypoint
# Windows 에서 CRLF 로 받아진 경우에도 실행되도록 줄바꿈을 LF 로 맞춘다.
RUN sed -i 's/\r$//' /usr/local/bin/ccnc-entrypoint \
    && chmod +x /usr/local/bin/ccnc-entrypoint \
    && mkdir -p /app/data \
    && chown -R node:node /app
USER node

# 빌드·마이그레이션·시드(tsx 등)에 devDependencies 가 필요하다.
COPY --chown=node:node package.json package-lock.json ./
RUN npm ci --include=dev && npm cache clean --force
COPY --chown=node:node . .

# 시작 스크립트가 데이터 폴더 소유자를 맞춘 뒤 node 계정으로 바꿔 실행한다.
USER root
# DB 파일(data/ccnc.db)과 업로드 파일(data/uploads)이 모두 여기에 저장된다.
VOLUME ["/app/data"]
EXPOSE 3000
# 첫 시작은 빌드 때문에 몇 분 걸린다.
HEALTHCHECK --interval=30s --timeout=5s --start-period=600s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:'+process.env.PORT+'/robots.txt').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"
ENTRYPOINT ["ccnc-entrypoint"]
CMD ["npm", "start"]
