"use client";

import Link from "next/link";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { type TouchEvent, useCallback, useEffect, useRef, useState } from "react";
import { useReducedMotion } from "@/hooks/use-reduced-motion";
import { cn } from "@/lib/utils/cn";
import type { HeroSlide } from "@/types";

const INTERVAL_MS = 6000;
/** 이 거리(px) 이상 가로로 밀고, 가로 이동이 세로보다 뚜렷할 때만 사진을 넘긴다 */
const SWIPE_MIN_PX = 50;

/** 문구가 아래에서 위로 올라오는 효과 — '동작 줄이기' 설정 시에는 바로 표시 */
const RISE = "motion-safe:animate-rise-in";
const delay = (ms: number) => ({ animationDelay: `${ms}ms` });

/**
 * 메인 비주얼 — 관리자가 올린 행사·활동 사진 슬라이드.
 * 자동 넘김은 정지 버튼으로 멈출 수 있고, '동작 줄이기' 설정 시 자동 넘김을 하지 않는다.
 * 문구는 내용을 key 로 삼아, 다음 사진에서 바뀐 줄만 다시 올라오고 같은 줄은 그대로 둔다.
 * 터치 화면에서는 좌우로 밀어 이전·다음 사진으로 넘긴다. `touch-action: pan-y` 로
 * 세로 스크롤은 브라우저에 그대로 맡기고, 가로 밀기만 넘김으로 처리한다.
 */
export function HeroCarousel({
  slides,
  fallbackTitle,
  fallbackSubtitle,
}: {
  slides: HeroSlide[];
  fallbackTitle: string;
  fallbackSubtitle: string;
}) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const reducedMotion = useReducedMotion();
  const count = slides.length;
  const go = useCallback((i: number) => setIndex((i + count) % count), [count]);
  const touchStart = useRef<{ x: number; y: number } | null>(null);

  // index 가 바뀔 때마다 타이머를 새로 걸어, 버튼·스와이프로 넘긴 직후 바로 또 넘어가지 않게 한다
  useEffect(() => {
    if (paused || reducedMotion || count < 2) return;
    const timer = window.setTimeout(() => setIndex((i) => (i + 1) % count), INTERVAL_MS);
    return () => window.clearTimeout(timer);
  }, [paused, reducedMotion, count, index]);

  const onTouchStart = (e: TouchEvent) => {
    if (count < 2 || e.touches.length !== 1) {
      touchStart.current = null;
      return;
    }
    const t = e.touches[0];
    touchStart.current = { x: t.clientX, y: t.clientY };
  };

  const onTouchEnd = (e: TouchEvent) => {
    const start = touchStart.current;
    touchStart.current = null;
    if (!start) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - start.x;
    const dy = t.clientY - start.y;
    if (Math.abs(dx) < SWIPE_MIN_PX || Math.abs(dx) < Math.abs(dy) * 1.5) return;
    go(dx < 0 ? index + 1 : index - 1);
  };

  const slide = slides[index];
  const title = slide.title || fallbackTitle;
  const subtitle = slide.subtitle || fallbackSubtitle;

  return (
    <section
      className={cn(
        "relative isolate overflow-hidden bg-ci-navy text-white",
        count > 1 && "touch-pan-y",
      )}
      aria-roledescription="carousel"
      aria-label="센터 활동 사진"
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
      onTouchCancel={() => (touchStart.current = null)}
    >
      {slides.map((s, i) => (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          key={s.id}
          src={s.imageUrl}
          alt={i === index ? s.imageAlt : ""}
          aria-hidden={i !== index}
          className={cn(
            "absolute inset-0 -z-20 size-full object-cover transition-opacity duration-1000",
            i === index ? "opacity-100" : "opacity-0",
          )}
          fetchPriority={i === 0 ? "high" : "low"}
          loading={i === 0 ? "eager" : "lazy"}
        />
      ))}
      <div
        className="absolute inset-0 -z-10 bg-gradient-to-r from-black/60 via-black/30 to-black/5"
        aria-hidden
      />

      <div className="mx-auto flex min-h-[420px] w-full max-w-7xl flex-col justify-end px-4 py-14 sm:px-6 lg:min-h-[520px] lg:px-8 lg:py-20">
        <div
          aria-live={paused ? "polite" : "off"}
          className="max-w-2xl [text-shadow:0_1px_14px_rgb(0_0_0/0.35)]"
        >
          <p className={cn("text-sm font-semibold tracking-wider text-ci-lime", RISE)}>
            CHUNGNAM CARBON NEUTRALITY CENTER
          </p>
          <h1
            key={title}
            className={cn(
              "mt-3 text-3xl leading-tight font-bold tracking-tight sm:text-4xl lg:text-5xl",
              RISE,
            )}
            style={delay(100)}
          >
            {title}
          </h1>
          <p
            key={subtitle}
            className={cn("mt-4 text-base text-white/90 lg:text-lg", RISE)}
            style={delay(220)}
          >
            {subtitle}
          </p>
          {slide.linkUrl && (
            <div key={slide.linkUrl} className={RISE} style={delay(340)}>
              <Link
                href={slide.linkUrl}
                className="mt-6 inline-flex h-11 items-center rounded-lg bg-white px-5 text-sm font-semibold text-ci-navy [text-shadow:none] hover:bg-white/90"
              >
                자세히 보기
              </Link>
            </div>
          )}
        </div>

        {count > 1 && (
          <div className="mt-10 flex items-center gap-3">
            <button
              type="button"
              onClick={() => go(index - 1)}
              className="rounded-full bg-white/15 p-2 hover:bg-white/25"
              aria-label="이전 사진"
            >
              <ChevronLeft className="size-5" />
            </button>
            <span className="text-sm tabular-nums">
              <strong>{index + 1}</strong> / {count}
            </span>
            <button
              type="button"
              onClick={() => go(index + 1)}
              className="rounded-full bg-white/15 p-2 hover:bg-white/25"
              aria-label="다음 사진"
            >
              <ChevronRight className="size-5" />
            </button>
            {!reducedMotion && (
              <button
                type="button"
                onClick={() => setPaused((p) => !p)}
                className="rounded-full bg-white/15 p-2 hover:bg-white/25"
                aria-label={paused ? "자동 넘김 시작" : "자동 넘김 정지"}
              >
                {paused ? <Play className="size-5" /> : <Pause className="size-5" />}
              </button>
            )}
            <div className="ml-2 flex gap-1.5">
              {slides.map((s, i) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => go(i)}
                  aria-label={`${i + 1}번째 사진`}
                  aria-current={i === index}
                  className={cn(
                    "h-1.5 rounded-full transition-all",
                    i === index ? "w-8 bg-white" : "w-3 bg-white/40",
                  )}
                />
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
