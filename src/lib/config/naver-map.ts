/**
 * 네이버 지도(NAVER Cloud Platform Maps) 설정 해석 (순수 함수 — 앱과 `npm run env:check` 공용).
 * 환경 변수
 * - NAVER_MAP_CLIENT_ID : Maps Application 의 Client ID (필수 — 없으면 지도 대신 '네이버 지도에서 보기' 링크만 표시)
 * - NAVER_MAP_LAT / NAVER_MAP_LNG : 표시 위치 좌표 (선택 — 없으면 기관 주소로 위치를 찾음)
 */
export interface NaverMapConfig {
  clientId: string;
  /** 좌표를 직접 지정한 경우 (주소 검색 생략) */
  center: { lat: number; lng: number } | null;
}

export const NAVER_MAP_SCRIPT_URL = "https://oapi.map.naver.com/openapi/v3/maps.js";

export function resolveNaverMapConfig(
  env: Record<string, string | undefined>,
): NaverMapConfig | null {
  const clientId = env.NAVER_MAP_CLIENT_ID?.trim();
  if (!clientId) return null;
  const lat = Number(env.NAVER_MAP_LAT?.trim() || NaN);
  const lng = Number(env.NAVER_MAP_LNG?.trim() || NaN);
  const valid =
    Number.isFinite(lat) && Number.isFinite(lng) && Math.abs(lat) <= 90 && Math.abs(lng) <= 180;
  return { clientId, center: valid ? { lat, lng } : null };
}

/** 지도 스크립트 주소 — 주소로 위치를 찾을 때는 geocoder 서브모듈을 함께 불러온다 */
export function naverMapScriptSrc(config: NaverMapConfig): string {
  const params = new URLSearchParams({ ncpKeyId: config.clientId });
  if (!config.center) params.set("submodules", "geocoder");
  return `${NAVER_MAP_SCRIPT_URL}?${params}`;
}

/**
 * NAVER Cloud 콘솔 > Maps Application 의 'Web 서비스 URL' 에 등록해야 하는 주소.
 * 네이버 지도는 접속한 페이지의 주소(프로토콜·호스트·포트)를 등록 목록과 비교해,
 * 없으면 "인증 실패"를 낸다. 그래서 localhost 에서는 뜨던 지도가 임시주소(터널)에서는 실패한다.
 * 사이트 주소(NEXT_PUBLIC_SITE_URL)의 origin 과 개발용 localhost 를 돌려준다.
 */
export function naverMapServiceUrls(siteUrl: string | undefined): string[] {
  const urls = new Set<string>();
  try {
    if (siteUrl?.trim()) urls.add(new URL(siteUrl.trim()).origin);
  } catch {
    // 잘못된 주소는 무시
  }
  urls.add("http://localhost:3000");
  return [...urls];
}

/** 인증 실패 시 브라우저 콘솔에 남길 안내 — 지금 접속한 주소를 등록하라고 알려 준다 */
export function naverMapAuthFailureHint(origin: string): string {
  return (
    `[네이버 지도] 인증 실패: 이 주소(${origin})가 NAVER Cloud 콘솔 > Maps > Application 의 ` +
    "'Web 서비스 URL' 에 등록되어 있지 않거나 Client ID 가 맞지 않습니다. " +
    "임시주소(터널)는 실행할 때마다 바뀌면 다시 등록해야 합니다."
  );
}

/** 네이버 지도 웹에서 주소 검색 결과로 여는 링크 (API 키 없이도 동작) */
export function naverMapSearchUrl(query: string): string {
  return `https://map.naver.com/p/search/${encodeURIComponent(query)}`;
}
