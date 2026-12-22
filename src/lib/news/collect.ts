import "server-only";
import {
  NEWS_COLLECT_WINDOW_DAYS,
  NEWS_PENDING_KEEP_DAYS,
  NEWS_REJECTED_KEEP_DAYS,
  topicImageFor,
} from "@/lib/config/news-clips";
import * as repository from "@/lib/repositories/news-clip.repository";
import type { NewsFeed, NewsFeedKind } from "@/types";
import { fetchDocument, NewsFetchError } from "./fetch";
import {
  cleanUrl,
  matchesKeywords,
  parseArticle,
  parseMceeExcerpt,
  parseMceeList,
  parseRss,
  urlKey,
  type FeedItem,
} from "./parse";

const DAY_MS = 24 * 60 * 60 * 1000;

/** 출처 하나를 읽어 글 목록으로 */
export async function readFeed(url: string, kind: NewsFeedKind): Promise<FeedItem[]> {
  const doc = await fetchDocument(url);
  const items = kind === "mcee" ? parseMceeList(doc.text, doc.url) : parseRss(doc.text, doc.url);
  if (!items) {
    throw new NewsFetchError(
      kind === "mcee"
        ? "보도자료 목록을 읽지 못했습니다. 사이트 화면이 바뀌었을 수 있습니다."
        : "RSS 주소가 아닙니다. (기사 목록 화면이 아니라 RSS 주소를 넣어 주세요)",
    );
  }
  return items;
}

async function collectFeed(feed: NewsFeed, now: Date): Promise<number> {
  const since = now.getTime() - NEWS_COLLECT_WINDOW_DAYS * DAY_MS;
  const candidates = (await readFeed(feed.url, feed.kind)).filter(
    (item) =>
      matchesKeywords(item.title, feed.keywords) && (item.publishedAt ?? now).getTime() >= since,
  );
  const known = await repository.findKnownUrlKeys(candidates.map((c) => urlKey(c.url)));
  let added = 0;
  for (const item of candidates) {
    const key = urlKey(item.url);
    if (known.has(key)) continue;
    known.add(key);
    // 목록에 요약이 없는 출처는 본문 앞부분을 읽어 검토할 때 보여 준다 (실패해도 글은 넣는다)
    const excerpt =
      feed.kind === "mcee"
        ? await fetchDocument(item.url)
            .then((d) => parseMceeExcerpt(d.text))
            .catch(() => "")
        : item.excerpt;
    const id = await repository.insertClip({
      title: item.title.slice(0, 200),
      excerpt,
      url: cleanUrl(item.url),
      urlKey: key,
      sourceName: feed.name,
      imageUrl: topicImageFor(item.title),
      publishedAt: item.publishedAt && item.publishedAt < now ? item.publishedAt : now,
    });
    if (id !== null) added += 1;
  }
  return added;
}

export interface CollectResult {
  added: number;
  /** 읽지 못한 출처 이름 */
  failed: string[];
}

let running: Promise<CollectResult> | null = null;

/** 켜져 있는 모든 출처에서 새 글을 검토 대기로 가져온다. 이미 도는 중이면 그 결과를 함께 기다린다 */
export function collectNews(): Promise<CollectResult> {
  running ??= run().finally(() => {
    running = null;
  });
  return running;
}

async function run(): Promise<CollectResult> {
  const now = new Date();
  await repository.expireClips({
    pendingBefore: new Date(now.getTime() - NEWS_PENDING_KEEP_DAYS * DAY_MS),
    rejectedBefore: new Date(now.getTime() - NEWS_REJECTED_KEEP_DAYS * DAY_MS),
  });
  const feeds = await repository.listFeeds({ enabledOnly: true });
  const result: CollectResult = { added: 0, failed: [] };
  await Promise.all(
    feeds.map(async (feed) => {
      try {
        const added = await collectFeed(feed, now);
        result.added += added;
        await repository.recordFeedResult(feed.id, { at: now, added, error: null });
      } catch (error) {
        if (!(error instanceof NewsFetchError))
          console.error(`뉴스 수집 실패: ${feed.name}`, error);
        result.failed.push(feed.name);
        await repository.recordFeedResult(feed.id, {
          at: now,
          added: 0,
          error: error instanceof NewsFetchError ? error.message : "수집하지 못했습니다.",
        });
      }
    }),
  );
  return result;
}

/** 관리자가 붙여 넣은 기사 주소 하나를 검토 대기로 추가. 이미 있으면 그 글 번호를 돌려준다 */
export async function collectArticle(href: string): Promise<{ id: number; existing: boolean }> {
  const found = await repository.findClipByUrlKey(urlKey(href));
  if (found) return { id: found.id, existing: true };
  const doc = await fetchDocument(href);
  const info = parseArticle(doc.text, doc.url);
  if (!info.title) throw new NewsFetchError("이 주소에서 제목을 읽지 못했습니다.");
  const now = new Date();
  const key = urlKey(doc.url);
  const id = await repository.insertClip({
    title: info.title.slice(0, 200),
    excerpt: info.excerpt,
    url: cleanUrl(doc.url),
    urlKey: key,
    sourceName: info.sourceName.slice(0, 50),
    imageUrl: topicImageFor(info.title),
    publishedAt: info.publishedAt && info.publishedAt < now ? info.publishedAt : now,
  });
  if (id !== null) return { id, existing: false };
  const same = await repository.findClipByUrlKey(key);
  if (!same) throw new NewsFetchError("저장하지 못했습니다. 다시 시도해 주세요.");
  return { id: same.id, existing: true };
}
