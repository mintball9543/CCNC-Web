import {
  IPCC_AR6_GWP_URL,
  NATIONAL_COMMITTEE,
  NATIONAL_PLAN_DRAFT_URL,
  NATIONAL_PLAN_URL,
  NATIONAL_SCENARIO_URL,
  num,
} from "./internal";
import type { InfoTableData, StaticChart } from "./types";

/** 1. 탄소중립 이해 (/carbon-neutral/understanding) */

export const CARBON_NEUTRAL_DEFINITION = {
  summary:
    "대기 중 이산화탄소 농도 증가를 막기 위해 인간 활동에 의한 배출량을 최대한 감소시키고, 흡수량을 증대하여 순 배출량이 '0'이 되는 것으로, '넷제로(Net-Zero)'라고도 부릅니다.",
  pillars: [
    {
      title: "배출량 감소",
      description: "화석연료 연소, 수송 등 인간 활동에 의한 인위적 배출량은 '0'에 가깝게 감소",
    },
    {
      title: "흡수량 증가",
      description:
        "숲 복원, 블루카본 기술, 네거티브 배출 기술(탄소 제거 기술) 활용 등으로 흡수량 증대",
    },
  ],
  /** 탄소중립 모식도(이미지)를 옮긴 것 */
  diagram: {
    now: {
      label: "현재",
      emission: "온실가스 배출",
      absorption: "온실가스 흡수",
      result: "배출이 흡수보다 많아 대기 중 이산화탄소 농도가 계속 증가",
    },
    future: {
      label: "미래(탄소중립)",
      emission: "온실가스 배출",
      absorption: "온실가스 흡수",
      result: "배출량 = 흡수량 → 대기 중 이산화탄소 증가량 0",
    },
    source: `탄소중립 학습 자료집, ${NATIONAL_COMMITTEE}`,
    /** 위원회 누리집에 올라온 자료집 1장(탄소중립의 배경 및 개념) 원문, 그림 1-2 */
    sourceUrl:
      "https://www.pcccr.go.kr/storage/board/base/2021/09/10/BOARD_ATTACH_1631254038072.pdf",
  },
} as const;

export const CARBON_NEUTRAL_BACKGROUND = [
  {
    title: "지구온도 상승 억제 논의",
    description:
      "국제사회는 기후위기 대응을 위해 1990년대 중반부터 지구 평균 기온 상승 억제를 위한 논의를 해왔으며, 2℃ 억제 목표는 2010년 칸쿤 합의에서 공식적으로 채택되었습니다. 이후 2015년 12월 파리협정에서는 산업혁명 이전(1850~1900년 평균) 대비 2℃보다 훨씬 아래로 유지하고, 나아가 1.5℃ 아래로 억제하기 위해 노력해야 한다는 목표를 설정했습니다.",
  },
  {
    title: "지구온난화 1.5℃ 특별보고서",
    description:
      "IPCC는 2℃ 상승 억제와 비교해 1.5℃ 이하로 억제했을 때 기후변화로 인한 위험을 크게 줄일 수 있다는 근거와 함께, 전 지구 평균 온도 상승을 1.5℃ 이내로 억제하려면 2050년까지 탄소 순 배출량이 0이 되는 탄소중립을 달성해야 한다고 제시했습니다.",
  },
] as const;

export const CLIMATE_TIMELINE = [
  { year: "1990년대 중반", text: "지구 평균 기온 상승 억제 논의 시작" },
  { year: "2010년", text: "칸쿤 합의 — 2℃ 억제 목표 공식 채택" },
  { year: "2015년 12월", text: "파리협정 — 2℃보다 훨씬 아래, 1.5℃ 억제 노력" },
  { year: "2018년", text: "IPCC 1.5℃ 특별보고서 — 2050년 탄소중립 필요" },
] as const;

