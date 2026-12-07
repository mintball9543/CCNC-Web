/**
 * '자료: ○○' 출처 표기 — 원문 주소가 있으면 새 창 링크로, 없으면 글자만 보여 준다.
 * 공식 원문 페이지(기관 게시글·보도자료)만 링크한다. (ISSUES.md 2026-12-07)
 */
export function SourceLink({ label, url }: { label: string; url?: string | null }) {
  if (!url) return <>{label}</>;
  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className="underline underline-offset-2 hover:text-primary"
    >
      {label}
      <span className="sr-only"> (새 창)</span>
    </a>
  );
}
