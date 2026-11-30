import { describe, expect, it } from "vitest";
import { categoryOf } from "./labels";
import { ipFromHeaders, normalizeIp } from "./ip";

const h = (init: Record<string, string>) => new Headers(init);

describe("ipFromHeaders", () => {
  it("X-Forwarded-For 는 프록시가 붙인 맨 뒤 값 사용 (앞쪽은 접속자가 꾸밀 수 있음)", () => {
    expect(ipFromHeaders(h({ "x-forwarded-for": "1.1.1.1, 203.0.113.5" }), 1)).toBe("203.0.113.5");
    expect(ipFromHeaders(h({ "x-forwarded-for": "203.0.113.5" }), 1)).toBe("203.0.113.5");
  });
  it("프록시 2단이면 뒤에서 두 번째 값", () => {
    expect(ipFromHeaders(h({ "x-forwarded-for": "9.9.9.9, 203.0.113.5, 10.0.0.1" }), 2)).toBe(
      "203.0.113.5",
    );
    expect(ipFromHeaders(h({ "x-forwarded-for": "203.0.113.5" }), 2)).toBe("203.0.113.5");
  });
  it("X-Real-IP 대체, 없으면 unknown", () => {
    expect(ipFromHeaders(h({ "x-real-ip": "198.51.100.7" }))).toBe("198.51.100.7");
    expect(ipFromHeaders(h({}))).toBe("unknown");
  });
  it("IPv6 표기 정규화", () => {
    expect(normalizeIp("::ffff:127.0.0.1")).toBe("127.0.0.1");
    expect(normalizeIp("::1")).toBe("127.0.0.1");
    expect(normalizeIp("2001:db8::1")).toBe("2001:db8::1");
  });
});

describe("categoryOf", () => {
  it("동작 코드로 분류", () => {
    expect(categoryOf("view.page")).toBe("view");
    expect(categoryOf("auth.login")).toBe("auth");
    expect(categoryOf("post.delete")).toBe("change");
  });
});
