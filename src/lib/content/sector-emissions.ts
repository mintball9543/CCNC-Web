/**
 * 부문별 배출량과 충남 감축목표 (ISSUES.md CONTENT-008).
 *
 * - 배출원별 직접배출량: 지역 인벤토리 '충남_광역(vkt)' 시트의 직접배출량을 부문으로 묶은 값.
 *   전환 = 1. 에너지산업(전력·열 생산 등), 산업 = 2. 제조업 및 건설업 + 5. 미분류 + B. 탈루 + 산업공정,
 *   건물 = 4. 기타(가정·상업·공공·농림어업 연료), 수송 = 3. 수송, 농축산 = 농업, 폐기물 = 폐기물.
 *   간접(전력·열 사용)은 발전소 배출과 겹치므로 넣지 않는다. 합계는 GIR '총배출량'(직접)과 같다.
 * - 부문별 감축목표: 충청남도 2045 기본계획 확정 보도자료(2024. 1. 16.)의 도 관리 부문 값.
 *   건물 2045년 목표는 보도자료에 '8만2000톤'으로 적혀 있으나 802만 톤의 90% 감축이면 80만 2천 톤이고,
 *   네 부문 목표 합(312만 1천 톤)이 흡수 목표(314만 4천 톤)와 맞아 탄소중립이 되므로 80만 2천 톤으로 싣는다.
 */
import {
  CHUNGNAM_DIRECT_INDIRECT_CHART,
  REGIONAL_INVENTORY_SOURCE,
  REGIONAL_INVENTORY_URL,
} from "./carbon-info";
import type { StaticChart } from "./carbon-info";
import { yearHeading } from "./emission-views";

export const SOURCE_SECTOR_SERIES = [
  "전환(발전·열 생산)",
  "산업",
  "건물",
  "수송",
  "농축산",
  "폐기물",
] as const;

/** 충남 배출원별 직접배출량 (백만 tCO₂eq) — 발전·산업을 포함한 전체 모습 */
export const CHUNGNAM_SOURCE_SECTOR_CHART: StaticChart = {
  title: "배출원별 직접배출량 (발전·산업 포함)",
  unit: "백만 tCO₂eq",
  chartType: "stacked",
  categoryLabel: "연도",
  series: [...SOURCE_SECTOR_SERIES],
  rows: [
    { label: "2016", values: [105.4, 37.3, 2.6, 4.6, 3.9, 0.8] },
    { label: "2017", values: [116.9, 38.4, 2.6, 4.6, 3.9, 0.7] },
    { label: "2018", values: [113.6, 39.1, 2.7, 4.6, 3.8, 0.8] },
    { label: "2019", values: [106.7, 39.1, 2.6, 4.9, 3.8, 0.8] },
    { label: "2020", values: [96.8, 37.6, 2.5, 4.7, 3.8, 0.7] },
    { label: "2021", values: [96.2, 38.2, 2.5, 4.8, 3.8, 0.8] },
    { label: "2022", values: [92.3, 37.7, 2.5, 4.8, 3.7, 0.9] },
    { label: "2023", values: [89.1, 37.0, 2.4, 4.8, 3.7, 0.9] },
  ],
  notes:
    "도내에서 직접 배출된 양을 배출원별로 나눈 값입니다. 전환은 석탄화력 등 발전소·열 생산 시설, 산업은 제조업·건설업 연료 사용과 산업공정(철강·석유화학 등) 배출입니다.\n전력·열을 쓰는 쪽의 간접배출량은 발전소 배출과 겹치므로 넣지 않았습니다. 흡수원은 제외했습니다.",
  source: `${REGIONAL_INVENTORY_SOURCE} (센터가 부문별로 합산)`,
  sourceUrl: REGIONAL_INVENTORY_URL,
};

const LATEST = CHUNGNAM_SOURCE_SECTOR_CHART.rows.at(-1)!;
const BASE = CHUNGNAM_SOURCE_SECTOR_CHART.rows.find((r) => r.label === "2018")!;
const sum = (vals: (number | null)[]) => vals.reduce<number>((s, v) => s + (v ?? 0), 0);
const pct = (v: number, digits = 1) => `${(v * 100).toFixed(digits)}%`;

/** 직접배출량에서 전환·산업이 차지하는 비중 (최신 연도) */
export function nationalSectorShare(chart: StaticChart = CHUNGNAM_SOURCE_SECTOR_CHART) {
  const row = chart.rows.at(-1)!;
  const total = sum(row.values);
  const transition = (row.values[0] ?? 0) / total;
  const industry = (row.values[1] ?? 0) / total;
  return { year: row.label, total, transition, industry, both: transition + industry };
}

