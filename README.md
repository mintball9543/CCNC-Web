# 충청남도 탄소중립지원센터(CCNC) 공식 웹사이트

충청남도 탄소중립지원센터의 홍보 및 정책 정보 전달을 위한 공식 웹사이트입니다.
센터는 충남연구원 건물 2층에 위치하나 **독립적으로 운영되는 별도 기관**이므로, 사이트의 모든 표기는 센터 명의로 유지합니다.

> 작업 이력·향후 계획·미결 사항은 [`ISSUES.md`](./ISSUES.md)에서 관리합니다.

## 기술 스택

| 영역        | 사용 기술                                                                                 |
| ----------- | ----------------------------------------------------------------------------------------- |
| 프레임워크  | Next.js 16 (App Router, Cache Components, Partial Prefetching), React 19, TypeScript      |
| 스타일      | Tailwind CSS v4, Pretendard (로컬 폰트), next-themes (라이트/다크/시스템)                 |
| 데이터      | SQLite / libSQL + Drizzle ORM (마이그레이션: drizzle-kit)                                 |
| 인증        | 관리자 전용 — 비밀번호만 입력, bcrypt + JWT(HS256, jose) httpOnly 쿠키, 로그인 시도 제한  |
| 편집기·파일 | Tiptap(본문 이미지·서식) + sanitize-html, 파일 업로드(data/uploads), hwp.js(HWP 미리보기) |
| 메일        | nodemailer (SMTP) — 문의 답변 알림                                                        |
| 검증        | zod v4 (Server Action 입력 검증)                                                          |
| 품질        | ESLint, Prettier(+tailwind 플러그인), Vitest                                              |

외부 서비스 없이 **단일 프로젝트로 완결**됩니다. (DB 파일은 `data/`에 생성)

## 시작하기

Node.js 22.12 이상이 필요합니다.

```bash
npm install
cp .env.example .env          # AUTH_SECRET, ADMIN_PASSWORD 등 수정
npm run db:setup              # 마이그레이션 + 최초 관리자 계정 생성
npm run dev                   # http://localhost:3000
```

- 관리자 화면: `/admin` — **비밀번호만 입력**합니다. (일반 이용자 회원가입은 두지 않으며, 관리자 로그인 링크는 메뉴에 노출하지 않습니다)
- 문의 답변 알림 메일을 보내려면 `.env`에 SMTP 정보를 입력하세요. 개발 중에는 `MAIL_TRANSPORT=log`로 두면 실제 발송 없이 서버 로그에만 남습니다.
- 운영 배포 전 `.env`의 `AUTH_SECRET`(32자 이상)과 `ADMIN_PASSWORD`를 반드시 변경하세요.

### .env 를 바꿨는데 반영되지 않을 때

1. 편집기에서 **저장(Ctrl+S)** 했는지 확인합니다.
2. `npm run env:check` — .env 저장 여부, AUTH_SECRET 길이, 관리자 비밀번호 일치, SMTP 접속을 점검합니다. (비밀 값은 출력하지 않음)
3. **관리자 비밀번호는 DB 에 저장**됩니다. `.env`의 `ADMIN_PASSWORD`는 최초 계정을 만들 때만 쓰이므로, 바꾼 값을 적용하려면 `npm run admin:password` 를 실행하거나 관리자 > 기관 정보·비밀번호에서 변경합니다.
4. .env 를 바꾼 뒤에는 **실행 중인 서버를 재시작**합니다. (터미널에서 Ctrl+C → `npm run dev`)

> **git pull 후에는 항상 `npm install`(새 패키지)과 `npm run db:migrate`(새 테이블)를 먼저 실행하세요.**
> 패키지가 빠져 있으면 `npm run dev`/`build`가 시작 전에 어떤 패키지가 없는지 알려 줍니다.

### Docker 로 실행

Docker(Desktop)만 있으면 Node.js 설치 없이 운영과 같은 모드로 실행할 수 있습니다.

