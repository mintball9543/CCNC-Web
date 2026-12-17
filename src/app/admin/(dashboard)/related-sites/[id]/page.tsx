import { AdminEditHeader } from "@/components/admin/admin-edit-header";
import { AdminSuspense } from "@/components/admin/admin-suspense";
import { RelatedSiteForm } from "@/components/admin/related-site-form";
import { deleteRelatedSiteAction } from "@/lib/actions/content.actions";
import { requireAdminItem } from "@/lib/auth/guard";
import * as settingsRepository from "@/lib/repositories/settings.repository";

export const metadata = { title: "관련 사이트 수정" };

export default function EditRelatedSitePage(props: PageProps<"/admin/related-sites/[id]">) {
  return (
    <AdminSuspense>
      <Content {...props} />
    </AdminSuspense>
  );
}

async function Content({ params }: PageProps<"/admin/related-sites/[id]">) {
  const site = await requireAdminItem(params, settingsRepository.findRelatedSite);
  return (
    <>
      <AdminEditHeader
        title="관련 사이트 수정"
        deleteAction={deleteRelatedSiteAction.bind(null, site.id)}
        confirmMessage={`${site.name}을(를) 관련 사이트에서 삭제하시겠습니까?`}
      />
      <RelatedSiteForm site={site} />
    </>
  );
}
