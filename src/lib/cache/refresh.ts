import { BOARD_KEYS } from "@/types";
import { cacheTags } from "./tags";

/**
 * 서버 시작 때 비울 캐시 태그 — 목록·설정 단위 태그 전부.
 * (글·문의·파일 하나하나의 태그는 빌드 때 미리 만들어지지 않으므로 비울 필요가 없다)
 */
export function startupRefreshTags(): string[] {
  const fixed = Object.values(cacheTags).flatMap((t) => (typeof t === "string" ? [t] : []));
  return [...fixed, ...BOARD_KEYS.map((key) => cacheTags.posts(key))];
}
