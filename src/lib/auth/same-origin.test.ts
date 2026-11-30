import { describe, expect, it } from "vitest";
import { isSameOrigin } from "./same-origin";

const h = (init: Record<string, string>) => new Headers(init);

describe("isSameOrigin", () => {
  it("같은 주소면 허용", () => {
    expect(isSameOrigin(h({ origin: "https://ccnc.or.kr", host: "ccnc.or.kr" }))).toBe(true);
    expect(
      isSameOrigin(
        h({
          origin: "https://a.trycloudflare.com",
          host: "localhost:3000",
          "x-forwarded-host": "a.trycloudflare.com",
        }),
      ),
    ).toBe(true);
  });
  it("다른 사이트에서 온 요청은 거부", () => {
    expect(isSameOrigin(h({ origin: "https://evil.example", host: "ccnc.or.kr" }))).toBe(false);
    expect(isSameOrigin(h({ origin: "null", host: "ccnc.or.kr" }))).toBe(false);
  });
  it("Origin 이 없으면 통과 (세션 확인에 맡김)", () => {
    expect(isSameOrigin(h({ host: "ccnc.or.kr" }))).toBe(true);
  });
});