/** 기후변화 — 자연적 원인 */
export const NATURAL_CAUSES = [
  {
    title: "지구 공전궤도 및 자전축의 변화",
    paragraphs: [
      "세르비아의 과학자 밀루틴 밀란코비치(1879~1958)가 지구 기후변화를 설명하기 위해 처음 제안했습니다. 지구가 자전과 공전을 하면서 공전궤도 이심률(E)과 자전축 경사(T), 세차운동(P)이 변하고, 이에 따라 지구와 태양 사이의 거리와 지구에 도달하는 태양에너지 양이 달라져 지구 기후에 영향을 미친다는 이론입니다.",
      "이러한 태양에너지 변화와 고기후 연구로 구한 지난 백만 년 동안의 빙하시대 기후변화가 밀접한 관계를 보이는 것이 밝혀졌습니다.",
    ],
    /** 밀란코비치 주기 모식도(이미지)를 표로 옮긴 것 */
    cycles: [
      { symbol: "E", name: "공전궤도 이심률", period: "약 10만 년, 41만 년" },
      { symbol: "T", name: "자전축 경사", period: "약 4만 년" },
      { symbol: "P", name: "세차운동", period: "약 2만 6천 년" },
    ],
    /** 남극 빙하코어 그래프(이미지)를 설명으로 옮긴 것 */
    iceCore: {
      title: "남극 빙하코어로 본 80만 년간 기온과 이산화탄소 농도 변화",
      points: [
        "기온(현재와의 차이)은 약 -10℃에서 +5℃ 사이를, 이산화탄소 농도는 약 175~300ppm 사이를 오르내렸습니다.",
        "기온과 이산화탄소 농도는 거의 같은 모양으로 함께 오르내리며, 약 10만 년 주기로 빙하기와 간빙기가 반복되었습니다.",
      ],
      source: "Fabrice Lambert, Wikimedia Commons",
      // EPICA Dome C 빙하코어 기온·CO₂·먼지 그래프 (CC BY-SA, 공식 기관 자료 아님 — 사용자 요청으로 링크, 2026-12-07)
      sourceUrl: "https://commons.wikimedia.org/wiki/File:%22EDC_TempCO2Dust%22.svg",
    },
  },
  {
    title: "화산활동",
    paragraphs: [
      "화산활동으로 많은 양의 화산재가 방출되면 일부는 성층권에 도달해 수년간 머무르면서 태양복사를 반사하므로, 지표에 도달하는 태양에너지가 줄어 기온이 내려가는 현상이 나타납니다.",
      "1991년 폭발한 필리핀 피나투보 화산은 2천만 톤의 이산화황을 분출했고, 이것이 성층권을 통해 전 지구를 순환하면서 1~3년 동안 지구 평균기온을 0.2~0.5℃ 낮추었습니다.",
    ],
  },
] as const;

/** 기후변화 — 인위적 원인 */
export const HUMAN_CAUSES = {
  paragraphs: [
    "IPCC(기후변화에 관한 정부 간 협의체) 제5차 평가보고서에 따르면 인간은 기후 시스템에 명백한 영향을 미치고 있으며, 최근 배출된 온실가스의 양은 관측 이래 최고 수준입니다. 18세기 산업혁명 이후 인류는 막대한 양의 온실가스와 에어로졸 등을 배출했고, 경작을 위해 산림을 훼손하는 등 토지이용에도 많은 변화가 있었습니다.",
    "대기 중 이산화탄소 농도가 높아질수록 전 지구 평균기온이 높아집니다. 이산화탄소·메탄·아산화질소의 인위적 배출이 온난화의 주원인일 가능성이 높으며, 특히 이산화탄소가 전체 온실가스 배출량의 많은 부분을 차지합니다. 이산화탄소 배출 증가는 전 세계 경제 성장과 인구 증가에 따른 것이나, 최근에는 대부분 경제 성장에 의한 것으로 보입니다.",
  ],
  /**
   * 대기 중 CO₂ 농도·지구 평균기온 — 세계기상기구(WMO) 최신 발표값 (ISSUES.md CONTENT-008).
   * 산업화 이전 CO₂ 농도는 WMO 가 밝힌 '2025년 농도는 1750년의 153%'에서 계산한 대략값.
   */
  trends: [
    {
      title: "대기 중 CO₂ 농도 (산업화 이전~2025)",
      from: { label: "산업화 이전(1750년)", value: "약 278ppm" },
      to: { label: "2025년 전 지구 평균", value: "426.8ppm" },
      description:
        "산업화 이전의 153% 수준으로 관측 이래 가장 높습니다. 메탄·아산화질소 농도도 함께 최고치를 기록했습니다.",
      source: "세계기상기구(WMO) 온실가스 연보 제22호 (2026. 10.)",
      sourceUrl: "https://wmo.int/media/news/greenhouse-gas-levels-once-again-reach-record-high",
    },
    {
      title: "지구 평균기온 변화 (1850~2025)",
      from: { label: "1850~1900년 평균", value: "기준(0℃)" },
      to: { label: "2025년", value: "+1.44℃" },
      description:
        "산업화 이전(1850~1900년 평균)과의 차이입니다. 2025년은 관측 이래 두 번째 또는 세 번째로 더운 해였고, 2023~2025년 3년 평균은 +1.48℃로 가장 더운 3년이었습니다.",
      source: "세계기상기구(WMO) 2025년 전 지구 기온 발표 (8개 자료 종합)",
      sourceUrl:
        "https://wmo.int/news/media-centre/wmo-confirms-2025-was-one-of-warmest-years-record",
    },
  ],
} as const;

