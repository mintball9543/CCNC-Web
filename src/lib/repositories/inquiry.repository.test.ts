import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { eq } from "drizzle-orm";
import { migrate } from "drizzle-orm/libsql/migrator";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { createDatabase } from "@/lib/db/factory";
import { inquiries } from "@/lib/db/schema";
import { ANONYMIZED_AUTHOR } from "@/lib/inquiry/anonymized";

/** 실제 마이그레이션을 적용한 임시 SQLite 파일로 문의 보유 기간 경과 개인정보 파기를 검증한다 */
const holder = vi.hoisted(() => ({ db: null as unknown }));

vi.mock("server-only", () => ({}));
vi.mock("@/lib/db/client", () => ({
  get db() {
    return holder.db;
  },
}));

const repo = await import("./inquiry.repository");
const dir = mkdtempSync(path.join(tmpdir(), "ccnc-inquiry-repo-"));
let database: ReturnType<typeof createDatabase>;

beforeAll(async () => {
  database = createDatabase(`file:${path.join(dir, "test.db")}`);
  holder.db = database;
  await migrate(database, { migrationsFolder: "./drizzle" });
});

afterAll(() => {
  database.$client.close();
  rmSync(dir, { recursive: true, force: true });
});

describe("anonymizeInquiriesCreatedBefore", () => {
  it("기준 시각보다 먼저 작성된 문의의 작성자 정보만 지우고 내용은 남긴다", async () => {
    const base = {
      content: "문의 내용입니다.",
      authorName: "홍길동",
      email: "a@example.com",
      phone: "010-0000-0000",
      passwordHash: "hash",
      ownerKeyHash: "owner",
    };
    const oldId = await repo.insertInquiry({
      ...base,
      title: "오래된 문의",
      createdAt: new Date("2023-01-01"),
    });
    const recentId = await repo.insertInquiry({
      ...base,
      title: "최근 문의",
      createdAt: new Date("2026-06-01"),
    });
    const before = new Date("2024-12-02");

    expect(await repo.anonymizeInquiriesCreatedBefore(before)).toBe(1);

    const old = await database.query.inquiries.findFirst({ where: eq(inquiries.id, oldId) });
    expect(old).toMatchObject({
      title: "오래된 문의",
      content: "문의 내용입니다.",
      authorName: ANONYMIZED_AUTHOR,
      email: "",
      phone: null,
      passwordHash: null,
      ownerKeyHash: null,
    });
    const recent = await database.query.inquiries.findFirst({ where: eq(inquiries.id, recentId) });
    expect(recent).toMatchObject({ authorName: "홍길동", email: "a@example.com" });

    // 이미 파기한 문의는 다시 세지 않는다
    expect(await repo.anonymizeInquiriesCreatedBefore(before)).toBe(0);
    const [summary] = (await repo.listInquiries({ page: 1, pageSize: 10 })).items.filter(
      (item) => item.id === oldId,
    );
    expect(summary.maskedAuthor).toBe(ANONYMIZED_AUTHOR);
  });
});
