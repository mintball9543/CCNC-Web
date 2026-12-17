import { AdminEditHeader } from "@/components/admin/admin-edit-header";
import { AdminSuspense } from "@/components/admin/admin-suspense";
import { OrgMemberForm } from "@/components/admin/org-member-form";
import { deleteOrgMemberAction } from "@/lib/actions/content.actions";
import { requireAdminItem } from "@/lib/auth/guard";
import * as settingsRepository from "@/lib/repositories/settings.repository";
import { departmentsOf } from "@/lib/utils/org-departments";

export const metadata = { title: "구성원 수정" };

export default function EditOrgMemberPage(props: PageProps<"/admin/organization/[id]">) {
  return (
    <AdminSuspense>
      <Content {...props} />
    </AdminSuspense>
  );
}

async function Content({ params }: PageProps<"/admin/organization/[id]">) {
  const member = await requireAdminItem(params, settingsRepository.findOrgMember);
  const departments = departmentsOf(await settingsRepository.listOrgMembers());
  return (
    <>
      <AdminEditHeader
        title="구성원 수정"
        deleteAction={deleteOrgMemberAction.bind(null, member.id)}
        confirmMessage="이 구성원을 삭제하시겠습니까?"
      />
      <OrgMemberForm member={member} departments={departments} />
    </>
  );
}
