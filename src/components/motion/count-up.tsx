"use client";

import { useEffect, useRef } from "react";

const DURATION = 1400;
const NUMBER = /\d[\d,]*(?:\.\d+)?/;

/** 0부터 목표 값까지의 중간 값을 원래 표기(소수 자릿수·천 단위 쉼표)대로 만든다 */
function formatLike(template: string, value: number) {
  const decimals = template.split(".")[1]?.length ?? 0;
  const fixed = value.toFixed(decimals);
  if (!template.includes(",")) return fixed;
  const [int, frac] = fixed.split(".");
  return Number(int).toLocaleString("en-US") + (frac ? `.${frac}` : "");
}

const easeOutCubic = (t: number) => 1 - (1 - t) ** 3;

/**
 * 숫자 카운트업 — 화면에 들어오면 0부터 값까지 올라간다.
 * 값은 관리자가 자유롭게 적는 글자이므로 첫 숫자만 움직이고 앞뒤 글자(−, %, 약 등)는 그대로 둔다.
 * 숫자가 없거나 '동작 줄이기' 설정이면 값을 그대로 보여 준다. 화면 읽기 프로그램에는 최종 값만 읽힌다.
 */
export function CountUp({ value, className }: { value: string; className?: string }) {
  // 숫자는 화면 갱신마다 React 를 다시 그리지 않도록 글자만 직접 바꾼다
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const match = value.match(NUMBER);
    const el = ref.current;
    if (!match || match.index === undefined || !el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!("IntersectionObserver" in window)) return;

    const raw = match[0];
    const target = Number(raw.replace(/,/g, ""));
    if (!Number.isFinite(target) || target === 0) return;
    const before = value.slice(0, match.index);
    const after = value.slice(match.index + raw.length);
    const render = (n: number) => (el.textContent = before + formatLike(raw, n) + after);

    let frame = 0;
    // 화면에 들어오기 전에는 0으로 두었다가 (값 → 0 으로 튀지 않게) 들어오면 올라간다
    render(0);
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        io.disconnect();
        const start = performance.now();
        const tick = (now: number) => {
          const t = Math.min((now - start) / DURATION, 1);
          render(target * easeOutCubic(t));
          if (t < 1) frame = requestAnimationFrame(tick);
          else el.textContent = value;
        };
        frame = requestAnimationFrame(tick);
      },
      { rootMargin: "0px 0px -8% 0px" },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(frame);
      el.textContent = value;
    };
  }, [value]);

  return (
    <span className={className}>
      <span ref={ref} aria-hidden>
        {value}
      </span>
      <span className="sr-only">{value}</span>
    </span>
  );
}