/** 온실가스 정의 */
export const GHG_DEFINITION =
  "대기 중에 가스 상태로 오래 머무르면서 태양복사는 대부분 통과시키고, 지표면에서 방출하는 지구복사는 흡수하거나 다시 방출하여 온실효과를 일으키는 물질입니다. 이산화탄소 외에도 메탄, 아산화질소, 수소불화탄소 등의 미량기체가 온실효과를 일으켜 지표 온도를 높일 수 있습니다.";

export const GHG_SOURCES_TABLE: InfoTableData = {
  caption: "온실가스 종류별 주요 발생원",
  head: [["온실가스", "주요 발생원"]],
  rows: [
    ["이산화탄소(CO₂)", { text: "산림 벌채, 에너지 사용, 화석연료의 연소 등", align: "left" }],
    ["메탄(CH₄)", { text: "가축 사육, 습지, 논, 음식물 쓰레기, 쓰레기 더미 등", align: "left" }],
    [
      "아산화질소(N₂O)",
      { text: "질소비료 사용 등 농업, 산업공정, 화석연료의 연소 등", align: "left" },
    ],
    ["수소불화탄소(HFCs)", { text: "에어컨 냉매, 스프레이 제품 분사제 등", align: "left" }],
    ["과불화탄소(PFCs)", { text: "반도체 세정제 등", align: "left" }],
    ["육불화황(SF₆)", { text: "전기제품과 변압기 등의 절연제 등", align: "left" }],
  ],
  minWidth: "min-w-[420px]",
};

export const GHG_PROPERTIES_TABLE: InfoTableData = {
  caption: "온실가스의 특성 — 체류시간과 지구온난화지수",
  head: [["온실가스", "체류시간(년)", "지구온난화지수(GWP)"]],
  rows: [
    ["이산화탄소(CO₂)", "*", "1"],
    ["메탄(CH₄)", "11.8", "29.8(화석), 27.2(비화석)"],
    ["아산화질소(N₂O)", "109", "273"],
    ["수소불화탄소(HFCs)", "5.4~222", "771~12,400"],
    ["과불화탄소(PFCs)", "10,000~50,000", "7,380~11,100"],
    ["육불화황(SF₆)", "3,200", "23,500"],
  ],
  notes: [
    "* 이산화탄소는 시간이 지나도 분해되지 않고 해양·대기·육지 사이를 옮겨 다니기 때문에 수명을 하나의 값으로 나타낼 수 없습니다. 늘어난 이산화탄소 일부는 빠르게 흡수되지만, 일부는 해양 퇴적물로 옮겨지는 매우 느린 과정 때문에 수천 년 동안 대기에 남습니다.",
  ],
  source: "IPCC 제5·6차 평가보고서",
  sourceUrl: IPCC_AR6_GWP_URL,
  minWidth: "min-w-[420px]",
};

export const GHG_TERMS = [
  {
    term: "지구온난화지수(GWP)",
    description:
      "이산화탄소 1kg과 비교하여, 어떤 온실가스 1kg이 대기 중에 방출된 뒤 일정 기간 동안 일으키는 상대적인 온난화 효과",
  },
  {
    term: "온실효과",
    description:
      "대기 중의 수증기와 이산화탄소 등이 온실의 유리처럼 작용하여 지구 표면 온도를 높게 유지하는 효과입니다. 대기는 태양에서 오는 짧은 파장의 복사를 대부분 통과시키지만, 지표면에서 방출되는 긴 파장의 복사는 수증기·이산화탄소·오존 등이 대부분 흡수했다가 다시 지표면으로 방출하므로 지표면과 하층 대기의 온도가 올라갑니다.",
  },
] as const;

