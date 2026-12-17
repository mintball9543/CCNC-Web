import { CHUNGNAM_PLAN_URL } from "./internal";
import type { StaticChart } from "./types";

/** 3. 배출현황 (/carbon-neutral/emissions) */

export const CHUNGNAM_EMISSION_DEFINITIONS = [
  {
    term: "직접배출량",
    description: "인간 활동에 수반하여 대기 중에 배출·방출 또는 누출되는 온실가스",
  },
  {
    term: "간접배출량",
    description: "외부로부터 공급된 전기 또는 열을 사용함으로써 배출되는 온실가스",
  },
] as const;

/** 충남 지역 인벤토리 — 출처 (ISSUES.md CONTENT-008) */
export const REGIONAL_INVENTORY_SOURCE =
  "2025년 지역 온실가스 인벤토리(2010~2023), 온실가스종합정보센터";
export const REGIONAL_INVENTORY_URL =
  "https://www.gir.go.kr/home/board/read.do?menuId=36&boardId=89&boardMasterId=2";

/**
 * 충남 직접·간접 배출량 — 지역 인벤토리 '충남_광역(vkt)' 시트의 총배출량(직접)과
 * 간접(전력·열) 합계를 백만 톤으로 옮긴 값 (2006 IPCC 지침, 2025.12 공표).
 */
export const CHUNGNAM_DIRECT_INDIRECT_CHART: StaticChart = {
  title: "충청남도 직접·간접 배출량 (2016~2023)",
  description:
    "2023년 직접배출량은 137.91백만 tCO₂eq로 2018년(164.67)보다 16.3% 줄었습니다. 충남 직접배출량은 같은 해 국가 총배출량의 약 20%입니다.",
  unit: "백만 tCO₂eq",
  chartType: "bar",
  categoryLabel: "연도",
  series: ["직접배출량", "간접배출량"],
  rows: [
    { label: "2016", values: [154.51, 26.68] },
    { label: "2017", values: [167.15, 30.45] },
    { label: "2018", values: [164.67, 31.69] },
    { label: "2019", values: [157.78, 30.44] },
    { label: "2020", values: [146.02, 26.37] },
    { label: "2021", values: [146.19, 25.46] },
    { label: "2022", values: [141.92, 25.11] },
    { label: "2023", values: [137.91, 23.9] },
  ],
  notes:
    "간접배출량은 외부에서 공급받은 전력·열 사용에 따른 배출량이며, 도로수송은 주행거리(VKT) 기준입니다.\n2025년 공표부터 2006 IPCC 지침으로 산정 기준이 바뀌어 2016~2020년 값도 이전 공표값과 다릅니다.",
  source: REGIONAL_INVENTORY_SOURCE,
  sourceUrl: REGIONAL_INVENTORY_URL,
};

export const CHUNGNAM_TOTAL_NOTES = [
  "2023년 5월 환경부 「탄소중립 녹색성장 기본계획 수립 가이드라인」이 개정·배포됨에 따라, 직접배출량 중 전력·열 생산 부문을 제외한 배출량과 간접배출량의 합계를 총배출량으로 정했습니다.",
  "온실가스 배출·흡수 현황(순배출량)은 총배출량*과 비산업부문 배출량(지자체 관리권한 인벤토리)**을 각각 제시합니다.",
] as const;

export const CHUNGNAM_TOTAL_FOOTNOTES = [
  "* 총배출량: 감축 목표 설정의 기초자료로, 온실가스종합정보센터(GIR) 지역별 온실가스 인벤토리의 직접배출량(전력 및 열 생산 제외)과 간접배출량(전력 및 열 사용)을 합산하여 계산",
  "** 비산업부문 배출량(지자체 관리권한 인벤토리): 지자체 관리 권한에 중점을 두고 비산업부문(가정, 상업·공공, 도로수송, 농축산, 폐기물 등)으로 재구성한 배출량",
  "※ 2016~2023년 값은 2025년 지역 온실가스 인벤토리(2006 IPCC 지침)를 위 방식대로 센터가 합산한 값입니다. 산업은 제조업·건설업·산업공정, 건물은 가정·상업·공공·농림어업 연료 사용, 흡수원은 토지이용(LULUCF) 부문이며, 도가 이전에 공표한 값과는 산정 지침·부문 구분 차이로 조금 다릅니다.",
] as const;

