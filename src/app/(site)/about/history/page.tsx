import { CENTER_ESTABLISHMENT, REGIONAL_CENTER } from "@/lib/content/center-plan";
import { formatHistoryDate } from "@/lib/content/center-history";
import { getCenterHistory } from "@/lib/queries/site";
import { navMetadata } from "@/lib/seo";

export const metadata = navMetadata("/about/history");

/**
 * 설립근거·연혁
 * - 설립근거·설립 과정: src/lib/content/center-plan.ts (코드 고정)
 * - 연혁: 관리자 > 연혁. 등록된 항목이 없으면 영역을 숨긴다.
 */
export default async function Page() {
  const history = await getCenterHistory();
  return (
    <div className="space-y-12">
      <section aria-labelledby="basis-heading">
        <h2 id="basis-heading" className="mb-4 text-[1.375rem] font-bold">
          설립근거
        </h2>
        <div className="space-y-4 leading-relaxed">
          <p className="rounded-2xl bg-primary-soft px-6 py-5">{REGIONAL_CENTER.basis}</p>
          <p>{REGIONAL_CENTER.operator}</p>
          <p>{REGIONAL_CENTER.nationwide}</p>
          <p>{REGIONAL_CENTER.role}</p>
        </div>
      </section>

      <Timeline
        id="establishment-heading"
        title="설립 과정"
        items={CENTER_ESTABLISHMENT.map((h) => ({ date: h.date, text: h.text }))}
      />

      {history.length > 0 && (
        <Timeline
          id="history-heading"
          title="연혁"
          items={history.map((h) => ({
            key: h.id,
            date: formatHistoryDate(h.year, h.month),
            text: h.text,
          }))}
        />
      )}
    </div>
  );
}

function Timeline({
  id,
  title,
  items,
}: {
  id: string;
  title: string;
  items: { key?: number; date: string; text: string }[];
}) {
  return (
    <section aria-labelledby={id}>
      <h2 id={id} className="mb-5 text-[1.375rem] font-bold">
        {title}
      </h2>
      <ol className="relative space-y-6 border-l-2 border-primary/30 pl-6">
        {items.map((h, i) => (
          <li key={h.key ?? i} className="relative">
            <span
              className="absolute top-1.5 -left-[1.95rem] size-3.5 rounded-full border-2 border-background bg-primary"
              aria-hidden
            />
            <p className="font-mono font-semibold text-primary">{h.date}</p>
            <p className="mt-0.5">{h.text}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
