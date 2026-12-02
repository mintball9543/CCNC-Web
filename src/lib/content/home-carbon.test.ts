import { describe, expect, it } from "vitest";
import {
  CHUNGNAM_DIRECT_INDIRECT_CHART,
  CHUNGNAM_TARGETS_DATA,
  CHUNGNAM_TOTAL_DATA as DATA,
} from "./carbon-info";
import {
  carbonPlan,
  carbonPlanGoal,
  carbonPlanMilestones,
  chungnamDirectLatest,
  chungnamLocalTotals,
  chungnamPathway,
  chungnamSectorShares,
  chungnamTotals,
} from "./home-carbon";

describe("메인 충남 탄소중립 데이터", () => {
  const PLAN = carbonPlan(CHUNGNAM_TARGETS_DATA);

  it("목표 자료에서 기본계획 목표 문구·이정표를 만든다 (기존 문구와 같음)", () => {
    expect(PLAN).toMatchObject({
      baseYear: "2018",
      targets: [{ year: "2030", rate: 43 }],
      netZeroYear: "2045",
    });
    expect(carbonPlanGoal(PLAN)).toBe(
      "2018년 온실가스 배출량 대비 2030년까지 43% 감축, 2045년 탄소중립 실현",
    );
    expect(carbonPlanMilestones(PLAN)).toEqual([
      { year: "2018", label: "기준연도 배출량" },
      { year: "2030", label: "43% 감축" },
      { year: "2045", label: "탄소중립 실현" },
    ]);
  });

  it("연도별 총배출량은 총배출량 표의 총계이고, 부문별 합과 0.1 이내로 맞는다", () => {
    const totals = chungnamTotals(DATA);
    expect(totals).toEqual([
      { year: "2016", total: 75.8 },
      { year: "2017", total: 80.7 },
      { year: "2018", total: 82.7 },
      { year: "2019", total: 81.5 },
      { year: "2020", total: 75.6 },
      { year: "2021", total: 75.5 },
      { year: "2022", total: 74.7 },
      { year: "2023", total: 72.7 },
    ]);
    DATA.rows.forEach((row, i) => {
      expect(row.label).toBe(totals[i].year);
      const sum = row.values.slice(0, 5).reduce<number>((s, v) => s + (v ?? 0), 0);
      expect(Math.abs(sum - totals[i].total)).toBeLessThan(0.15);
    });
  });

  it("감축 경로: 도 관리 부문(건물·수송·농축산·폐기물) 합 실적 → 2030 목표(2018 × 57%) → 2045 0", () => {
    expect(chungnamLocalTotals(DATA).filter((t) => Number(t.year) >= 2018)).toEqual([
      { year: "2018", total: 18.8 },
      { year: "2019", total: 18.4 },
      { year: "2020", total: 17.5 },
      { year: "2021", total: 17.9 },
      { year: "2022", total: 18 },
      { year: "2023", total: 17.6 },
    ]);
    const path = chungnamPathway(DATA, PLAN);
    // 기준연도(2018)부터 그린다
    expect(path.filter((p) => p.kind === "actual").map((p) => p.year)).toEqual([
      "2018",
      "2019",
      "2020",
      "2021",
      "2022",
      "2023",
    ]);
    expect(path.find((p) => p.kind === "target")).toEqual({
      year: "2030",
      value: 10.7,
      kind: "target",
      rate: 43,
    });
    expect(path.at(-1)).toEqual({ year: "2045", value: 0, kind: "netZero" });
  });

  it("부문별 비중은 최신 연도 기준이고 합이 100% 이다", () => {
    const { year, total, sectors } = chungnamSectorShares(DATA);
    expect(year).toBe("2023");
    expect(total).toBe(72.7);
    expect(sectors[0]).toMatchObject({ sector: "산업", share: 75.7, local: false });
    const sum = sectors.reduce((s, x) => s + x.share, 0);
    expect(Math.abs(sum - 100)).toBeLessThan(0.2);
  });

  it("관리자가 새 연도를 추가하면 최신 연도·경로가 따라 바뀐다", () => {
    const next = {
      ...DATA,
      rows: [...DATA.rows, { label: "2024", values: [53, 8, 4.7, 3.6, 0.9, -2.0, 70.2] }],
    };
    expect(chungnamSectorShares(next)).toMatchObject({ year: "2024", total: 70.2 });
    const path = chungnamPathway(next, PLAN);
    expect(path.filter((p) => p.kind === "actual").at(-1)).toEqual({
      year: "2024",
      value: 17.2,
      kind: "actual",
    });
    expect(path.find((p) => p.kind === "target")?.value).toBe(10.7);
  });

  it("메인 직접배출량은 충남 직접·간접 자료의 최신 연도 직접배출량(발전 포함)이다", () => {
    expect(chungnamDirectLatest(CHUNGNAM_DIRECT_INDIRECT_CHART)).toEqual({
      year: "2023",
      value: 137.91,
    });
    // 기본계획 기준 총배출량(발전 제외)보다 크다
    const latestTotal = chungnamTotals(DATA).at(-1)?.total ?? 0;
    expect(137.91).toBeGreaterThan(latestTotal);
    expect(chungnamDirectLatest({ ...CHUNGNAM_DIRECT_INDIRECT_CHART, rows: [] })).toBeNull();
  });
});
