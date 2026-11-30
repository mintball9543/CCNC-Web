/**
 * 초기 데이터 스크립트:  npm run db:seed
 * - 관리자 계정이 없을 때 .env 의 ADMIN_USERNAME / ADMIN_PASSWORD 로 생성
 * - 기능 확인용 샘플 데이터(비활성 팝업 1건)를 생성
 * - 메인 비주얼 기본 사진 2장(seed-assets/hero)을 업로드 파일로 등록 — 슬라이드가 하나도 없을 때만
 *
 * ⚠️ 게시글·통계 등 실제 콘텐츠는 공식 자료로만 등록한다. 샘플 게시글은 만들지 않는다.
 */
import "../env/load-cli";
import { eq } from "drizzle-orm";
import { randomBytes } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { hashPassword, verifyPassword } from "../auth/password";
import { createDatabase } from "./factory";
import { allSystemChartDefaults } from "../content/system-charts";
import { adminUsers, chartDatasets, files, heroSlides, popups } from "./schema";

/** 메인 비주얼 기본 사진 — 관리자 > 메인 비주얼에서 업로드한 사진과 똑같이 /files/{id} 로 등록한다 */
const DEFAULT_HERO_SLIDES = [
  { file: "esg.jpg", mimeType: "image/jpeg", imageAlt: "ESG" },
  { file: "chungnam-2045.png", mimeType: "image/png", imageAlt: "2045 충남 탄소중립" },
] as const;

const SEED_ASSET_DIR = path.join(process.cwd(), "src", "lib", "db", "seed-assets", "hero");

/** src/lib/uploads/storage.ts 와 같은 위치·파일명 규칙 (그 모듈은 server-only 라 스크립트에서 쓸 수 없음) */
const UPLOAD_DIR = process.env.UPLOAD_DIR
  ? path.resolve(process.env.UPLOAD_DIR)
  : path.join(process.cwd(), "data", "uploads");

async function seedHeroSlides(db: ReturnType<typeof createDatabase>) {
  if ((await db.$count(heroSlides)) > 0) return;
  await mkdir(UPLOAD_DIR, { recursive: true });
  for (const slide of DEFAULT_HERO_SLIDES) {
    const bytes = await readFile(path.join(SEED_ASSET_DIR, slide.file));
    const storageKey = `${randomBytes(16).toString("hex")}${path.extname(slide.file)}`;
    await writeFile(path.join(UPLOAD_DIR, storageKey), bytes);
    const [file] = await db
      .insert(files)
      .values({
        storageKey,
        originalName: slide.file,
        mimeType: slide.mimeType,
        size: bytes.length,
        kind: "image",
      })
      .returning({ id: files.id });
    await db.insert(heroSlides).values({ imageUrl: `/files/${file.id}`, imageAlt: slide.imageAlt });
  }
  console.log(`✔ 메인 비주얼 기본 사진 ${DEFAULT_HERO_SLIDES.length}장 등록`);
}

async function main() {
  const db = createDatabase();

  const username = process.env.ADMIN_USERNAME;
  const password = process.env.ADMIN_PASSWORD;
  if (!username || !password) {
    throw new Error("ADMIN_USERNAME / ADMIN_PASSWORD 환경 변수가 필요합니다. (.env.example 참고)");
  }
  if (password.length < 8) {
    throw new Error("ADMIN_PASSWORD 는 8자 이상이어야 합니다.");
  }

  const existing = await db.query.adminUsers.findFirst({
    where: eq(adminUsers.username, username),
  });
  if (existing) {
    console.log(`• 관리자 계정 '${username}' 이(가) 이미 존재합니다. (건너뜀)`);
    if (!(await verifyPassword(password, existing.passwordHash))) {
      console.log(
        "  ⚠ .env 의 ADMIN_PASSWORD 와 DB 의 관리자 비밀번호가 다릅니다. 로그인은 DB 값으로 합니다.\n" +
          "    .env 값을 적용하려면 npm run admin:password 를 실행하세요.",
      );
    }
  } else {
    await db.insert(adminUsers).values({
      username,
      passwordHash: await hashPassword(password),
      displayName: "관리자",
    });
    console.log(`✔ 관리자 계정 '${username}' 생성`);
  }

  const popupCount = await db.$count(popups);
  if (popupCount === 0) {
    await db.insert(popups).values({
      title: "샘플 팝업 (비활성)",
      content: "관리자 > 팝업 관리에서 내용·위치·크기를 수정하고 활성화하세요.",
      position: "center",
      width: 420,
      isActive: false,
    });
    console.log("✔ 샘플 팝업 1건 생성 (비활성 상태)");
  }

  // 홈페이지에 고정된 도표·자료 — 기존 화면 값(carbon-info.ts)으로 넣고, 이미 있으면 그대로 둔다
  const inserted = await db
    .insert(chartDatasets)
    .values(allSystemChartDefaults())
    .onConflictDoNothing({ target: chartDatasets.slug })
    .returning({ id: chartDatasets.id });
  if (inserted.length > 0) console.log(`✔ 홈페이지 고정 도표·자료 ${inserted.length}건 생성`);

  await seedHeroSlides(db);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("✖ 시드 실패", error);
    process.exit(1);
  });
