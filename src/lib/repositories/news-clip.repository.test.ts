import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { migrate } from "drizzle-orm/libsql/migrator";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { createDatabase } from "@/lib/db/factory";
import { newsClips } from "@/lib/db/schema";

const holder = vi.hoisted(() => ({ db: null as unknown, docs: {} as Record<string, string> }));

vi.mock("server-only", () => ({}));
vi.mock("@/lib/db/client", () => ({
  get db() {
    return holder.db;
  },
}));
vi.mock("@/lib/news/fetch", () => {
  class NewsFetchError extends Error {}
  return {
    NewsFetchError,
    fetchDocument: async (url: string) => {
      if (!(url in holder.docs)) throw new NewsFetchError("사이트에 연결하지 못했습니다.");
      return { text: holder.docs[url], url };
    },
  };
});

const repo = await import("./news-clip.repository");
const { collectNews, collectArticle } = await import("@/lib/news/collect");
const dir = mkdtempSync(path.join(tmpdir(), "ccnc-news-repo-"));
let database: ReturnType<typeof createDatabase>;

const FEED = "https://www.newspenguin.com/rss/allArticle.xml";
const item = (n: number, title: string, daysAgo = 0) =>
  `<item><title>${title}</title><link>https://news.example/a?idxno=${n}</link><description>원문 앞부분</description><pubDate>${new Date(Date.now() - daysAgo * 86_400_000 - 1000).toUTCString()}</pubDate></item>`;
const rss = (...items: string[]) => `<rss><channel>${items.join("")}</channel></rss>`;

beforeAll(async () => {
  database = createDatabase(`file:${path.join(dir, "test.db")}`);
  holder.db = database;
  await migrate(database, { migrationsFolder: "./drizzle" });
});
afterAll(() => {
  database.$client.close();
  rmSync(dir, { recursive: true, force: true });
});
beforeEach(async () => {
  holder.docs = {};
  await database.delete(newsClips);
});

const list = (status: "pending" | "published" | "rejected") =>
  repo.listClips({ status, pageSize: 20 });

describe("기후·탄소 뉴스 수집", () => {
  it("단어가 맞는 최근 글만 검토 대기로 넣고, 게시 전에는 공개 목록에 없다", async () => {
    holder.docs[FEED] = rss(
      item(1, "탄소중립 조례"),
      item(2, "축구 결과"),
      item(3, "기후 옛 기사", 30),
    );
    const result = await collectNews();
    expect(result.added).toBe(1);
    expect((await list("pending")).items.map((c) => c.title)).toEqual(["탄소중립 조례"]);
    expect((await repo.listPublishedClips({ pageSize: 10 })).total).toBe(0);
  });

  it("출처 하나가 실패해도 나머지는 수집하고 실패 이유를 남긴다", async () => {
    holder.docs[FEED] = rss(item(1, "탄소"));
    const result = await collectNews();
    expect(result.failed).toContain("임팩트온");
    expect(result.failed).not.toContain("뉴스펭귄");
    const feeds = await repo.listFeeds();
    expect(feeds.find((f) => f.name === "임팩트온")?.lastError).toBe(
      "사이트에 연결하지 못했습니다.",
    );
    expect(feeds.find((f) => f.name === "뉴스펭귄")).toMatchObject({
      lastError: null,
      lastAdded: 1,
    });
  });

  it("제외한 글은 원문 앞부분을 지우고 다시 수집하지 않는다", async () => {
    holder.docs[FEED] = rss(item(1, "탄소"));
    await collectNews();
    const [clip] = (await list("pending")).items;
    expect(clip.excerpt).toBe("원문 앞부분");
    expect(await repo.moveClips([clip.id], "pending", "rejected")).toHaveLength(1);
    expect((await collectNews()).added).toBe(0);
    expect((await list("rejected")).items[0].excerpt).toBe("");
  });

  it("주소로 추가: 이미 있는 글이면 그 글을 돌려준다", async () => {
    const url = "https://news.example/a?idxno=9";
    holder.docs[url] = `<meta property="og:title" content="기후 글">`;
    const first = await collectArticle(url);
    expect(first.existing).toBe(false);
    expect(await collectArticle(`${url}&utm_source=x`)).toEqual({ id: first.id, existing: true });
  });

  it("공개 목록은 게시한 글만, 검토용 원문 없이 보여 주고 검색된다", async () => {
    holder.docs[FEED] = rss(item(1, "탄소 100%"), item(2, "기후"));
    await collectNews();
    const clip = (await list("pending")).items.find((c) => c.title === "탄소 100%")!;
    await repo.updateClip(clip.id, { status: "published", summary: "센터 소개" });
    const { items } = await repo.listPublishedClips({ pageSize: 10, keyword: "100% 센터" });
    expect(items).toHaveLength(1);
    expect(items[0]).not.toHaveProperty("excerpt");
    expect((await repo.listPublishedClips({ pageSize: 10, keyword: "기후" })).total).toBe(0);
    expect(await repo.countClipsByStatus()).toEqual({ pending: 1, published: 1, rejected: 0 });
  });

  it("오래 검토하지 않은 글은 제외, 오래전에 제외한 글은 삭제하고 게시 글은 남긴다", async () => {
    holder.docs[FEED] = rss(item(1, "탄소 하나"), item(2, "탄소 둘"), item(3, "탄소 셋"));
    await collectNews();
    const [a, b, c] = (await list("pending")).items;
    const old = new Date(Date.now() - 100 * 86_400_000);
    await repo.updateClip(a.id, { updatedAt: old });
    await repo.updateClip(b.id, { status: "rejected", updatedAt: old });
    await repo.updateClip(c.id, { status: "published", updatedAt: old });
    const before = new Date(Date.now() - 86_400_000);
    await repo.expireClips({ pendingBefore: before, rejectedBefore: before });
    expect(await repo.countClipsByStatus()).toEqual({ pending: 0, published: 1, rejected: 1 });
  });
});
