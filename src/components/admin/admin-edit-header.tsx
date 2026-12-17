import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { ConfirmSubmitButton } from "@/components/ui/confirm-submit-button";

/** 관리자 '수정' 화면 머리글 — 제목과 삭제 버튼(확인 창) */
export function AdminEditHeader({
  title,
  deleteAction,
  confirmMessage,
}: {
  title: string;
  /** 항목 id 를 묶어 둔 삭제 Server Action (예: deleteXAction.bind(null, item.id)) */
  deleteAction: () => Promise<void>;
  confirmMessage: string;
}) {
  return (
    <AdminPageHeader
      title={title}
      actions={
        <form action={deleteAction}>
          <ConfirmSubmitButton message={confirmMessage}>삭제</ConfirmSubmitButton>
        </form>
      }
    />
  );
}