export const GHG_SHARE_FACTS = [
  {
    scope: "전 세계 (2019년)",
    items: [
      { label: "이산화탄소(CO₂)", value: "73%", note: "화석연료 연소 시 가장 많이 배출" },
      { label: "메탄(CH₄)", value: "약 19%", note: "농축산·폐기물 부문에서 많이 배출" },
    ],
  },
  {
    // 2026년 국가 온실가스 인벤토리(1990~2024, 2006 IPCC 지침) — 총배출량 691.6백만 톤 대비
    scope: "우리나라 (2024년)",
    items: [
      { label: "이산화탄소(CO₂)", value: "87.7%" },
      {
        label: "F-gas(불소계 온실가스)",
        value: "5.9%",
        note: "수소불화탄소·과불화탄소·육불화황·삼불화질소",
      },
      { label: "메탄(CH₄)", value: "4.9%" },
      { label: "아산화질소(N₂O)", value: "1.4%" },
    ],
  },
] as const;

/** 국가 온실가스 인벤토리 — 출처·안내 (ISSUES.md CONTENT-008) */
export const NATIONAL_INVENTORY_SOURCE =
  "2026년 국가 온실가스 인벤토리(1990~2024, 2006 IPCC 지침), 온실가스종합정보센터";
export const NATIONAL_INVENTORY_URL =
  "https://www.gir.go.kr/home/board/read.do?menuId=36&boardId=91&boardMasterId=2";

export const KOREA_SECTOR_EMISSIONS_TABLE: InfoTableData = {
  caption: "국내 분야별 온실가스 배출량 (2006 IPCC 지침 기준)",
  unit: "백만 tCO₂eq, (비중 %)",
  head: [["분야", "1990년", "2018년", "2024년"]],
  rows: [
    [{ text: "총배출량", emphasis: true, th: true }, num("309.6"), num("778.9"), num("691.6")],
    [{ text: "순배출량", emphasis: true, th: true }, num("270.5"), num("737.3"), num("646.8")],
    ["에너지", num("233.9 (75.5)"), num("612.3 (78.6)"), num("527.9 (76.3)")],
    ["　전기·열·석유정제", num("42.0 (13.6)"), num("297.7 (38.2)"), num("237.3 (34.3)")],
    ["　제조업·건설업", num("71.6 (23.1)"), num("155.8 (20.0)"), num("142.8 (20.6)")],
    ["　수송", num("36.5 (11.8)"), num("98.9 (12.7)"), num("97.4 (14.1)")],
    ["　가정·상업 등", num("72.6 (23.4)"), num("53.0 (6.8)"), num("44.3 (6.4)")],
    ["　미분류", num("0.2 (0.1)"), num("3.1 (0.4)"), num("2.9 (0.4)")],
    ["　탈루", num("11.0 (3.6)"), num("3.7 (0.5)"), num("3.2 (0.5)")],
    ["산업공정 및 제품 사용", num("37.5 (12.1)"), num("124.5 (16.0)"), num("123.3 (17.8)")],
    ["농업", num("24.7 (8.0)"), num("22.4 (2.9)"), num("22.0 (3.2)")],
    ["폐기물", num("13.5 (4.4)"), num("19.7 (2.5)"), num("18.4 (2.7)")],
    ["LULUCF", num("-39.1"), num("-41.6"), num("-44.8")],
  ],
  notes: [
    "※ 총배출량: LULUCF(Land Use, Land-Use Change and Forestry: 토지이용, 토지이용 변화 및 임업) 분야를 제외한 배출량",
    "※ 순배출량: LULUCF 분야의 배출원 및 흡수원을 포함한 배출량",
    "※ 2025년 공표부터 산정 기준이 1996 IPCC 지침에서 2006 IPCC 지침으로 바뀌어 과거 연도 값도 다시 산정되었습니다(예: 2018년 총배출량 727.6 → 778.9백만 tCO₂eq). 소수점 반올림으로 합계가 맞지 않을 수 있습니다.",
  ],
  source: NATIONAL_INVENTORY_SOURCE,
  sourceUrl: NATIONAL_INVENTORY_URL,
  minWidth: "min-w-[520px]",
};

