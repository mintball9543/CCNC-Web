"use client";

import { useEffect } from "react";

const SELECTOR = "[data-reveal]:not([data-revealed])";

/**
 * 하위 페이지 본문(`data-reveal-scope`)에서 자동으로 등장 효과를 붙일 요소:
 * 최상위 <section> 과 `data-reveal-auto` 가 붙은 카드(도표 카드 등). 둘 다 없으면 본문의 바로 아래 요소.
 */
function autoTargets(scope: Element): Element[] {
  const sections = Array.from(scope.querySelectorAll("section")).filter(
    (el) => !el.parentElement?.closest("section"),
  );
  const cards = Array.from(scope.querySelectorAll("[data-reveal-auto]"));
  const found = [...sections, ...cards];
  return found.length > 0 ? found : Array.from(scope.children);
}

/**
 * 스크롤 등장 효과 — `data-reveal` 이 붙은 요소가 화면에 들어오면 `data-revealed` 를 붙인다.
 * 실제 움직임(살짝 위로 떠오르며 나타남, 도표 막대 자라나기)은 globals.css 에서 정의하며,
 * 스크립트가 꺼져 있거나 '동작 줄이기' 설정이면 CSS 가 숨기지 않으므로 내용은 항상 보인다.
 *
 * 하위 페이지는 페이지마다 표시를 달지 않고 본문 영역(`data-reveal-scope`)에서 자동으로 고른다.
 * 이때 이미 화면 안에 있는 요소는 깜빡이지 않도록 바로 보이게 두고, 아래쪽 요소만 스크롤할 때 나타난다.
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
    const scan = () => {
      document.querySelectorAll("[data-reveal-scope]").forEach((scope) => {
        for (const el of autoTargets(scope)) {
          if (el.hasAttribute("data-reveal")) continue;
          if (el.getBoundingClientRect().top < window.innerHeight) reveal(el);
          el.setAttribute("data-reveal", "");
        }
      });
      document.querySelectorAll(SELECTOR).forEach((el) => io.observe(el));
    };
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