**운영 서버** — GitHub Actions 가 main 에 병합될 때마다 만들어 둔 이미지(`ghcr.io/mintball9543/ccnc-web`)를 받아 씁니다. 서버에서는 빌드하지 않습니다.

```bash
docker login ghcr.io -u mintball9543   # 처음 한 번: 비밀번호 자리에 read:packages 권한 GitHub 토큰
docker compose pull                   # 새 이미지 받기
docker compose up -d                  # 다시 띄우기 (몇 초)
```

**PC 에서 작업 브랜치 시험** — 직접 빌드합니다.

```bash
cp .env.example .env          # AUTH_SECRET(32자 이상)·ADMIN_PASSWORD 등 수정
docker compose up -d --build  # 이미지 빌드 후 시작 → http://localhost:3000
docker compose logs -f web    # 실행 기록 보기
docker compose down           # 중지 (데이터는 남음)
```

- 컨테이너가 시작될 때마다 DB 마이그레이션을 실행하고, **처음 한 번만** `.env` 의 관리자 계정과 메인 비주얼 기본 사진 2장으로 시드합니다.
- Next.js 빌드는 **이미지를 만들 때** 빈 DB 로 합니다. 대신 컨테이너가 시작할 때마다 시작 스크립트가 공개 페이지 캐시를 비워, 첫 접속부터 실제 DB 내용으로 다시 만들어집니다(로그에 `공개 페이지 캐시 비움`). 그래서 `docker compose restart` 로도 DB 변경이 반영됩니다.
- DB(`ccnc.db`)와 업로드 파일은 `ccnc-data` 볼륨의 `/app/data` 에 저장되어 컨테이너를 다시 만들어도 유지됩니다. 컨테이너 안의 `DATABASE_URL`·`UPLOAD_DIR` 은 이 위치로 고정됩니다.
- `.env` 를 바꾼 뒤에는 `docker compose up -d` 로 컨테이너를 새로 만듭니다. 사이트 주소(`NEXT_PUBLIC_SITE_URL`)도 다시 빌드 없이 이때 반영됩니다(시작 스크립트가 `SITE_URL` 로 넘김).
- 포트를 바꾸려면 `.env` 에 `WEB_PORT=8080` 처럼 지정합니다.
- 운영 모드라 관리자 로그인 쿠키는 HTTPS 전용입니다. `http://localhost` 는 브라우저가 예외로 허용하지만, 서버에 올릴 때는 Nginx 등으로 HTTPS 를 붙여야 로그인됩니다.
- 기존 DB 를 넣으려면: `docker compose cp ./data/ccnc.db web:/app/data/ccnc.db` 후 `docker compose up -d --force-recreate web` (공개 페이지를 새 DB 내용으로 다시 만들고, 복사한 파일의 소유자도 자동으로 맞춤). 업로드 사진도 쓰려면 `docker compose cp ./data/uploads/. web:/app/data/uploads/` 도 함께 실행
- 백업(자동): 컨테이너가 시작할 때(마이그레이션 전)와 실행 중 하루에 한 번 DB 를 `ccnc-YYYYMMDD-HHmmss-start|daily.db` 로, 사진·첨부파일(`/app/data/uploads`) 전체를 `ccnc-uploads-YYYYMMDD-HHmmss-start|daily.tar.gz` 로 백업합니다. 컨테이너의 `/app/backups` 가 PC(서버)의 **`./backups` 폴더**와 연결되어 있어 백업 파일이 바로 남습니다. DB 는 최근 30개(`BACKUP_KEEP`), 업로드 묶음은 크기가 커서 최근 7개(`UPLOAD_BACKUP_KEEP`)만 유지합니다. 주기는 `BACKUP_INTERVAL` 초로 조정합니다.
- 서버에서 내려받기: `./backups` 폴더에서 가장 최근의 `ccnc-*.db` 와 `ccnc-uploads-*.tar.gz` 두 파일을 받으면 됩니다(예: `scp 사용자@서버:~/CCNC-Web/backups/ccnc-uploads-…tar.gz .`, 또는 SFTP 프로그램).
- 백업(지금 바로): `docker compose exec web node scripts/backup-db.mjs manual` → `./backups/ccnc-…-manual.db`, `./backups/ccnc-uploads-…-manual.tar.gz`
- 기후·탄소 뉴스 수집(자동): 컨테이너를 켠 지 1분 뒤와 그 뒤 6시간마다 등록된 출처를 읽습니다(`NEWS_COLLECT_INTERVAL` 초로 조정). 서버에서 외부 사이트로 나가는 접속이 필요합니다. 결과는 `docker compose logs web` 의 `뉴스 수집` 줄에 남습니다.
- 안 쓰는 사진·첨부 정리(자동): 하루 한 번 백업이 끝난 뒤, 어디에도 쓰이지 않는 업로드 파일(바꾸거나 지운 사진, 저장 안 한 첨부. 올린 지 하루 지난 것만)을 지웁니다. 지운 파일은 그 백업 묶음에 남습니다. 지울 목록만 보려면 `docker compose exec web node dist-scripts/cleanup-uploads.cjs --dry-run`
- DB 되돌리기: `docker compose cp ./backups/<파일>.db web:/app/data/ccnc.db` 후 `docker compose up -d --force-recreate web` (위 '기존 DB 를 넣으려면'과 같음)
- 사진·첨부 되돌리기: `tar -xzf ./backups/<파일>.tar.gz` 로 `uploads/` 폴더를 푼 뒤 `docker compose cp ./uploads/. web:/app/data/uploads/` 후 `docker compose restart web` (Windows 10 이상도 `tar` 명령이 있습니다)
- DB 본체는 PC 의 `data/ccnc.db` 가 아니라 `ccnc-data` 볼륨 안에 있습니다. PC 를 옮길 때는 `./backups` 의 최신 DB 와 업로드 묶음을 가져가면 됩니다.