/** 분야별 배출량 비교 도표 — 위 표의 에너지 세부·산업공정·농업·폐기물 */
export const KOREA_SECTOR_EMISSIONS_CHART: StaticChart = {
  title: "국내 분야별 온실가스 배출량 비교 (1990년·2018년·2024년)",
  unit: "백만 tCO₂eq",
  chartType: "bar",
  categoryLabel: "분야",
  series: ["1990년", "2018년", "2024년"],
  rows: [
    { label: "전기·열·정제", values: [42.0, 297.7, 237.3] },
    { label: "제조·건설", values: [71.6, 155.8, 142.8] },
    { label: "수송", values: [36.5, 98.9, 97.4] },
    { label: "가정·상업", values: [72.6, 53.0, 44.3] },
    { label: "산업공정", values: [37.5, 124.5, 123.3] },
    { label: "농업", values: [24.7, 22.4, 22.0] },
    { label: "폐기물", values: [13.5, 19.7, 18.4] },
  ],
  source: NATIONAL_INVENTORY_SOURCE,
  sourceUrl: NATIONAL_INVENTORY_URL,
};

export const WORLD_RANKING = {
  summary: "우리나라 온실가스 총배출량은 세계 11위로 추정되며, OECD 국가 중에서는 5위입니다.",
  table: {
    caption: "국가별 온실가스 배출량 순위 (2018년, 2021년 3월 기준)",
    unit: "백만 tCO₂eq",
    head: [["순위", "국가", "배출량"]],
    rows: [
      ["1", "중국", { text: "12,856*", align: "right" }],
      ["2", "미국", { text: "6,677", align: "right" }],
      ["3", "인도", { text: "3,084*", align: "right" }],
      ["4", "러시아", { text: "2,220", align: "right" }],
      ["5", "일본", { text: "1,238", align: "right" }],
      ["6", "인도네시아", { text: "1,055*", align: "right" }],
      ["7", "이란", { text: "942*", align: "right" }],
      ["8", "브라질", { text: "919*", align: "right" }],
      ["9", "독일", { text: "858", align: "right" }],
      ["10", "캐나다", { text: "729", align: "right" }],
      [
        { text: "11", emphasis: true, th: true },
        { text: "대한민국", emphasis: true },
        { text: "728", align: "right", emphasis: true },
      ],
      ["12", "멕시코", { text: "709*", align: "right" }],
      ["13", "사우디아라비아", { text: "582*", align: "right" }],
      ["14", "호주", { text: "558", align: "right" }],
      ["15", "남아공", { text: "552*", align: "right" }],
    ],
    notes: ["* 최신 통계를 활용하여 계산한 추정치"],
    minWidth: "min-w-[320px]",
  } satisfies InfoTableData,
};

/** 국가 2050 탄소중립 — 추진전략(이미지)을 구조화 */
export const NATIONAL_STRATEGY = {
  title: "2050 탄소중립 추진전략 주요내용 (2023. 3.)",
  vision:
    "2050년까지 탄소중립을 목표로 하여 탄소중립 사회로 이행하고, 환경과 경제의 조화로운 발전을 도모",
  goal: "탄소중립·녹색성장, 글로벌 중추국가로의 도약",
  directions: [
    { title: "책임 있는 실천", description: "과학과 합리에 바탕을 둔 의사결정과 정책 추진" },
    { title: "질서 있는 전환", description: "법과 절차의 준수, 초당적 협력과 사회적 합의의 중시" },
    {
      title: "혁신 주도 탄소중립·녹색성장",
      description: "혁신에 기반한 온실가스 감축 및 경제·사회 구조 전환",
    },
  ],
  strategies: [
    {
      lead: "구체적·효율적 방식으로 온실가스를 감축하는",
      title: "책임 있는 실천 탄소중립",
      tasks: [
        "원전·신재생에너지 등 무탄소 전원을 최대한 활용하여 온실가스 감축",
        "저탄소 산업구조 및 순환경제로의 전환",
        "국토의 저탄소화를 통한 탄소중립 사회로의 전환",
      ],
    },
    {
      lead: "민간이 이끌어 가는",
      title: "혁신적인 탄소중립·녹색성장",
      tasks: [
        "과학기술 혁신과 규제 개선을 통한 탄소중립·녹색성장 가속화",
        "핵심산업 육성을 통한 세계시장 선도 및 신시장 창출",
        "탄소중립 친화적인 재정·금융 프로그램 구축·운영 및 투자 확대",
      ],
    },
    {
      lead: "모든 사회구성원의 공감과 협력을 통해",
      title: "함께하는 탄소중립",
      tasks: [
        "에너지 소비 절감과 탄소중립 국민실천",
        "지방이 중심이 되는 탄소중립·녹색성장",
        "근로자 고용안전과 기업 혁신·성장을 위한 산업·일자리 전환 지원",
      ],
    },
    {
      lead: "기후위기 적응과 국제사회를 주도하는",
      title: "능동적인 탄소중립",
      tasks: [
        "적응 주체 모두가 함께 협력하는 기후위기 적응 기반 구축",
        "국제사회 탄소중립 이행 선도",
        "모든 과제의 전 과정 상시 이행관리 및 환류체계 구축",
      ],
    },
  ],
  foundations: [
    { text: "국가 탄소중립·녹색성장 기본계획 수립", cycle: "5년마다" },
    { text: "탄녹위+중앙부처+지자체의 상설협의체 운영 및 체계적 이행점검", cycle: "매년" },
  ],
  source: "국가 탄소중립·녹색성장 기본계획(안), 관계부처 합동 (2023. 3. 21.)",
  sourceUrl: NATIONAL_PLAN_DRAFT_URL,
} as const;

