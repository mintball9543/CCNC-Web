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
 * 메인 비주얼 — 배경 영상(코드 고정)과 관리자가 올린 행사·활동 사진 슬라이드.
 * 사진은 6초마다, 영상은 끝까지 재생된 뒤 다음으로 넘어간다.
 * 정지 버튼은 자동 넘김과 영상 재생을 함께 멈추고, '동작 줄이기' 설정 시에는 둘 다 하지 않는다
 * (영상 자리에는 첫 장면 포스터만 보인다).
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
  const videos = useRef(new Map<number, HTMLVideoElement>());
  const isVideo = Boolean(slides[index]?.videoUrl);
  const moving = !paused && !reducedMotion;

  // 새로 보이는 영상은 처음부터 (정지 후 다시 재생할 때는 이어서)
  useEffect(() => {
    const video = videos.current.get(index);
    if (video) video.currentTime = 0;
  }, [index]);

  // 지금 장면의 영상만 재생하고 나머지는 멈춘다
  useEffect(() => {
    videos.current.forEach((video, i) => {
      if (i === index && moving) video.play().catch(() => {});
      else video.pause();
    });
  }, [index, moving]);

  // 사진은 index 가 바뀔 때마다 타이머를 새로 걸어, 버튼·스와이프로 넘긴 직후 바로 또 넘어가지 않게 한다.
  // 영상은 타이머 대신 재생이 끝나면(onEnded) 넘어간다
  useEffect(() => {
    if (!moving || count < 2 || isVideo) return;
    const timer = window.setTimeout(() => setIndex((i) => (i + 1) % count), INTERVAL_MS);
    return () => window.clearTimeout(timer);
  }, [moving, count, index, isVideo]);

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
      aria-label="메인 비주얼"
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
      onTouchCancel={() => (touchStart.current = null)}
    >
      {slides.map((s, i) => {
        const className = cn(
          "absolute inset-0 -z-20 size-full object-cover transition-opacity duration-1000",
          i === index ? "opacity-100" : "opacity-0",
        );
        return s.videoUrl ? (
          <video
            key={s.id}
            ref={(el) => {
              if (el) videos.current.set(i, el);
              else videos.current.delete(i);
            }}
            src={s.videoUrl}
            poster={s.imageUrl}
            muted
            playsInline
            loop={count < 2}
            // 첫 영상만 미리 받고, 나머지는 차례가 가까워지면 받는다
            preload={i === index || i === (index + 1) % count ? "auto" : "none"}
            onEnded={() => {
              if (i === index && moving) go(index + 1);
            }}
            aria-label={i === index ? s.imageAlt : undefined}
            aria-hidden={i !== index}
            className={className}
          />
        ) : (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            key={s.id}
            src={s.imageUrl}
            alt={i === index ? s.imageAlt : ""}
            aria-hidden={i !== index}
            className={className}
            fetchPriority={i === 0 ? "high" : "low"}
            loading={i === 0 ? "eager" : "lazy"}
          />
        );
      })}
      <div
        className="absolute inset-0 -z-10 bg-gradient-to-r from-black/60 via-black/30 to-black/5"
        aria-hidden
      />

      <div className="mx-auto flex min-h-[520px] w-full max-w-7xl flex-col justify-end px-4 py-14 sm:min-h-[600px] sm:px-6 lg:min-h-[max(640px,78svh)] lg:px-8 lg:py-20">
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
              aria-label="이전 장면"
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
              aria-label="다음 장면"
            >
              <ChevronRight className="size-5" />
            </button>
            {!reducedMotion && (
              <button
                type="button"
                onClick={() => setPaused((p) => !p)}
                className="rounded-full bg-white/15 p-2 hover:bg-white/25"
                aria-label={paused ? "자동 재생 시작" : "자동 재생 정지"}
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
                  aria-label={`${i + 1}번째 장면`}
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
