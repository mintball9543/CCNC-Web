/** 기후·탄소 뉴스 (외부 기사·글 수집 게시판) 도메인 타입 */

/** pending: 검토 대기 / published: 게시 중 / rejected: 제외(같은 글이 다시 수집되지 않도록 주소만 남김) */
export const NEWS_CLIP_STATUSES = ["pending", "published", "rejected"] as const;
export type NewsClipStatus = (typeof NEWS_CLIP_STATUSES)[number];

/** rss: RSS·Atom 주소 / mcee: 기후에너지환경부 보도자료 목록 화면 (RSS 를 제공하지 않아 목록을 읽음) */
export type NewsFeedKind = "rss" | "mcee";

export interface NewsClip {
  id: number;
  status: NewsClipStatus;
  title: string;
  /** 센터가 쓴 소개 — 홈페이지에 나오는 글 */
  summary: string;
  /** 출처가 제공한 원문 앞부분 — 관리자 검토용, 홈페이지에는 나오지 않음 */
  excerpt: string;
  url: string;
  sourceName: string;
  imageUrl: string;
  publishedAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

export type PublicNewsClip = Pick<
  NewsClip,
  "id" | "title" | "summary" | "url" | "sourceName" | "imageUrl" | "publishedAt"
>;

export interface NewsFeed {
  id: number;
  name: string;
  url: string;
  kind: NewsFeedKind;
  /** 쉼표로 나눈 단어 — 제목에 하나라도 있으면 가져온다. 비우면 모두 가져온다 */
  keywords: string;
  isEnabled: boolean;
  lastCheckedAt: Date | null;
  /** 마지막 수집에서 새로 들어온 건수 */
  lastAdded: number;
  lastError: string | null;
  updatedAt: Date;
}
