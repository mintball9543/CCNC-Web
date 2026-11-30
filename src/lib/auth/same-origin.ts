/**
 * 교차 사이트 요청 위조(CSRF) 방어 — 브라우저가 보낸 Origin 이 이 사이트 주소와 같은지 확인.
 * Server Action 은 Next.js 가 같은 방식으로 검사하므로, 직접 만든 API 라우트(POST)에 사용한다.
 * Origin 이 없으면(브라우저가 아닌 요청) 통과시키고 세션 확인에 맡긴다.
 */
export function isSameOrigin(headers: Pick<Headers, "get">): boolean {
  const origin = headers.get("origin");
  if (!origin) return true;
  const host = headers.get("x-forwarded-host")?.split(",")[0]?.trim() || headers.get("host");
  if (!host) return false;
  try {
    return new URL(origin).host.toLowerCase() === host.toLowerCase();
  } catch {
    return false;
  }
}
