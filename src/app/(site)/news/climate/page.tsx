import { Suspense } from "react";
import { BoardSkeleton } from "@/components/board/board-skeleton";
import { BoardToolbar } from "@/components/board/board-toolbar";
import { NewsClipCard } from "@/components/news/news-clip-card";
import { EmptyState } from "@/components/ui/feedback";
import { Pagination } from "@/components/ui/pagination";
import { getPublishedNewsClips } from "@/lib/queries/news-clips";
import { normalizeKeyword } from "@/lib/search/terms";
import { navMetadata } from "@/lib/seo";

const PATH = "/news/climate";

export const metadata = navMetadata(PATH, "기후변화와 탄소중립 관련 기사와 글을 모아 소개합니다.");

export default function ClimateNewsPage(props: PageProps<"/news/climate">) {
  return (
    <>
      <p className="mb-6 rounded-xl bg-muted px-4 py-3 text-sm text-muted-foreground">
        기후변화·탄소중립 관련 기사와 글을 센터가 골라 짧게 소개합니다. 누르면 원문이 있는 사이트가
        새 창으로 열립니다. 그림은 이해를 돕기 위한 것이며, 원문의 저작권은 각 언론사·기관에
        있습니다.
      </p>
      <Suspense fallback={<BoardSkeleton />}>
        <ClipList {...props} />
      </Suspense>
    </>
  );
}

async function ClipList({ searchParams }: PageProps<"/news/climate">) {
  const sp = await searchParams;
  const keyword = normalizeKeyword(sp.q);
  const result = await getPublishedNewsClips({ page: Math.max(1, Number(sp.page) || 1), keyword });
  const hrefFor = (page: number) => {
    const qs = new URLSearchParams();
    if (keyword) qs.set("q", keyword);
    if (page > 1) qs.set("page", String(page));
    const query = qs.toString();
    return query ? `${PATH}?${query}` : PATH;
  };

  return (
    <>
      <BoardToolbar
        basePath={PATH}
        total={result.total}
        page={result.page}
        totalPages={result.totalPages}
        keyword={keyword}
      />
      {result.items.length === 0 ? (
        <EmptyState title={keyword ? "검색 결과가 없습니다." : "등록된 글이 없습니다."} />
      ) : (
        <ul className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {result.items.map((clip) => (
            <li key={clip.id}>
              <NewsClipCard clip={clip} />
            </li>
          ))}
        </ul>
      )}
      <Pagination page={result.page} totalPages={result.totalPages} hrefFor={hrefFor} />
    </>
  );
}