### 주요 스크립트

| 명령                                          | 설명                                                         |
| --------------------------------------------- | ------------------------------------------------------------ |
| `npm run dev` / `build` / `start`             | 개발 서버 / 프로덕션 빌드(빌드 전 자동 마이그레이션) / 실행  |
| `npm run lint` · `typecheck` · `test`         | ESLint · 타입 검사(라우트 타입 생성 포함) · 단위 테스트      |
| `npm run format`                              | Prettier 포맷팅                                              |
| `npm run db:generate`                         | `schema.ts` 변경 후 마이그레이션 SQL 생성 (`drizzle/`)       |
| `npm run db:migrate` · `db:seed` · `db:setup` | 마이그레이션 적용 · 초기 데이터 · 둘 다                      |
| `npm run db:studio`                           | Drizzle Studio (DB 브라우저)                                 |
| `npm run env:check`                           | .env 설정 점검 (저장 여부·서명 키·관리자 비밀번호·SMTP 접속) |
| `npm run admin:password`                      | .env 의 `ADMIN_PASSWORD` 를 관리자 비밀번호로 적용           |

## 디렉터리 구조

```
├─ drizzle/                    # DB 마이그레이션 SQL (자동 생성, 커밋 대상)
├─ public/brand/               # CI 로고 (라이트/다크 변형)
├─ scripts/make-dark-logos.py  # CI 원본 → 다크모드 로고 생성 스크립트
└─ src/
   ├─ app/                     # 라우팅 (화면 조립만 담당)
   │  ├─ (site)/               # 공개 사이트 — 헤더/푸터 공통 레이아웃
   │  │  ├─ about/             # 센터소개: 인사말·설립근거·연혁·비전·목표·조직·업무·오시는 길
   │  │  ├─ business/          # 주요사업: 정책연구·정보관리·소통·협력·센터운영 (운영 전략 4개)
   │  │  ├─ participation/     # 참여·실천: 생활실천단·탄소업슈·탄소발자국 계산기·교육 강사단
   │  │  ├─ carbon-neutral/    # 충남 탄소중립: 탄소중립 이해·2045 비전·배출현황·부문별 감축목표
   │  │  ├─ news/              # 알림마당: [board] 게시판(공지·소식·보도·자료실) + inquiry 문의
   │  │  ├─ search/            # 통합 검색 (메뉴 이름 + 알림마당 게시글)
   │  │  ├─ privacy/ sitemap/
   │  │  └─ page.tsx           # 메인 (모달 팝업 포함)
   │  ├─ admin/                # 관리자 — login + (dashboard)/ 팝업·게시판·문의 관리
   │  ├─ layout.tsx            # 루트: 폰트·테마·메타데이터
   │  └─ robots.ts / sitemap.ts / icon.png
   │  ├─ api/admin/uploads/    # 관리자 파일 업로드 API
   │  ├─ api/visit/ api/posts/[id]/view/  # 방문 집계 · 게시글 조회수
   │  └─ files/[id]/           # 업로드 파일 제공(route.ts) + 미리보기 페이지(view/)
   ├─ components/              # UI 컴포넌트 (도메인별 폴더)
   │  ├─ ui/                   # 버튼·폼·탭·페이지네이션 등 범용 프리미티브
   │  ├─ layout/ brand/ theme/ # 헤더(GNB)·푸터·LNB·브레드크럼 / CI / 테마 토글
   │  ├─ home/                 # 메인 비주얼 슬라이드·숫자로 보는 센터·센터 활동 갤러리
   │  ├─ board/ inquiry/ popup/ charts/ content/ files/ editor/
   │  └─ admin/                # 관리자 전용 폼·미리보기·도표 편집기
   ├─ hooks/                   # use-drag-resize (팝업 끌기·크기 조절), use-reduced-motion ('동작 줄이기' 감지)
   ├─ lib/
   │  ├─ config/               # 사이트 정보·메뉴·게시판 정의 (단일 출처)
   │  ├─ content/              # 정적 콘텐츠 — center-plan.ts(연혁·비전·2026년 사업·운영위원회), 게시글 살균
   │  ├─ db/                   # Drizzle 스키마·클라이언트·마이그레이션·시드
   │  ├─ repositories/         # 데이터 접근 계층 (순수 DB 로직)
   │  ├─ queries/              # 공개 화면 조회 ('use cache' + cacheTag)
   │  ├─ actions/              # Server Actions (인증 → 검증 → 저장 → 캐시 갱신)
   │  ├─ validation/           # zod 스키마
   │  ├─ auth/                 # 세션 토큰·쿠키·requireAdmin 가드
   │  ├─ popup/                # 팝업 배치·이동·크기 계산 (순수 함수, 테스트 포함)
   │  ├─ charts/               # 도표 축 계산·엑셀 붙여넣기 파싱
   │  ├─ uploads/              # 업로드 허용 정책(확장자+시그니처)·저장소·URL
   │  ├─ mail/                 # 메일 발송·템플릿
   │  ├─ news/                 # 기후·탄소 뉴스 수집 (RSS 읽기·주소 비교·내부망 차단)
   │  ├─ search/               # 검색어 정리·요약문·검색 범위 (순수 함수, 테스트 포함)
   │  ├─ proxy/                # proxy 전용 로직 (숨긴 메뉴 차단)
   │  ├─ cache/ utils/ seo.ts
   ├─ types/                   # 도메인 타입
   └─ proxy.ts                 # /admin 접근 제어 + 숨긴 메뉴 404 (Next 16: middleware → proxy)
```

