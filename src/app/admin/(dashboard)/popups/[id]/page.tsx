import { AdminEditHeader } from "@/components/admin/admin-edit-header";
import { AdminSuspense } from "@/components/admin/admin-suspense";
import { PopupForm } from "@/components/admin/popup-form";
import { deletePopupAction } from "@/lib/actions/popup.actions";
import { requireAdminItem } from "@/lib/auth/guard";
import * as popupRepository from "@/lib/repositories/popup.repository";

export const metadata = { title: "팝업 수정" };

export default function EditPopupPage(props: PageProps<"/admin/popups/[id]">) {
  return (
    <AdminSuspense>
      <Content {...props} />
    </AdminSuspense>
  );
}

async function Content({ params }: PageProps<"/admin/popups/[id]">) {
  const popup = await requireAdminItem(params, popupRepository.findPopup);
  return (
    <>
      <AdminEditHeader
        title="팝업 수정"
        deleteAction={deletePopupAction.bind(null, popup.id)}
        confirmMessage="이 팝업을 삭제하시겠습니까?"
      />
      <PopupForm popup={popup} />
    </>
  );
}
