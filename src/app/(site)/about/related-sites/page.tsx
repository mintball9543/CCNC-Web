import { ExternalLink } from "lucide-react";
import { RelatedSiteEntry, siteHost } from "@/components/layout/related-site-entry";
import { EmptyState } from "@/components/ui/feedback";
import { groupRelatedSites, type RelatedSiteCategory } from "@/lib/config/related-sites";
import { getRelatedSites } from "@/lib/queries/site";
import { navMetadata } from "@/lib/seo";
import type { RelatedSite } from "@/types";

export const metadata = navMetadata(
  "/about/related-sites",
  "충청남도 탄소중립지원센터와 관련된 기관 사이트를 유형별로 모았습니다.",
);

/** 수가 많은 탄소중립지원센터는 작은 로고와 이름·주소만 짧게 나열한다 */
const COMPACT: RelatedSiteCategory[] = ["regional-center", "local-center"];

/**
 * 관련 사이트 — 메인 화면 맨 아래 '관련 사이트'와 같은 목록(관리자 > 관련 사이트)을
 * 유형별로 묶어 소개와 함께 한 화면에 보여 준다. 위쪽 유형 목록을 누르면 그 묶음으로 이동한다.
 */
export default async function Page() {
  const sites = await getRelatedSites();
  if (sites.length === 0) return <EmptyState title="등록된 관련 사이트가 없습니다." />;
  const groups = groupRelatedSites(sites);
  return (
    <div className="space-y-12">
      {groups.length > 1 && (
        <nav aria-label="관련 사이트 유형" className="flex flex-wrap gap-2">
          {groups.map((g) => (
            <a
              key={g.key}
              href={`#related-${g.key}`}
              className="rounded-full border border-border bg-card px-3.5 py-1.5 text-sm text-muted-foreground transition hover:border-primary hover:text-foreground"
            >
              {g.label} <span className="text-xs text-muted-foreground/80">{g.sites.length}</span>
            </a>
          ))}
        </nav>
      )}
      {groups.map((g) => (
        <section
          key={g.key}
          id={`related-${g.key}`}
          aria-labelledby={`related-${g.key}-heading`}
          className="scroll-mt-28"
        >
          <h2
            id={`related-${g.key}-heading`}
            className="mb-5 flex items-baseline gap-2 border-b border-border pb-3 text-xl font-bold"
          >
            {g.label}
            <span className="text-sm font-normal text-muted-foreground">{g.sites.length}곳</span>
          </h2>
          {COMPACT.includes(g.key) ? (
            <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {g.sites.map((site) => (
                <li key={site.id}>
                  <CompactEntry site={site} />
                </li>
              ))}
            </ul>
          ) : (
            <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {g.sites.map((site) => (
                <li key={site.id}>
                  <RelatedSiteEntry site={site} />
                </li>
              ))}
            </ul>
          )}
        </section>
      ))}
    </div>
  );
}

function CompactEntry({ site }: { site: RelatedSite }) {
  return (
    <a
      href={site.url}
      target="_blank"
      rel="noopener noreferrer"
      className="group flex h-full flex-col gap-2.5 rounded-xl border border-border bg-card p-3 transition hover:border-primary hover:shadow-sm"
    >
      <span
        className={
          site.logoUrl
            ? "flex h-14 items-center justify-center overflow-hidden rounded-lg bg-white px-3 py-1.5"
            : "flex h-14 items-center justify-center overflow-hidden rounded-lg bg-gradient-to-br from-ci-navy to-primary px-3 py-1.5"
        }
      >
        {site.logoUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={site.logoUrl}
            alt=""
            loading="lazy"
            className="max-h-full max-w-full object-contain"
          />
        ) : (
          <span className="line-clamp-2 text-center text-sm leading-snug font-bold text-white">
            {site.name}
          </span>
        )}
      </span>
      <span className="flex min-w-0 flex-1 items-end justify-between gap-2">
        <span className="min-w-0">
          <span className="block font-medium group-hover:text-primary">{site.name}</span>
          {site.description && (
            <span className="block text-xs text-muted-foreground">{site.description}</span>
          )}
          <span className="block truncate text-xs text-primary">{siteHost(site.url)}</span>
        </span>
        <ExternalLink
          className="size-4 shrink-0 text-muted-foreground group-hover:text-primary"
          aria-hidden
        />
      </span>
      <span className="sr-only"> (새 창)</span>
    </a>
  );
}
