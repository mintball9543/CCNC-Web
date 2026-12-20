/**
 * 관련 사이트 유형 — 관리자 > 관련 사이트에서 고르고,
 * 센터소개 > 관련 사이트 페이지와 메인 화면 '관련 사이트'에서 이 순서대로 묶어 보여 준다.
 * 유형을 늘리거나 이름을 바꾸려면 여기만 고치면 된다(키는 DB 에 저장되므로 바꾸지 말 것).
 */
export const RELATED_SITE_CATEGORIES = [
  { key: "chungnam", label: "충남 기관·단체" },
  { key: "government", label: "정부·공공기관" },
  { key: "regional-center", label: "광역 탄소중립지원센터" },
  { key: "local-center", label: "시·군·구 탄소중립지원센터" },
  { key: "research", label: "연구기관·민간단체" },
  { key: "etc", label: "기타" },
] as const;

export type RelatedSiteCategory = (typeof RELATED_SITE_CATEGORIES)[number]["key"];

export const RELATED_SITE_CATEGORY_KEYS = RELATED_SITE_CATEGORIES.map((c) => c.key) as [
  RelatedSiteCategory,
  ...RelatedSiteCategory[],
];

export const DEFAULT_RELATED_SITE_CATEGORY: RelatedSiteCategory = "etc";

export function relatedSiteCategoryLabel(key: string): string {
  return RELATED_SITE_CATEGORIES.find((c) => c.key === key)?.label ?? "기타";
}

/** 유형 순서대로 묶기 — 사이트가 없는 유형은 빼고, 알 수 없는 키는 '기타'로 */
export function groupRelatedSites<T extends { category: string }>(
  sites: T[],
): { key: RelatedSiteCategory; label: string; sites: T[] }[] {
  const known = new Set<string>(RELATED_SITE_CATEGORY_KEYS);
  return RELATED_SITE_CATEGORIES.map((c) => ({
    key: c.key,
    label: c.label,
    sites: sites.filter((s) =>
      known.has(s.category) ? s.category === c.key : c.key === DEFAULT_RELATED_SITE_CATEGORY,
    ),
  })).filter((g) => g.sites.length > 0);
}
