import type { CSSProperties } from "react";
import Link from "next/link";
import { ArrowRight, Leaf } from "lucide-react";
import { CountUp } from "@/components/motion/count-up";
import { SourceLink } from "@/components/content/source-link";
import { Container } from "@/components/ui/container";
import type { StaticChart } from "@/lib/content/carbon-info";
import { type CarbonPlan, chungnamPathway, chungnamSectorShares } from "@/lib/content/home-carbon";
import type { ResolvedKeyFigure } from "@/lib/content/home-key-figures";
import { cn } from "@/lib/utils/cn";

/** 증감률: +1.2% / −6.4% */
const fmtChange = (v: number) => `${v > 0 ? "+" : v < 0 ? "−" : ""}${fmt(Math.abs(v))}%`;

const fmt = (v: number) =>
  v.toLocaleString("ko-KR", { minimumFractionDigits: 1, maximumFractionDigits: 1 });

/** 상자 개수에 맞춘 큰 화면 열 수 */
const FIGURE_COLS: Record<number, string> = {
  1: "lg:grid-cols-1",
  2: "lg:grid-cols-2",
  3: "lg:grid-cols-3",
  4: "lg:grid-cols-4",
  5: "lg:grid-cols-5",
};

/**
 * 메인 '데이터로 보는 충남 탄소중립' — 배출 실적·감축 목표·부문별 비중.
 * 수치는 관리자 > 도표 관리 '충청남도 부문별 총배출량'·'충청남도 탄소중립 목표'에서 계산하고,
 * 도표 위 핵심 수치 상자의 문구·값은 관리자 > 메인 핵심 수치에서 고친다.
 */
