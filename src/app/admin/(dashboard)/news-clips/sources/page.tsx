import Link from "next/link";
import { ArrowLeft, Plus } from "lucide-react";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { AdminSuspense } from "@/components/admin/admin-suspense";
import { ButtonLink } from "@/components/ui/button";
import { Badge, EmptyState } from "@/components/ui/feedback";
import { requireAdmin } from "@/lib/auth/guard";
import { listFeeds } from "@/lib/repositories/news-clip.repository";
import { formatDateTime } from "@/lib/utils/format";

export const metadata = { title: "뉴스 수집 출처" };

const BASE = "/admin/news-clips";

export default function NewsSourcesPage() {
  return (
    <>
      <AdminPageHeader
        title="뉴스 수집 출처"
        description="글을 가져올 사이트와, 제목에 들어 있어야 하는 단어를 정합니다."
        actions={
          <>
            <ButtonLink href={BASE} variant="secondary">
              <ArrowLeft className="size-4" aria-hidden />
              검토 목록
            </ButtonLink>
            <ButtonLink href={`${BASE}/sources/new`}>
              <Plus className="size-4" aria-hidden />
              출처 추가
            </ButtonLink>
          </>
        }
      />
      <AdminSuspense>
        <Content />
      </AdminSuspense>
    </>
  );
}

async function Content() {
  await requireAdmin();
  const feeds = await listFeeds();
  if (feeds.length === 0) return <EmptyState title="등록된 출처가 없습니다." />;
  return (
    <ul className="divide-y divide-border rounded-xl bg-card px-4">
      {feeds.map((feed) => (
        <li key={feed.id}>
          <Link href={`${BASE}/sources/${feed.id}`} className="group block py-4">
            <span className="flex flex-wrap items-center gap-2">
              <span className="font-medium group-hover:text-primary">{feed.name}</span>
              <Badge tone={feed.isEnabled ? "primary" : "neutral"}>
                {feed.isEnabled ? "켜짐" : "꺼짐"}
              </Badge>
              {feed.lastError && <Badge tone="warning">읽기 실패</Badge>}
            </span>
            <span className="mt-1 block truncate text-xs text-muted-foreground">{feed.url}</span>
            <span className="mt-1 block text-sm text-muted-foreground">
              {feed.keywords ? `단어: ${feed.keywords}` : "모든 글"}
            </span>
            <span className="mt-1 block text-xs text-muted-foreground">
              {feed.lastCheckedAt
                ? `최근 수집 ${formatDateTime(feed.lastCheckedAt)} · ${feed.lastError ?? `새 글 ${feed.lastAdded}건`}`
                : "아직 수집하지 않음"}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
