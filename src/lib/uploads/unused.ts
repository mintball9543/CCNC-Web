/**
 * 쓰이지 않는 업로드 파일 고르기 (순수 함수 — scripts/cleanup-uploads.ts 와 테스트에서 사용).
 *
 * 사진(본문·메인 비주얼·팝업·관련 사이트 로고 등)은 DB 어딘가의 글자에 `/files/{id}` 로만 남는다.
 * 그래서 모든 표의 글자 칸에서 `/files/{id}` 를 모아, 어디에도 나오지 않는 파일을 '안 쓰는 파일'로 본다.
 * 게시글에 연결된 첨부파일(postId 있음)은 본문에 주소가 없어도 쓰는 파일이다. (ISSUES.md TECH-020)
 * 업로드 폴더에 있지만 DB(files 표)에 기록이 없는 파일도 아무도 가리킬 수 없으므로 정리 대상이다.
 */

/** 이 표들의 글자는 '사용'이 아니므로 찾지 않는다 (작업 기록의 접속 경로, 업로드 목록 자체 등) */
export const IGNORED_TABLES = new Set([
  "files",
  "admin_audit_logs",
  "visit_daily",
  "visit_seen",
  "post_view_seen",
]);

/** 막 올리고 아직 저장하지 않은 파일을 지우지 않도록 두는 여유 시간 */
export const UNUSED_GRACE_MS = 24 * 60 * 60 * 1000;

const FILE_REF = /\/files\/(\d+)/g;

/** 글자들에서 `/files/{id}` 로 가리키는 파일 번호를 모은다 */
export function collectFileRefs(texts: Iterable<string | null | undefined>): Set<number> {
  const ids = new Set<number>();
  for (const text of texts) {
    if (!text) continue;
    for (const match of text.matchAll(FILE_REF)) ids.add(Number(match[1]));
  }
  return ids;
}

export interface UploadRecord {
  id: number;
  postId: number | null;
  /** 올린 시각 (ms) */
  createdAt: number;
}

/** 쓰이지 않고 여유 시간이 지난 파일 */
export function selectUnusedFiles<T extends UploadRecord>(
  files: readonly T[],
  referenced: ReadonlySet<number>,
  now: number,
  graceMs = UNUSED_GRACE_MS,
): T[] {
  return files.filter(
    (f) => f.postId === null && !referenced.has(f.id) && now - f.createdAt >= graceMs,
  );
}

/** 업로드가 저장하는 파일 이름 모양 (무작위 + 확장자, storage.ts) — 이 모양이 아닌 파일은 건드리지 않는다 */
const STORAGE_KEY = /^[a-z0-9]+\.[a-z0-9]+$/i;

export interface UploadDirEntry {
  name: string;
  /** 마지막 수정 시각 (ms) */
  mtimeMs: number;
}

/** 업로드 폴더에 있지만 DB 에 기록이 없고 여유 시간이 지난 파일 */
export function selectStrayUploads<T extends UploadDirEntry>(
  entries: readonly T[],
  knownKeys: ReadonlySet<string>,
  now: number,
  graceMs = UNUSED_GRACE_MS,
): T[] {
  return entries.filter(
    (e) => STORAGE_KEY.test(e.name) && !knownKeys.has(e.name) && now - e.mtimeMs >= graceMs,
  );
}