export function CarbonDataSection({
  data,
  plan,
  figures,
  footnote,
  links,
}: {
  /** 충청남도 부문별 총배출량 (연도별 행, 마지막 행이 최신) */
  data: StaticChart;
  /** 기준연도·감축 목표·탄소중립 연도 */
  plan: CarbonPlan;
  /** 도표 위 핵심 수치 상자 (관리자 > 메인 핵심 수치) */
  figures: ResolvedKeyFigure[];
  /** 상자 아래 설명 문장 (비우면 숨김) */
  footnote: string;
  /** 관리자가 숨기지 않은 충남 탄소중립 메뉴 링크 */
  links: { href: string; label: string }[];
}) {
  if (data.rows.length === 0) return null;
  const unit = data.unit;
  const source = { label: data.source ?? "", url: data.sourceUrl ?? null };
  const pathway = chungnamPathway(data, plan);
  const { year, sectors } = chungnamSectorShares(data);
  const localShare =
    Math.round(sectors.filter((s) => s.local).reduce((a, s) => a + s.share, 0) * 10) / 10;

  return (
    <section aria-labelledby="carbon-data-heading" className="bg-muted/50 py-16">
      <Container>
        <p className="text-sm font-semibold text-primary">충남 탄소중립</p>
        <h2 id="carbon-data-heading" className="mt-1 text-2xl font-bold">
          데이터로 보는 충남 탄소중립
        </h2>
        <p className="mt-2 text-muted-foreground">
          충청남도는{" "}
          {plan.targets.length > 0 &&
            `${plan.baseYear}년 대비 ${plan.targets
              .map((t) => `${t.year}년까지 도 관리 부문 온실가스 ${t.rate}% 감축`)
              .join(", ")}, `}
          {plan.netZeroYear}년 탄소중립을 목표로 합니다.
        </p>

        {figures.length > 0 && (
          <dl className={cn("mt-8 grid gap-4 sm:grid-cols-2", FIGURE_COLS[figures.length])}>
            {figures.map((f, i) => (
              <KeyFigure
                key={f.key}
                index={i}
                label={f.label}
                value={f.value}
                unit={f.unit}
                note={f.note || undefined}
                accent={f.accent}
              />
            ))}
          </dl>
        )}

        {footnote && (
          <p className="mt-3 text-xs whitespace-pre-line text-muted-foreground">{footnote}</p>
        )}

        <div className="mt-6 grid gap-6 lg:grid-cols-5">
          <PathwayCard pathway={pathway} plan={plan} unit={unit} source={source} />
          <SectorCard
            year={year}
            sectors={sectors}
            localShare={localShare}
            unit={unit}
            source={source}
          />
        </div>

        {links.length > 0 && (
          <ul className="mt-6 flex flex-wrap gap-3">
            {links.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="group inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-4 py-2 text-sm font-semibold transition hover:border-primary hover:text-primary"
                >
                  {link.label}
                  <ArrowRight
                    className="size-4 transition group-hover:translate-x-0.5"
                    aria-hidden
                  />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </Container>
    </section>
  );
}

function KeyFigure({
  label,
  value,
  unit,
  note,
  accent = false,
  index,
}: {
  /** 순서 — 상자가 차례로 나타나도록 */
  index: number;
  label: string;
  value: string;
  unit: string;
  /** 산정 기준 등 짧은 설명 */
  note?: string;
  accent?: boolean;
}) {
  return (
    <div
      data-reveal
      style={{ "--reveal-delay": `${index * 90}ms` } as CSSProperties}
      className={cn(
        "rounded-2xl border p-5",
        accent ? "border-primary bg-primary-soft" : "border-border bg-card",
      )}
    >
      <dt className="text-sm text-muted-foreground">{label}</dt>
      <dd className="mt-1">
        {/* 연도(예: 2045년)는 0부터 세면 어색하므로 그대로 둔다 */}
        {unit === "년" ? (
          <span className={cn("text-3xl font-bold tabular-nums", accent && "text-primary")}>
            {value}
          </span>
        ) : (
          <CountUp
            value={value}
            className={cn("text-3xl font-bold tabular-nums", accent && "text-primary")}
          />
        )}
        <span className="ml-1 text-sm font-semibold">{unit}</span>
      </dd>
      {note && <dd className="mt-1 text-xs text-muted-foreground">{note}</dd>}
    </div>
  );
}

const BAR_AREA = "h-48 sm:h-56";

function PathwayCard({
  pathway,
  plan,
  unit,
  source,
}: {
  pathway: ReturnType<typeof chungnamPathway>;
  plan: CarbonPlan;
  unit: string;
  source: { label: string; url: string | null };
}) {
  const max = Math.max(...pathway.map((p) => p.value));
  // 실적 차이가 잘 보이도록 세로축을 0이 아닌 값부터 시작한다.
  // 2030 목표 막대도 보이도록 0보다 큰 값 중 가장 작은 값보다 1 작은 정수에서 자른다 (축 생략 표시).
  const positives = pathway.map((p) => p.value).filter((v) => v > 0);
  const floor = positives.length > 0 ? Math.max(0, Math.floor(Math.min(...positives)) - 1) : 0;
  const barHeight = (v: number) => `${Math.max(((v - floor) / (max - floor || 1)) * 100, 2)}%`;
  const baseValue = pathway.find((p) => p.kind === "actual" && p.year === plan.baseYear)?.value;
  const firstPlanIdx = pathway.findIndex((p) => p.kind !== "actual");
  // 등장 순서: 실적 막대가 왼쪽부터 차례로 자라고, 목표·탄소중립은 그 뒤에 하나씩 나타난다
  const actualCount = firstPlanIdx < 0 ? pathway.length : firstPlanIdx;
  const delayOf = (i: number) =>
    i < actualCount ? 250 + i * 90 : 250 + actualCount * 90 + 300 + (i - actualCount) * 350;

  return (
    <figure
      data-reveal
      className="rounded-2xl border border-border bg-card p-5 sm:p-6 lg:col-span-3"
    >
      <figcaption>
        <h3 className="text-lg font-bold">{plan.netZeroYear} 탄소중립까지의 감축 경로</h3>
        <p className="mt-1 text-sm text-muted-foreground">
          도 관리 부문(건물·수송·농축수산·폐기물) 배출 실적과 기본계획 목표 · 단위: {unit}
        </p>
      </figcaption>

      <ul className="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground" aria-hidden>
        <li className="flex items-center gap-1.5">
          <span className="size-3 rounded-sm bg-[var(--series-2)]" />
          배출 실적
        </li>
        <li className="flex items-center gap-1.5">
          <span className="size-3 rounded-sm border-2 border-dashed border-primary bg-primary-soft" />
          감축 목표
        </li>
        {floor > 0 && (
          <li className="flex items-center gap-1.5">
            <span className="font-bold text-foreground">≈</span>
            세로축 {floor}부터 (일부 생략)
          </li>
        )}
      </ul>

      <ol className="mt-4 flex gap-1.5 sm:gap-3">
        {pathway.map((p, i) => {
          const isBase = p.year === plan.baseYear;
          // 기준연도 대비 증감률 (실적만) — 막대 높이 차이가 작아도 변화를 숫자로 보이도록
          const change =
            p.kind === "actual" && !isBase && baseValue
              ? Math.round(((p.value - baseValue) / baseValue) * 1000) / 10
              : null;
          const label =
            p.kind === "actual"
              ? `${p.year}년 실적 ${fmt(p.value)} ${unit}${change !== null ? ` (${plan.baseYear}년 대비 ${fmtChange(change)})` : ""}`
              : p.kind === "target"
                ? `${p.year}년 목표 ${fmt(p.value)} ${unit} (${plan.baseYear}년 대비 ${p.rate}% 감축)`
                : `${p.year}년 목표 순배출량 0 (탄소중립)`;
          const delay = { "--reveal-delay": `${delayOf(i)}ms` } as CSSProperties;
          // 막대 위 값은 막대가 거의 다 자란 뒤 나타난다
          const labelDelay = {
            "--reveal-delay": `${delayOf(i) + (p.kind === "actual" ? 450 : 0)}ms`,
          } as CSSProperties;
          return (
            <li
              key={p.year}
              className={cn(
                "flex min-w-0 flex-1 flex-col items-center",
                i === firstPlanIdx && "border-l border-dashed border-border pl-1.5 sm:pl-3",
              )}
            >
              <span className="sr-only">{label}</span>
              <div
                className={cn("flex w-full flex-col items-center justify-end", BAR_AREA)}
                aria-hidden
              >
                {p.kind === "target" && (
                  <span
                    style={delay}
                    className="reveal-fade mb-1 rounded-full bg-primary px-1.5 py-0.5 text-[10px] font-bold whitespace-nowrap text-primary-foreground sm:text-[11px]"
                  >
                    −{p.rate}%
                  </span>
                )}
                {p.kind === "netZero" ? (
                  <span style={delay} className="reveal-fade flex w-full flex-col items-center">
                    <Leaf className="mb-1 size-5 text-primary" />
                    <span className="text-xs font-bold text-primary sm:text-sm">0</span>
                    <span className="mt-1 h-1 w-full max-w-10 rounded-full bg-primary" />
                  </span>
                ) : (
                  <>
                    <span
                      style={labelDelay}
                      className={cn(
                        "reveal-fade mb-1 text-[11px] font-semibold tabular-nums sm:text-xs",
                        p.kind === "target" && "text-primary",
                      )}
                    >
                      {fmt(p.value)}
                    </span>
                    <span
                      className={cn(
                        "reveal-grow-y w-full max-w-10 rounded-t-md",
                        p.kind === "actual"
                          ? cn("bg-[var(--series-2)]", !isBase && "opacity-60")
                          : "border-2 border-b-0 border-dashed border-primary bg-primary-soft",
                      )}
                      style={{ ...delay, height: barHeight(p.value) }}
                    />
                  </>
                )}
              </div>
              <span
                className="mt-2 w-full border-t border-border pt-1.5 text-center text-[11px] text-muted-foreground tabular-nums sm:text-xs"
                aria-hidden
              >
                {p.year}
                {isBase && <span className="block font-semibold text-foreground">기준</span>}
                {change !== null && (
                  <span
                    className={cn(
                      "block text-[10px] font-semibold tracking-tight whitespace-nowrap sm:text-[11px]",
                      change < 0 ? "text-primary" : "text-foreground",
                    )}
                  >
                    {fmtChange(change)}
                  </span>
                )}
                {p.kind === "target" && (
                  <span className="block font-semibold text-primary">목표</span>
                )}
                {p.kind === "netZero" && (
                  <span className="block text-[10px] font-semibold whitespace-nowrap text-primary sm:text-xs">
                    탄소중립
                  </span>
                )}
              </span>
            </li>
          );
        })}
      </ol>

      <p className="mt-4 text-xs text-muted-foreground">
        {plan.targets.length > 0 &&
          `${plan.targets.map((t) => `${t.year}년`).join("·")} 값은 ${plan.baseYear}년 도 관리 부문 배출량에 기본계획 감축률 ${plan.targets
            .map((t) => `${t.rate}%`)
            .join("·")}를 적용해 계산한 값입니다. `}
        {plan.netZeroYear}년은 순배출량(배출량 − 흡수·제거량) 0을 뜻합니다. 연도 아래 % 는{" "}
        {plan.baseYear}년 대비 증감률이며, 차이가 잘 보이도록 세로축 아래쪽을 생략했습니다.
      </p>
      <dl className="mt-3 space-y-1 rounded-xl bg-muted/60 p-3 text-xs text-muted-foreground">
        <div>
          <dt className="inline font-semibold text-foreground">산정 기준</dt>{" "}
          <dd className="inline">
            지역 온실가스 인벤토리(2006 IPCC 지침)에서 건물(가정·상업·공공·농림어업 연료)·수송·
            농축산·폐기물 배출에 각 부문의 전력·열 사용(간접) 배출을 더한 값입니다. 기본계획은 이전
            지침의 2022년 인벤토리를 써서 2018년 값이 17.8로 조금 다르며, 같은 기준끼리 비교하도록
            감축률만 기본계획 값을 적용했습니다.
          </dd>
        </div>
        <div>
          <dt className="inline font-semibold text-foreground">자료</dt>{" "}
          <dd className="inline">
            <SourceLink {...source} /> · 감축률:{" "}
            <SourceLink label={plan.source} url={plan.sourceUrl} />
          </dd>
        </div>
      </dl>
    </figure>
  );
}

function SectorCard({
  year,
  sectors,
  localShare,
  unit,
  source,
}: {
  year: string;
  sectors: ReturnType<typeof chungnamSectorShares>["sectors"];
  localShare: number;
  unit: string;
  source: { label: string; url: string | null };
}) {
  return (
    <figure
      data-reveal
      className="flex flex-col rounded-2xl border border-border bg-card p-5 sm:p-6 lg:col-span-2"
    >
      <figcaption>
        <h3 className="text-lg font-bold">부문별 배출 비중 ({year}년)</h3>
        <p className="mt-1 text-sm text-muted-foreground">
          총배출량(흡수원 제외) 중 각 부문이 차지하는 비율
        </p>
      </figcaption>

      <ul className="mt-5 space-y-4">
        {sectors.map((s, i) => (
          <li key={s.sector}>
            <div className="flex items-baseline justify-between gap-2 text-sm">
              <span className="font-semibold">
                {s.sector}
                {!s.local && (
                  <span className="ml-1.5 text-xs font-normal text-muted-foreground">
                    지자체 관리권한 외
                  </span>
                )}
              </span>
              <span className="tabular-nums">
                <span className="font-bold">{fmt(s.share)}%</span>
                <span className="ml-1.5 text-xs text-muted-foreground">
                  {fmt(s.value)} {unit}
                </span>
              </span>
            </div>
            <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-muted" aria-hidden>
              <div
                className={cn(
                  "reveal-grow-x h-full rounded-full",
                  s.local ? "bg-primary" : "bg-[var(--series-2)]",
                )}
                style={
                  {
                    width: `${Math.max(s.share, 1)}%`,
                    "--reveal-delay": `${250 + i * 90}ms`,
                  } as CSSProperties
                }
              />
            </div>
          </li>
        ))}
      </ul>

      <p className="mt-5 rounded-xl bg-primary-soft p-3 text-sm">
        {sectors
          .filter((s) => s.local)
          .map((s) => s.sector)
          .join("·")}{" "}
        등 <strong>지자체 관리권한 부문</strong>이 총배출량의{" "}
        <strong className="text-primary">{fmt(localShare)}%</strong>를 차지합니다.
      </p>
      <p className="mt-auto pt-4 text-xs text-muted-foreground">
        자료: <SourceLink {...source} />
      </p>
    </figure>
  );
}
