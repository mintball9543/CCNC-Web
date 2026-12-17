"use server";

import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import type { z } from "zod";
import { recordAudit } from "@/lib/audit/record";
import { requireAdmin } from "@/lib/auth/guard";
import { cacheTags } from "@/lib/cache/tags";
import { contentTableOf, systemChartOf, type SystemChart } from "@/lib/config/charts";
import { contentTableDefault } from "@/lib/content/content-tables";
import { systemDefaultFingerprint, tableDefaultFingerprint } from "@/lib/content/official-updates";
import { systemChartDefault } from "@/lib/content/system-charts";
import * as settingsRepository from "@/lib/repositories/settings.repository";
import { formDataToObject, validationError } from "@/lib/validation/common";
import {
  contentTableSchema,
  systemChartSchema,
  heroSlideSchema,
  centerHistorySchema,
  committeeMemberSchema,
  orgMemberSchema,
  relatedSiteSchema,
  statSchema,
} from "@/lib/validation/settings.schema";
import type { ActionState, ChartDataset } from "@/types";
import { formatNumber } from "@/lib/utils/format";

/** 관리자 관리 콘텐츠: 조직도 · 도표 · 숫자로 보는 센터 · 메인 비주얼 · 관련 사이트 */

const idOf = (raw: Record<string, string>) => (raw.id ? Number(raw.id) : null);
const verb = (id: number | null) => (id ? "수정" : "등록");

// ── 공통: 목록형 항목 저장·삭제 ──────────────────────────
/** 감사 기록·캐시 갱신에 쓰는 항목 정보 */
interface ItemKind {
  /** 작업 기록 action 앞부분 (예: "org" → org.create / org.update / org.delete) */
  action: string;
  /** 작업 기록 대상 표 이름 (예: "org_members" → org_members:3) */
  table: string;
  /** 작업 기록 문구에 쓰는 이름 (예: "운영위원") */
  noun: string;
  tag: string;
  /** 저장·삭제 뒤 이동할 목록 화면 (없으면 이동하지 않음) */
  listPath?: string;
}

/** 폼 검증 → 저장 → 작업 기록 → 캐시 갱신 → 목록으로 이동 */
async function saveItem<S extends z.ZodType>(
  formData: FormData,
  schema: S,
  kind: ItemKind,
  save: (id: number | null, data: z.output<S>) => Promise<void>,
  describe: (data: z.output<S>) => string,
): Promise<ActionState> {
  await requireAdmin();
  const raw = formDataToObject(formData);
  const parsed = schema.safeParse(raw);
  if (!parsed.success) return validationError(parsed.error, raw);
  const id = idOf(raw);
  await save(id, parsed.data);
  await recordAudit({
    action: `${kind.action}.${id ? "update" : "create"}`,
    target: id ? `${kind.table}:${id}` : null,
    summary: `${kind.noun} ${verb(id)}: ${describe(parsed.data)}`,
  });
  updateTag(kind.tag);
  if (kind.listPath) redirect(kind.listPath);
  return { ok: true, message: "저장했습니다." };
}

/** 항목이 있으면 삭제 → 작업 기록 → 캐시 갱신 → 목록으로 이동 */
async function deleteItem<T>(
  id: number,
  kind: ItemKind,
  find: (id: number) => Promise<T | null>,
  remove: (id: number) => Promise<void>,
  describe: (item: T) => string,
): Promise<void> {
  await requireAdmin();
  const item = await find(id);
  if (item) {
    await remove(id);
    await recordAudit({
      action: `${kind.action}.delete`,
      target: `${kind.table}:${id}`,
      summary: `${kind.noun} 삭제: ${describe(item)}`,
    });
  }
  updateTag(kind.tag);
  if (kind.listPath) redirect(kind.listPath);
}

// ── 조직도 ──────────────────────────────────────────────
const ORG: ItemKind = {
  action: "org",
  table: "org_members",
  noun: "조직도 구성원",
  tag: cacheTags.org,
  listPath: "/admin/organization",
};

export async function saveOrgMemberAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  return saveItem(formData, orgMemberSchema, ORG, settingsRepository.saveOrgMember, (d) =>
    [
      [d.department, ...d.extraRoles.map((r) => r.department)].filter(Boolean).join("·"),
      d.position,
      d.name,
    ]
      .filter(Boolean)
      .join(" "),
  );
}

export async function deleteOrgMemberAction(id: number): Promise<void> {
  await deleteItem(
    id,
    ORG,
    settingsRepository.findOrgMember,
    settingsRepository.deleteOrgMember,
    (m) => [m.department, m.position, m.name].filter(Boolean).join(" "),
  );
}

// ── 운영위원회 ──────────────────────────────────────────
const COMMITTEE: ItemKind = {
  action: "committee",
  table: "committee_members",
  noun: "운영위원",
  tag: cacheTags.org,
  listPath: "/admin/committee",
};

export async function saveCommitteeMemberAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  return saveItem(
    formData,
    committeeMemberSchema,
    COMMITTEE,
    settingsRepository.saveCommitteeMember,
    (d) => `${d.organization} ${d.name}`,
  );
}