/**
 * 국가 온실가스 감축목표 — 2030 NDC 이후 확정·법제화된 목표 (ISSUES.md CONTENT-008).
 * 2035 NDC 는 2025.11.11 국무회의 확정, 2040·2045 범위는 2026.8.26 탄소중립기본법 개정.
 */
export const NATIONAL_GHG_TARGETS = {
  summary:
    "정부는 2030년 40% 감축 목표에 이어 2035년 국가 온실가스 감축목표(NDC)를 2018년 대비 53~61%로 확정해 유엔에 제출했습니다. 2026년 8월에는 「탄소중립기본법」을 개정해 2035년 목표를 법에 담고, 2040년·2045년 목표를 정할 범위도 정했습니다.",
  targets: [
    {
      year: "2030",
      rate: "40%",
      basis: "2030 NDC (2021년 상향), 제1차 국가 탄소중립·녹색성장 기본계획",
    },
    {
      year: "2035",
      rate: "53~61%",
      basis: "2035 NDC (2025년 11월 확정, 유엔 제출), 탄소중립기본법 명시",
    },
    {
      year: "2040",
      rate: "69~80%",
      basis: "범위 안에서 2031년 6월까지 대통령령으로 확정 (탄소중립기본법 개정)",
    },
    {
      year: "2045",
      rate: "84~90%",
      basis: "범위 안에서 2036년 6월까지 대통령령으로 확정 (탄소중립기본법 개정)",
    },
  ],
  sectors: {
    title: "2035 NDC 부문별 감축률 (2018년 대비)",
    items: [
      { label: "전력", value: "68.8~75.3%" },
      { label: "수송", value: "60.2~62.8%" },
      { label: "건물", value: "53.6~56.2%" },
      { label: "산업", value: "24.3~31%" },
    ],
    note: "2018년 순배출량 7억 4,230만 톤 기준입니다. 냉매(수소불화탄소)는 2035 NDC 부터 별도 부문으로 관리합니다.",
  },
  sources: [
    {
      label:
        "대한민국 정책브리핑, 탄소중립위 2035년까지 '온실가스 53~61% 감축안' 의결 (2025. 11. 10.)",
      url: "https://www.korea.kr/news/policyNewsView.do?newsId=148954505",
    },
    // 뉴스 기사 2건을 정부 보도자료로 교체 (2026-12-07 원문 확인: 부문별 감축률 표, 2040·2045 범위·시한)
    {
      label:
        "기후에너지환경부 보도자료, 2035 국가 온실가스 감축목표 및 제4기 배출권거래제 할당계획, 국무회의서 확정 (2025. 11. 11.)",
      url: "https://www.korea.kr/briefing/pressReleaseView.do?newsId=156727601",
    },
    {
      label:
        "기후에너지환경부 보도자료, 기후위기 대응을 위한 탄소중립기본법 개정안, 기후적응법 제정안 국회 통과 (2026. 8. 26.)",
      url: "https://www.mcee.go.kr/home/web/board/read.do?menuId=10598&boardId=1886480&boardMasterId=939",
    },
  ],
} as const;

