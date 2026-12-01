/**
 * 메인 '데이터로 보는 충남 탄소중립'·2045 비전 목표 데이터.
 * 수치는 관리자 > 도표 관리 '충청남도 부문별 총배출량'·'충청남도 탄소중립 목표'
 * (처음 값은 carbon-info.ts 의 공식 자료)에서 계산한다. 여기에 새 수치를 직접 적지 않는다.
 */
import type { StaticChart } from "./carbon-info";
import { totalOf } from "./emission-views";

const round1 = (v: number) => Math.round(v * 10) / 10;

/* ───────────── 감축 목표 (기준연도 0 · 중간 목표 · 탄소중립 100) ───────────── */

export interface CarbonPlan {
  /** 기준연도 (예: "2018") */
  baseYear: string;
  /** 중간 감축 목표 (예: 2030년 43%) */
  targets: { year: string; rate: number }[];
  /** 탄소중립(순배출 0) 연도 */
  netZeroYear: string;
  source: string;
}

export function carbonPlan(data: StaticChart): CarbonPlan {
  const rows = data.rows.map((r) => ({ year: r.label, rate: r.values[0] ?? 0 }));
  const base = rows.find((r) => r.rate === 0) ?? rows[0];
  const netZero = rows.findLast((r) => r.rate >= 100) ?? rows[rows.length - 1];
  return {
    baseYear: base?.year ?? "",
    targets: rows.filter((r) => r.rate > 0 && r.rate < 100),
    netZeroYear: netZero?.year ?? "",
    source: data.source ?? "",
  };
}

/** "2018년 온실가스 배출량 대비 2030년까지 43% 감축, 2045년 탄소중립 실현" */
export function carbonPlanGoal(plan: CarbonPlan): string {
  const targets = plan.targets.map((t) => `${t.year}년까지 ${t.rate}% 감축`).join(", ");
  return [
    targets && `${plan.baseYear}년 온실가스 배출량 대비 ${targets}`,
    `${plan.netZeroYear}년 탄소중립 실현`,
  ]
    .filter(Boolean)
    .join(", ");
}

/** 2045 비전 이정표: 기준연도 → 중간 목표 → 탄소중립 */
export function carbonPlanMilestones(plan: CarbonPlan): { year: string; label: string }[] {
  return [
    { year: plan.baseYear, label: "기준연도 배출량" },
    ...plan.targets.map((t) => ({ year: t.year, label: `${t.rate}% 감축` })),
    { year: plan.netZeroYear, label: "탄소중립 실현" },
  ];
}

/* ───────────── 배출 실적 ───────────── */

/** 연도별 총배출량(흡수원 제외) — '총계' 열(공식 값)을 그대로 쓴다 */
export function chungnamTotals(data: StaticChart): { year: string; total: number }[] {
  return data.rows.map((r) => ({ year: r.label, total: totalOf(r) }));
}

export type PathwayKind = "actual" | "target" | "netZero";

export interface PathwayPoint {
  year: string;
  value: number;
  kind: PathwayKind;
  /** 목표 감축률 (%) */
  rate?: number;
}

/**
 * 감축 경로 — 기본계획의 감축 목표는 도 관리대상(지자체 관리권한: 건물·수송·농축수산·폐기물)
 * 배출량 기준이다 (기본계획 2024.4, 153쪽·217~218쪽 표 5-1: 2018년 17,841.6천 톤 → 2030년 43.1% 감축).
 * 관리자 '지자체 관리권한 부문 배출량 실적과 전망'의 연도 행(전망 제외)을 실적으로,
 * 기준연도 실적 × (1 − 감축률)을 중간 목표로, 탄소중립 연도를 순배출 0으로 그린다.
 * 천 톤 단위 자료는 백만 톤으로 바꾼다.
 */
export function chungnamPathway(
  local: StaticChart,
  plan: CarbonPlan,
): { unit: string; points: PathwayPoint[] } {
  const thousand = local.unit.includes("천");
  const unit = thousand ? local.unit.replace("천", "백만") : local.unit;
  const toUnit = (v: number) => round1(thousand ? v / 1000 : v);
  const actual = local.rows
    .filter((r) => /^\d{4}$/.test(r.label.trim()))
    .map((r) => ({ year: r.label.trim(), raw: r.values[0] }))
    .filter(
      (r): r is { year: string; raw: number } =>
        typeof r.raw === "number" && Number.isFinite(r.raw),
    );
  const base = actual.find((a) => a.year === plan.baseYear);
  return {
    unit,
    points: [
      ...actual.map((a) => ({ year: a.year, value: toUnit(a.raw), kind: "actual" as const })),
      // 기준연도 실적이 없으면 목표값을 계산할 수 없으므로 뺀다
      ...(base
        ? plan.targets.map((t) => ({
            year: t.year,
            value: toUnit(base.raw * (1 - t.rate / 100)),
            kind: "target" as const,
            rate: t.rate,
          }))
        : []),
      { year: plan.netZeroYear, value: 0, kind: "netZero" as const },
    ],
  };
}

export interface SectorShare {
  sector: string;
  value: number;
  /** 비중 (%, 소수 첫째 자리) */
  share: number;
  /** 지자체 관리권한(비산업) 부문 여부 */
  local: boolean;
}

/** 최신 연도(마지막 행) 부문별 배출 비중 */
export function chungnamSectorShares(data: StaticChart): {
  year: string;
  total: number;
  sectors: SectorShare[];
} {
  const latest = data.rows[data.rows.length - 1];
  if (!latest) return { year: "", total: 0, sectors: [] };
  const total = totalOf(latest);
  return {
    year: latest.label,
    total,
    sectors: data.series.slice(0, 5).map((sector, i) => {
      const value = latest.values[i] ?? 0;
      return {
        sector,
        value,
        share: total ? round1((value / total) * 100) : 0,
        local: i > 0,
      };
    }),
  };
}

/**
 * 최신 연도 직접배출량(발전 포함) — 관리자 '충청남도 직접·간접 배출량'의 마지막 행 첫 열.
 * 메인의 '총배출량'은 기본계획 산정 기준(발전 제외·전력 사용 포함)이라 지역 인벤토리의
 * 직접배출량보다 작다. 둘을 나란히 보여 주어 국가 값으로 오해하지 않게 한다.
 */
export function chungnamDirectLatest(data: StaticChart): { year: string; value: number } | null {
  const latest = data.rows[data.rows.length - 1];
  const value = latest?.values[0];
  if (!latest || value === null || value === undefined || !Number.isFinite(value)) return null;
  return { year: latest.label, value };
}
