import { timingSafeEqual } from "node:crypto";
import { revalidatePath, revalidateTag } from "next/cache";
import { startupRefreshTags } from "@/lib/cache/refresh";

/**
 * 서버 시작 직후 캐시 비우기 (Docker 시작 스크립트 전용, ISSUES.md TECH-021).
 *
 * Docker 이미지는 빈 DB 로 미리 빌드되므로, 빌드 때 만들어 둔 공개 페이지에는 실제 내용이 없다.
 * 시작 스크립트가 무작위 토큰(CACHE_REFRESH_TOKEN)을 만들어 서버에 넘기고, 서버가 뜨면 이 주소를 불러
 * 모든 공개 페이지와 캐시를 바로 만료시킨다 → 다음 접속부터 실제 DB 내용으로 다시 만든다.
 * 토큰이 없으면(일반 npm start·개발 서버) 이 주소는 없는 것처럼 404 로 답한다.
 */
export async function POST(request: Request) {
  const expected = process.env.CACHE_REFRESH_TOKEN ?? "";
  const given = request.headers.get("x-refresh-token") ?? "";
  if (!expected || !sameToken(given, expected)) return new Response(null, { status: 404 });

  const tags = startupRefreshTags();
  for (const tag of tags) revalidateTag(tag, { expire: 0 });
  revalidatePath("/", "layout");
  return Response.json({ refreshed: tags.length });
}

function sameToken(a: string, b: string): boolean {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  return left.length === right.length && timingSafeEqual(left, right);
}
