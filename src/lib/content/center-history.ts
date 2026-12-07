/** 연혁 날짜 표시 — 설립 과정(CENTER_ESTABLISHMENT)과 같은 "2027. 03." 형식, 월이 없으면 "2027." */
export function formatHistoryDate(year: number, month: number | null): string {
  return month ? `${year}. ${String(month).padStart(2, "0")}.` : `${year}.`;
}
