import Link from "next/link";
import { Plus } from "lucide-react";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { AdminSuspense } from "@/components/admin/admin-suspense";
import { ButtonLink } from "@/components/ui/button";
import { Badge, EmptyState } from "@/components/ui/feedback";
import { requireAdmin } from "@/lib/auth/guard";
import { formatHistoryDate } from "@/lib/content/center-history";
import * as settingsRepository from "@/lib/repositories/settings.repository";

export const metadata = { title: "연혁" };

export default function HistoryAdminPage() {
  return (
    <>
      <AdminPageHeader
        title="연혁"
        description="센터소개 > 설립근거·연혁 페이지의 '연혁'을 관리합니다. 날짜순으로 자동 정렬되며, 항목이 없으면 연혁 영역이 보이지 않습니다. ('설립 과정'은 고정 내용입니다)"
        actions={
          <ButtonLink href="/admin/history/new">
            <Plus className="size-4" aria-hidden />
            연혁 추가
          </ButtonLink>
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
  const items = await settingsRepository.listCenterHistory();
  if (items.length === 0)
    return (
      <EmptyState
        title="등록된 연혁이 없습니다."
        description="'연혁 추가'로 항목을 등록하면 홈페이지에 연혁 영역이 나타납니다."
      />
    );
  return (
    <div className="overflow-x-auto rounded-xl border border-border bg-card">
      <table className="w-full min-w-[560px] text-sm">
        <thead className="border-b border-border bg-muted/60 text-left">
          <tr>
            <th scope="col" className="w-32 px-4 py-3">
              날짜
            </th>
            <th scope="col" className="px-4 py-3">
              내용
            </th>
            <th scope="col" className="w-20 px-4 py-3">
              상태
            </th>
          </tr>
        </thead>
        <tbody>
          {items.map((h) => (
            <tr key={h.id} className="border-b border-border last:border-0">
              <td className="px-4 py-3 font-mono tabular-nums">
                {formatHistoryDate(h.year, h.month)}
              </td>
              <td className="px-4 py-3">
                <Link
                  href={`/admin/history/${h.id}`}
                  className="font-medium hover:text-primary hover:underline"
                >
                  {h.text}
                </Link>
              </td>
              <td className="px-4 py-3">{!h.isVisible && <Badge>숨김</Badge>}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
