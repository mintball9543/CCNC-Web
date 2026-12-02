import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { migrate } from "drizzle-orm/libsql/migrator";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { createDatabase } from "@/lib/db/factory";
import { inquiries } from "@/lib/db/schema";

/** 실제 마이그레이션을 적용한 임시 SQLite 파일로 문의 보유 기간 파기를 검증한다 */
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

describe("purgeInquiriesCreatedBefore", () => {
  it("기준 시각보다 먼저 작성된 문의만 지운다", async () => {
    const base = { content: "문의 내용입니다.", authorName: "홍길동", email: "a@example.com" };
    await repo.insertInquiry({ ...base, title: "오래된 문의", createdAt: new Date("2023-01-01") });
    const keptId = await repo.insertInquiry({
      ...base,
      title: "최근 문의",
      createdAt: new Date("2026-06-01"),
    });

    expect(await repo.purgeInquiriesCreatedBefore(new Date("2024-12-02"))).toBe(1);
    const left = await database.select({ id: inquiries.id }).from(inquiries);
    expect(left).toEqual([{ id: keptId }]);
    expect(await repo.purgeInquiriesCreatedBefore(new Date("2024-12-02"))).toBe(0);
  });
});
