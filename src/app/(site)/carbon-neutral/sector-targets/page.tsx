import { InfoTable } from "@/components/content/info-table";
import { SourceLink } from "@/components/content/source-link";
import { Tabs } from "@/components/ui/tabs";
import {
  SECTOR_INDICATOR_HEAD,
  SECTOR_INTRO_NOTE,
  SECTOR_RECENT_STATUS,
  SECTOR_SOURCE,
  SECTOR_SOURCE_URL,
  SECTOR_TARGETS,
  sectorTaskSummary,
  type SectorRecentStatus,
  type SectorTarget,
} from "@/lib/content/carbon-info";
import { SYSTEM_CHART_SLUGS } from "@/lib/config/charts";
import { sectorEmissionView, type SectorEmissionView } from "@/lib/content/sector-emissions";
import type { StaticChart } from "@/lib/content/carbon-info";
import { getSystemChart } from "@/lib/queries/site";
import { navMetadata } from "@/lib/seo";

export const metadata = navMetadata("/carbon-neutral/sector-targets");

function DirectionList({ title, items }: { title: string; items: string[] }) {
  return (
    <div className="rounded-2xl border border-border p-5">
      <p className="mb-2 font-bold text-primary">{title}</p>
      <ul className="space-y-1.5">
        {items.map((item) => (
          <li key={item} className="relative pl-4 leading-relaxed">
            <span
              className="absolute top-[0.7em] left-0 size-1.5 rounded-full bg-primary/60"
              aria-hidden
            />
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}

function RecentStatus({
  id,
  heading,
  status,
}: {
  id: string;
  heading: string;
  status: SectorRecentStatus | SectorEmissionView;
}) {
  return (
    <section aria-labelledby={id}>
      <h3 id={id} className="mb-3 text-lg font-bold">
        {heading}{" "}
        <span className="ml-1 text-base font-medium text-muted-foreground">{status.title}</span>
      </h3>
      <div className="grid gap-4 sm:grid-cols-3">
        {status.items.map((item) => (
          <div key={item.label} className="rounded-2xl border border-border p-5">
            <p className="text-sm text-muted-foreground">{item.label}</p>
            <p className="mt-1 text-2xl font-bold text-primary">{item.value}</p>
            {item.detail && <p className="mt-1 text-sm text-muted-foreground">{item.detail}</p>}
          </div>
        ))}
      </div>
      {status.note && <p className="mt-3 text-sm leading-relaxed">{status.note}</p>}
      <ul className="mt-2 space-y-0.5 text-xs text-muted-foreground">
        {status.sources.map((src) => (
          <li key={src.url}>
            자료:{" "}
            <a
              href={src.url}
              target="_blank"
              rel="noopener noreferrer"
              className="underline underline-offset-2 hover:text-primary"
            >
              {src.label}
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}

function SectorPanel({ sector, total }: { sector: SectorTarget; total: StaticChart }) {
  const recent = SECTOR_RECENT_STATUS[sector.key];
  const emission = sectorEmissionView(sector.key, total);
  return (
    <div className="space-y-10">
      <div className="rounded-2xl bg-ci-navy px-6 py-7 text-white">
        <p className="text-sm opacity-80">{sector.label} 부문</p>
        <p className="mt-1 text-xl font-bold sm:text-2xl">{sector.slogan}</p>
      </div>

      {emission && (
        <RecentStatus id={`${sector.key}-emission`} heading="배출량과 목표" status={emission} />
      )}

      {recent && (
        <RecentStatus id={`${sector.key}-recent`} heading="최근 추진 현황" status={recent} />
      )}

      <section aria-labelledby={`${sector.key}-direction`}>
        <h3 id={`${sector.key}-direction`} className="mb-3 text-lg font-bold">
          추진방향
        </h3>
        <div className="grid gap-4 md:grid-cols-2">
          <DirectionList title="단기" items={sector.shortTerm} />
          <DirectionList title="중·장기" items={sector.longTerm} />
        </div>
      </section>

      <section aria-labelledby={`${sector.key}-indicators`}>
        <h3 id={`${sector.key}-indicators`} className="mb-3 text-lg font-bold">
          주요지표(안)
        </h3>
        <InfoTable
          table={{
            caption: `${sector.label} 부문 주요지표(안)`,
            head: SECTOR_INDICATOR_HEAD,
            rows: sector.indicators,
            minWidth: "min-w-[760px]",
          }}
        />
      </section>

      <section aria-labelledby={`${sector.key}-tasks`}>
        <h3 id={`${sector.key}-tasks`} className="mb-3 text-lg font-bold">
          과제 및 세부사업{" "}
          <span className="ml-1 text-base font-medium text-primary">
            {sectorTaskSummary(sector)}
          </span>
        </h3>
        <ol className="space-y-4">
          {sector.tasks.map((task, i) => (
            <li key={task.title} className="rounded-2xl border border-border p-5">
              <p className="flex items-baseline gap-2 font-bold">
                <span className="font-mono text-sm text-primary">과제 {i + 1}</span>
                {task.title}
              </p>
              <ul className="mt-3 grid gap-x-6 gap-y-1.5 border-t border-border pt-3 sm:grid-cols-2">
                {task.projects.map((p) => (
                  <li key={p} className="relative pl-4 text-sm leading-relaxed">
                    <span
                      className="absolute top-[0.65em] left-0 size-1.5 rounded-full bg-primary/60"
                      aria-hidden
                    />
                    {p}
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ol>
      </section>
      <p className="text-xs text-muted-foreground">
        자료: <SourceLink label={SECTOR_SOURCE} url={SECTOR_SOURCE_URL} />
      </p>
    </div>
  );
}

/** 부문별 감축목표 — 기존 8개 페이지를 한 페이지 탭으로 통합 */
export default async function Page() {
  // 최근 배출량은 관리자 > 도표 관리 '충청남도 부문별 총배출량'에서 수정한다
  const total = await getSystemChart(SYSTEM_CHART_SLUGS.chungnamTotal);
  return (
    <div className="space-y-6">
      <p className="rounded-2xl bg-muted px-5 py-4 text-sm leading-relaxed">{SECTOR_INTRO_NOTE}</p>
      <Tabs
        label="부문 선택"
        floating={{ heading: "부문 바로가기", buttonLabel: "부문" }}
        tabs={SECTOR_TARGETS.map((sector) => ({
          id: sector.key,
          label: sector.label,
          content: <SectorPanel sector={sector} total={total} />,
        }))}
      />
    </div>
  );
}
