import { AdminEditHeader } from "@/components/admin/admin-edit-header";
import { AdminSuspense } from "@/components/admin/admin-suspense";
import { CenterHistoryForm } from "@/components/admin/center-history-form";
import { deleteCenterHistoryAction } from "@/lib/actions/content.actions";
import { requireAdminItem } from "@/lib/auth/guard";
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
  const item = await requireAdminItem(params, settingsRepository.findCenterHistory);
  return (
    <>
      <AdminEditHeader
        title="연혁 수정"
        deleteAction={deleteCenterHistoryAction.bind(null, item.id)}
        confirmMessage="이 연혁 항목을 삭제하시겠습니까?"
      />
      <CenterHistoryForm item={item} />
    </>
  );
}
