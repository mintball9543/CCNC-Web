import { hasInternalToken } from "@/lib/auth/internal-token";
import { collectNews } from "@/lib/news/collect";

/**
 * 기후·탄소 뉴스 자동 수집 (Docker 시작 스크립트가 하루 네 번 부른다).
 * 가져온 글은 검토 대기로만 들어가므로 공개 화면 캐시는 비우지 않는다.
 */
export async function POST(request: Request) {
  if (!hasInternalToken(request)) return new Response(null, { status: 404 });
  return Response.json(await collectNews());
}
