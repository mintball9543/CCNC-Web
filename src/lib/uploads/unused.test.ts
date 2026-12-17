import { describe, expect, it } from "vitest";
import { collectFileRefs, selectStrayUploads, selectUnusedFiles, UNUSED_GRACE_MS } from "./unused";

describe("안 쓰는 업로드 파일 고르기", () => {
  it("상대·절대 주소, 다운로드·미리보기 주소에서 파일 번호를 모은다", () => {
    const refs = collectFileRefs([
      '<p><img src="/files/12"></p><a href="https://ccnc.or.kr/files/7?download=1">',
      "/files/30/view",
      null,
      '{"photo":"/files/5"}',
      "/filesx/9 files/8",
    ]);
    expect([...refs].sort((a, b) => a - b)).toEqual([5, 7, 12, 30]);
  });

  it("글에 연결된 첨부, 어딘가에서 쓰는 사진, 막 올린 파일은 남긴다", () => {
    const now = Date.now();
    const old = now - UNUSED_GRACE_MS - 1;
    const files = [
      { id: 1, postId: 3, createdAt: old }, // 연결된 첨부
      { id: 2, postId: null, createdAt: old }, // 본문에서 사용
      { id: 3, postId: null, createdAt: now - 1000 }, // 방금 올림
      { id: 4, postId: null, createdAt: old }, // 안 씀
    ];
    expect(selectUnusedFiles(files, new Set([2]), now).map((f) => f.id)).toEqual([4]);
  });

  it("DB 기록 없는 업로드 폴더 파일: 저장 이름 모양이고 하루 지난 것만", () => {
    const now = Date.now();
    const old = now - UNUSED_GRACE_MS - 1;
    const entries = [
      { name: "aa11.png", mtimeMs: old }, // DB 에 있음
      { name: "bb22.jpg", mtimeMs: old }, // DB 에 없음 → 정리
      { name: "cc33.jpg", mtimeMs: now - 1000 }, // 방금 저장 (DB 기록 전일 수 있음)
      { name: ".gitkeep", mtimeMs: old }, // 다른 파일
      { name: "메모.txt", mtimeMs: old },
    ];
    expect(selectStrayUploads(entries, new Set(["aa11.png"]), now).map((e) => e.name)).toEqual([
      "bb22.jpg",
    ]);
  });
});
