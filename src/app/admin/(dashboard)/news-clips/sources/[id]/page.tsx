import { AdminEditHeader } from "@/components/admin/admin-edit-header";
import { AdminSuspense } from "@/components/admin/admin-suspense";
import { NewsFeedForm } from "@/components/admin/news-feed-form";
import { deleteNewsFeedAction } from "@/lib/actions/news-clip.actions";
import { requireAdminItem } from "@/lib/auth/guard";
import { findFeed } from "@/lib/repositories/news-clip.repository";

export const metadata = { title: "뉴스 수집 출처 수정" };

export default function EditNewsSourcePage(props: PageProps<"/admin/news-clips/sources/[id]">) {
  return (
    <AdminSuspense>
      <Content {...props} />
    </AdminSuspense>
  );
}

async function Content({ params }: PageProps<"/admin/news-clips/sources/[id]">) {
  const feed = await requireAdminItem(params, findFeed);
  return (
    <>
      <AdminEditHeader
        title="뉴스 수집 출처 수정"
        deleteAction={deleteNewsFeedAction.bind(null, feed.id)}
        confirmMessage={`'${feed.name}' 출처를 삭제할까요? 이미 가져온 글은 남습니다.`}
      />
      <NewsFeedForm feed={feed} />
    </>
  );
}
