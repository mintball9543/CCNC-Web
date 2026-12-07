import { describe, expect, it } from "vitest";
import { CONTENT_TABLE_SLUGS, SYSTEM_CHART_SLUGS } from "@/lib/config/charts";
import { CHUNGNAM_PLAN_URL, NATIONAL_INVENTORY_URL } from "./carbon-info";
import { contentTableDefault, toInfoTable, withDefaultTableSourceUrl } from "./content-tables";
import { systemChartDefault, withDefaultSourceUrl } from "./system-charts";

describe("출처 링크 처음 값", () => {
  it("모든 고정 도표에 공식 원문 링크가 있다", () => {
    for (const slug of Object.values(SYSTEM_CHART_SLUGS)) {
      expect(systemChartDefault(slug).sourceUrl, slug).toMatch(/^https:\/\//);
    }
  });

  it("링크 없이 저장된 도표는 출처 글자가 같을 때만 처음 값 링크를 붙인다", () => {
    const def = systemChartDefault(SYSTEM_CHART_SLUGS.chungnamTargets);
    const saved = { ...def, sourceUrl: null };
    expect(withDefaultSourceUrl(saved).sourceUrl).toBe(CHUNGNAM_PLAN_URL);
    expect(withDefaultSourceUrl({ ...saved, source: "다른 자료" }).sourceUrl).toBeNull();
    const custom = { ...def, sourceUrl: "https://example.go.kr/a" };
    expect(withDefaultSourceUrl(custom).sourceUrl).toBe("https://example.go.kr/a");
  });

  it("예전에 저장된 표(출처 링크 항목 없음)에도 처음 값 링크를 붙인다", () => {
    const slug = CONTENT_TABLE_SLUGS.koreaSectorEmissions;
    const old = contentTableDefault(slug);
    delete old.sourceUrl;
    const fixed = withDefaultTableSourceUrl(slug, old);
    expect(fixed.sourceUrl).toBe(NATIONAL_INVENTORY_URL);
    expect(toInfoTable(fixed).sourceUrl).toBe(NATIONAL_INVENTORY_URL);
  });
});
