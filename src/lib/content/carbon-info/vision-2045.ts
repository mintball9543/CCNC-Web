import { CHUNGNAM_PLAN_URL } from "./internal";
import type { InfoCell, InfoTableData, StaticChart } from "./types";

/** 2. 충남 2045 비전·목표 (/carbon-neutral/vision-2045) */

export const CHUNGNAM_2045 = {
  vision: "대한민국 탄소중립사회를 선도하는, 통(通)하는 충남",
  // 목표 문구·이정표는 CHUNGNAM_TARGETS_DATA(관리자 '충청남도 탄소중립 목표')에서 만든다
  strategies: [
    {
      type: "강화 전략",
      description: "정의로운 전환으로 신·재생에너지 확대",
      title: "청정한 전환",
      scope: "에너지, 연료",
    },
    {
      type: "보완 전략",
      description: "그린 산업을 선도하는 혁신 생태계 구축",
      title: "과감한 혁신",
      scope: "미래산업 육성, 신기술 개발·지원",
    },
    {
      type: "방어 전략",
      description: "기후탄력성 회복 및 탄소중립 사회 실현",
      title: "참여형 사회",
      scope: "농·축산업 저탄소화, 흡수",
    },
    {
      type: "극복 전략",
      description: "친환경 투자 확대를 위한 이행 기반 선도",
      title: "선도적 기반",
      scope: "이행, 제도 도입",
    },
  ],
  source: "충청남도 2045 탄소중립 녹색성장 기본계획",
  sourceUrl: CHUNGNAM_PLAN_URL,
} as const;

/**
 * 충남 탄소중립 목표 — 관리자 > 도표 관리 '충청남도 탄소중립 목표'의 처음 값.
 * 2030년 43%는 기본계획 원문(2024.4) 217~218쪽 표 5-1의 도 관리대상(지자체 관리권한) 배출량 기준
 * 감축률(2018년 17,841.6천 톤 → 2030년 10,158.6천 톤, 43.1%)이다. 도 보도자료(2024-01-16)의 40%는
 * 국가 목표와 연계한 문구라 쓰지 않는다(2026-12-01 원문 확인).
 * 기준연도는 0, 탄소중립 연도는 100(%)이다. 목표 문구·이정표·메인 감축 경로를 여기서 만든다(home-carbon.ts).
 */
export const CHUNGNAM_TARGETS_DATA: StaticChart = {
  title: "충청남도 탄소중립 목표",
  unit: "%",
  chartType: "bar",
  categoryLabel: "연도",
  series: ["기준연도 대비 감축률(%)"],
  rows: [
    { label: "2018", values: [0] },
    { label: "2030", values: [43] },
    { label: "2045", values: [100] },
  ],
  source: CHUNGNAM_2045.source,
  sourceUrl: CHUNGNAM_PLAN_URL,
};

/**
 * 기본계획 이행점검 실적 — 공개된 자료만 싣는다 (ISSUES.md CONTENT-008).
 * 2025년 부문별 값은 기후에너지환경부 「제2차 시·도 탄소중립 녹색성장 기본계획
 * 2025년도 추진상황 점검 결과 종합보고서」 61쪽(충청남도), 연도별 합계는 충청남도 발표.
 * 도 내부 회의자료(2026년 중간점검 결과(안))의 수치는 공개 전이라 싣지 않는다.
 */
export const CHUNGNAM_PLAN_PROGRESS = {
  yearly: [
    {
      year: "2024",
      value: "136만 9,900톤",
      rate: "105.8%",
      detail: "목표 129만 4,800톤 대비",
    },
    {
      year: "2025",
      value: "133만 9,100톤",
      rate: "101%",
      detail: "목표 132만 6,300톤 대비",
    },
  ],
  yearlyNote:
    "충청남도 발표 기준으로, 건물·수송·농축수산·폐기물·흡수원 부문 감축량과 기존 흡수원(산림 등) 흡수량을 합친 값입니다. 2018년 이후 누적 감축량은 2024년까지 214만 500톤(누적 목표 대비 103.6%)입니다.",
  yearlySources: [
    {
      label: "충청남도 보도자료, 온실가스 137만톤 감축…목표 105.8% 달성 (2025. 4. 18.)",
      url: "https://www.chungnam.go.kr/cnportal/cnapcPressList/cnapcPress/view.do?nttId=2156035&menuNo=500498&pageIndex=1",
    },
    {
      // 기존 매일일보 기사를 도 보도자료로 교체 (2026-12-07 원문 확인: 2025년 133만 9100톤, 목표 대비 101%)
      label: "충청남도 보도자료, 충남도, 탄소중립 기본계획 추진 상황 점검 (2026. 4. 20.)",
      url: "https://www.chungnam.go.kr/cnportal/cnapcPressList/cnapcPress/view.do?nttId=2175882&menuNo=500498",
    },
  ],
  table: {
    caption: "2025년 부문별 온실가스 감축 실적 (정부 점검 결과)",
    unit: "천 tCO₂eq",
    head: [["부문", "2025년 목표", "2025년 실적", "달성률", "2030년 누적 목표 대비"]],
    rows: [
      [
        { text: "합계", emphasis: true, th: true },
        { text: "395.1", align: "right", emphasis: true },
        { text: "399.4", align: "right", emphasis: true },
        { text: "101.1%", align: "right", emphasis: true },
        { text: "23.2%", align: "right", emphasis: true },
      ],
      ...(
        [
          ["건물", "185.8", "192.3", "103.5%", "18.2%"],
          ["수송", "29.8", "26.9", "90.2%", "58.2%"],
          ["농축수산", "0.6", "1.7", "282.5%", "82.9%"],
          ["폐기물", "123.7", "131.2", "106.1%", "59.4%"],
          ["흡수원", "55.2", "47.3", "85.7%", "21.1%"],
        ] as const
      ).map(([name, ...vals]): InfoCell[] => [
        name,
        ...vals.map((v): InfoCell => ({ text: v, align: "right" })),
      ]),
    ],
    notes: [
      "※ 기존 흡수원(산림 등) 흡수량을 뺀 값입니다. 정부 점검 결과의 '예상감축량'을 실적으로 표기했습니다.",
      "※ 2030년 누적 목표 대비: 기본계획(2024년 수립)의 2030년까지 누적 목표감축량 대비 2025년까지 누적 감축량 비율",
      "※ 2025년 감축사업 집행예산은 1조 72억 원(국비 4,431억 원, 도비 2,561억 원, 시·군비 2,560억 원, 민간 등 520억 원), 과제 이행률은 83.3%입니다.",
    ],
    minWidth: "min-w-[560px]",
  } satisfies InfoTableData,
  tableSource:
    "기후에너지환경부, 제2차 시·도 탄소중립 녹색성장 기본계획 2025년도 추진상황 점검 결과 종합보고서",
  tableUrl: "https://www.mcee.go.kr/home/web/policy_data/read.do?menuId=10259&seq=8690",
};