export async function deleteCommitteeMemberAction(id: number): Promise<void> {
  await deleteItem(
    id,
    COMMITTEE,
    settingsRepository.findCommitteeMember,
    settingsRepository.deleteCommitteeMember,
    (m) => `${m.organization} ${m.name}`,
  );
}

// ── 연혁 ────────────────────────────────────────────────
const HISTORY: ItemKind = {
  action: "history",
  table: "center_history",
  noun: "연혁",
  tag: cacheTags.history,
  listPath: "/admin/history",
};
const historyLabel = (h: { year: number; month: number | null; text: string }) =>
  `${h.year}${h.month ? `.${String(h.month).padStart(2, "0")}` : ""} ${h.text}`;

export async function saveCenterHistoryAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  return saveItem(
    formData,
    centerHistorySchema,
    HISTORY,
    settingsRepository.saveCenterHistory,
    historyLabel,
  );
}

export async function deleteCenterHistoryAction(id: number): Promise<void> {
  await deleteItem(
    id,
    HISTORY,
    settingsRepository.findCenterHistory,
    settingsRepository.deleteCenterHistory,
    historyLabel,
  );
}

// ── 도표 ────────────────────────────────────────────────
/** 도표·자료 저장 — 홈페이지에 고정된 도표·자료만 있다 (새 도표 만들기·삭제 없음) */
export async function saveChartAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireAdmin();
  const raw = formDataToObject(formData);
  const id = idOf(raw);
  const existing = id ? await settingsRepository.findChart(id) : null;
  const system = existing ? systemChartOf(existing.slug) : null;
  if (!existing || !system) return { ok: false, message: "도표를 찾을 수 없습니다.", values: raw };
  return saveSystemChart(existing, system, raw);
}

/** 홈페이지에 고정된 도표·자료 저장 — 내부 키·공개 여부는 그대로, 계열 고정 자료는 계열을 바꿀 수 없다 */
async function saveSystemChart(
  current: ChartDataset,
  system: SystemChart,
  raw: Record<string, string>,
): Promise<ActionState> {
  const parsed = systemChartSchema.safeParse(raw);
  if (!parsed.success) return validationError(parsed.error, raw);
  const data = parsed.data;
  if (system.fixedSeries) {
    const same =
      data.series.length === system.fixedSeries.length &&
      data.series.every((name, i) => name === system.fixedSeries![i]);
    if (!same) {
      return {
        ok: false,
        message: `이 자료의 계열(${system.fixedSeries.join(", ")})은 바꿀 수 없습니다.`,
        values: raw,
      };
    }
  }
  await settingsRepository.saveChart(current.id, {
    ...data,
    chartType: system.fixedSeries ? current.chartType : data.chartType,
    slug: current.slug,
    isPublished: true,
    showOnHome: false,
    sortOrder: current.sortOrder,
  });
  // 저장할 때 보고 있던 공식 자료는 확인한 것으로 남긴다 (그 뒤 공식 자료가 바뀔 때만 알림)
  await settingsRepository.saveOfficialAck(
    "chart",
    system.slug,
    systemDefaultFingerprint(system.slug),
  );
  await recordAudit({
    action: "chart.update",
    target: `chart_datasets:${current.id}`,
    summary: `도표 수정: ${data.title} (${data.rows.length}행, 홈페이지 고정 자료 '${system.label}')`,
  });
  updateTag(cacheTags.charts);
  redirect("/admin/charts");
}

/**
 * 홈페이지에 고정된 도표·자료를 코드에 넣어 둔 최신 공식 값으로 바꾼다.
 * 새 공식 통계로 처음 값(carbon-info.ts)을 고친 뒤, 이미 DB 에 저장된 자료를 갱신할 때 쓴다.
 */
export async function resetSystemChartAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = Number(formData.get("id"));
  const existing = Number.isInteger(id) && id > 0 ? await settingsRepository.findChart(id) : null;
  const system = existing ? systemChartOf(existing.slug) : null;
  if (!existing || !system) redirect("/admin/charts");
  const values = systemChartDefault(system.slug);
  await settingsRepository.saveChart(existing.id, { ...values, sortOrder: existing.sortOrder });
  await settingsRepository.saveOfficialAck(
    "chart",
    system.slug,
    systemDefaultFingerprint(system.slug),
  );
  await recordAudit({
    action: "chart.reset",
    target: `chart_datasets:${existing.id}`,
    summary: `도표 최신 공식 값으로 변경: ${system.label} (${values.rows.length}행)`,
  });
  updateTag(cacheTags.charts);
  redirect("/admin/charts");
}

