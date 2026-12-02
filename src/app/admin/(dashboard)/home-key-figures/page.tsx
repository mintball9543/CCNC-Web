import Link from "next/link";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { AdminSuspense } from "@/components/admin/admin-suspense";
import { HomeKeyFiguresForm } from "@/components/admin/home-key-figures-form";
import { requireAdmin } from "@/lib/auth/guard";
import { SYSTEM_CHART_SLUGS, type SystemChartSlug } from "@/lib/config/charts";
import { carbonPlan, chungnamDirectLatest } from "@/lib/content/home-carbon";
import { autoKeyFigures, normalizeHomeKeyFigures } from "@/lib/content/home-key-figures";
import { systemChartDefault } from "@/lib/content/system-charts";
import * as settingsRepository from "@/lib/repositories/settings.repository";

export const metadata = { title: "메인 핵심 수치" };

export default function HomeKeyFiguresPage() {
  return (
    <>
      <AdminPageHeader
        title="메인 핵심 수치"
        description={
          <>
            메인 &lsquo;데이터로 보는 충남 탄소중립&rsquo; 도표 위 네모 상자의 제목·값·설명을
            고칩니다. 값·단위를 비워 두면{" "}
            <Link href="/admin/charts" className="font-semibold text-primary underline">
              도표 관리
            </Link>{" "}
            자료에서 자동으로 계산합니다. 저장하면 바로 반영됩니다.
          </>
        }
      />
      <AdminSuspense>
        <Content />
      </AdminSuspense>
    </>
  );
}

const chart = async (slug: SystemChartSlug) =>
  (await settingsRepository.findChartBySlug(slug)) ?? systemChartDefault(slug);

async function Content() {
  await requireAdmin();
  const [saved, data, targets, directIndirect] = await Promise.all([
    settingsRepository.findHomeKeyFigures(),
    chart(SYSTEM_CHART_SLUGS.chungnamTotal),
    chart(SYSTEM_CHART_SLUGS.chungnamTargets),
    chart(SYSTEM_CHART_SLUGS.chungnamDirectIndirect),
  ]);
  const plan = carbonPlan(targets);
  return (
    <HomeKeyFiguresForm
      settings={normalizeHomeKeyFigures(saved)}
      auto={autoKeyFigures({
        data,
        plan,
        direct: chungnamDirectLatest(directIndirect),
        directUnit: directIndirect.unit,
      })}
      baseYear={plan.baseYear}
    />
  );
}
