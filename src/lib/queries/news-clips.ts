import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { cacheTags } from "@/lib/cache/tags";
import { NEWS_CLIP_PAGE_SIZE } from "@/lib/config/news-clips";
import * as newsClipRepository from "@/lib/repositories/news-clip.repository";

/** 공개 화면용 기후·탄소 뉴스 (캐시됨 — 관리자가 게시·수정하면 즉시 갱신) */
export async function getPublishedNewsClips({
  page = 1,
  keyword = null,
}: { page?: number; keyword?: string | null } = {}) {
  "use cache";
  cacheLife("hours");
  cacheTag(cacheTags.newsClips);
  return newsClipRepository.listPublishedClips({ page, keyword, pageSize: NEWS_CLIP_PAGE_SIZE });
}
