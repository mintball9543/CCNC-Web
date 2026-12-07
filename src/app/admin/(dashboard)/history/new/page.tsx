import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { AdminSuspense } from "@/components/admin/admin-suspense";
import { CenterHistoryForm } from "@/components/admin/center-history-form";
import { requireAdmin } from "@/lib/auth/guard";

export const metadata = { title: "연혁 추가" };

export default function NewCenterHistoryPage() {
  return (
    <>
      <AdminPageHeader title="연혁 추가" />
      <AdminSuspense>
        <Content />
      </AdminSuspense>
    </>
  );
}

async function Content() {
  await requireAdmin();
  return <CenterHistoryForm />;
}
