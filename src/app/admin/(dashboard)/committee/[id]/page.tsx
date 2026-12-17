import { AdminEditHeader } from "@/components/admin/admin-edit-header";
import { AdminSuspense } from "@/components/admin/admin-suspense";
import { CommitteeMemberForm } from "@/components/admin/committee-member-form";
import { deleteCommitteeMemberAction } from "@/lib/actions/content.actions";
import { requireAdminItem } from "@/lib/auth/guard";
import * as settingsRepository from "@/lib/repositories/settings.repository";

export const metadata = { title: "운영위원 수정" };

export default function EditCommitteeMemberPage(props: PageProps<"/admin/committee/[id]">) {
  return (
    <AdminSuspense>
      <Content {...props} />
    </AdminSuspense>
  );
}

async function Content({ params }: PageProps<"/admin/committee/[id]">) {
  const member = await requireAdminItem(params, settingsRepository.findCommitteeMember);
  return (
    <>
      <AdminEditHeader
        title="운영위원 수정"
        deleteAction={deleteCommitteeMemberAction.bind(null, member.id)}
        confirmMessage="이 운영위원을 삭제하시겠습니까?"
      />
      <CommitteeMemberForm member={member} />
    </>
  );
}
