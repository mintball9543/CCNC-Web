/**
 * 요청 IP 추출 (순수 함수 — proxy 와 서버 코드 공용).
 *
 * X-Forwarded-For 는 "접속자가 보낸 값, ..., 마지막 프록시가 붙인 값" 순서다.
 * 앞쪽 값은 접속자가 마음대로 넣을 수 있으므로(로그인 시도 제한 우회·기록 위조),
 * 우리 쪽 프록시가 붙인 **뒤에서부터** 값을 쓴다. (ISSUES.md TECH-012)
 * - Cloudflare 터널, Nginx 1대: 맨 뒤 값 (기본값 TRUSTED_PROXY_HOPS=1)
 * - 프록시 2단(예: Cloudflare → Nginx 가 $proxy_add_x_forwarded_for 사용): TRUSTED_PROXY_HOPS=2
 * ⚠️ 프록시 없이 서버 포트를 직접 노출하면 이 헤더 자체를 꾸밀 수 있다. 외부 공개는 프록시·터널로만 한다.
 */
export function ipFromHeaders(
  headers: Pick<Headers, "get">,
  trustedHops: number = trustedProxyHops(),
): string {
  const chain = (headers.get("x-forwarded-for") ?? "")
    .split(",")
    .map((v) => v.trim())
    .filter(Boolean);
  const hops = Math.max(1, trustedHops);
  const forwarded = chain.length > 0 ? chain[Math.max(0, chain.length - hops)] : "";
  const raw = forwarded || headers.get("x-real-ip")?.trim() || "";
  return normalizeIp(raw) || "unknown";
}

function trustedProxyHops(): number {
  const value = Number(process.env.TRUSTED_PROXY_HOPS);
  return Number.isInteger(value) && value >= 1 ? value : 1;
}

/** IPv4-mapped IPv6(::ffff:1.2.3.4) → 1.2.3.4, 루프백 ::1 → 127.0.0.1 */
export function normalizeIp(ip: string): string {
  const value = ip.trim();
  if (value === "::1") return "127.0.0.1";
  const mapped = /^::ffff:(\d{1,3}(?:\.\d{1,3}){3})$/i.exec(value);
  return (mapped ? mapped[1] : value).slice(0, 64);
}
