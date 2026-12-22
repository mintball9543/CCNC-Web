/**
 * SVG 로고 검사 — SVG 는 글자(XML)로 된 그림이라 스크립트를 담을 수 있어 올릴 때 내용을 확인한다.
 * 정규식 검사는 1차 거름망이고, 실제 실행 차단은 /files 라우트의 SVG_RESPONSE_HEADERS 가 맡는다.
 */
const SVG_NAMESPACE = /<svg\b[^>]*\sxmlns\s*=\s*["']http:\/\/www\.w3\.org\/2000\/svg["']/;

const ACTIVE_CONTENT = [
  /<(?:[\w-]+:)?(?:script|foreignObject|iframe|object|embed|handler|listener)\b/i,
  /[\s"'/]on[a-z]+\s*=\s*["']/i,
  /(?:java|vb)script\s*:/i,
  /data\s*:\s*(?:text\/html|image\/svg)/i,
];

/** 문제가 있으면 관리자에게 보여 줄 안내 문구, 없으면 null */
export function findSvgProblem(bytes: Uint8Array): string | null {
  let text: string;
  try {
    text = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  } catch {
    return "SVG 파일의 글자 인코딩이 UTF-8 이 아닙니다. UTF-8 로 다시 저장해 주세요.";
  }
  // 엔티티는 스크립트를 숨기는 데 쓰일 수 있음 (일러스트레이터 '편집 기능 유지' 저장본에도 들어감)
  if (/<!ENTITY/i.test(text)) {
    return "SVG 에 엔티티 선언(<!ENTITY>)이 있어 올릴 수 없습니다. 일러스트레이터라면 '편집 기능 유지'를 끄고 다시 저장해 주세요.";
  }
  const body = text.replace(/<!--[\s\S]*?-->/g, "");
  if (!/^\s*(?:<\?xml[^>]*>\s*)?(?:<\?[^>]*>\s*)*(?:<!DOCTYPE[^>]*>\s*)?<svg[\s>]/i.test(body)) {
    return "파일 내용이 확장자와 일치하지 않습니다.";
  }
  // 이 선언이 없으면 브라우저가 <img> 로 그리지 못함
  if (!SVG_NAMESPACE.test(body)) {
    return 'SVG 에 xmlns="http://www.w3.org/2000/svg" 선언이 없어 화면에 표시되지 않습니다. 다시 내보내 주세요.';
  }
  if (ACTIVE_CONTENT.some((pattern) => pattern.test(text))) {
    return "SVG 에 스크립트 등 실행될 수 있는 내용이 있어 올릴 수 없습니다.";
  }
  return null;
}

/** SVG 주소를 직접 열어도 스크립트·외부 요청이 실행되지 않게 하는 응답 헤더 */
export const SVG_RESPONSE_HEADERS = {
  "Content-Security-Policy":
    "default-src 'none'; style-src 'unsafe-inline'; img-src data:; font-src data:; sandbox",
};
