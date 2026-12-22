import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { AdminSuspense } from "@/components/admin/admin-suspense";
import { NewsClipForm } from "@/components/admin/news-clip-form";
import { SubmitButton } from "@/components/ui/submit-button";
import { moveNewsClipAction } from "@/lib/actions/news-clip.actions";
import { requireAdminItem } from "@/lib/auth/guard";
import { findClip } from "@/lib/repositories/news-clip.repository";

export const metadata = { title: "기후·탄소 뉴스 검토" };

export default function NewsClipAdminPage(props: PageProps<"/admin/news-clips/[id]">) {
  return (
    <AdminSuspense>
      <Content {...props} />
    </AdminSuspense>
  );
}

async function Content({ params }: PageProps<"/admin/news-clips/[id]">) {
  const clip = await requireAdminItem(params, findClip);
  return (
    <>
      <AdminPageHeader
        title={clip.status === "published" ? "기후·탄소 뉴스 수정" : "기후·탄소 뉴스 검토"}
        actions={
          <>
            {clip.status !== "pending" && (
              <form action={moveNewsClipAction.bind(null, clip.id, clip.status, "pending")}>
                <SubmitButton variant="secondary" size="sm">
                  {clip.status === "published" ? "게시 내리기" : "검토 대기로"}
                </SubmitButton>
              </form>
            )}
            {clip.status !== "rejected" && (
              <form action={moveNewsClipAction.bind(null, clip.id, clip.status, "rejected")}>
                <SubmitButton variant="danger" size="sm">
                  제외
                </SubmitButton>
              </form>
            )}
          </>
        }
      />
      <NewsClipForm clip={clip} />
    </>
  );
}