export const CHUNGNAM_TOTAL_SOURCE =
  "2025년 지역 온실가스 인벤토리(2010~2023)로 센터 산정, 원자료: 온실가스종합정보센터";

/**
 * 충청남도 부문별 총배출량 — 지역 인벤토리 '충남_광역(vkt)' 시트에서 센터가 산정한 값 (2026-11-25).
 * 총계 = 총배출량(직접) − 에너지산업(전력·열 생산) 직접 + 간접(전력·열) 합계.
 * 산업 = 제조업·건설업·탈루·미분류 연료연소 + 산업공정 (직접) + 에너지산업·제조업·건설업 전력·열 (간접)
 * 건물 = 연료연소 '기타'(가정·상업·공공·농림어업) 직접 + 간접, 수송 = 수송 직접 + 간접,
 * 농축산 = 농업, 폐기물 = 폐기물(직접), 흡수원 = LULUCF.
 * 도가 이전에 공표한 2016~2020년 값(2018년 82.9 등)과는 산정 지침(2006 IPCC)·부문 구분 차이로 조금 다르다.
 *
 * 관리자 > 도표 관리 '충청남도 부문별 총배출량'의 처음 값.
 * 배출현황 총배출량 표·부문별 도표·지자체 관리권한 도표와 메인 수치를 이 자료에서 만든다
 * (emission-views.ts). 계열 순서는 SYSTEM_CHARTS 의 fixedSeries 와 같아야 한다.
 */
export const CHUNGNAM_TOTAL_DATA: StaticChart = {
  title: "충청남도 온실가스 총배출량 현황",
  unit: "백만 tCO₂eq",
  chartType: "stacked",
  categoryLabel: "연도",
  series: ["산업", "건물", "수송", "농축산", "폐기물", "흡수원", "총계(흡수원 제외)"],
  rows: [
    { label: "2016", values: [57.7, 8.9, 4.6, 3.9, 0.8, -2.6, 75.8] },
    { label: "2017", values: [62.4, 9.0, 4.6, 3.9, 0.7, -2.0, 80.7] },
    { label: "2018", values: [64.0, 9.5, 4.7, 3.8, 0.8, -1.6, 82.7] },
    { label: "2019", values: [63.1, 8.9, 4.9, 3.8, 0.8, -1.4, 81.5] },
    { label: "2020", values: [58.2, 8.3, 4.7, 3.8, 0.7, -1.3, 75.6] },
    { label: "2021", values: [57.7, 8.5, 4.8, 3.8, 0.8, -1.6, 75.5] },
    { label: "2022", values: [56.7, 8.6, 4.8, 3.7, 0.9, -1.9, 74.7] },
    { label: "2023", values: [55.0, 8.2, 4.8, 3.7, 0.9, -2.0, 72.7] },
  ],
  source: CHUNGNAM_TOTAL_SOURCE,
  sourceUrl: REGIONAL_INVENTORY_URL,
};

/** 지자체 관리권한 배출량 전망(선 그래프 이미지) — 그래프에 표기된 수치만 옮김. 화면에는 표로 나온다 */
export const CHUNGNAM_LOCAL_OUTLOOK_DATA: StaticChart = {
  title: "지자체 관리권한 부문 배출량 실적과 전망",
  description: "2018년 대비 2030년 총배출량은 약 5.0% 감소할 것으로 전망됩니다.",
  notes:
    "2016~2020년은 실적, 2034년은 전망값(총배출량)입니다. 그 사이 연도별 전망값은 원자료 그래프에 수치가 표기되지 않아 싣지 않았습니다.",
  unit: "천 tCO₂eq",
  chartType: "line",
  categoryLabel: "연도",
  series: ["배출량"],
  rows: [
    { label: "2016", values: [17122.2] },
    { label: "2017", values: [17475.4] },
    { label: "2018", values: [17841.6] },
    { label: "2019", values: [17356.0] },
    { label: "2020", values: [16559.7] },
    { label: "2034(전망)", values: [16853.4] },
  ],
  source: "충청남도 2045 탄소중립 녹색성장 기본계획, 충청남도",
  sourceUrl: CHUNGNAM_PLAN_URL,
};
