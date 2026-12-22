"use server";

import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { recordAudit } from "@/lib/audit/record";
import { requireAdmin } from "@/lib/auth/guard";
import { cacheTags } from "@/lib/cache/tags";
import { collectArticle, collectNews, readFeed } from "@/lib/news/collect";
import { NewsFetchError } from "@/lib/news/fetch";
import * as repository from "@/lib/repositories/news-clip.repository";
import { formDataToObject, validationError } from "@/lib/validation/common";
import {
  newsArticleUrlSchema,
  newsClipPublishSchema,
  newsClipSchema,
  newsFeedSchema,
} from "@/lib/validation/news-clip.schema";
import type { ActionState, NewsClipStatus } from "@/types";
import { toDateTimeLocalValue } from "@/lib/utils/format";

/** 기후·탄소 뉴스: 수집 · 검토(게시·저장·제외) · 수집 출처 */

const LIST = "/admin/news-clips";
const SOURCES = `${LIST}/sources`;

/** 지금 바로 수집 */
export async function collectNewsAction(): Promise<ActionState> {
  await requireAdmin();
  const { added, failed } = await collectNews();
  await recordAudit({
    action: "news.collect",
    summary: `기후·탄소 뉴스 수집: 새 글 ${added}건${failed.length ? `, 실패 ${failed.join("·")}` : ""}`,
  });
  return {
    ok: failed.length === 0,
    message: `${added > 0 ? `새 글 ${added}건을 가져왔습니다.` : "새 글이 없습니다."}${
      failed.length ? ` 읽지 못한 출처: ${failed.join(", ")}` : ""
    }`,
  };
}

/** 기사 주소 하나를 붙여 넣어 검토 대기로 추가 → 바로 검토 화면으로 */
export async function addNewsArticleAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireAdmin();
  const raw = formDataToObject(formData);
  const parsed = newsArticleUrlSchema.safeParse(raw);
  if (!parsed.success) return validationError(parsed.error, raw);
  let result: Awaited<ReturnType<typeof collectArticle>>;
  try {
    result = await collectArticle(parsed.data.url);
  } catch (error) {
    if (!(error instanceof NewsFetchError)) throw error;
    return { ok: false, message: error.message, values: raw };
  }
  if (!result.existing) {
    await recordAudit({
      action: "news.create",
      target: `news_clips:${result.id}`,
      summary: `기후·탄소 뉴스 주소로 추가: ${parsed.data.url}`,
    });
  }
  redirect(`${LIST}/${result.id}`);
}

/** 검토 화면 저장. intent: publish(게시) / save(상태는 그대로 두고 내용만 저장) */
export async function saveNewsClipAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireAdmin();
  const raw = formDataToObject(formData);
  const clip = await repository.findClip(Number(raw.id));
  if (!clip) return { ok: false, message: "글을 찾을 수 없습니다. 목록에서 다시 열어 주세요." };

  const publish = raw.intent === "publish" || clip.status === "published";
  const parsed = (publish ? newsClipPublishSchema : newsClipSchema).safeParse(raw);
  if (!parsed.success) return validationError(parsed.error, raw);

  const { publishedAt, ...fields } = parsed.data;
  // 날짜를 바꾸지 않았으면 기사 시각(정렬 순서)을 그대로 둔다
  const sameDay = toDateTimeLocalValue(clip.publishedAt).slice(0, 10) === raw.publishedAt;
  await repository.updateClip(clip.id, {
    ...fields,
    publishedAt: sameDay ? clip.publishedAt : publishedAt,
    ...(publish ? { status: "published" as const, excerpt: "" } : {}),
  });
  const action = publish && clip.status !== "published" ? "publish" : "update";
  await recordAudit({
    action: `news.${action}`,
    target: `news_clips:${clip.id}`,
    summary: `기후·탄소 뉴스 ${action === "publish" ? "게시" : "수정"}: ${fields.title}`,
  });
  updateTag(cacheTags.newsClips);
  redirect(clip.status === "pending" ? LIST : `${LIST}?status=${clip.status}`);
}

const MOVE_LABELS: Record<NewsClipStatus, string> = {
  pending: "검토 대기로 되돌림",
  published: "게시",
  rejected: "제외",
};

async function moveClips(ids: number[], from: NewsClipStatus, to: "pending" | "rejected") {
  await requireAdmin();
  const moved = await repository.moveClips(ids, from, to);
  if (moved.length > 0) {
    await recordAudit({
      action: to === "rejected" ? "news.reject" : "news.restore",
      target: moved
        .map((m) => `news_clips:${m.id}`)
        .join(",")
        .slice(0, 300),
      summary: `기후·탄소 뉴스 ${moved.length}건 ${MOVE_LABELS[to]}: ${moved.map((m) => m.title).join(", ")}`,
    });
    updateTag(cacheTags.newsClips);
  }
  redirect(from === "pending" ? LIST : `${LIST}?status=${from}`);
}

/** 검토 화면에서 글 하나 옮기기 (제외 / 검토 대기로) */
export async function moveNewsClipAction(
  id: number,
  from: NewsClipStatus,
  to: "pending" | "rejected",
): Promise<void> {
  await moveClips([id], from, to);
}

/** 목록에서 선택한 글(name="ids") 옮기기 */
export async function bulkMoveNewsClipsAction(
  from: NewsClipStatus,
  to: "pending" | "rejected",
  formData: FormData,
): Promise<void> {
  const ids = formData
    .getAll("ids")
    .map(Number)
    .filter((n) => Number.isInteger(n) && n > 0);
  await moveClips(ids, from, to);
}

// ── 수집 출처 ────────────────────────────────────────────
export async function saveNewsFeedAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireAdmin();
  const raw = formDataToObject(formData);
  const parsed = newsFeedSchema.safeParse(raw);
  if (!parsed.success) return validationError(parsed.error, raw);

  const existing = raw.id ? await repository.findFeed(Number(raw.id)) : null;
  if (raw.id && !existing) return { ok: false, message: "출처를 찾을 수 없습니다." };
  // 목록 화면을 읽는 출처(기후에너지환경부)는 주소를 바꾸지 않는다
  const data = existing?.kind === "mcee" ? { ...parsed.data, url: existing.url } : parsed.data;

  if (data.url !== existing?.url) {
    const urlError = async (): Promise<string | null> => {
      if (await repository.findFeedByUrl(data.url)) return "이미 등록된 주소입니다.";
      try {
        await readFeed(data.url, "rss");
        return null;
      } catch (error) {
        if (error instanceof NewsFetchError) return error.message;
        throw error;
      }
    };
    const message = await urlError();
    if (message) return { ok: false, message, fieldErrors: { url: [message] }, values: raw };
  }

  await repository.saveFeed(existing?.id ?? null, data);
  await recordAudit({
    action: existing ? "news.feed_update" : "news.feed_create",
    target: existing ? `news_feeds:${existing.id}` : null,
    summary: `뉴스 수집 출처 ${existing ? "수정" : "등록"}: ${data.name} (${data.isEnabled ? "켜짐" : "꺼짐"})`,
  });
  redirect(SOURCES);
}

export async function deleteNewsFeedAction(id: number): Promise<void> {
  await requireAdmin();
  const feed = await repository.findFeed(id);
  if (feed) {
    await repository.deleteFeed(id);
    await recordAudit({
      action: "news.feed_delete",
      target: `news_feeds:${id}`,
      summary: `뉴스 수집 출처 삭제: ${feed.name}`,
    });
  }
  redirect(SOURCES);
}
