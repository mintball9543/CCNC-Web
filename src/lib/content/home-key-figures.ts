/**
 * 메인 '데이터로 보는 충남 탄소중립' 도표 위 핵심 수치 상자 (관리자 > 메인 핵심 수치).
 *
 * 상자는 정해진 5개(직접배출량·총배출량·도 관리 부문·감축 목표·탄소중립)이고 새로 만들 수 없다.
 * 관리자는 각 상자의 표시 여부·제목·값·단위·설명과 상자 아래 설명 문장을 고친다.
 * - 값·단위를 비워 두면 도표 관리 자료에서 자동으로 계산한 값을 쓴다 (도표를 고치면 함께 바뀜).
 * - 제목·설명의 {연도}·{기준연도} 는 자동 계산에 쓰인 연도로 바뀐다.
 */
import type { StaticChart } from "./carbon-info";
import { type CarbonPlan, chungnamLocalTotals, chungnamSectorShares } from "./home-carbon";

export const KEY_FIGURE_KEYS = ["direct", "total", "local", "target", "netZero"] as const;
export type KeyFigureKey = (typeof KEY_FIGURE_KEYS)[number];

export interface KeyFigureSetting {
  visible: boolean;
  /** 제목 — {연도}·{기준연도} 사용 가능 */
  label: string;
  /** 값 — 비우면 자동 */
  value: string;
  /** 단위 — 비우면 자동 */
  unit: string;
  /** 산정 기준 등 짧은 설명 — {연도}·{기준연도} 사용 가능 */
  note: string;
}

export interface HomeKeyFigures {
  items: Record<KeyFigureKey, KeyFigureSetting>;
  /** 상자 아래 설명 문장 (비우면 숨김) */
  footnote: string;
}

/** 관리자 화면 안내용 이름·자동 값 설명 */
export const KEY_FIGURE_META: Record<KeyFigureKey, { name: string; source: string }> = {
  direct: {
    name: "직접배출량",
    source: "도표 관리 '충청남도 직접·간접 배출량'의 마지막 연도 직접배출량",
  },
  total: {
    name: "총배출량",
    source: "도표 관리 '충청남도 부문별 총배출량'의 마지막 연도 총계",
  },
  local: {
    name: "도 관리 부문 배출량",
    source: "'충청남도 부문별 총배출량' 마지막 연도의 건물·수송·농축산·폐기물 합",
  },
  target: {
    name: "감축 목표",
    source: "도표 관리 '충청남도 탄소중립 목표'의 첫 중간 목표 감축률",
  },
  netZero: {
    name: "탄소중립 목표",
    source: "도표 관리 '충청남도 탄소중립 목표'의 탄소중립(100%) 연도",
  },
};

export const DEFAULT_HOME_KEY_FIGURES: HomeKeyFigures = {
  items: {
    direct: {
      visible: true,
      label: "{연도}년 충남 직접배출량",
      value: "",
      unit: "",
      note: "도내에서 실제 배출된 양 · 발전소 포함",
    },
    total: {
      visible: true,
      label: "{연도}년 충남 총배출량",
      value: "",
      unit: "",
      note: "가이드라인 기준 · 발전 제외, 전력·열 사용 포함",
    },
    local: {
      visible: true,
      label: "{연도}년 도 관리 부문 배출량",
      value: "",
      unit: "",
      note: "건물·수송·농축산·폐기물 · 감축 목표의 기준",
    },
    target: {
      visible: true,
      label: "{연도}년 감축 목표 ({기준연도}년 대비)",
      value: "",
      unit: "",
      note: "도 관리 부문 배출량 기준",
    },
    netZero: {
      visible: true,
      label: "탄소중립 실현 목표",
      value: "",
      unit: "",
      note: "",
    },
  },
  footnote:
    "모두 충청남도 수치입니다. 총배출량은 환경부 기본계획 수립 가이드라인(2023)에 따라 " +
    "직접배출량에서 전력·열 생산(발전) 배출을 빼고 도내 전력·열 사용(간접) 배출을 더한 " +
    "값입니다. 이 중 전환·산업은 국가가 관리하고, 도의 감축 목표는 도가 관리하는 건물·수송·" +
    "농축산·폐기물 부문(도 관리 부문) 배출량을 기준으로 합니다.",
};