/** 홈페이지 글자 표를 코드에 넣어 둔 최신 공식 표로 바꾼다 */
export async function resetContentTableAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const config = contentTableOf(String(formData.get("slug") ?? ""));
  if (!config) redirect("/admin/charts");
  const table = contentTableDefault(config.slug);
  await settingsRepository.saveContentTable(config.slug, table);
  await settingsRepository.saveOfficialAck(
    "table",
    config.slug,
    tableDefaultFingerprint(config.slug),
  );
  await recordAudit({
    action: "table.reset",
    target: `site_settings:table:${config.slug}`,
    summary: `표 최신 공식 값으로 변경: ${config.label} (${table.rows.length}행 × ${table.head.length}열)`,
  });
  updateTag(cacheTags.charts);
  redirect("/admin/charts");
}

/** '새 공식 자료 있음' 알림 끄기 — 지금 값을 그대로 두고, 지금의 공식 자료를 확인한 것으로 남긴다 */
export async function dismissOfficialUpdateAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const kind = formData.get("kind");
  const slug = String(formData.get("slug") ?? "");
  if (kind === "chart") {
    const system = systemChartOf(slug);
    if (system) {
      await settingsRepository.saveOfficialAck(
        "chart",
        system.slug,
        systemDefaultFingerprint(system.slug),
      );
      await recordAudit({
        action: "chart.official_dismiss",
        target: `chart_datasets:${system.slug}`,
        summary: `새 공식 자료 알림 끔 (지금 값 유지): ${system.label}`,
      });
    }
  } else if (kind === "table") {
    const config = contentTableOf(slug);
    if (config) {
      await settingsRepository.saveOfficialAck(
        "table",
        config.slug,
        tableDefaultFingerprint(config.slug),
      );
      await recordAudit({
        action: "table.official_dismiss",
        target: `site_settings:table:${config.slug}`,
        summary: `새 공식 자료 알림 끔 (지금 값 유지): ${config.label}`,
      });
    }
  }
  redirect("/admin/charts");
}

/** 홈페이지 글자 표 저장 — 저장하면 해당 페이지에 바로 반영 */
export async function saveContentTableAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireAdmin();
  const raw = formDataToObject(formData);
  // 어떤 표인지는 폼의 hidden slug 로 받고, 정해진 표 목록에 있는지 서버에서 다시 확인한다
  const config = contentTableOf(raw.slug ?? "");
  if (!config) return { ok: false, message: "표를 찾을 수 없습니다.", values: raw };
  const parsed = contentTableSchema.safeParse(raw);
  if (!parsed.success) return validationError(parsed.error, raw);
  await settingsRepository.saveContentTable(config.slug, parsed.data);
  await settingsRepository.saveOfficialAck(
    "table",
    config.slug,
    tableDefaultFingerprint(config.slug),
  );
  await recordAudit({
    action: "table.update",
    target: `site_settings:table:${config.slug}`,
    summary: `표 수정: ${config.label} (${parsed.data.rows.length}행 × ${parsed.data.head.length}열)`,
  });
  updateTag(cacheTags.charts);
  redirect("/admin/charts");
}

// ── 숫자로 보는 센터 (같은 화면에서 저장하므로 이동하지 않음) ──
const STAT: ItemKind = {
  action: "stat",
  table: "stat_highlights",
  noun: "숫자로 보는 센터",
  tag: cacheTags.stats,
};

export async function saveStatAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  return saveItem(
    formData,
    statSchema,
    STAT,
    settingsRepository.saveStat,
    (d) => `${d.label} ${formatNumber(d.value)}${d.unit}`,
  );
}

export async function deleteStatAction(id: number): Promise<void> {
  await deleteItem(
    id,
    STAT,
    settingsRepository.findStat,
    settingsRepository.deleteStat,
    (s) => s.label,
  );
}

// ── 메인 비주얼 ──────────────────────────────────────────
const HERO: ItemKind = {
  action: "hero",
  table: "hero_slides",
  noun: "메인 비주얼",
  tag: cacheTags.heroSlides,
  listPath: "/admin/hero",
};

export async function saveHeroSlideAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  return saveItem(
    formData,
    heroSlideSchema,
    HERO,
    settingsRepository.saveHeroSlide,
    (d) => `${d.title || d.imageAlt}${d.postId ? ` (활동 갤러리 #${d.postId} 연동)` : ""}`,
  );
}

export async function deleteHeroSlideAction(id: number): Promise<void> {
  await deleteItem(
    id,
    HERO,
    settingsRepository.findHeroSlide,
    settingsRepository.deleteHeroSlide,
    (s) => s.title || s.imageAlt,
  );
}

// ── 관련 기관 사이트 ─────────────────────────────────────
const RELATED_SITE: ItemKind = {
  action: "related_site",
  table: "related_sites",
  noun: "관련 사이트",
  tag: cacheTags.relatedSites,
  listPath: "/admin/related-sites",
};

export async function saveRelatedSiteAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  return saveItem(
    formData,
    relatedSiteSchema,
    RELATED_SITE,
    settingsRepository.saveRelatedSite,
    (d) => `${d.name} (${d.url})`,
  );
}

export async function deleteRelatedSiteAction(id: number): Promise<void> {
  await deleteItem(
    id,
    RELATED_SITE,
    settingsRepository.findRelatedSite,
    settingsRepository.deleteRelatedSite,
    (s) => s.name,
  );
}
