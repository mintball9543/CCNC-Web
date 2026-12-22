import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { AdminSuspense } from "@/components/admin/admin-suspense";
import { NewsFeedForm } from "@/components/admin/news-feed-form";
import { requireAdmin } from "@/lib/auth/guard";

export const metadata = { title: "뉴스 수집 출처 추가" };

export default function NewNewsSourcePage() {
  return (
    <>
      <AdminPageHeader title="뉴스 수집 출처 추가" />
      <AdminSuspense>
        <Content />
      </AdminSuspense>
    </>
  );
}

async function Content() {
  await requireAdmin();
  return <NewsFeedForm />;
}
