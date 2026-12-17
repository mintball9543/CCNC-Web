import type { InfoCell } from "./types";

/** 탄소중립 정보 콘텐츠 내부 공용 값 (출처 주소·표 셀 도우미) — carbon-info.ts 밖에서는 쓰지 않는다 */

export const NATIONAL_COMMITTEE = "2050 탄소중립위원회(현 국가기후위기대응위원회)";

/**
 * 출처 원문 주소 — 공식 기관 게시글만 (2026-12-07 확인).
 * 충남 기본계획: 국가기후위기대응위원회 '탄소중립·녹색성장 기본계획' 게시판의 광역지자체 기본계획 글(PDF 원문).
 * 국가 기본계획: 국무조정실 '탄소중립·녹색성장 국가전략 및 제1차 국가 기본계획' 게시글(2023. 4. 원문).
 * 시나리오: 국가기후위기대응위원회 정책자료 '2050 탄소중립 시나리오'(2021. 10. 18. 의결).
 */
export const CHUNGNAM_PLAN_URL =
  "https://www.pcccr.go.kr/base/board/read?boardManagementNo=60&boardNo=3496&menuLevel=2&menuNo=96";
export const NATIONAL_PLAN_URL =
  "https://www.opm.go.kr/opm/info/2050cnc_plan.do?mode=view&articleNo=159027";
export const NATIONAL_PLAN_DRAFT_URL =
  "https://www.korea.kr/briefing/pressReleaseView.do?newsId=156558311";
export const NATIONAL_SCENARIO_URL =
  "https://www.pcccr.go.kr/base/board/read?boardManagementNo=4&boardNo=101&menuLevel=2&menuNo=15";
export const IPCC_AR6_GWP_URL = "https://www.ipcc.ch/report/ar6/wg1/chapter/chapter-7/";

export const num = (text: string): InfoCell => ({ text, align: "right" });