### 계층 규칙

```
app (페이지)  ──▶  queries (캐시 조회)  ──▶  repositories  ──▶  db
     │                                         ▲
     └──▶  actions (Server Action) ── validation ┘ ── updateTag(cacheTags)
```

- **페이지/컴포넌트는 DB에 직접 접근하지 않습니다.** 공개 화면은 `lib/queries`, 관리자 화면은 `requireAdmin()` 이후 `lib/repositories`를 사용합니다.
- **모든 변경은 Server Action**에서 `requireAdmin()` → zod 검증 → repository 호출 → `updateTag()` 순서로 처리합니다.
- 공개 조회는 `'use cache'` + `cacheTag`로 캐시되며, 관리자 저장 시 같은 태그(`lib/cache/tags.ts`)로 즉시 갱신됩니다.
- Cache Components 규칙상 `cookies()`, `searchParams`, `usePathname()` 등 요청 시점 값은 `<Suspense>` 안에서만 사용합니다.
- **Server Action 폼은 `<ActionForm>`(src/components/ui/action-form.tsx)을 사용**합니다. 기본 `<form action={fn}>`은 React 19 가 제출 후 폼을 초기화해서, 서버 검증 실패 시 드롭다운·입력값이 처음 상태로 돌아갑니다.
- **폼 컴포넌트는 `<Fresh>`(src/components/ui/fresh.tsx)로 감쌉니다.** Next.js 16 은 이동한 페이지를 숨겨 두었다가 다시 보여 주므로(React Activity), 감싸지 않으면 수정 후 다시 열었을 때 이전 입력 상태가 남습니다. 수정 화면은 `dataKey={updatedAt}`도 넘깁니다.
- **관리자 변경 액션은 `recordAudit()`으로 작업 기록**을 남깁니다. (관리자 페이지 열람은 proxy 가 자동 기록)
- **관리자 페이지는 `Page → <AdminSuspense><Content/></AdminSuspense>` 구조**를 지킵니다. 세션·DB 읽기를 페이지 최상단에서 하면 메뉴 간 이동이 막혀 개발 서버에 `Error: Route "/admin…": … uncached data …` 오류가 납니다.

