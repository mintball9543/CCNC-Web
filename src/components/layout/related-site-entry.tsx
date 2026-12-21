import { ExternalLink } from "lucide-react";
import type { RelatedSite } from "@/types";

/** 주소에서 도메인만 (보여 주기용) */
export function siteHost(url: string) {
  try {
    return new URL(url).host.replace(/^www\./, "");
  } catch {
    return url;
  }
}

/**
 * 센터소개 > 관련 사이트 페이지의 항목 1개 — 로고·기관명·소개(선택)·주소.
 * 관리자 > 관련 사이트 미리보기에서도 함께 사용한다.
 */
export function RelatedSiteEntry({
  site,
}: {
  site: Pick<RelatedSite, "name" | "url" | "logoUrl" | "description">;
}) {
  return (
    <a
      href={site.url || undefined}
      target="_blank"
      rel="noopener noreferrer"
      className="group flex h-full flex-col gap-4 rounded-2xl border border-border bg-card p-5 transition hover:border-primary hover:shadow-md"
    >
      <span
        className={
          site.logoUrl
            ? "flex aspect-[266/65] items-center justify-center overflow-hidden rounded-lg bg-white px-3"
            : "flex aspect-[266/65] items-center justify-center overflow-hidden rounded-lg bg-gradient-to-br from-ci-navy to-primary px-3"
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
          // 로고가 없으면 센터 색 바탕에 기관명을 흰 글자로
          <span className="line-clamp-2 text-center text-base leading-snug font-bold text-white">
            {site.name}
          </span>
        )}
      </span>
      <span className="flex flex-1 flex-col gap-1.5">
        <span className="font-semibold group-hover:text-primary">{site.name}</span>
        {site.description && (
          <span className="text-sm leading-relaxed whitespace-pre-line text-muted-foreground">
            {site.description}
          </span>
        )}
      </span>
      <span className="flex items-center gap-1 text-sm text-primary">
        <span className="truncate">{siteHost(site.url)}</span>
        <ExternalLink className="size-3.5 shrink-0" aria-hidden />
        <span className="sr-only"> (새 창)</span>
      </span>
    </a>
  );
}
