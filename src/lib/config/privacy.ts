/**
 * 개인정보처리방침 공통 값 — `/privacy` 페이지와 문의 작성 화면의 동의 문구가 같은 값을 쓴다.
 *
 * ⚠️ `null` 인 값은 센터가 아직 정하지 않은 항목이다. 페이지에 '확인 필요' 표시로 드러나며,
 *    사이트 공개 전에 모두 채워야 한다. (ISSUES.md CONTENT-011)
 */
export const privacyPolicy = {
  /** 시행일 (YYYY년 M월 D일) — 사이트 공개일 */
  effectiveDate: "2026년 12월 1일" as string | null,

  /**
   * 문의 게시판 개인정보 보유 기간 — TECH-008 자동 파기 기준.
   * 작성자 확인 쿠키(2년)와 맞춰 작성일로부터 2년.
   */
  inquiryRetention: "문의 작성일로부터 2년" as string | null,

  /** 관리자 접속기록 보존 기간 — 코드의 AUDIT_RETENTION_DAYS(365일)와 같아야 한다 */
  auditLogRetention: "1년",

  /** 문의 작성자 확인 쿠키 유효 기간 — src/lib/inquiry/owner.ts 의 MAX_AGE_SECONDS */
  inquiryOwnerCookieAge: "2년",

  /** 관리자 로그인 쿠키 유효 기간 — src/lib/auth/token.ts 의 SESSION_MAX_AGE_SECONDS */
  adminSessionAge: "8시간",

  // 개인정보 보호책임자·열람청구 창구는 센터 자체로 표시하고, 연락처는 관리자 > 기관 정보 값을 쓴다

  /** 개인정보 처리 위탁 — 수탁자(업체명)가 정해지지 않은 업무는 null */
  processors: [
    {
      work: "홈페이지 서버 호스팅(서버 및 데이터 보관)",
      company: "카페24(주)" as string | null,
    },
    {
      work: "문의 답변 알림 전자우편 발송",
      company: "Mailgun Technologies, Inc." as string | null,
    },
  ],

  /**
   * 개인정보의 국외 이전 — 「개인정보 보호법」 제28조의8 제2항 고지 사항. 이전받는 자마다 한 항목.
   * - 카페24: 이지업 서버호스팅 상품 안내에 "일본에 위치한 서버를 기반으로 제공"으로 명시
   *   (2026-12-15 확인, 도시 비공개). 연락처는 카페24 개인정보처리방침의 개인정보보호팀.
   * - Mailgun: 운영 .env 의 SMTP_HOST=smtp.mailgun.org → 미국(US) 리전(EU 는 smtp.eu.mailgun.org).
   *   연락처는 Mailgun 개인정보처리방침의 Sinch 그룹 개인정보보호책임자(DPO) 주소. 리전을 바꾸면 country 도 고칠 것.
   */
  overseasTransfers: [
    {
      recipient: "카페24(주)",
      recipientContact: "개인정보보호팀 1588-3284, privacy@cafe24corp.com",
      country: "일본",
      items: "제2조의 문의 게시판·홈페이지 관리자 처리 항목 전부",
      timing: "문의 작성 등 홈페이지 이용 시점에 정보통신망을 통하여 전송하여 서버에 보관",
      purpose: "홈페이지 서버 호스팅(서버 및 데이터 보관)",
      retention: "제2조의 보유 기간 또는 위탁계약 종료 시까지",
    },
    {
      recipient: "Mailgun Technologies, Inc.",
      recipientContact: "dpo@sinch.com",
      country: "미국",
      items: "문의 작성자 이름·이메일, 문의 제목, 답변 내용",
      timing: "문의에 답변이 등록될 때 정보통신망을 통하여 전송",
      purpose: "문의 답변 알림 전자우편 발송",
      // Free 요금제 기준(2026-12-15 사용자가 대시보드에서 본문 보관 안 함 확인): 본문 0일, 로그·Events API 1일.
      // 요금제를 바꾸면 보관 기간이 달라지므로 이 문구도 고칠 것.
      // 반송·스팸 신고 주소(Suppressions: Bounces·Complaints)는 기한 없이 남아 끌 수 없음 →
      // 관리자가 매월 대시보드 Send > Sending > Suppressions 에서 삭제 (2026-12-15 결정)
      retention:
        "메일 본문은 보관하지 않으며, 발송 기록(받는 사람·제목)은 발송 후 1일간 보관 후 삭제. 다만 반송·스팸 신고된 주소는 재발송 방지를 위해 Mailgun 발송 차단 목록에 보관하며, 센터가 매월 삭제",
    },
  ],
} as const;

/** 문의 작성 화면 동의 문구 — 처리방침과 같은 내용을 짧게 보여 준다 */
export const inquiryConsent = {
  items: "이름, 이메일, 연락처(선택), 비공개 문의 비밀번호(암호화 저장)",
  purpose: "문의 접수, 본인 확인, 답변 및 답변 알림 전자우편 발송",
  retention: privacyPolicy.inquiryRetention,
} as const;

/** 문의 작성 화면 국외 이전 안내 — 처리방침 국외 이전 조항과 같은 값을 쓴다 */
export const inquiryOverseasConsent = privacyPolicy.overseasTransfers;
