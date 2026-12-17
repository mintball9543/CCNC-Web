import { describe, expect, it } from "vitest";
import { BOARD_KEYS } from "@/types";
import { startupRefreshTags } from "./refresh";
import { cacheTags } from "./tags";

describe("시작 때 비울 캐시 태그", () => {
  it("고정 태그와 모든 게시판 목록 태그를 포함한다", () => {
    const tags = startupRefreshTags();
    expect(tags).toContain(cacheTags.settings);
    expect(tags).toContain(cacheTags.heroSlides);
    for (const key of BOARD_KEYS) expect(tags).toContain(cacheTags.posts(key));
    expect(new Set(tags).size).toBe(tags.length);
  });
});
