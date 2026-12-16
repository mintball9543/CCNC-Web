/**
 * DB 백업:  node scripts/backup-db.mjs [이름표]
 *
 * DATABASE_URL 의 SQLite 파일을 BACKUP_DIR 에 `ccnc-YYYYMMDD-HHmmss-이름표.db` 로 복사한다.
 * (VACUUM INTO 를 써서 서버가 실행 중이어도 깨지지 않은 사본을 만든다)
 * BACKUP_KEEP 개(기본 30)보다 많아지면 오래된 자동 백업(ccnc-*.db)부터 지운다.
 *
 * 이어서 UPLOAD_DIR(사진·첨부파일)을 `ccnc-uploads-YYYYMMDD-HHmmss-이름표.tar.gz` 로 묶어 같은 곳에 둔다.
 * 업로드 묶음은 크기가 커서 UPLOAD_BACKUP_KEEP 개(기본 7)만 남긴다. 업로드가 실패해도 DB 백업은 남는다.
 *
 * Docker 에서는 시작할 때와 하루에 한 번 자동으로 실행되며,
 * BACKUP_DIR(/app/backups)이 PC 의 ./backups 폴더와 연결되어 있어 백업이 바로 PC 에 남는다.
 */
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readdirSync, renameSync, rmSync, statSync } from "node:fs";
import path from "node:path";
import { createClient } from "@libsql/client";

const label = (process.argv[2] ?? "manual").replace(/[^a-z0-9-]/gi, "");
const databaseUrl = process.env.DATABASE_URL ?? "file:./data/ccnc.db";
const backupDir = path.resolve(process.env.BACKUP_DIR ?? "./backups");
const keep = Math.max(1, Number.parseInt(process.env.BACKUP_KEEP ?? "30", 10) || 30);
const uploadKeep = Math.max(1, Number.parseInt(process.env.UPLOAD_BACKUP_KEEP ?? "7", 10) || 7);
const uploadDir = path.resolve(process.env.UPLOAD_DIR ?? "./data/uploads");

// 파일 이름은 한국 시간으로 붙인다. (컨테이너 시간대는 UTC)
const parts = Object.fromEntries(
  new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Seoul",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  })
    .formatToParts(new Date())
    .map((p) => [p.type, p.value]),
);
const stamp = `${parts.year}${parts.month}${parts.day}-${parts.hour}${parts.minute}${parts.second}`;

mkdirSync(backupDir, { recursive: true });

/** 오래된 자동 백업을 지워 keepCount 개만 남긴다. */
function prune(pattern, keepCount) {
  const files = readdirSync(backupDir)
    .filter((name) => pattern.test(name))
    .sort();
  for (const name of files.slice(0, Math.max(0, files.length - keepCount))) {
    rmSync(path.join(backupDir, name));
    console.log(`  오래된 백업 삭제: ${name}`);
  }
}

async function backupDatabase() {
  if (!databaseUrl.startsWith("file:")) {
    console.log("• DB 백업 건너뜀: 파일 DB(file:)가 아닙니다.");
    return;
  }
  const dbFile = path.resolve(databaseUrl.slice("file:".length));
  if (!existsSync(dbFile)) {
    console.log(`• DB 백업 건너뜀: ${dbFile} 이 아직 없습니다.`);
    return;
  }

  const target = path.join(backupDir, `ccnc-${stamp}${label ? `-${label}` : ""}.db`);
  if (existsSync(target)) rmSync(target);

  const client = createClient({ url: `file:${dbFile}` });
  try {
    await client.execute({ sql: "VACUUM INTO ?", args: [target] });
  } finally {
    client.close();
  }
  console.log(`✔ DB 백업: ${target}`);

  prune(/^ccnc-\d{8}-\d{6}.*\.db$/, keep);
}

/** 업로드 폴더 전체를 tar.gz 하나로 묶는다. 풀면 uploads/ 폴더가 나온다. */
function backupUploads() {
  if (!existsSync(uploadDir) || !statSync(uploadDir).isDirectory()) {
    console.log(`• 업로드 백업 건너뜀: ${uploadDir} 이 아직 없습니다.`);
    return;
  }
  const target = path.join(backupDir, `ccnc-uploads-${stamp}${label ? `-${label}` : ""}.tar.gz`);
  const temp = `${target}.part`;
  const result = spawnSync(
    "tar",
    ["-czf", temp, "-C", path.dirname(uploadDir), path.basename(uploadDir)],
    { stdio: "inherit" },
  );
  if (result.error || result.status !== 0) {
    if (existsSync(temp)) rmSync(temp);
    throw new Error(`tar 실패 (${result.error?.message ?? `종료 코드 ${result.status}`})`);
  }
  renameSync(temp, target);
  const mb = (statSync(target).size / 1024 / 1024).toFixed(1);
  console.log(`✔ 업로드 백업: ${target} (${mb}MB)`);
  prune(/^ccnc-uploads-\d{8}-\d{6}.*\.tar\.gz$/, uploadKeep);
}

let failed = false;
try {
  await backupDatabase();
} catch (error) {
  failed = true;
  console.error("! DB 백업 실패:", error);
}
try {
  backupUploads();
} catch (error) {
  failed = true;
  console.error("! 업로드 백업 실패:", error);
}
if (failed) process.exit(1);