## 자주 하는 작업

**메뉴/페이지 추가** — `src/lib/config/navigation.ts`에 항목을 추가하고 `src/app/(site)/<대메뉴>/<경로>/page.tsx`를 만듭니다.
GNB·모바일 메뉴·LNB·브레드크럼·페이지 제목·sitemap.xml이 모두 이 설정에서 파생되어 **메뉴명 = 제목 = 위치표시**가 항상 일치합니다.
페이지 메타데이터는 `export const metadata = navMetadata("/경로")`로 지정합니다.

**게시판 추가** — `src/types/board.ts`의 `BOARD_KEYS`와 `src/lib/config/boards.ts`에 정의를 추가하면 공개 목록/상세, 관리자 CRUD, 메뉴가 자동 구성됩니다.

**DB 스키마 변경** — `src/lib/db/schema.ts` 수정 → `npm run db:generate` → `npm run db:migrate`.

**도표 수치 갱신** — 관리자 > 도표 관리에서 행(연도)을 추가하거나 엑셀 표를 붙여넣습니다(공개 시 출처 필수). 도표가 나올 곳은 각 도표의 **'표시할 메뉴'** 드롭다운에서 고릅니다(메뉴 하나에 도표 하나). 선택지는 `src/lib/config/charts.ts` 의 `CHART_PLACEMENTS` 에서 관리하며, 새 페이지에 도표를 넣으려면 여기에 추가하고 그 페이지에서 `getPublishedChart(slug)` 를 호출합니다. 내부 키(slug)는 관리자에게 보이지 않고 서버가 정합니다.

**메뉴 숨기기** — 관리자 > 메뉴 표시 설정. 새 대메뉴를 추가하면 `src/proxy.ts`의 `matcher`에도 경로를 추가하세요(테스트가 누락을 잡아냅니다).

## 관리자 기능

