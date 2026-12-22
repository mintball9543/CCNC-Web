import { ExternalLink } from "lucide-react";
import { formatDate } from "@/lib/utils/format";
import type { PublicNewsClip } from "@/types";

/** 기후·탄소 뉴스 카드 — 누르면 원문이 새 창으로 열린다 (공개 목록과 관리자 미리보기에서 함께 사용) */
export function NewsClipCard({ clip }: { clip: Omit<PublicNewsClip, "id"> }) {
  return (
    <a
      href={clip.url}
      target="_blank"
      rel="noopener noreferrer"
      className="group flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card transition hover:shadow-lg"
    >
      <div className="aspect-[16/9] overflow-hidden bg-muted">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={clip.imageUrl}
          alt=""
          loading="lazy"
          className="size-full object-cover transition duration-300 group-hover:scale-105"
        />
      </div>
      <div className="flex flex-1 flex-col p-4">
        <p className="text-xs text-muted-foreground">
          <span className="font-semibold text-primary">{clip.sourceName}</span>
          <span className="mx-1">·</span>
          {formatDate(clip.publishedAt)}
        </p>
        <p className="mt-2 line-clamp-2 font-semibold group-hover:text-primary">{clip.title}</p>
        <p className="mt-2 line-clamp-4 text-sm leading-relaxed text-muted-foreground">
          {clip.summary}
        </p>
        <span className="mt-auto inline-flex items-center gap-1 pt-4 text-sm font-medium text-primary">
          원문 보기
          <ExternalLink className="size-3.5" aria-hidden />
          <span className="sr-only">(새 창)</span>
        </span>
      </div>
    </a>
  );
}