/** 충남 기본계획(2024. 1. 확정) 도 관리 부문 감축목표 — 단위 천 tCO₂eq */
export const CHUNGNAM_PLAN_SECTOR_GOALS = [
  { key: "building", label: "건물", base2018: 8020, target2045: 802, rate: "90%" },
  { key: "transport", label: "수송", base2018: 4627, target2045: 694, rate: "85%" },
  { key: "agriculture", label: "농축수산", base2018: 3862.2, target2045: 1159, rate: "69.9%" },
  { key: "waste", label: "폐기물", base2018: 1332.4, target2045: 466, rate: "65%" },
] as const;

/** 흡수원: 감축이 아니라 흡수량을 늘리는 목표 */
export const CHUNGNAM_PLAN_SINK_GOAL = { base2018: 1397.2, target2045: 3144 } as const;

export const PLAN_GOAL_SOURCE = {
  label: "충청남도 보도자료, 2045 탄소중립기본계획 최종안 나왔다 (2024. 1. 16.)",
  url: "https://www.chungnam.go.kr/cnportal/cnapcPressList/cnapcPress/view.do?nttId=459504&menuNo=500498",
};

const INVENTORY_SOURCE = { label: REGIONAL_INVENTORY_SOURCE, url: REGIONAL_INVENTORY_URL };

/** 천 톤 → '802만 톤', '80만 2천 톤' */
export function formatKiloTon(k: number): string {
  const t = Math.round(k); // 천 톤 단위
  const man = Math.floor(t / 10);
  const cheon = t % 10;
  if (man === 0) return `${cheon}천 톤`;
  return cheon
    ? `${man.toLocaleString("ko-KR")}만 ${cheon}천 톤`
    : `${man.toLocaleString("ko-KR")}만 톤`;
}

/** 백만 톤 → '820만 톤' */
const formatMegaTon = (v: number) =>
  `${Math.round(Math.abs(v) * 100).toLocaleString("ko-KR")}만 톤`;

export type SectorEmissionView = {
  title: string;
  items: { label: string; value: string; detail?: string }[];
  note: string;
  sources: { label: string; url: string }[];
};

/** 배출현황 총배출량 자료(관리자 수정 가능)의 계열 위치 */
const TOTAL_INDEX: Record<string, number> = {
  industry: 0,
  building: 1,
  transport: 2,
  agriculture: 3,
  waste: 4,
  sink: 5,
};

/** 같은 산정 기준의 2018년 → 최신 연도 변화 */
function inventoryTrend(total: StaticChart, index: number) {
  const base = total.rows.find((r) => r.label === "2018")?.values[index];
  const last = total.rows.at(-1)!;
  const latest = last.values[index];
  if (latest === null || latest === undefined) return null;
  const change =
    base !== null && base !== undefined && base !== 0 ? (latest - base) / Math.abs(base) : null;
  return { year: last.label, latest, base, change };
}

/**
 * 부문별 감축목표 탭의 '배출량과 감축목표' 카드.
 * total 은 관리자 '충청남도 부문별 총배출량' 자료 (산업·건물 값에 전력·열 간접배출 포함).
 */
