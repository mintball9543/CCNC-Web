import { RelatedSiteEntry } from "@/components/layout/related-site-entry";
import { EmptyState } from "@/components/ui/feedback";
import { getRelatedSites } from "@/lib/queries/site";
import { navMetadata } from "@/lib/seo";

export const metadata = navMetadata(
  "/about/related-sites",
  "충청남도 탄소중립지원센터와 관련된 기관 사이트를 모았습니다.",
);

/**
 * 관련 사이트 — 메인 화면 맨 아래 '관련 사이트'와 같은 목록(관리자 > 관련 사이트)을
 * 소개와 함께 한 화면에 모아 보여 준다.
 */
export default async function Page() {
  const sites = await getRelatedSites();
  if (sites.length === 0) return <EmptyState title="등록된 관련 사이트가 없습니다." />;
  return (
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {sites.map((site) => (
        <li key={site.id}>
          <RelatedSiteEntry site={site} />
        </li>
      ))}
    </ul>
  );
}
