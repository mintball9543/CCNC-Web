import { describe, expect, it } from "vitest";
import { formatHistoryDate } from "./center-history";

describe("formatHistoryDate", () => {
  it("설립 과정과 같은 형식으로 표시한다", () => {
    expect(formatHistoryDate(2027, 3)).toBe("2027. 03.");
    expect(formatHistoryDate(2027, 12)).toBe("2027. 12.");
    expect(formatHistoryDate(2027, null)).toBe("2027.");
  });
});