/** 정부 탄소중립 목표(막대 그래프 이미지)를 도표 데이터로 — 제1차 국가 기본계획(2023) 기준 */
export const NATIONAL_TARGET_CHART: StaticChart = {
  title: "정부 탄소중립 목표",
  description:
    "2030년 순배출량 436.6백만 톤(2018년 대비 40% 감축), 2050년 순배출량 0(100% 감축)을 목표로 합니다. 제1차 국가 탄소중립·녹색성장 기본계획(2023년) 기준이며, 2018년 배출량은 당시 공표값(1996 IPCC 지침)입니다.",
  unit: "백만 톤",
  chartType: "bar",
  categoryLabel: "연도",
  series: ["배출량", "흡수·제거량", "순배출량"],
  rows: [
    { label: "2018", values: [727.6, null, 727.6] },
    { label: "2030", values: [507.1, -70.5, 436.6] },
    { label: "2050(A안)", values: [80.4, -80.4, 0] },
    { label: "2050(B안)", values: [117.3, -117.3, 0] },
  ],
  source: "제1차 국가 탄소중립·녹색성장 기본계획 (2023. 4.)",
  sourceUrl: NATIONAL_PLAN_URL,
};

export const NATIONAL_SCENARIO_TABLE: InfoTableData = {
  caption: "정부 2050 탄소중립 시나리오 (A안·B안)",
  head: [[{ text: "구분" }, { text: "부문" }, { text: "A안" }, { text: "B안" }]],
  rowHeaderCols: 2,
  rows: [
    [
      { text: "배출", rowSpan: 7, th: true },
      { text: "전환", th: true },
      { text: "화력발전 전면 중단", align: "left" },
      { text: "화력발전 중 LNG 일부 잔존 가정", align: "left" },
    ],
    [
      { text: "산업", th: true },
      {
        text: "저탄소 에너지 전환과 혁신기술의 조기 도입\n탄소계 공정을 수소환원제철로 대체하고 전기로 조강 확대\n석유화학·정유 산업 등의 연료 전환 및 원료 전환",
        colSpan: 2,
        align: "left",
        th: false,
      },
    ],
    [
      { text: "건물", th: true },
      {
        text: "고효율 기기 보급 등 에너지효율 향상 및 에너지 수요 관리 강화\n고효율 기기 보급 및 스마트에너지 관리를 통한 에너지 수요·관리 강화\n신재생에너지 보급과 화석연료 사용 기기의 전력화 추진",
        colSpan: 2,
        align: "left",
        th: false,
      },
    ],
    [
      { text: "수송", th: true },
      { text: "도로 부문 전기·수소차 등으로 전면 전환", align: "left", th: false },
      { text: "도로 부문 내연기관차의 대체연료(e-fuel 등) 사용 가정", align: "left" },
    ],
    [
      { text: "농축수산", th: true },
      {
        text: "저탄소 농업 확산, 가축분뇨 에너지화 및 농기계 저탄소 연료 전환",
        colSpan: 2,
        align: "left",
        th: false,
      },
    ],
    [
      { text: "폐기물", th: true },
      {
        text: "감량 및 재활용 확대와 바이오플라스틱 전환, 메탄가스 활용 확대",
        colSpan: 2,
        align: "left",
        th: false,
      },
    ],
    [
      { text: "수소", th: true },
      { text: "국내 생산 수소 전량 수전해 수소(그린수소)로 공급", align: "left", th: false },
      { text: "국내 생산 수소 일부 부생·추출 수소로 공급", align: "left" },
    ],
    [
      { text: "흡수 및 제거", rowSpan: 2, th: true },
      { text: "흡수원", th: true },
      {
        text: "숲 가꾸기, 산림 보전 및 복원, 도시숲 가꾸기 등 지속 추진\n연안 및 내륙습지, 바다숲 조성을 통한 흡수원 확대",
        colSpan: 2,
        align: "left",
      },
    ],
    [
      { text: "이산화탄소 포집 및 활용·저장(CCUS)", th: true },
      {
        text: "CCUS 연구개발을 통한 상용화, 지원을 통한 민간 확산 기반 마련",
        colSpan: 2,
        align: "left",
        th: false,
      },
    ],
  ],
  source: `2050 탄소중립 시나리오 (2021. 10.), ${NATIONAL_COMMITTEE}`,
  sourceUrl: NATIONAL_SCENARIO_URL,
  minWidth: "min-w-[640px]",
};