export function sectorEmissionView(key: string, total: StaticChart): SectorEmissionView | null {
  const share = nationalSectorShare();
  if (key === "transition") {
    const latest = LATEST.values[0]!;
    const base = BASE.values[0]!;
    return {
      title: "국가 관리 부문",
      items: [
        {
          label: `${yearHeading(LATEST.label)} 발전·열 생산 직접배출량`,
          value: `${latest.toFixed(1)}백만 톤`,
          detail: `2018년 ${base.toFixed(1)}백만 톤보다 ${pct((base - latest) / base)} 감소`,
        },
        {
          label: "충남 직접배출량 중 비중",
          value: pct(share.transition),
          detail: `직접배출량 ${share.total.toFixed(1)}백만 톤 중`,
        },
        {
          label: "충남 감축목표",
          value: "국가 관리",
          detail: "석탄화력 폐지 등 국가 전력수급계획으로 관리",
        },
      ],
      note: "전환 부문은 국가가 관리하는 부문이라 충남 기본계획에는 톤 단위 감축목표가 없고, 석탄화력 폐쇄·전환 같은 이행지표로 관리합니다. 국가 2035 NDC의 전력 부문 감축률은 2018년 대비 68.8~75.3%입니다.",
      sources: [INVENTORY_SOURCE, PLAN_GOAL_SOURCE],
    };
  }
  if (key === "industry") {
    const latest = LATEST.values[1]!;
    const base = BASE.values[1]!;
    const withPower = inventoryTrend(total, TOTAL_INDEX.industry);
    return {
      title: "국가 관리 부문",
      items: [
        {
          label: `${yearHeading(LATEST.label)} 산업 직접배출량`,
          value: `${latest.toFixed(1)}백만 톤`,
          detail: `2018년 ${base.toFixed(1)}백만 톤보다 ${pct((base - latest) / base)} 감소`,
        },
        {
          label: "충남 직접배출량 중 비중",
          value: pct(share.industry),
          detail: `전환과 합치면 ${pct(share.both)}`,
        },
        withPower
          ? {
              label: `전력·열 사용 포함 (${yearHeading(withPower.year)})`,
              value: `${withPower.latest.toFixed(1)}백만 톤`,
              detail: "충남 총배출량 기준 산업 부문",
            }
          : { label: "충남 감축목표", value: "국가 관리" },
      ],
      note: "산업 부문은 국가(배출권거래제 등)가 관리하는 부문이라 충남 기본계획에는 톤 단위 감축목표가 없고, 수소·CCUS 등 산업 전환 지표로 관리합니다. 국가 2035 NDC의 산업 부문 감축률은 2018년 대비 24.3~31%입니다.",
      sources: [INVENTORY_SOURCE, PLAN_GOAL_SOURCE],
    };
  }
  if (key === "sink") {
    const trend = inventoryTrend(total, TOTAL_INDEX.sink);
    const g = CHUNGNAM_PLAN_SINK_GOAL;
    return {
      title: "충남 기본계획 기준",
      items: [
        { label: "2018년 흡수량 (기준)", value: formatKiloTon(g.base2018) },
        {
          label: "2045년 목표 흡수량",
          value: formatKiloTon(g.target2045),
          detail: `기준의 ${(g.target2045 / g.base2018).toFixed(1)}배`,
        },
        ...(trend
          ? [
              {
                label: `${yearHeading(trend.year)} 흡수량 (지역 인벤토리)`,
                value: formatMegaTon(trend.latest),
                detail: "산림 등 토지이용 부문",
              },
            ]
          : []),
      ],
      note: "2045년에는 도 관리 4개 부문(건물·수송·농축수산·폐기물)의 남은 배출량 312만 1천 톤을 흡수원 314만 4천 톤으로 상쇄해 탄소중립을 이룬다는 계획입니다.",
      sources: [PLAN_GOAL_SOURCE, INVENTORY_SOURCE],
    };
  }
  const goal = CHUNGNAM_PLAN_SECTOR_GOALS.find((g) => g.key === key);
  if (!goal) return null;
  const trend = inventoryTrend(total, TOTAL_INDEX[key]);
  return {
    title: "충남 기본계획 기준",
    items: [
      { label: "2018년 배출량 (기준)", value: formatKiloTon(goal.base2018) },
      {
        label: "2045년 목표",
        value: formatKiloTon(goal.target2045),
        detail: `기준 대비 ${goal.rate} 감축`,
      },
      ...(trend
        ? [
            {
              label: `최근 추세 (2018→${trend.year}년, 지역 인벤토리)`,
              value:
                trend.change === null
                  ? formatMegaTon(trend.latest)
                  : `${trend.change <= 0 ? "−" : "+"}${pct(Math.abs(trend.change))}`,
              detail:
                trend.base === null || trend.base === undefined
                  ? undefined
                  : `${formatMegaTon(trend.base)} → ${formatMegaTon(trend.latest)} (전력·열 사용 포함)`,
            },
          ]
        : []),
    ],
    note: `충청남도가 직접 관리하는 부문으로, 기준·목표는 충남 기본계획 값입니다. 최근 추세는 온실가스종합정보센터 지역 인벤토리로 센터가 산정한 값(전력·열 사용 포함)을 같은 기준의 2018년 값과 비교한 것으로, 기본계획 기준값과는 산정 방식이 달라 톤 수를 직접 비교하지 않습니다.`,
    sources: [PLAN_GOAL_SOURCE, INVENTORY_SOURCE],
  };
}

/** 직접배출량 합계가 직접·간접 도표의 직접배출량과 맞는지 확인용 */
export function directTotalsMatch(tolerance = 0.15) {
  return CHUNGNAM_SOURCE_SECTOR_CHART.rows.every((r) => {
    const ref = CHUNGNAM_DIRECT_INDIRECT_CHART.rows.find((d) => d.label === r.label)?.values[0];
    return ref === null || ref === undefined || Math.abs(sum(r.values) - ref) <= tolerance;
  });
}
