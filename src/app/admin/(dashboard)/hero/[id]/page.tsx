import { AdminEditHeader } from "@/components/admin/admin-edit-header";
import { AdminSuspense } from "@/components/admin/admin-suspense";
import { HeroSlideForm } from "@/components/admin/hero-slide-form";
import { deleteHeroSlideAction } from "@/lib/actions/content.actions";
import { requireAdminItem } from "@/lib/auth/guard";
import * as postRepository from "@/lib/repositories/post.repository";
import * as settingsRepository from "@/lib/repositories/settings.repository";

export const metadata = { title: "사진 수정" };

export default function EditHeroPage(props: PageProps<"/admin/hero/[id]">) {
  return (
    <AdminSuspense>
      <Content {...props} />
    </AdminSuspense>
  );
}

async function Content({ params }: PageProps<"/admin/hero/[id]">) {
  const slide = await requireAdminItem(params, settingsRepository.findHeroSlide);
  return (
    <>
      <AdminEditHeader
        title="메인 상단 대표 사진 수정"
        deleteAction={deleteHeroSlideAction.bind(null, slide.id)}
        confirmMessage="이 사진을 메인 상단에서 삭제하시겠습니까?"
      />
      <HeroSlideForm slide={slide} galleryPosts={await postRepository.listGalleryPicks()} />
    </>
  );
}
