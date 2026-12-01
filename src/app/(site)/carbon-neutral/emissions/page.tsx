import { StaticChartCard } from "@/components/charts/static-chart-card";
import { InfoTable } from "@/components/content/info-table";
import { PageToc } from "@/components/content/page-toc";
import { MenuLink } from "@/components/layout/menu-link";
import {
  CHUNGNAM_EMISSION_DEFINITIONS,
  CHUNGNAM_TOTAL_FOOTNOTES,
  CHUNGNAM_TOTAL_NOTES,
} from "@/lib/content/carbon-info";
import { CHUNGNAM_EMISSION_PROFILE, projectHref } from "@/lib/content/center-plan";
import {
  chungnamLocalChart,
  chungnamTotalChart,
  chungnamTotalTable,
  localOutlookTable,
} from "@/lib/content/emission-views";
import { CHUNGNAM_SOURCE_SECTOR_CHART, nationalSectorShare } from "@/lib/content/sector-emissions";
import { SYSTEM_CHART_SLUGS } from "@/lib/config/charts";
import { getSystemChart } from "@/lib/queries/site";
import { navMetadata } from "@/lib/seo";

export const metadata = navMetadata("/carbon-neutral/emissions");

/** 목차 항목 — id 는 각 구역(section)의 id 와 같다 */
const SECTIONS = [
  { id: "profile", title: "충남의 배출 특성" },
  { id: "status", title: "온실가스 배출 현황" },
  { id: "total", title: "총배출량 현황" },
  { id: "source", title: "배출원별 직접배출량 (발전·산업 포함)" },
  { id: "local", title: "지자체 관리권한 부문별 배출량" },
  { id: "outlook", title: "부문별 배출량 전망" },
] as const;

export default async function Page() {
  // 표·도표 수치는 관리자 > 도표 관리 '홈페이지에 고정된 도표·자료'에서 수정한다
  const [total, directIndirect, outlook] = await Promise.all([
    getSystemChart(SYSTEM_CHART_SLUGS.chungnamTotal),
    getSystemChart(SYSTEM_CHART_SLUGS.chungnamDirectIndirect),
    getSystemChart(SYSTEM_CHART_SLUGS.chungnamLocalOutlook),
  ]);
  const share = nationalSectorShare();
  const pct = (v: number) => `${(v * 100).toFixed(1)}%`;
  return (
    <div className="space-y-10">
      <PageToc items={SECTIONS} inlineGridClassName="sm:grid-cols-2 lg:grid-cols-3" />

      <section id="profile" aria-labelledby="profile-heading" className="scroll-mt-28">
        <h2 id="profile-heading" className="mb-3 text-xl font-bold">
          충남의 배출 특성
        </h2>
        <p className="leading-relaxed">{CHUNGNAM_EMISSION_PROFILE.summary}</p>
        <ul className="mt-5 grid gap-4 md:grid-cols-3">
          {CHUNGNAM_EMISSION_PROFILE.regions.map((r) => (
            <li key={r.title} className="rounded-2xl border border-border p-5">
              <p className="font-bold">{r.title}</p>
              <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                {r.description}
              </p>
            </li>
          ))}
        </ul>
        <p className="mt-4 text-sm text-muted-foreground">
          센터는 이러한 지역 유형별 특성을 반영한{" "}
          <MenuLink
            href={projectHref({ field: "information", code: "2-2" })}
            className="text-primary underline underline-offset-2"
          >
            충남형 온실가스 인벤토리
          </MenuLink>{" "}
          설계 방향을 검토하고 있습니다.
        </p>
      </section>
      <section id="status" aria-labelledby="status-heading" className="scroll-mt-28 space-y-5">
        <h2 id="status-heading" className="text-xl font-bold">
          충청남도 온실가스 배출 현황
        </h2>
        <dl className="grid gap-3 sm:grid-cols-2">
          {CHUNGNAM_EMISSION_DEFINITIONS.map((d) => (
            <div key={d.term} className="rounded-2xl border border-border p-5">
              <dt className="font-bold text-primary">{d.term}</dt>
              <dd className="mt-1 text-muted-foreground">{d.description}</dd>
            </div>
          ))}
        </dl>
        <StaticChartCard chart={directIndirect} />
      </section>

      <section id="total" aria-labelledby="total-heading" className="scroll-mt-28 space-y-5">
        <h2 id="total-heading" className="text-xl font-bold">
          충청남도 온실가스 총배출량 현황
        </h2>
        <ul className="space-y-2">
          {CHUNGNAM_TOTAL_NOTES.map((n) => (
            <li key={n} className="relative pl-4 leading-relaxed">
              <span
                className="absolute top-[0.7em] left-0 size-1.5 rounded-full bg-primary/60"
                aria-hidden
              />
              {n}
            </li>
          ))}
        </ul>
        <div className="space-y-1 rounded-xl bg-muted/60 p-4 text-sm leading-relaxed text-muted-foreground">
          {CHUNGNAM_TOTAL_FOOTNOTES.map((n) => (
            <p key={n}>{n}</p>
          ))}
        </div>
        <InfoTable table={chungnamTotalTable(total)} />
        <StaticChartCard chart={chungnamTotalChart(total)} />
      </section>

      <section id="source" aria-labelledby="source-heading" className="scroll-mt-28 space-y-5">
        <h2 id="source-heading" className="text-xl font-bold">
          배출원별 직접배출량 (발전·산업 포함)
        </h2>
        <p className="leading-relaxed">
          {share.year}년 충남 직접배출량 {share.total.toFixed(1)}백만 tCO₂eq 가운데 석탄화력 등
          발전·열 생산(전환)이 {pct(share.transition)}, 철강·석유화학 등 산업이{" "}
          {pct(share.industry)}로, 두 부문이 {pct(share.both)}를 차지합니다. 두 부문은 국가가
          관리하는 부문이라 아래 지자체 관리권한 배출량에는 들어가지 않습니다.
        </p>
        <StaticChartCard chart={CHUNGNAM_SOURCE_SECTOR_CHART} />
      </section>

      <section id="local" aria-labelledby="local-heading" className="scroll-mt-28 space-y-5">
        <h2 id="local-heading" className="text-xl font-bold">
          지자체 관리권한 부문별 배출량
        </h2>
        <p className="leading-relaxed">
          도와 시·군이 직접 관리할 수 있는 건물·수송·농축산·폐기물 부문만 모은 배출량으로, 충남
          기본계획의 도 관리 부문 감축목표가 이 범위를 기준으로 합니다. 발전·산업을 포함한 전체
          배출은 위 배출원별 직접배출량을 참고하세요.
        </p>
        <StaticChartCard chart={chungnamLocalChart(total)} />
      </section>

      <section id="outlook" aria-labelledby="outlook-heading" className="scroll-mt-28 space-y-5">
        <h2 id="outlook-heading" className="text-xl font-bold">
          지자체 관리권한 부문별 배출량 전망
        </h2>
        {outlook.description && <p className="text-lg font-semibold">{outlook.description}</p>}
        <InfoTable table={localOutlookTable(outlook)} />
      </section>
    </div>
  );
}
