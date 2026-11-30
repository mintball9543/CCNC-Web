"use client";

import { List, X } from "lucide-react";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils/cn";

export interface FloatingNavItem {
  id: string;
  title: string;
}

/**
 * 스크롤로 본문 위 목차(또는 탭)가 가려졌을 때 따라다니는 이동 메뉴.
 * - 데스크톱(lg 이상): 왼쪽 메뉴 자리에 세로형 목록 (현재 항목 강조)
 * - 모바일·태블릿: 본문을 가리지 않도록 왼쪽 아래 버튼 → 눌렀을 때만 목록 표시
 * 배출현황 목차(PageToc)와 부문별 감축목표 탭(Tabs)이 같은 모양을 쓴다.
 */
export function FloatingNav({
  items,
  activeId,
  visible,
  onSelect,
  heading,
  buttonLabel,
  listId,
  ariaCurrent = "location",
}: {
  items: readonly FloatingNavItem[];
  activeId: string | null;
  /** 본문 위 목차가 화면에서 사라졌는지 */
  visible: boolean;
  /** 항목을 눌렀을 때 (기본 링크 이동을 막으려면 e.preventDefault()) */
  onSelect: (id: string, e: React.MouseEvent) => void;
  /** 데스크톱 목록 위 제목·접근성 이름 */
  heading: string;
  /** 모바일 버튼 글자 */
  buttonLabel: string;
  listId: string;
  ariaCurrent?: "location" | "page" | "true";
}) {
  const [open, setOpen] = useState(false);
  // 떠 있는 메뉴가 사라지면 펼친 목록도 닫힌 것으로 본다
  const listOpen = open && visible;

  useEffect(() => {
    if (!listOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [listOpen]);

  const select = (id: string) => (e: React.MouseEvent) => {
    setOpen(false);
    onSelect(id, e);
  };
  const numbered = (i: number) => String(i + 1).padStart(2, "0");
  const activeIndex = items.findIndex((s) => s.id === activeId);

  return (
    <>
      {/* 데스크톱: 왼쪽 메뉴 자리에 따라다니는 세로형 목록 */}
      <nav
        aria-label={`${heading} (따라다니는 메뉴)`}
        aria-hidden={!visible}
        inert={!visible}
        className={cn(
          "fixed top-32 z-30 hidden w-56 transition duration-200 lg:block print:hidden",
          "left-[max(2rem,calc((100vw-80rem)/2+2rem))]",
          visible ? "opacity-100" : "pointer-events-none -translate-y-2 opacity-0",
        )}
      >
        <p className="mb-2 px-3 text-sm font-semibold text-muted-foreground">{heading}</p>
        <ol className="space-y-1 border-l-2 border-border">
          {items.map((s, i) => {
            const current = activeId === s.id;
            return (
              <li key={s.id}>
                <a
                  href={`#${s.id}`}
                  onClick={select(s.id)}
                  aria-current={current ? ariaCurrent : undefined}
                  className={cn(
                    "-ml-0.5 flex items-center gap-2 border-l-2 px-3 py-2 text-sm transition-colors",
                    current
                      ? "border-primary bg-primary-soft font-bold text-primary"
                      : "border-transparent text-muted-foreground hover:border-foreground/40 hover:text-foreground",
                  )}
                >
                  <span className="font-mono text-xs">{numbered(i)}</span>
                  {s.title}
                </a>
              </li>
            );
          })}
        </ol>
      </nav>

      {/* 모바일·태블릿: 왼쪽 아래 버튼 */}
      <div
        className={cn(
          "fixed bottom-4 left-4 z-40 transition duration-200 sm:bottom-6 sm:left-6 lg:hidden print:hidden",
          visible ? "opacity-100" : "pointer-events-none translate-y-2 opacity-0",
        )}
        inert={!visible}
      >
        {listOpen && (
          <nav
            id={listId}
            aria-label={heading}
            className="mb-2 w-60 rounded-2xl border border-border bg-card p-2 shadow-lg"
          >
            <ol>
              {items.map((s, i) => {
                const current = activeId === s.id;
                return (
                  <li key={s.id}>
                    <a
                      href={`#${s.id}`}
                      onClick={select(s.id)}
                      aria-current={current ? ariaCurrent : undefined}
                      className={cn(
                        "flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm",
                        current ? "bg-primary-soft font-bold text-primary" : "hover:bg-muted",
                      )}
                    >
                      <span className="font-mono text-xs">{numbered(i)}</span>
                      {s.title}
                    </a>
                  </li>
                );
              })}
            </ol>
          </nav>
        )}
        <button
          type="button"
          onClick={() => setOpen(!listOpen)}
          aria-expanded={listOpen}
          aria-controls={listId}
          className="flex h-11 items-center gap-1.5 rounded-full border border-border bg-card px-4 text-sm font-semibold shadow-lg"
        >
          {listOpen ? (
            <X className="size-4" aria-hidden />
          ) : (
            <List className="size-4" aria-hidden />
          )}
          {buttonLabel}
          {!listOpen && activeIndex >= 0 && (
            <span className="font-mono text-xs text-primary">{numbered(activeIndex)}</span>
          )}
        </button>
      </div>
    </>
  );
}

/** 요소의 아래쪽이 머리글(약 96px) 뒤로 숨었는지 — 스크롤마다 한 번씩만 계산 */
export function useScrolledPast(ref: React.RefObject<HTMLElement | null>, onUpdate?: () => void) {
  const [past, setPast] = useState(false);
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const el = ref.current;
      setPast(el ? el.getBoundingClientRect().bottom < 96 : false);
      onUpdate?.();
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [ref, onUpdate]);
  return past;
}
