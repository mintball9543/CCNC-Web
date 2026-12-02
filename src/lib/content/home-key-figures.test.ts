import { describe, expect, it } from "vitest";
import {
  CHUNGNAM_DIRECT_INDIRECT_CHART,
  CHUNGNAM_TARGETS_DATA,
  CHUNGNAM_TOTAL_DATA,
} from "./carbon-info";
import { carbonPlan, chungnamDirectLatest } from "./home-carbon";
import {
  DEFAULT_HOME_KEY_FIGURES,
  autoKeyFigures,
  normalizeHomeKeyFigures,
  resolveKeyFigures,
} from "./home-key-figures";

const PLAN = carbonPlan(CHUNGNAM_TARGETS_DATA);
const AUTO = autoKeyFigures({
  data: CHUNGNAM_TOTAL_DATA,
  plan: PLAN,
  direct: chungnamDirectLatest(CHUNGNAM_DIRECT_INDIRECT_CHART),
  directUnit: CHUNGNAM_DIRECT_INDIRECT_CHART.unit,
});

describe("메인 핵심 수치 상자", () => {
  it("저장 값이 없으면 기존 메인과 같은 5개 상자를 그린다", () => {
    const figures = resolveKeyFigures(normalizeHomeKeyFigures(null), AUTO, PLAN.baseYear);
    expect(figures.map((f) => [f.label, f.value, f.unit])).toEqual([
      ["2023년 충남 직접배출량", "137.9", CHUNGNAM_DIRECT_INDIRECT_CHART.unit],
      ["2023년 충남 총배출량", "72.7", CHUNGNAM_TOTAL_DATA.unit],
      ["2023년 도 관리 부문 배출량", "17.6", CHUNGNAM_TOTAL_DATA.unit],
      ["2030년 감축 목표 (2018년 대비)", "43", "%"],
      ["탄소중립 실현 목표", "2045", "년"],
    ]);
    expect(figures.filter((f) => f.accent).map((f) => f.key)).toEqual(["target"]);
  });

  it("관리자가 고친 값·문구가 자동 값보다 우선하고, 숨긴 상자는 빠진다", () => {
    const settings = normalizeHomeKeyFigures({
      items: {
        total: { label: "{연도}년 총배출량(수정)", value: "70.0", unit: "백만 톤", note: "" },
        direct: { visible: false },
      },
      footnote: "",
    });
    const figures = resolveKeyFigures(settings, AUTO, PLAN.baseYear);
    expect(figures.map((f) => f.key)).toEqual(["total", "local", "target", "netZero"]);
    expect(figures[0]).toMatchObject({
      label: "2023년 총배출량(수정)",
      value: "70.0",
      unit: "백만 톤",
      note: "",
    });
    expect(settings.footnote).toBe("");
  });

  it("자동 값이 없고 값도 비어 있으면 상자를 빼고, 모르는 값은 기본값으로 정리한다", () => {
    const figures = resolveKeyFigures(
      normalizeHomeKeyFigures({ items: { local: { label: 3 } }, footnote: null }),
      { ...AUTO, direct: null },
      PLAN.baseYear,
    );
    expect(figures.map((f) => f.key)).not.toContain("direct");
    expect(figures.find((f) => f.key === "local")?.label).toBe("2023년 도 관리 부문 배출량");
    expect(normalizeHomeKeyFigures("x")).toEqual(DEFAULT_HOME_KEY_FIGURES);
  });
});
