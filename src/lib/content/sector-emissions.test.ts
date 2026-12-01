import { describe, expect, it } from "vitest";
import { CHUNGNAM_TOTAL_DATA } from "./carbon-info";
import {
  CHUNGNAM_PLAN_SECTOR_GOALS,
  CHUNGNAM_PLAN_SINK_GOAL,
  CHUNGNAM_SOURCE_SECTOR_CHART,
  directTotalsMatch,
  formatKiloTon,
  nationalSectorShare,
  sectorEmissionView,
} from "./sector-emissions";

describe("부문별 배출량과 충남 감축목표", () => {
  it("배출원별 직접배출량 합이 지역 인벤토리 직접배출량과 맞는다", () => {
    expect(directTotalsMatch()).toBe(true);
    expect(CHUNGNAM_SOURCE_SECTOR_CHART.series[0]).toContain("전환");
  });

  it("전환·산업이 직접배출량의 대부분을 차지한다", () => {
    const s = nationalSectorShare();
    expect(s.year).toBe("2023");
    expect(s.both).toBeGreaterThan(0.9);
  });

  it("도 관리 부문 2018년 기준 합은 지자체 관리권한 2018년 배출량(17,841.6천 톤)과 같다", () => {
    const sum = CHUNGNAM_PLAN_SECTOR_GOALS.reduce((n, g) => n + g.base2018, 0);
    expect(sum).toBeCloseTo(17841.6, 1);
  });

  it("2045년 남은 배출량을 흡수원 목표로 상쇄한다 (탄소중립)", () => {
    const left = CHUNGNAM_PLAN_SECTOR_GOALS.reduce((n, g) => n + g.target2045, 0);
    expect(left).toBeLessThanOrEqual(CHUNGNAM_PLAN_SINK_GOAL.target2045);
    for (const g of CHUNGNAM_PLAN_SECTOR_GOALS) {
      expect(1 - g.target2045 / g.base2018).toBeCloseTo(parseFloat(g.rate) / 100, 2);
    }
  });

  it("천 톤 단위를 읽기 쉬운 글자로", () => {
    expect(formatKiloTon(8020)).toBe("802만 톤");
    expect(formatKiloTon(802)).toBe("80만 2천 톤");
    expect(formatKiloTon(3862.2)).toBe("386만 2천 톤");
  });

  it("부문마다 배출량 카드를 만든다", () => {
    for (const key of [
      "transition",
      "industry",
      "building",
      "transport",
      "agriculture",
      "waste",
      "sink",
    ]) {
      expect(sectorEmissionView(key, CHUNGNAM_TOTAL_DATA)?.items.length).toBeGreaterThanOrEqual(3);
    }
    expect(sectorEmissionView("foundation", CHUNGNAM_TOTAL_DATA)).toBeNull();
    const building = sectorEmissionView("building", CHUNGNAM_TOTAL_DATA)!;
    expect(building.items[1].value).toBe("80만 2천 톤");
    expect(building.items[2].value).toBe("−13.7%");
  });
});
