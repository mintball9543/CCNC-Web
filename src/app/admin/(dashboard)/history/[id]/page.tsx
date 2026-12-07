import { notFound } from "next/navigation";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { AdminSuspense } from "@/components/admin/admin-suspense";
import { CenterHistoryForm } from "@/components/admin/center-history-form";
import { ConfirmSubmitButton } from "@/components/ui/confirm-submit-button";
import { deleteCenterHistoryAction } from "@/lib/actions/content.actions";
import { requireAdmin } from "@/lib/auth/guard";
import * as settingsRepository from "@/lib/repositories/settings.repository";

export const metadata = { title: "연혁 수정" };

export default function EditCenterHistoryPage(props: PageProps<"/admin/history/[id]">) {
  return (
    <AdminSuspense>
      <Content {...props} />
    </AdminSuspense>
  );
}

async function Content({ params }: PageProps<"/admin/history/[id]">) {
  await requireAdmin();
  const item = await settingsRepository.findCenterHistory(Number((await params).id));
  if (!item) notFound();
  return (
    <>
      <AdminPageHeader
        title="연혁 수정"
        actions={
          <form action={deleteCenterHistoryAction.bind(null, item.id)}>
            <ConfirmSubmitButton message="이 연혁 항목을 삭제하시겠습니까?">
              삭제
            </ConfirmSubmitButton>
          </form>
        }
      />
      <CenterHistoryForm item={item} />
    </>
  );
}
