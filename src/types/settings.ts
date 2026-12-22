/** 관리자에서 수정하는 사이트 설정 타입 */

export interface ContactSettings {
  /** 도로명 주소 */
  address: string;
  /** 상세 주소 (예: 충남연구원 2층) */
  addressDetail: string;
  postalCode: string;
  phone: string;
  fax: string;
  email: string;
  /** 오시는 길 — 대중교통 안내 */
  transit: string;
  /** 오시는 길 — 주차 안내 */
  parking: string;
}

/** 조직도의 소속 하나와 그 소속에서 맡은 업무 */
export interface OrgRole {
  /** 팀 이름 — 비어 있으면 센터장 직속 */
  department: string;
  duties: string;
}

export interface OrgMember {
  id: number;
  /** 주 소속 (비어 있으면 직속) */
  department: string;
  position: string;
  name: string;
  /** 주 소속에서 맡은 업무 */
  duties: string;
  /** 함께 맡은 다른 소속·업무 (예: 사무국장이 정책연구 업무도 맡음). 연락처에는 한 번만 나온다 */
  extraRoles: OrgRole[];
  phone: string | null;
  email: string | null;
  /** staff = 센터 직원, support = 공동 연구(지원) 겸직 인력 */
  kind: "staff" | "support";
  isHead: boolean;
  isVisible: boolean;
  sortOrder: number;
  updatedAt?: Date;
}

export interface CommitteeMember {
  id: number;
  name: string;
  organization: string;
  position: string;
  note: string;
  isVisible: boolean;
  sortOrder: number;
  updatedAt?: Date;
}

/** 센터 연혁 항목 */
export interface CenterHistoryItem {
  id: number;
  year: number;
  /** 1~12, null 이면 연도만 */
  month: number | null;
  text: string;
  isVisible: boolean;
  updatedAt?: Date;
}

export interface ChartRow {
  /** 가로축 값 (예: "2024") */
  label: string;
  /** 계열별 값 (series 순서와 동일, 빈 값은 null) */
  values: (number | null)[];
}

export type ChartType = "bar" | "line" | "stacked";

export interface ChartDataset {
  id: number;
  slug: string;
  title: string;
  description: string;
  /** 도표 아래 주석 (줄마다 한 문단) */
  notes: string;
  unit: string;
  chartType: ChartType;
  categoryLabel: string;
  series: string[];
  rows: ChartRow[];
  source: string;
  sourceUrl: string | null;
  isPublished: boolean;
  showOnHome: boolean;
  sortOrder: number;
  updatedAt?: Date;
}

export interface StatHighlight {
  id: number;
  label: string;
  value: number;
  unit: string;
  description: string;
  isVisible: boolean;
  sortOrder: number;
}

export interface HeroSlide {
  id: number;
  /** 배경 영상 (코드 고정 영상만 사용, src/lib/config/hero-videos.ts). imageUrl 은 포스터 */
  videoUrl?: string;
  imageUrl: string;
  imageAlt: string;
  title: string;
  subtitle: string;
  linkUrl: string | null;
  /** 연동된 활동 갤러리 게시글 */
  postId: number | null;
  isActive: boolean;
  sortOrder: number;
  updatedAt?: Date;
}

export interface RelatedSite {
  id: number;
  name: string;
  url: string;
  logoUrl: string | null;
  /** 한두 줄 소개 (선택) */
  description: string | null;
  /** 유형 key (RELATED_SITE_CATEGORIES) */
  category: string;
  isVisible: boolean;
  sortOrder: number;
  updatedAt?: Date;
}

export interface UploadedFile {
  id: number;
  url: string;
  originalName: string;
  mimeType: string;
  size: number;
  kind: "image" | "attachment";
}

/** 홈페이지에 들어간 글자 표 (관리자 > 도표 관리 > 표) */
export interface ContentTableRow {
  cells: string[];
  /** "" 보통 · header 첫 칸(항목명)만 강조 · row 행 전체 강조 */
  style: "" | "header" | "row";
}

export interface ContentTable {
  /** 표 위 소제목 */
  title: string;
  /** 표 위 설명 문장 */
  description: string;
  caption: string;
  unit: string;
  head: string[];
  rows: ContentTableRow[];
  /** 표 아래 주석 (줄마다 한 문단) */
  notes: string;
  source: string;
  /** 출처 원문 주소 (이 항목이 생기기 전에 저장된 표에는 없을 수 있다) */
  sourceUrl?: string | null;
}
