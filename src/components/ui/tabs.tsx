"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { FloatingNav, useScrolledPast } from "@/components/content/floating-nav";
import { useReducedMotion } from "@/hooks/use-reduced-motion";
import { cn } from "@/lib/utils/cn";

interface Tab {
  id: string;
  label: string;
  content: ReactNode;
}

/**
 * 접근성 탭 (WAI-ARIA Tabs 패턴: 좌우 화살표/Home/End 이동)
 * - floating 을 주면 탭 줄이 스크롤로 가려졌을 때 배출현황 목차와 같은 모양의
 *   따라다니는 메뉴(FloatingNav)를 띄우고, 주소 #탭id 로 해당 탭을 바로 연다.
 */
export function Tabs({
  tabs,
  label,
  floating,
}: {
  tabs: Tab[];
  label: string;
  floating?: { heading: string; buttonLabel: string };
}) {
  const [active, setActive] = useState(0);
  const baseId = useId();
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const listRef = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const scrolledPast = useScrolledPast(listRef);

  // 주소에 #탭id 가 있으면 그 탭으로 시작 (서버 렌더와 맞추려고 마운트 후 반영)
  useEffect(() => {
    if (!floating) return;
    const index = tabs.findIndex((t) => `#${t.id}` === window.location.hash);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- 마운트 후 1회 주소 반영
    if (index > 0) setActive(index);
  }, [floating, tabs]);

  const select = (index: number) => {
    setActive(index);
    if (floating) history.replaceState(null, "", `#${tabs[index].id}`);
  };

  // 떠 있는 메뉴에서 고르면 탭을 바꾸고 탭 줄(새 내용의 처음)로 올라간다
  const selectFromFloating = (id: string, e: React.MouseEvent) => {
    e.preventDefault();
    const index = tabs.findIndex((t) => t.id === id);
    if (index < 0) return;
    select(index);
    listRef.current?.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
    refs.current[index]?.focus({ preventScroll: true });
  };

  const focusTab = (index: number) => {
    const next = (index + tabs.length) % tabs.length;
    select(next);
    refs.current[next]?.focus();
  };

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === "ArrowRight") focusTab(active + 1);
    else if (e.key === "ArrowLeft") focusTab(active - 1);
    else if (e.key === "Home") focusTab(0);
    else if (e.key === "End") focusTab(tabs.length - 1);
    else return;
    e.preventDefault();
  };

  return (
    <div>
      <div
        ref={listRef}
        role="tablist"
        aria-label={label}
        className="mb-6 flex scroll-mt-28 flex-wrap gap-2"
        onKeyDown={onKeyDown}
      >
        {tabs.map((tab, i) => (
          <button
            key={tab.id}
            ref={(el) => {
              refs.current[i] = el;
            }}
            type="button"
            role="tab"
            id={`${baseId}-tab-${i}`}
            aria-selected={i === active}
            aria-controls={`${baseId}-panel-${i}`}
            tabIndex={i === active ? 0 : -1}
            onClick={() => select(i)}
            className={cn(
              "rounded-full border px-4 py-2 text-sm transition",
              i === active
                ? "border-primary bg-primary font-semibold text-primary-foreground"
                : "border-border hover:bg-muted",
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>
      {tabs.map((tab, i) => (
        <div
          key={tab.id}
          role="tabpanel"
          id={`${baseId}-panel-${i}`}
          aria-labelledby={`${baseId}-tab-${i}`}
          hidden={i !== active}
          tabIndex={0}
        >
          {tab.content}
        </div>
      ))}
      {floating && (
        <FloatingNav
          items={tabs.map((t) => ({ id: t.id, title: t.label }))}
          activeId={tabs[active]?.id ?? null}
          visible={scrolledPast}
          onSelect={selectFromFloating}
          heading={floating.heading}
          buttonLabel={floating.buttonLabel}
          listId={`${baseId}-floating`}
          ariaCurrent="true"
        />
      )}
    </div>
  );
}
