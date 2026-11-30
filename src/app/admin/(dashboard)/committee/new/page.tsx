import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { AdminSuspense } from "@/components/admin/admin-suspense";
import { CommitteeMemberForm } from "@/components/admin/committee-member-form";
import { requireAdmin } from "@/lib/auth/guard";

export const metadata = { title: "운영위원 추가" };

export default function NewCommitteeMemberPage() {
  return (
    <>
      <AdminPageHeader title="운영위원 추가" />
      <AdminSuspense>
        <Content />
      </AdminSuspense>
    </>
  );
}

async function Content() {
  await requireAdmin();
  return <CommitteeMemberForm />;
}
