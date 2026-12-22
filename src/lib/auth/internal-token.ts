import { timingSafeEqual } from "node:crypto";

/**
 * Docker 시작 스크립트가 부르는 내부 주소(/api/internal/…) 확인.
 * 서버를 켤 때마다 새로 만드는 무작위 토큰(CACHE_REFRESH_TOKEN)이 맞아야 한다. 토큰이 없으면 항상 거부한다.
 */
export function hasInternalToken(request: Request): boolean {
  const expected = Buffer.from(process.env.CACHE_REFRESH_TOKEN ?? "");
  const given = Buffer.from(request.headers.get("x-refresh-token") ?? "");
  return (
    expected.length > 0 && given.length === expected.length && timingSafeEqual(given, expected)
  );
}
