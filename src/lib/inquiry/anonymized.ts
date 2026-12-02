/**
 * 보유 기간(작성일로부터 2년)이 지나 개인정보를 파기한 문의의 작성자 표시.
 * 파기된 문의는 이메일이 빈 문자열이고 이름이 이 값이다. (ISSUES.md TECH-008)
 */
export const ANONYMIZED_AUTHOR = "(파기됨)";

export function isAnonymizedInquiry(inquiry: { email: string }): boolean {
  return inquiry.email === "";
}
