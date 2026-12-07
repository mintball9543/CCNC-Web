/** 문의 게시판 도메인 타입 */
export type InquiryStatus = "pending" | "answered";

export interface Inquiry {
  id: number;
  title: string;
  content: string;
  authorName: string;
  email: string;
  phone: string | null;
  isPrivate: boolean;
  answer: string | null;
  answeredBy: string | null;
  answeredAt: Date | null;
  notifiedAt: Date | null;
  /** 관리자가 공개 화면에서 숨김 */
  isHidden: boolean;
  /** 비밀번호 설정 여부 (해시는 노출하지 않음) */
  hasPassword: boolean;
  createdAt: Date;
  updatedAt: Date;
}

/** 공개 목록용 요약 (개인정보·본문 제외) */
export interface InquirySummary {
  id: number;
  title: string;
  maskedAuthor: string;
  isPrivate: boolean;
  /** 관리자가 숨긴 문의 (공개 목록에는 나오지 않으므로 관리자 화면에서만 true) */
  isHidden: boolean;
  status: InquiryStatus;
  createdAt: Date;
}

/** 공개 상세 — 비공개 글은 본문/답변이 비어 있다 */
export interface PublicInquiryDetail extends InquirySummary {
  content: string | null;
  answer: string | null;
  answeredAt: Date | null;
  /** 비밀번호가 설정된 문의 (비공개 문의 또는 이전 방식으로 작성된 공개 문의) */
  hasPassword: boolean;
}
