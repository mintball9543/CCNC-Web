/**
 * 충남 탄소중립 메뉴 콘텐츠 — 기존 홈페이지 '탄소중립 정보' 14개 페이지를 옮긴 것.
 * 이미지(모식도·그래프·전략도)는 텍스트·표·도표 데이터로 다시 작성했다.
 * 기존 자료의 오탈자·명백한 오류는 ISSUES.md CONTENT-008 목록대로 바로잡았다.
 *
 * 내용은 페이지별로 carbon-info/ 폴더에 나눠 두고, 여기서 한꺼번에 내보낸다.
 */
export * from "./carbon-info/types";
export { CHUNGNAM_PLAN_URL, NATIONAL_PLAN_URL } from "./carbon-info/internal";
export * from "./carbon-info/understanding";
export * from "./carbon-info/vision-2045";
export * from "./carbon-info/emissions";
export * from "./carbon-info/sector-targets";
