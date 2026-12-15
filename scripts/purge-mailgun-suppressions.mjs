/**
 * Mailgun 발송 차단 목록 비우기:  node scripts/purge-mailgun-suppressions.mjs [--if-due]
 *
 * 반송(Bounces)·스팸 신고(Complaints)·수신 거부(Unsubscribes)된 주소는 Mailgun 이 끌 수 없는 기능으로
 * 도메인의 발송 차단 목록(Suppressions)에 기한 없이 남긴다. 개인정보처리방침에 "센터가 매월 삭제"로
 * 고지했으므로(ISSUES.md TECH-019) 이 스크립트가 매월 한 번 세 목록을 통째로 비운다.
 *
 * 환경 변수
 *   MAILGUN_API_KEY   Mailgun 계정 API 키 (Sending key 로는 삭제 불가). 없으면 아무것도 하지 않는다.
 *   MAILGUN_DOMAIN    발송 도메인 (예: ccnc.or.kr)
 *   MAILGUN_API_BASE  API 주소 (기본 https://api.mailgun.net = 미국 리전, EU 는 https://api.eu.mailgun.net)
 *
 * --if-due 를 붙이면 이번 달(한국 시간)에 이미 비웠으면 건너뛴다. 마지막으로 비운 달은
 * DB 파일과 같은 폴더의 .mailgun-purged 에 남긴다. Docker 에서는 시작할 때와 하루 한 번 --if-due 로 실행된다.
 * 이메일 주소는 로그에 남기지 않는다.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";

const apiKey = process.env.MAILGUN_API_KEY?.trim();
const domain = process.env.MAILGUN_DOMAIN?.trim();
const apiBase = (process.env.MAILGUN_API_BASE?.trim() || "https://api.mailgun.net").replace(
  /\/+$/,
  "",
);
const ifDue = process.argv.includes("--if-due");

if (!apiKey || !domain) {
  console.log("• Mailgun 차단 목록 정리 건너뜀: MAILGUN_API_KEY·MAILGUN_DOMAIN 이 없습니다.");
  process.exit(0);
}

// 상태 파일은 DB 와 같은 폴더(Docker 에서는 /app/data 볼륨)에 둔다.
const databaseUrl = process.env.DATABASE_URL ?? "file:./data/ccnc.db";
const dataDir = databaseUrl.startsWith("file:")
  ? path.dirname(path.resolve(databaseUrl.slice("file:".length)))
  : path.resolve("./data");
const stateFile = path.join(dataDir, ".mailgun-purged");

const month = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Asia/Seoul",
  year: "numeric",
  month: "2-digit",
})
  .format(new Date())
  .slice(0, 7); // YYYY-MM

if (ifDue && existsSync(stateFile) && readFileSync(stateFile, "utf8").trim() === month) {
  process.exit(0);
}

const LISTS = [
  ["bounces", "반송"],
  ["complaints", "스팸 신고"],
  ["unsubscribes", "수신 거부"],
];
const auth = `Basic ${Buffer.from(`api:${apiKey}`).toString("base64")}`;

let ok = true;
for (const [list, label] of LISTS) {
  const url = `${apiBase}/v3/${encodeURIComponent(domain)}/${list}`;
  try {
    const res = await fetch(url, {
      method: "DELETE",
      headers: { Authorization: auth },
      signal: AbortSignal.timeout(20_000),
    });
    if (res.ok) {
      console.log(`✔ Mailgun ${label} 목록 비움`);
    } else {
      ok = false;
      const body = (await res.text()).slice(0, 200).replace(/\s+/g, " ");
      console.log(`! Mailgun ${label} 목록 비우기 실패: HTTP ${res.status} ${body}`);
    }
  } catch (error) {
    ok = false;
    console.log(
      `! Mailgun ${label} 목록 비우기 실패: ${error instanceof Error ? error.message : error}`,
    );
  }
}

if (ok) {
  mkdirSync(dataDir, { recursive: true });
  writeFileSync(stateFile, `${month}\n`);
  console.log(`✔ Mailgun 발송 차단 목록 정리 완료 (${month})`);
} else {
  // 실패하면 기록하지 않아 다음 확인(하루 뒤 또는 다음 시작) 때 다시 시도한다.
  process.exitCode = 1;
}
