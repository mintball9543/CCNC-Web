import Link from "next/link";
import { Card } from "@/components/ui/feedback";
import { cn } from "@/lib/utils/cn";
import { formatNumber } from "@/lib/utils/format";
import { addDays, addMonths, heatLevel, monthCalendar, type VisitBucket } from "@/lib/visits/stats";

/** 관리자 > 방문자 통계의 월별 달력 */
const WEEKDAYS = ["일", "월", "화", "수", "목", "금", "토"];
const HEAT = [
  "bg-card",
  "bg-primary/10",
  "bg-primary/25",
  "bg-primary/45",
  "bg-primary text-primary-foreground",
] as const;

/** 월별 달력 — 날짜 칸에 방문자 수, 많을수록 진한 색 */
export function VisitCalendar({
  month,
  today,
  days,
  monthHref,
}: {
  month: string;
  today: string;
  days: VisitBucket[];
  /** 달력 월 이동 주소 (month 가 없으면 이번 달) */
  monthHref: (month?: string) => string;
}) {
  const byDay = new Map(days.map((d) => [d.key, d]));
  const max = Math.max(0, ...days.map((d) => d.visitors));
  const total = days.reduce(
    (acc, d) => ({ visitors: acc.visitors + d.visitors, pageViews: acc.pageViews + d.pageViews }),
    { visitors: 0, pageViews: 0 },
  );
  const currentMonth = today.slice(0, 7);
  const isCurrent = month === currentMonth;
  // 평균은 지난 날짜(이번 달은 오늘까지)로 나눈다
  const elapsed = isCurrent
    ? Number(today.slice(8))
    : Number(addDays(`${addMonths(month, 1)}-01`, -1).slice(8));
  const title = `${month.slice(0, 4)}년 ${Number(month.slice(5))}월`;
  const prev = addMonths(month, -1);
  const next = addMonths(month, 1);
  const navClass =
    "inline-flex h-9 items-center rounded-md border border-border px-3 text-sm transition hover:bg-muted";

  return (
    <section aria-labelledby="visit-calendar-heading" className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="visit-calendar-heading" className="scroll-mt-24 text-lg font-bold">
          {title} 방문자 달력
        </h2>
        <nav aria-label="달력 월 이동" className="flex items-center gap-2">
          <Link href={monthHref(prev)} className={navClass}>
            <span aria-hidden>‹</span>
            <span className="ml-1">이전 달</span>
          </Link>
          {!isCurrent && (
            <Link href={monthHref()} className={navClass}>
              이번 달
            </Link>
          )}
          {isCurrent ? (
            <span
              className={cn(navClass, "cursor-not-allowed opacity-40 hover:bg-transparent")}
              aria-disabled
            >
              <span className="mr-1">다음 달</span>
              <span aria-hidden>›</span>
            </span>
          ) : (
            <Link href={monthHref(next === currentMonth ? undefined : next)} className={navClass}>
              <span className="mr-1">다음 달</span>
              <span aria-hidden>›</span>
            </Link>
          )}
        </nav>
      </div>

      <Card className="p-3 sm:p-6">
        <dl className="mb-4 flex flex-wrap gap-x-6 gap-y-1 text-sm">
          <div className="flex gap-1.5">
            <dt className="text-muted-foreground">합계</dt>
            <dd className="font-semibold tabular-nums">{formatNumber(total.visitors)}명</dd>
          </div>
          <div className="flex gap-1.5">
            <dt className="text-muted-foreground">하루 평균</dt>
            <dd className="font-semibold tabular-nums">
              {formatNumber(Math.round(total.visitors / elapsed))}명
            </dd>
          </div>
          <div className="flex gap-1.5">
            <dt className="text-muted-foreground">가장 많은 날</dt>
            <dd className="font-semibold tabular-nums">{max ? `${formatNumber(max)}명` : "-"}</dd>
          </div>
          <div className="flex gap-1.5">
            <dt className="text-muted-foreground">페이지 열람</dt>
            <dd className="font-semibold tabular-nums">{formatNumber(total.pageViews)}회</dd>
          </div>
        </dl>

        <table className="w-full table-fixed border-separate border-spacing-1 text-sm sm:border-spacing-1.5">
          <caption className="sr-only">
            {title} 날짜별 방문자 수 (색이 진할수록 방문자가 많음)
          </caption>
          <thead>
            <tr>
              {WEEKDAYS.map((w, i) => (
                <th
                  key={w}
                  scope="col"
                  className={cn(
                    "pb-1 text-xs font-medium",
                    i === 0 ? "text-red-600" : i === 6 ? "text-blue-600" : "text-muted-foreground",
                  )}
                >
                  {w}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {monthCalendar(month).map((week) => (
              <tr key={week.find(Boolean)}>
                {week.map((day, i) => {
                  if (!day) return <td key={`empty-${i}`} aria-hidden />;
                  const future = day > today;
                  const count = byDay.get(day) ?? { visitors: 0, pageViews: 0 };
                  const level = future ? 0 : heatLevel(count.visitors, max);
                  const date = `${Number(day.slice(5, 7))}월 ${Number(day.slice(8))}일(${WEEKDAYS[i]})`;
                  return (
                    <td
                      key={day}
                      title={
                        future
                          ? undefined
                          : `${date} 방문자 ${formatNumber(count.visitors)}명 · 페이지 열람 ${formatNumber(count.pageViews)}회`
                      }
                      className={cn(
                        "h-14 rounded-md border border-border/70 p-1 align-top sm:h-20 sm:p-2",
                        HEAT[level],
                        future && "bg-muted/40 text-muted-foreground/60",
                        day === today && "ring-2 ring-foreground ring-offset-1",
                      )}
                    >
                      <span
                        className={cn(
                          "block text-[11px] leading-none sm:text-xs",
                          level < 4 && !future && "text-muted-foreground",
                        )}
                      >
                        {Number(day.slice(8))}
                        {day === today && <span className="sr-only"> (오늘)</span>}
                      </span>
                      {future ? null : (
                        <>
                          <span className="mt-1.5 block text-right text-sm font-bold tabular-nums sm:mt-2 sm:text-lg">
                            <span className="sr-only">방문자 </span>
                            {formatNumber(count.visitors)}
                            <span className="sr-only">명</span>
                          </span>
                          <span
                            className={cn(
                              "hidden text-right text-[11px] tabular-nums sm:block",
                              level < 4 && "text-muted-foreground",
                            )}
                          >
                            <span className="sr-only">페이지 열람 </span>
                            {formatNumber(count.pageViews)}회
                          </span>
                        </>
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>

        <div
          className="mt-3 flex items-center justify-end gap-1.5 text-xs text-muted-foreground"
          aria-hidden
        >
          <span>적음</span>
          {HEAT.map((cls) => (
            <span key={cls} className={cn("size-3.5 rounded-sm border border-border/70", cls)} />
          ))}
          <span>많음</span>
        </div>
      </Card>
    </section>
  );
}
