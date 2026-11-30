"use client";

import { useCallback, useRef, useState } from "react";
import { FloatingNav, useScrolledPast } from "@/components/content/floating-nav";
import { useReducedMotion } from "@/hooks/use-reduced-motion";
import { cn } from "@/lib/utils/cn";

export interface TocItem {
  id: string;
  title: string;
}

/** 현재 읽고 있는 구역: 제목이 화면 위쪽 35% 선을 지난 마지막 구역 */
function currentSection(items: readonly TocItem[]) {
  const line = window.innerHeight * 0.35;
  let active = items[0]?.id ?? null;
  for (const item of items) {
    const el = document.getElementById(item.id);
    if (el && el.getBoundingClientRect().top <= line) active = item.id;
  }
  // 맨 아래까지 내리면 마지막 구역
  if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4)
    active = items[items.length - 1]?.id ?? active;
  return active;
}

/**
 * 긴 페이지의 목차.
 * - 본문 위에 가로형 목차를 보여 주고, 스크롤로 가려지면 따라다니는 목차(FloatingNav)를 띄운다.
 */
export function PageToc({
  items,
  inlineGridClassName = "sm:grid-cols-4",
}: {
  items: readonly TocItem[];
  /** 본문 위 가로형 목차의 열 구성 (항목 수에 맞춰 조정) */
  inlineGridClassName?: string;
}) {
  const inlineRef = useRef<HTMLElement>(null);
  const [active, setActive] = useState<string | null>(null);
  const reduced = useReducedMotion();
  const updateActive = useCallback(() => setActive(currentSection(items)), [items]);
  const inlineHidden = useScrolledPast(inlineRef, updateActive);

  const behavior: ScrollBehavior = reduced ? "auto" : "smooth";
  const goTo = (id: string, e: React.MouseEvent) => {
    const el = document.getElementById(id);
    if (!el) return;
    e.preventDefault();
    el.scrollIntoView({ behavior, block: "start" });
    history.replaceState(null, "", `#${id}`);
    // 키보드·스크린리더 사용자를 위해 제목으로 초점 이동
    const heading = el.querySelector<HTMLElement>("h2");
    if (heading) {
      heading.tabIndex = -1;
      heading.focus({ preventScroll: true });
    }
  };

  const numbered = (i: number) => String(i + 1).padStart(2, "0");

  return (
    <>
      {/* 본문 위 가로형 목차 */}
      <nav ref={inlineRef} aria-label="이 페이지의 내용" className="rounded-2xl bg-muted/60 p-5">
        <ol className={cn("grid gap-2", inlineGridClassName)}>
          {items.map((s, i) => (
            <li key={s.id}>
              <a
                href={`#${s.id}`}
                onClick={(e) => goTo(s.id, e)}
                className="flex items-center gap-2 rounded-lg px-2 py-1.5 font-medium hover:text-primary"
              >
                <span className="font-mono text-sm text-primary">{numbered(i)}</span>
                {s.title}
              </a>
            </li>
          ))}
        </ol>
      </nav>

      <FloatingNav
        items={items}
        activeId={active}
        visible={inlineHidden}
        onSelect={goTo}
        heading="이 페이지의 내용"
        buttonLabel="목차"
        listId="floating-toc"
      />
    </>
  );
}
