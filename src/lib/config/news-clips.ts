/** 기후·탄소 뉴스 설정 */

export const NEWS_CLIP_PAGE_SIZE = 12;
/** 홈페이지에 나오는 소개 글 길이 */
export const NEWS_SUMMARY_MAX = 300;

/** 수집할 때 이보다 오래된 기사는 가져오지 않는다 (일) */
export const NEWS_COLLECT_WINDOW_DAYS = 14;
/** 검토하지 않은 글을 자동으로 제외하는 기간 (일) */
export const NEWS_PENDING_KEEP_DAYS = 60;
/** 제외한 글의 기록을 지우는 기간 (일) — 수집 기간보다 길어야 같은 글이 다시 들어오지 않는다 */
export const NEWS_REJECTED_KEEP_DAYS = 90;

export const DEFAULT_NEWS_KEYWORDS =
  "탄소, 기후, 온실가스, 넷제로, 재생에너지, 태양광, 풍력, 배출권, RE100, 에너지전환";

/**
 * 주제별 기본 그림 — 언론사 사진은 이용 허락 없이 쓸 수 없어 센터가 쓸 수 있는 사진(public/hero, Pexels 무료)을 쓴다.
 * 위에서부터 제목에 단어가 있는 첫 그림을 고르고, 없으면 마지막(초록 잎)을 쓴다.
 */
export const NEWS_TOPIC_IMAGES: { url: string; label: string; words: string[] }[] = [
  { url: "/hero/offshore-wind.jpg", label: "해상풍력", words: ["해상풍력"] },
  { url: "/hero/wind-turbines.jpg", label: "풍력", words: ["풍력", "재생에너지", "RE100", "전력"] },
  { url: "/hero/solar-farm.jpg", label: "태양광", words: ["태양광", "태양", "에너지"] },
  {
    url: "/hero/tidal-flat.jpg",
    label: "갯벌·바다",
    words: ["갯벌", "블루카본", "해양", "바다", "연안"],
  },
  { url: "/hero/green-leaves.jpg", label: "초록 잎", words: [] },
];

export function topicImageFor(title: string): string {
  const lower = title.toLowerCase();
  const hit = NEWS_TOPIC_IMAGES.find((t) => t.words.some((w) => lower.includes(w.toLowerCase())));
  return (hit ?? NEWS_TOPIC_IMAGES[NEWS_TOPIC_IMAGES.length - 1]).url;
}

/** 대표 그림으로 쓸 수 있는 주소 — 기본 그림 또는 센터가 올린 파일만 (외부 사이트 사진 주소는 받지 않음) */
export function isAllowedClipImage(url: string): boolean {
  return NEWS_TOPIC_IMAGES.some((t) => t.url === url) || /^\/files\/\d+$/.test(url);
}
