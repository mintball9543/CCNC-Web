/**
 * DB 백업:  node scripts/backup-db.mjs [이름표]
 *
 * DATABASE_URL 의 SQLite 파일을 BACKUP_DIR 에 `ccnc-YYYYMMDD-HHmmss-이름표.db` 로 복사한다.
 * (VACUUM INTO 를 써서 서버가 실행 중이어도 깨지지 않은 사본을 만든다)
 * BACKUP_KEEP 개(기본 30)보다 많아지면 오래된 자동 백업(ccnc-*.db)부터 지운다.
 *
 * Docker 에서는 시작할 때와 하루에 한 번 자동으로 실행되며,
 * BACKUP_DIR(/app/backups)이 PC 의 ./backups 폴더와 연결되어 있어 백업이 바로 PC 에 남는다.
 */
import { existsSync, mkdirSync, readdirSync, rmSync } from "node:fs";
import path from "node:path";
import { createClient } from "@libsql/client";

const label = (process.argv[2] ?? "manual").replace(/[^a-z0-9-]/gi, "");
const databaseUrl = process.env.DATABASE_URL ?? "file:./data/ccnc.db";
const backupDir = path.resolve(process.env.BACKUP_DIR ?? "./backups");
const keep = Math.max(1, Number.parseInt(process.env.BACKUP_KEEP ?? "30", 10) || 30);

if (!databaseUrl.startsWith("file:")) {
  console.log("• DB 백업 건너뜀: 파일 DB(file:)가 아닙니다.");
  process.exit(0);
}
const dbFile = path.resolve(databaseUrl.slice("file:".length));
if (!existsSync(dbFile)) {
  console.log(`• DB 백업 건너뜀: ${dbFile} 이 아직 없습니다.`);
  process.exit(0);
}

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
const target = path.join(backupDir, `ccnc-${stamp}${label ? `-${label}` : ""}.db`);
if (existsSync(target)) rmSync(target);

const client = createClient({ url: `file:${dbFile}` });
try {
  await client.execute({ sql: "VACUUM INTO ?", args: [target] });
} finally {
  client.close();
}
console.log(`✔ DB 백업: ${target}`);

const autoBackups = readdirSync(backupDir)
  .filter((name) => /^ccnc-\d{8}-\d{6}.*\.db$/.test(name))
  .sort();
for (const name of autoBackups.slice(0, Math.max(0, autoBackups.length - keep))) {
  rmSync(path.join(backupDir, name));
  console.log(`  오래된 백업 삭제: ${name}`);
}
