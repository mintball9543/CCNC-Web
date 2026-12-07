import Link from "next/link";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { AdminSuspense } from "@/components/admin/admin-suspense";
import { Eye, EyeOff } from "lucide-react";
import { BulkActionButton, BulkDeleteForm } from "@/components/admin/bulk-delete-form";
import { InquiryTable } from "@/components/inquiry/inquiry-table";
import { Pagination } from "@/components/ui/pagination";
import {
  bulkDeleteInquiriesAction,
  bulkHideInquiriesAction,
  bulkUnhideInquiriesAction,
} from "@/lib/actions/inquiry-admin.actions";
import { requireAdmin } from "@/lib/auth/guard";
import * as inquiryRepository from "@/lib/repositories/inquiry.repository";
import { cn } from "@/lib/utils/cn";

export const metadata = { title: "문의 관리" };

const filters = [
  { value: undefined, label: "전체" },
  { value: "pending", label: "답변대기" },
  { value: "answered", label: "답변완료" },
  { value: "hidden", label: "숨긴 문의" },
] as const;

type Filter = (typeof filters)[number]["value"];

export default function AdminInquiriesPage(props: PageProps<"/admin/inquiries">) {
  return (
    <>
      <AdminPageHeader
        title="문의 관리"
        description="문의 내용 확인 및 답변 등록·수정·삭제, 답변 알림 메일 발송, 공개 화면에서 숨기기"
      />
      <AdminSuspense>
        <Content {...props} />
      </AdminSuspense>
    </>
  );
}

async function Content({ searchParams }: PageProps<"/admin/inquiries">) {
  await requireAdmin();
  const sp = await searchParams;
  const status: Filter =
    sp.status === "pending" || sp.status === "answered" || sp.status === "hidden"
      ? sp.status
      : undefined;
  const page = Math.max(1, Number(sp.page) || 1);
  const result = await inquiryRepository.listInquiries({
    page,
    pageSize: 20,
    status: status === "hidden" ? undefined : status,
    // 관리자 목록에는 숨긴 문의도 '숨김' 표시와 함께 보인다
    visibility: status === "hidden" ? "hidden" : "all",
  });
  const href = (p: number, s: Filter = status) => {
    const qs = new URLSearchParams();
    if (s) qs.set("status", s);
    if (p > 1) qs.set("page", String(p));
    const q = qs.toString();
    return q ? `/admin/inquiries?${q}` : "/admin/inquiries";
  };

  return (
    <>
      <div className="mb-4 flex gap-2">
        {filters.map((f) => (
          <Link
            key={f.label}
            href={href(1, f.value)}
            className={cn(
              "rounded-full border px-4 py-1.5 text-sm",
              status === f.value
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border bg-card hover:bg-muted",
            )}
          >
            {f.label}
          </Link>
        ))}
      </div>
      <div className="rounded-xl bg-card p-4">
        <p className="mb-3 text-xs text-muted-foreground">
          &lsquo;숨김&rsquo; 표시된 문의는 홈페이지 문의 목록·상세에 나오지 않습니다. 삭제가
          아니므로 &lsquo;다시 보이기&rsquo;로 언제든 되돌릴 수 있고, 개인정보는 다른 문의와 같이
          작성일로부터 2년이 지나면 파기됩니다.
        </p>
        <BulkDeleteForm
          action={bulkDeleteInquiriesAction}
          itemLabel="문의"
          extraActions={
            <>
              <BulkActionButton
                formAction={bulkHideInquiriesAction}
                label="선택 숨기기"
                icon={<EyeOff className="size-4" aria-hidden />}
              />
              <BulkActionButton
                formAction={bulkUnhideInquiriesAction}
                label="다시 보이기"
                icon={<Eye className="size-4" aria-hidden />}
              />
            </>
          }
        >
          <InquiryTable
            items={result.items}
            startNumber={result.total - (result.page - 1) * result.pageSize}
            hrefFor={(item) => `/admin/inquiries/${item.id}`}
            selectable
          />
        </BulkDeleteForm>
        <Pagination page={result.page} totalPages={result.totalPages} hrefFor={(p) => href(p)} />
      </div>
    </>
  );
}