| 메뉴               | 내용                                                                                                                                                                                                                        |
| ------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 방문자 통계        | 홈페이지 방문자 수·페이지 열람 수 — 오늘·어제·이번 달·올해·전체 요약, **일별(30일)·월별(12개월)·연도별** 도표와 표. 검색엔진·관리자 화면 제외, IP 미저장(그날만 쓰는 해시)                                                  |
| 메인 비주얼(사진)  | 메인 상단 슬라이드 사진 업로드(끌어다 놓기)·문구·링크·순서·표시 여부. **활동 갤러리 게시글에서 가져오기**(연동). 사진이 없으면 기본 디자인                                                                                  |
| 팝업 관리          | 모달 팝업 On/Off, 위치(화면 중앙 / 좌상단 X·Y), 크기, 게시 기간, 순서. **미리보기에서 끌어서 위치·크기 지정**. 방문자도 팝업을 끌어 옮기고 크기 조절 가능, "오늘 하루 보지 않기"                                            |
| 숫자로 보는 센터   | 메인 화면 주요 실적 수치(항목·수치·단위·기준)                                                                                                                                                                               |
| 도표 관리          | 표에 수치 입력 → 막대/누적/선 도표 자동 생성, 엑셀 붙여넣기, 실시간 미리보기, 메인 표시 여부                                                                                                                                |
| 게시판             | 공지사항·센터소식·**활동 갤러리(사진 카드형, 메인 표시·메인 비주얼 연동)**·보도자료·자료실 — 편집기(본문 이미지 끌어놓기·붙여넣기·이미지 주소 자동 변환) + 첨부파일 칸(PDF·HWP 등, 새 탭 미리보기) + **체크박스 선택 삭제** |
| 기후·탄소 뉴스     | 등록한 출처(RSS)에서 하루 네 번 글을 가져와 **검토 대기**에 넣음 → 제목·소개·그림을 고쳐 게시하거나 제외. 지금 수집, 기사 주소로 추가, 수집 출처·제목 단어 관리. 게시한 글만 알림마당 > 기후·탄소 뉴스에 표시               |
| 문의 관리          | 답변 등록·수정·삭제, **작성자에게 답변 알림 메일**, 문의 삭제·선택 삭제                                                                                                                                                     |
| 메뉴 표시 설정     | 대메뉴 전체 / 하위 메뉴별 표시·숨김 (메인 화면 포함 전체 반영, 직접 접근 시 404)                                                                                                                                            |
| 조직도             | 구성원·소속(선택, 2개 이상일 때만 구분 표시)·업무·연락처 → 센터소개 > 조직·업무                                                                                                                                             |
| 조직도·운영위원회  | 조직도: 센터장·직속·팀(소속)·공동 연구(지원) 구성원과 담당 업무·연락처. **운영위원회**: 운영위원 명단(공개 명단과 조직도 인원수에 반영)                                                                                     |
| 관련 사이트        | **메인 화면** 하단 관련 기관 로고 카드(한 줄, 넘치면 자동·직접 넘김) — 기관명·주소·로고·순서·표시 여부                                                                                                                      |
| 기관 정보·비밀번호 | 주소·전화·팩스·이메일·교통·주차 → 푸터·오시는 길(네이버 지도 위치) / 관리자 비밀번호 변경                                                                                                                                   |
| 작업 기록(접속 IP) | 관리자 페이지 접속 IP, 로그인 성공·실패, 등록·수정·삭제 내역 — IP별 요약·분류/IP 조회, 1년 보존                                                                                                                             |

모든 공개 화면 오른쪽 아래에 '문의하기' 말풍선 버튼이 떠 있습니다(문의하기 메뉴를 숨기면 함께 숨김, 움직임 줄이기 설정 시 정지).

공개 문의 게시판: 작성자 이름 마스킹, 개인정보 수집 동의, 허니팟 스팸 방지.

- 비공개 문의: 비밀번호 필수, 열람·수정·삭제 모두 비밀번호로 확인
- 공개 문의: 비밀번호 없음, 작성한 브라우저(쿠키 `ccnc_inquiry_owner`)로 본인 확인
- 관리자 답변 전까지만 작성자가 수정·삭제 가능, '본인 글 보기' 토글로 이 브라우저에서 쓴 문의만 모아 보기

### 네이버 지도 (오시는 길)

