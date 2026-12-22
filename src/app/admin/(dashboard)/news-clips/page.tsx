import Link from "next/link";
import { RotateCcw, Rss, X } from "lucide-react";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { AdminSuspense } from "@/components/admin/admin-suspense";
import {
  BulkActionButton,
  BulkDeleteForm,
  RowCheckbox,
  SelectAllCheckbox,
} from "@/components/admin/bulk-delete-form";
import { NewsCollectPanel } from "@/components/admin/news-collect-panel";
import { ButtonLink } from "@/components/ui/button";
import { Alert, EmptyState } from "@/components/ui/feedback";
import { Pagination } from "@/components/ui/pagination";
import { bulkMoveNewsClipsAction } from "@/lib/actions/news-clip.actions";
import { requireAdmin } from "@/lib/auth/guard";
import { NEWS_PENDING_KEEP_DAYS } from "@/lib/config/news-clips";
import * as repository from "@/lib/repositories/news-clip.repository";
import { cn } from "@/lib/utils/cn";
import { formatDate } from "@/lib/utils/format";
import { NEWS_CLIP_STATUSES, type NewsClipStatus } from "@/types";

export const metadata = { title: "기후·탄소 뉴스" };

const BASE = "/admin/news-clips";
const TABS: Record<NewsClipStatus, { label: string; empty: string; hint: string }> = {
  pending: {
    label: "검토 대기",
    empty: "검토할 글이 없습니다.",
    hint: `제목을 눌러 내용을 확인하고 소개를 쓴 뒤 게시하세요. 게시하기 전에는 홈페이지에 나오지 않으며, ${NEWS_PENDING_KEEP_DAYS}일 동안 검토하지 않은 글은 자동으로 제외됩니다.`,
  },
  published: {
    label: "게시 중",
    empty: "게시 중인 글이 없습니다.",
    hint: "홈페이지 알림마당 > 기후·탄소 뉴스에 나오는 글입니다.",
  },
  rejected: {
    label: "제외",
    empty: "제외한 글이 없습니다.",
    hint: "홈페이지에 나오지 않고 다시 수집되지도 않습니다. 필요하면 검토 대기로 되돌릴 수 있습니다.",
  },
};

export default function NewsClipsAdminPage(props: PageProps<"/admin/news-clips">) {
  return (
    <>
      <AdminPageHeader
        title="기후·탄소 뉴스"
        description="등록한 출처에서 기후·탄소 관련 글을 하루 네 번 가져옵니다. 검토해 게시한 글만 홈페이지에 나옵니다."
        actions={
          <ButtonLink href={`${BASE}/sources`} variant="secondary">
            <Rss className="size-4" aria-hidden />
            수집 출처
          </ButtonLink>
        }
      />
      <AdminSuspense>
        <Content {...props} />
      </AdminSuspense>
    </>
  );
}

async function Content({ searchParams }: PageProps<"/admin/news-clips">) {
  await requireAdmin();
  const sp = await searchParams;
  const status = NEWS_CLIP_STATUSES.find((s) => s === sp.status) ?? "pending";
  const [result, counts, feeds] = await Promise.all([
    repository.listClips({ status, page: Math.max(1, Number(sp.page) || 1), pageSize: 20 }),
    repository.countClipsByStatus(),
    repository.listFeeds({ enabledOnly: true }),
  ]);
  const failed = feeds.filter((f) => f.lastError);
  const href = (s: NewsClipStatus, page = 1) => {
    const qs = new URLSearchParams();
    if (s !== "pending") qs.set("status", s);
    if (page > 1) qs.set("page", String(page));
    const query = qs.toString();
    return query ? `${BASE}?${query}` : BASE;
  };
  const tab = TABS[status];

  return (
    <>
      <NewsCollectPanel />
      {failed.length > 0 && (
        <Alert className="mb-6">
          최근 수집에서 읽지 못한 출처가 있습니다: {failed.map((f) => f.name).join(", ")}.{" "}
          <Link href={`${BASE}/sources`} className="font-medium text-primary underline">
            수집 출처에서 확인
          </Link>
        </Alert>
      )}
      <div className="mb-4 flex flex-wrap gap-2">
        {NEWS_CLIP_STATUSES.map((s) => (
          <Link
            key={s}
            href={href(s)}
            aria-current={s === status ? "true" : undefined}
            className={cn(
              "rounded-full border px-4 py-1.5 text-sm",
              s === status
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border bg-card hover:bg-muted",
            )}
          >
            {TABS[s].label} {counts[s]}
          </Link>
        ))}
      </div>
      <div className="rounded-xl bg-card p-4">
        <p className="mb-3 text-xs text-muted-foreground">{tab.hint}</p>
        {result.items.length === 0 ? (
          <EmptyState title={tab.empty} />
        ) : (
          <BulkDeleteForm
            key={status}
            extraActions={
              <>
                {status !== "pending" && (
                  <BulkActionButton
                    formAction={bulkMoveNewsClipsAction.bind(null, status, "pending")}
                    label="검토 대기로"
                    icon={<RotateCcw className="size-4" aria-hidden />}
                  />
                )}
                {status !== "rejected" && (
                  <BulkActionButton
                    formAction={bulkMoveNewsClipsAction.bind(null, status, "rejected")}
                    label="선택 제외"
                    icon={<X className="size-4" aria-hidden />}
                  />
                )}
              </>
            }
          >
            <div className="flex items-center gap-2 border-y border-border bg-muted/50 px-2 text-xs text-muted-foreground">
              <SelectAllCheckbox />
              <span className="py-2">전체 선택</span>
            </div>
            <ul className="divide-y divide-border">
              {result.items.map((clip) => (
                <li key={clip.id} className="flex items-start gap-2 px-1">
                  <RowCheckbox id={clip.id} label={clip.title} />
                  <Link href={`${BASE}/${clip.id}`} className="group min-w-0 flex-1 py-3 sm:py-4">
                    <span className="font-medium group-hover:text-primary">{clip.title}</span>
                    <span className="mt-1 block text-xs text-muted-foreground">
                      {clip.sourceName} · {formatDate(clip.publishedAt)}
                    </span>
                    {(clip.summary || clip.excerpt) && (
                      <span className="mt-1 line-clamp-2 text-sm text-muted-foreground">
                        {clip.summary || clip.excerpt}
                      </span>
                    )}
                  </Link>
                </li>
              ))}
            </ul>
          </BulkDeleteForm>
        )}
        <Pagination
          page={result.page}
          totalPages={result.totalPages}
          hrefFor={(page) => href(status, page)}
        />
      </div>
    </>
  );
}
