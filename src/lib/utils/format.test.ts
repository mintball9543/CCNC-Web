import { describe, expect, it } from "vitest";
import {
  formatDate,
  formatDateTime,
  formatNumber,
  fromDateTimeLocalValue,
  maskName,
  toDateTimeLocalValue,
} from "./format";

describe("maskName", () => {
  it("이름 가운데를 마스킹한다", () => {
    expect(maskName("홍길동")).toBe("홍*동");
    expect(maskName("남궁민수")).toBe("남**수");
    expect(maskName("김철")).toBe("김*");
    expect(maskName("이")).toBe("*");
  });
});

describe("date formatting (Asia/Seoul)", () => {
  const date = new Date("2026-11-02T23:30:00Z"); // KST 2026-11-03 08:30

  it("formatDate", () => {
    expect(formatDate(date)).toBe("2026.11.03");
  });

  it("formatDateTime", () => {
    expect(formatDateTime(date)).toBe("2026.11.03 08:30");
  });

  it("datetime-local 값 왕복 변환", () => {
    expect(toDateTimeLocalValue(date)).toBe("2026-11-03T08:30");
    expect(fromDateTimeLocalValue("2026-11-03T08:30")?.toISOString()).toBe(date.toISOString());
    expect(fromDateTimeLocalValue("")).toBeNull();
  });
});

describe("formatNumber", () => {
  it("천 단위 구분, 소수 자릿수 고정", () => {
    expect(formatNumber(1234567)).toBe("1,234,567");
    expect(formatNumber(137.94, 1)).toBe("137.9");
    expect(formatNumber(72, 1)).toBe("72.0");
  });
});
