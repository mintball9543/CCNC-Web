/**
 * 안 쓰는 업로드 파일 정리:  npm run uploads:cleanup [-- --dry-run]
 *
 * 바꾸거나 지운 본문 사진·메인 비주얼·팝업 사진, 글을 저장하지 않고 남은 첨부파일처럼
 * DB 어디에서도 `/files/{id}` 로 가리키지 않고 게시글에도 연결되지 않은 파일을 지운다.
 * 올린 지 하루가 안 된 파일은 작성 중일 수 있어 남긴다. (ISSUES.md TECH-020)
 * Docker 에서는 하루 한 번 백업이 끝난 뒤 실행된다(지운 파일은 그 백업에 남아 있다).
 */
import { loadedEnv } from "../src/lib/env/load-cli";
import { rm } from "node:fs/promises";
import path from "node:path";
import { createClient } from "@libsql/client";
import { collectFileRefs, IGNORED_TABLES, selectUnusedFiles } from "../src/lib/uploads/unused";

void loadedEnv;
const dryRun = process.argv.includes("--dry-run");
const client = createClient({
  url: process.env.DATABASE_URL ?? "file:./data/ccnc.db",
  authToken: process.env.DATABASE_AUTH_TOKEN,
});
const uploadDir = path.resolve(process.env.UPLOAD_DIR ?? "./data/uploads");
const quote = (name: string) => `"${name.replace(/"/g, '""')}"`;

async function referencedFileIds(): Promise<Set<number>> {
  const tables = await client.execute(
    "select name from sqlite_master where type = 'table' and name not like 'sqlite_%' and name not like '\\_\\_%' escape '\\'",
  );
  const texts: string[] = [];
  for (const { name } of tables.rows) {
    const table = String(name);
    if (IGNORED_TABLES.has(table)) continue;
    const columns = await client.execute(`pragma table_info(${quote(table)})`);
    const textColumns = columns.rows
      .filter((c) => /text|char|clob|json/i.test(String(c.type)))
      .map((c) => String(c.name));
    if (textColumns.length === 0) continue;
    const where = textColumns.map((c) => `${quote(c)} like '%/files/%'`).join(" or ");
    const rows = await client.execute(
      `select ${textColumns.map(quote).join(", ")} from ${quote(table)} where ${where}`,
    );
    for (const row of rows.rows) for (const c of textColumns) texts.push(String(row[c] ?? ""));
  }
  return collectFileRefs(texts);
}

async function main() {
  const referenced = await referencedFileIds();
  const result = await client.execute(
    "select id, storage_key, original_name, size, post_id, created_at from files",
  );
  const files = result.rows.map((r) => ({
    id: Number(r.id),
    storageKey: String(r.storage_key),
    originalName: String(r.original_name),
    size: Number(r.size),
    postId: r.post_id === null ? null : Number(r.post_id),
    createdAt: Number(r.created_at) * 1000,
  }));
  const unused = selectUnusedFiles(files, referenced, Date.now());
  if (unused.length === 0) {
    console.log("• 안 쓰는 업로드 파일 없음");
    return;
  }
  const total = unused.reduce((sum, f) => sum + f.size, 0);
  console.log(
    `• 안 쓰는 업로드 파일 ${unused.length}개 (${(total / 1024 / 1024).toFixed(1)}MB)${dryRun ? " — 확인만 (--dry-run)" : " 삭제"}`,
  );
  for (const f of unused) {
    console.log(`  #${f.id} ${f.originalName}`);
    if (dryRun) continue;
    if (!/^[a-z0-9]+\.[a-z0-9]+$/i.test(f.storageKey)) continue;
    await client.execute({ sql: "delete from files where id = ?", args: [f.id] });
    await rm(path.join(uploadDir, f.storageKey), { force: true });
  }
}

main()
  .catch((error) => {
    console.error("업로드 파일 정리 실패", error);
    process.exitCode = 1;
  })
  .finally(() => client.close());
