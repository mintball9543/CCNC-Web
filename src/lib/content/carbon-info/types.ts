import type { ChartType } from "@/types";

/** 탄소중립 정보 콘텐츠 공통 타입 */

export type InfoCell =
  | string
  | {
      text: string;
      colSpan?: number;
      rowSpan?: number;
      /** 머리글 셀 여부 (생략하면 rowHeaderCols 기준) */
      th?: boolean;
      align?: "left" | "right";
      emphasis?: boolean;
    };

export interface InfoTableData {
  caption: string;
  unit?: string;
  head: InfoCell[][];
  rows: InfoCell[][];
  /** 앞에서부터 몇 열을 행 머리글로 볼지 (기본 1) */
  rowHeaderCols?: number;
  notes?: string[];
  source?: string;
  /** 출처 원문 주소 (있으면 '자료:' 표기가 새 창 링크가 된다) */
  sourceUrl?: string | null;
  /** Tailwind 최소 너비 클래스 */
  minWidth?: string;
}

export interface StaticChart {
  title: string;
  description?: string;
  unit: string;
  chartType: ChartType;
  categoryLabel: string;
  series: string[];
  rows: { label: string; values: (number | null)[] }[];
  source?: string;
  sourceUrl?: string | null;
  /** 도표·표 아래 주석 (줄마다 한 문단) */
  notes?: string;
}