export const KEY_FIGURE_LIMITS = { label: 60, value: 20, unit: 20, note: 120, footnote: 1000 };

const str = (v: unknown, max: number, fallback: string) =>
  typeof v === "string" ? v.trim().slice(0, max) : fallback;

/** 저장된 값을 정리한다 — 빠지거나 모르는 값은 기본값으로 */
export function normalizeHomeKeyFigures(saved: unknown): HomeKeyFigures {
  const s = (saved && typeof saved === "object" ? saved : {}) as Record<string, unknown>;
  const items = (s.items && typeof s.items === "object" ? s.items : {}) as Record<string, unknown>;
  const L = KEY_FIGURE_LIMITS;
  return {
    items: Object.fromEntries(
      KEY_FIGURE_KEYS.map((key) => {
        const d = DEFAULT_HOME_KEY_FIGURES.items[key];
        const raw = (items[key] && typeof items[key] === "object" ? items[key] : {}) as Record<
          string,
          unknown
        >;
        return [
          key,
          {
            visible: typeof raw.visible === "boolean" ? raw.visible : d.visible,
            label: str(raw.label, L.label, d.label),
            value: str(raw.value, L.value, d.value),
            unit: str(raw.unit, L.unit, d.unit),
            note: str(raw.note, L.note, d.note),
          },
        ];
      }),
    ) as Record<KeyFigureKey, KeyFigureSetting>,
    footnote: str(s.footnote, L.footnote, DEFAULT_HOME_KEY_FIGURES.footnote),
  };
}

/** 도표 자료에서 자동 계산한 값 (계산할 수 없으면 null) */
export interface AutoKeyFigure {
  year: string;
  value: string;
  unit: string;
}

const fmt = (v: number) =>
  v.toLocaleString("ko-KR", { minimumFractionDigits: 1, maximumFractionDigits: 1 });

export function autoKeyFigures({
  data,
  plan,
  direct,
  directUnit,
}: {
  data: StaticChart;
  plan: CarbonPlan;
  direct: { year: string; value: number } | null;
  directUnit?: string;
}): Record<KeyFigureKey, AutoKeyFigure | null> {
  const unit = data.unit;
  const hasRows = data.rows.length > 0;
  const shares = chungnamSectorShares(data);
  const local = chungnamLocalTotals(data).at(-1);
  const firstTarget = plan.targets[0];
  return {
    direct: direct
      ? { year: direct.year, value: fmt(direct.value), unit: directUnit || unit }
      : null,
    total: hasRows ? { year: shares.year, value: fmt(shares.total), unit } : null,
    local: local ? { year: local.year, value: fmt(local.total), unit } : null,
    target: firstTarget
      ? { year: firstTarget.year, value: `${firstTarget.rate}`, unit: "%" }
      : null,
    netZero: plan.netZeroYear
      ? { year: plan.netZeroYear, value: plan.netZeroYear, unit: "년" }
      : null,
  };
}

export interface ResolvedKeyFigure {
  key: KeyFigureKey;
  label: string;
  value: string;
  unit: string;
  note: string;
  accent: boolean;
}

/** 메인에 그릴 상자 — 숨긴 상자, 값이 없는(자동 계산도 불가) 상자는 빠진다 */
export function resolveKeyFigures(
  settings: HomeKeyFigures,
  auto: Record<KeyFigureKey, AutoKeyFigure | null>,
  baseYear: string,
): ResolvedKeyFigure[] {
  return KEY_FIGURE_KEYS.flatMap((key) => {
    const s = settings.items[key];
    const a = auto[key];
    if (!s.visible) return [];
    const value = s.value || a?.value || "";
    if (!value) return [];
    const fill = (text: string) =>
      text.replaceAll("{연도}", a?.year ?? "").replaceAll("{기준연도}", baseYear);
    return [
      {
        key,
        label: fill(s.label),
        value,
        unit: s.unit || a?.unit || "",
        note: fill(s.note),
        accent: key === "target",
      },
    ];
  });
}
