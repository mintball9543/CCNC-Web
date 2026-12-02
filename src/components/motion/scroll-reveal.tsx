"use client";

import { useEffect } from "react";

const SELECTOR = "[data-reveal]:not([data-revealed])";

/**
 * 스크롤 등장 효과 — `data-reveal` 이 붙은 요소가 화면에 들어오면 `data-revealed` 를 붙인다.
 * 실제 움직임(살짝 위로 떠오르며 나타남, 도표 막대 자라나기)은 globals.css 에서 정의하며,
 * 스크립트가 꺼져 있거나 '동작 줄이기' 설정이면 CSS 가 숨기지 않으므로 내용은 항상 보인다.
 * 페이지를 옮겨 새로 생긴 요소도 MutationObserver 로 찾아 등록한다.
 */
export function ScrollReveal() {
  useEffect(() => {
    const reveal = (el: Element) => el.setAttribute("data-revealed", "");
    if (!("IntersectionObserver" in window)) {
      document.querySelectorAll(SELECTOR).forEach(reveal);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          reveal(entry.target);
          io.unobserve(entry.target);
        }
      },
      { rootMargin: "0px 0px -8% 0px" },
    );
    const scan = () => document.querySelectorAll(SELECTOR).forEach((el) => io.observe(el));
    scan();
    const mo = new MutationObserver(scan);
    mo.observe(document.body, { childList: true, subtree: true });
    return () => {
      io.disconnect();
      mo.disconnect();
    };
  }, []);
  return null;
}
