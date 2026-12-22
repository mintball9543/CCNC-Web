import "server-only";
import { and, asc, count, desc, eq, inArray, lt, or, sql } from "drizzle-orm";
import { db } from "@/lib/db/client";
import { newsClips, newsFeeds } from "@/lib/db/schema";
import { likePattern, splitSearchTerms } from "@/lib/search/terms";
import type { NewsClip, NewsClipStatus, NewsFeed, Paginated, PublicNewsClip } from "@/types";

/** 기후·탄소 뉴스 데이터 접근 계층 */

const matches = (keyword: string | null | undefined) =>
  and(
    ...splitSearchTerms(keyword).map((term) => {
      const pattern = likePattern(term);
      return or(
        ...[newsClips.title, newsClips.summary, newsClips.sourceName].map(
          (column) => sql`${column} like ${pattern} escape '\\'`,
        ),
      );
    }),
  );

interface ListQuery {
  page?: number;
  pageSize: number;
  keyword?: string | null;
}

const publicColumns = {
  id: newsClips.id,
  title: newsClips.title,
  summary: newsClips.summary,
  url: newsClips.url,
  sourceName: newsClips.sourceName,
  imageUrl: newsClips.imageUrl,
  publishedAt: newsClips.publishedAt,
};

const paginated = <T>(items: T[], total: number, page: number, pageSize: number): Paginated<T> => ({
  items,
  total,
  page,
  pageSize,
  totalPages: Math.max(1, Math.ceil(total / pageSize)),
});

/** 홈페이지에 게시된 글 (검토용 원문 앞부분은 내보내지 않는다) */
export async function listPublishedClips({
  page = 1,
  pageSize,
  keyword,
}: ListQuery): Promise<Paginated<PublicNewsClip>> {
  const where = and(eq(newsClips.status, "published"), matches(keyword));
  const [rows, [{ total }]] = await Promise.all([
    db
      .select(publicColumns)
      .from(newsClips)
      .where(where)
      .orderBy(desc(newsClips.publishedAt), desc(newsClips.id))
      .limit(pageSize)
      .offset((page - 1) * pageSize),
    db.select({ total: count() }).from(newsClips).where(where),
  ]);
  return paginated(rows, total, page, pageSize);
}

/** 관리자 목록 */
export async function listClips({
  status,
  page = 1,
  pageSize,
  keyword,
}: ListQuery & { status: NewsClipStatus }): Promise<Paginated<NewsClip>> {
  const where = and(eq(newsClips.status, status), matches(keyword));
  const [rows, [{ total }]] = await Promise.all([
    db
      .select()
      .from(newsClips)
      .where(where)
      .orderBy(desc(newsClips.publishedAt), desc(newsClips.id))
      .limit(pageSize)
      .offset((page - 1) * pageSize),
    db.select({ total: count() }).from(newsClips).where(where),
  ]);
  return paginated(rows, total, page, pageSize);
}

export async function countClipsByStatus(): Promise<Record<NewsClipStatus, number>> {
  const rows = await db
    .select({ status: newsClips.status, total: count() })
    .from(newsClips)
    .groupBy(newsClips.status);
  return {
    pending: 0,
    published: 0,
    rejected: 0,
    ...Object.fromEntries(rows.map((r) => [r.status, r.total])),
  };
}

export async function findClip(id: number): Promise<NewsClip | null> {
  return (await db.query.newsClips.findFirst({ where: eq(newsClips.id, id) })) ?? null;
}

export async function findClipByUrlKey(key: string): Promise<NewsClip | null> {
  return (await db.query.newsClips.findFirst({ where: eq(newsClips.urlKey, key) })) ?? null;
}

export async function findKnownUrlKeys(keys: string[]): Promise<Set<string>> {
  if (keys.length === 0) return new Set();
  const rows = await db
    .select({ key: newsClips.urlKey })
    .from(newsClips)
    .where(inArray(newsClips.urlKey, keys));
  return new Set(rows.map((r) => r.key));
}

/** 검토 대기로 추가. 같은 주소의 글이 이미 있으면 null */
export async function insertClip(values: typeof newsClips.$inferInsert): Promise<number | null> {
  const [row] = await db
    .insert(newsClips)
    .values(values)
    .onConflictDoNothing()
    .returning({ id: newsClips.id });
  return row?.id ?? null;
}

export async function updateClip(
  id: number,
  values: Partial<typeof newsClips.$inferInsert>,
): Promise<void> {
  await db.update(newsClips).set(values).where(eq(newsClips.id, id));
}

/** 여러 글의 상태를 바꾸고, 실제로 바뀐 글을 돌려준다. 제외하면 검토용 원문 앞부분을 지운다 */
export async function moveClips(ids: number[], from: NewsClipStatus, to: NewsClipStatus) {
  if (ids.length === 0) return [];
  return db
    .update(newsClips)
    .set({ status: to, ...(to === "pending" ? {} : { excerpt: "" }) })
    .where(and(inArray(newsClips.id, ids), eq(newsClips.status, from)))
    .returning({ id: newsClips.id, title: newsClips.title });
}

/** 오래 검토하지 않은 글은 제외하고, 오래전에 제외한 글의 기록은 지운다 */
export async function expireClips({
  pendingBefore,
  rejectedBefore,
}: {
  pendingBefore: Date;
  rejectedBefore: Date;
}): Promise<void> {
  await db
    .delete(newsClips)
    .where(and(eq(newsClips.status, "rejected"), lt(newsClips.updatedAt, rejectedBefore)));
  await db
    .update(newsClips)
    .set({ status: "rejected", excerpt: "" })
    .where(and(eq(newsClips.status, "pending"), lt(newsClips.updatedAt, pendingBefore)));
}

// ── 수집 출처 ────────────────────────────────────────────
export async function listFeeds({ enabledOnly = false } = {}): Promise<NewsFeed[]> {
  return db
    .select()
    .from(newsFeeds)
    .where(enabledOnly ? eq(newsFeeds.isEnabled, true) : undefined)
    .orderBy(asc(newsFeeds.id));
}

export async function findFeed(id: number): Promise<NewsFeed | null> {
  return (await db.query.newsFeeds.findFirst({ where: eq(newsFeeds.id, id) })) ?? null;
}

export async function findFeedByUrl(url: string): Promise<NewsFeed | null> {
  return (await db.query.newsFeeds.findFirst({ where: eq(newsFeeds.url, url) })) ?? null;
}

export async function saveFeed(
  id: number | null,
  values: Pick<NewsFeed, "name" | "url" | "keywords" | "isEnabled">,
): Promise<void> {
  if (id) await db.update(newsFeeds).set(values).where(eq(newsFeeds.id, id));
  else await db.insert(newsFeeds).values(values);
}

export async function deleteFeed(id: number): Promise<void> {
  await db.delete(newsFeeds).where(eq(newsFeeds.id, id));
}

export async function recordFeedResult(
  id: number,
  { at, added, error }: { at: Date; added: number; error: string | null },
): Promise<void> {
  await db
    .update(newsFeeds)
    // updatedAt 은 '설정 수정' 시각이므로 수집으로는 바꾸지 않는다 ($onUpdate 덮어쓰기)
    .set({
      lastCheckedAt: at,
      lastAdded: added,
      lastError: error,
      updatedAt: sql`${newsFeeds.updatedAt}`,
    })
    .where(eq(newsFeeds.id, id));
}