- `.env` 의 `NAVER_MAP_CLIENT_ID` 에 네이버 클라우드 플랫폼 Maps Application 의 Client ID 를 넣고 서버를 재시작합니다. (Client Secret 불필요)
- 콘솔에서 Application 의 사용 API(Dynamic Map, Geocoding)와 Web 서비스 URL(운영 도메인, 개발 시 `http://localhost:3000`)을 등록해야 합니다.
- 위치는 관리자 > 기관 정보의 주소로 찾습니다. 정확한 지점을 찍으려면 `NAVER_MAP_LAT`·`NAVER_MAP_LNG` 를 입력합니다.
- 키가 없거나 인증에 실패하면 지도 대신 안내 문구와 '네이버 지도에서 보기' 링크만 보입니다. 점검: `npm run env:check`

### 업로드 파일

- 저장 위치: `data/uploads/` (공개 폴더 밖, `/files/{id}` 라우트로만 제공). `UPLOAD_DIR` 환경 변수로 변경 가능 — **백업 대상**입니다.
- 허용 형식: 이미지(JPG·PNG·GIF·WEBP, 10MB) / 첨부(PDF·HWP·HWPX·DOC(X)·XLS(X)·PPT(X)·ZIP·TXT·CSV, 50MB). 확장자와 파일 시그니처를 함께 검사해 위장 파일을 차단하며 HTML 은 받지 않습니다. SVG 는 **관련 사이트 로고**에서만 받고, 스크립트·이벤트 속성 등이 있으면 거부합니다. 제공할 때도 CSP 로 스크립트 실행을 막습니다 (`src/lib/uploads/svg.ts`).
- 미리보기: PDF·이미지·TXT 는 브라우저 기본 뷰어, HWP 는 hwp.js, 그 외는 다운로드.

## CI / 브랜드 · 다크모드

- 제공된 CI 3종(가로형·세로형·심볼)을 `public/brand/`에 두고 `<Logo variant="horizontal|vertical|symbol" />`로 사용합니다.
- 헤더·푸터·관리자 화면은 `<BrandLockup />`(심볼 이미지 + 기관명 **텍스트**)을 사용합니다. 작은 크기에서도 글자가 선명하고 테마에 따라 글자색이 자동으로 바뀝니다.
- 다크모드에서는 워드마크(남색·회색 글자)만 밝은 색으로 치환한 변형 이미지로 **CSS(`dark:` variant) 조건부 교체**합니다. JS 없이 동작해 깜빡임이 없고, 심볼의 녹색 타일은 원본 색 그대로 유지됩니다.
- 센터소개 > **CI 소개**(`/about/ci`): 센터 제공 CI 소개서 내용(콘셉트·디자인 의미·키워드·컬러·활용 예시)과 CI 파일 일괄 내려받기(`public/downloads/CCNC_CI.zip` — AI·SVG·PNG, 원본이 바뀌면 같은 이름으로 교체). 흑백·단색 예시는 원본 로고에 CSS 필터를 씌워 표시합니다.
- 문의 답변 알림 메일 하단에는 `public/brand/ccnc-logo-mail.png`(가로형 520px)를 메일에 첨부(inline, cid)해 표시합니다.
- CI 원본이 바뀌면 `python3 scripts/make-dark-logos.py <원본 폴더> public/brand`로 다시 생성합니다.
- 색상 토큰은 `src/app/globals.css`(`--primary` 등)와 CI 팔레트(`ci-*`)로 정의되어 있습니다. 본문 텍스트 대비를 위해 primary는 CI 녹색보다 한 단계 어둡게 설정했습니다.

## 정보 신뢰성 원칙

통계·법령·기관 정보는 **공식 기관 배포 자료만** 반영합니다. 확인되지 않은 항목은 임의로 채우지 않고 `ContentPlaceholder`(콘텐츠 준비 중)로 표시하며, 해당 작업은 `ISSUES.md`의 `CONTENT-*` 항목으로 추적합니다.
