import "server-only";
import { asc, desc, eq, inArray, like } from "drizzle-orm";
import { db } from "@/lib/db/client";
import {
  centerHistory,
  chartDatasets,
  committeeMembers,
  heroSlides,
  menuSettings,
  orgMembers,
  relatedSites,
  siteSettings,
  statHighlights,
} from "@/lib/db/schema";
import type { HomeKeyFigures } from "@/lib/content/home-key-figures";
import type {
  CenterHistoryItem,
  ChartDataset,
  CommitteeMember,
  ContactSettings,
  ContentTable,
  HeroSlide,
  OrgMember,
  RelatedSite,
  StatHighlight,
} from "@/types";

/** 관리자 관리 콘텐츠(메뉴 노출·연락처·조직도·도표·실적·메인 비주얼) 데이터 접근 계층 */

// ── 메뉴 노출 ────────────────────────────────────────────
export async function listMenuSettings(): Promise<Record<string, boolean>> {
  const rows = await db.select().from(menuSettings);
  return Object.fromEntries(rows.map((r) => [r.key, r.isVisible]));
}

export async function saveMenuSettings(entries: Record<string, boolean>): Promise<void> {
  await db.transaction(async (tx) => {
    for (const [key, isVisible] of Object.entries(entries)) {
      await tx
        .insert(menuSettings)
        .values({ key, isVisible })
        .onConflictDoUpdate({
          target: menuSettings.key,
          set: { isVisible, updatedAt: new Date() },
        });
    }
  });
}

// ── 연락처 (site_settings: contact) ─────────────────────
export async function findContactSettings(): Promise<Partial<ContactSettings> | null> {
  const row = await db.query.siteSettings.findFirst({ where: eq(siteSettings.key, "contact") });
  return (row?.value as Partial<ContactSettings> | undefined) ?? null;
}

export async function saveContactSettings(value: ContactSettings): Promise<void> {
  await db
    .insert(siteSettings)
    .values({ key: "contact", value })
    .onConflictDoUpdate({ target: siteSettings.key, set: { value, updatedAt: new Date() } });
}

// ── 메인 화면 영역 순서 (site_settings: homeSections) ──
export async function findHomeSectionOrder(): Promise<unknown> {
  const row = await db.query.siteSettings.findFirst({
    where: eq(siteSettings.key, "homeSections"),
  });
  return row?.value ?? null;
}

export async function saveHomeSectionOrder(value: string[]): Promise<void> {
  await db
    .insert(siteSettings)
    .values({ key: "homeSections", value })
    .onConflictDoUpdate({ target: siteSettings.key, set: { value, updatedAt: new Date() } });
}

// ── 메인 핵심 수치 상자 (site_settings: homeKeyFigures) ──
export async function findHomeKeyFigures(): Promise<unknown> {
  const row = await db.query.siteSettings.findFirst({
    where: eq(siteSettings.key, "homeKeyFigures"),
  });
  return row?.value ?? null;
}

export async function saveHomeKeyFigures(value: HomeKeyFigures): Promise<void> {
  await db
    .insert(siteSettings)
    .values({ key: "homeKeyFigures", value })
    .onConflictDoUpdate({ target: siteSettings.key, set: { value, updatedAt: new Date() } });
}

/** 저장 값을 지워 처음 값(코드의 기본 문구·자동 계산 값)으로 되돌린다 */
export async function deleteHomeKeyFigures(): Promise<void> {
  await db.delete(siteSettings).where(eq(siteSettings.key, "homeKeyFigures"));
}

// ── 홈페이지 글자 표 (site_settings: table:<slug>) ──────
const tableKey = (slug: string) => `table:${slug}`;

export async function findContentTable(
  slug: string,
): Promise<{ value: ContentTable; updatedAt: Date } | null> {
  const row = await db.query.siteSettings.findFirst({
    where: eq(siteSettings.key, tableKey(slug)),
  });
  return row ? { value: row.value as ContentTable, updatedAt: row.updatedAt } : null;
}

export async function saveContentTable(slug: string, value: ContentTable): Promise<void> {
  await db
    .insert(siteSettings)
    .values({ key: tableKey(slug), value })
    .onConflictDoUpdate({ target: siteSettings.key, set: { value, updatedAt: new Date() } });
}

// ── 새 공식 자료 확인 기록 ('새 공식 자료 있음' 알림용) ─────
export type OfficialKind = "chart" | "table";
const ackKey = (kind: OfficialKind, slug: string) => `official-ack:${kind}:${slug}`;

/** 관리자가 마지막으로 확인(저장·되돌리기·알림 끄기)한 공식 자료 지문 */
export async function listOfficialAcks(): Promise<Map<string, string>> {
  const rows = await db.select().from(siteSettings).where(like(siteSettings.key, "official-ack:%"));
  return new Map(rows.map((r) => [r.key, Array.isArray(r.value) ? String(r.value[0] ?? "") : ""]));
}

export async function findOfficialAck(kind: OfficialKind, slug: string): Promise<string | null> {
  const row = await db.query.siteSettings.findFirst({
    where: eq(siteSettings.key, ackKey(kind, slug)),
  });
  return row && Array.isArray(row.value) ? String(row.value[0] ?? "") || null : null;
}

export const officialAckOf = (acks: Map<string, string>, kind: OfficialKind, slug: string) =>
  acks.get(ackKey(kind, slug)) || null;

export async function saveOfficialAck(
  kind: OfficialKind,
  slug: string,
  fingerprint: string,
): Promise<void> {
  const value = [fingerprint];
  await db
    .insert(siteSettings)
    .values({ key: ackKey(kind, slug), value })
    .onConflictDoUpdate({ target: siteSettings.key, set: { value, updatedAt: new Date() } });
}

// ── 조직도 ──────────────────────────────────────────────
export async function listOrgMembers({ visibleOnly = false } = {}): Promise<OrgMember[]> {
  return db
    .select()
    .from(orgMembers)
    .where(visibleOnly ? eq(orgMembers.isVisible, true) : undefined)
    .orderBy(desc(orgMembers.isHead), asc(orgMembers.sortOrder), asc(orgMembers.id));
}

export async function findOrgMember(id: number): Promise<OrgMember | null> {
  return (await db.query.orgMembers.findFirst({ where: eq(orgMembers.id, id) })) ?? null;
}

export async function saveOrgMember(
  id: number | null,
  values: Omit<OrgMember, "id">,
): Promise<void> {
  if (id) await db.update(orgMembers).set(values).where(eq(orgMembers.id, id));
  else await db.insert(orgMembers).values(values);
}

export async function deleteOrgMember(id: number): Promise<void> {
  await db.delete(orgMembers).where(eq(orgMembers.id, id));
}

// ── 운영위원회 ──────────────────────────────────────────
export async function listCommitteeMembers({ visibleOnly = false } = {}): Promise<
  CommitteeMember[]
> {
  return db
    .select()
    .from(committeeMembers)
    .where(visibleOnly ? eq(committeeMembers.isVisible, true) : undefined)
    .orderBy(asc(committeeMembers.sortOrder), asc(committeeMembers.id));
}

export async function findCommitteeMember(id: number): Promise<CommitteeMember | null> {
  return (
    (await db.query.committeeMembers.findFirst({ where: eq(committeeMembers.id, id) })) ?? null
  );
}

export async function saveCommitteeMember(
  id: number | null,
  values: Omit<CommitteeMember, "id">,
): Promise<void> {
  if (id) await db.update(committeeMembers).set(values).where(eq(committeeMembers.id, id));
  else await db.insert(committeeMembers).values(values);
}

export async function deleteCommitteeMember(id: number): Promise<void> {
  await db.delete(committeeMembers).where(eq(committeeMembers.id, id));
}

// ── 연혁 ────────────────────────────────────────────────
/** 오래된 순 (연도 → 월(연도만 쓴 항목이 먼저) → 등록 순) */
export async function listCenterHistory({ visibleOnly = false } = {}): Promise<
  CenterHistoryItem[]
> {
  return db
    .select()
    .from(centerHistory)
    .where(visibleOnly ? eq(centerHistory.isVisible, true) : undefined)
    .orderBy(asc(centerHistory.year), asc(centerHistory.month), asc(centerHistory.id));
}

export async function findCenterHistory(id: number): Promise<CenterHistoryItem | null> {
  return (await db.query.centerHistory.findFirst({ where: eq(centerHistory.id, id) })) ?? null;
}

export async function saveCenterHistory(
  id: number | null,
  values: Omit<CenterHistoryItem, "id">,
): Promise<void> {
  if (id) await db.update(centerHistory).set(values).where(eq(centerHistory.id, id));
  else await db.insert(centerHistory).values(values);
}

export async function deleteCenterHistory(id: number): Promise<void> {
  await db.delete(centerHistory).where(eq(centerHistory.id, id));
}

// ── 도표 ────────────────────────────────────────────────
export async function listCharts({ publishedOnly = false } = {}): Promise<ChartDataset[]> {
  return db
    .select()
    .from(chartDatasets)
    .where(publishedOnly ? eq(chartDatasets.isPublished, true) : undefined)
    .orderBy(asc(chartDatasets.sortOrder), asc(chartDatasets.id));
}

export async function findChart(id: number): Promise<ChartDataset | null> {
  return (await db.query.chartDatasets.findFirst({ where: eq(chartDatasets.id, id) })) ?? null;
}

export async function findChartBySlug(slug: string): Promise<ChartDataset | null> {
  return (await db.query.chartDatasets.findFirst({ where: eq(chartDatasets.slug, slug) })) ?? null;
}

/**
 * 도표 저장. displaced 가 있으면 같은 트랜잭션에서 그 도표의 키를 먼저 바꾼다
 * (한 페이지에 도표 1개 — 표시 위치를 넘겨받을 때 기존 도표를 '표시 안 함'으로).
 */
export async function saveChart(
  id: number | null,
  values: Omit<ChartDataset, "id">,
  displaced: { id: number; slug: string } | null = null,
): Promise<number> {
  return db.transaction(async (tx) => {
    if (displaced) {
      await tx
        .update(chartDatasets)
        .set({ slug: displaced.slug })
        .where(eq(chartDatasets.id, displaced.id));
    }
    if (id) {
      await tx.update(chartDatasets).set(values).where(eq(chartDatasets.id, id));
      return id;
    }
    const [row] = await tx.insert(chartDatasets).values(values).returning({ id: chartDatasets.id });
    return row.id;
  });
}

/** 홈페이지에 고정된 도표·자료 중 DB 에 없는 것을 처음 값으로 넣는다 (이미 있으면 그대로) */
export async function ensureSystemCharts(defaults: Omit<ChartDataset, "id">[]): Promise<number> {
  if (defaults.length === 0) return 0;
  const inserted = await db
    .insert(chartDatasets)
    .values(defaults)
    .onConflictDoNothing({ target: chartDatasets.slug })
    .returning({ id: chartDatasets.id });
  return inserted.length;
}

export async function deleteChart(id: number): Promise<void> {
  await db.delete(chartDatasets).where(eq(chartDatasets.id, id));
}

// ── 주요 실적(숫자로 보는 센터) ──────────────────────────
export async function listStats({ visibleOnly = false } = {}): Promise<StatHighlight[]> {
  return db
    .select()
    .from(statHighlights)
    .where(visibleOnly ? eq(statHighlights.isVisible, true) : undefined)
    .orderBy(asc(statHighlights.sortOrder), asc(statHighlights.id));
}

export async function saveStat(
  id: number | null,
  values: Omit<StatHighlight, "id">,
): Promise<void> {
  if (id) await db.update(statHighlights).set(values).where(eq(statHighlights.id, id));
  else await db.insert(statHighlights).values(values);
}

export async function deleteStat(id: number): Promise<void> {
  await db.delete(statHighlights).where(eq(statHighlights.id, id));
}

// ── 메인 비주얼 ──────────────────────────────────────────
export async function listHeroSlides({ activeOnly = false } = {}): Promise<HeroSlide[]> {
  return db
    .select()
    .from(heroSlides)
    .where(activeOnly ? eq(heroSlides.isActive, true) : undefined)
    .orderBy(asc(heroSlides.sortOrder), desc(heroSlides.id));
}

export async function findHeroSlide(id: number): Promise<HeroSlide | null> {
  return (await db.query.heroSlides.findFirst({ where: eq(heroSlides.id, id) })) ?? null;
}

export async function saveHeroSlide(
  id: number | null,
  values: Omit<HeroSlide, "id">,
): Promise<void> {
  if (id) await db.update(heroSlides).set(values).where(eq(heroSlides.id, id));
  else await db.insert(heroSlides).values(values);
}

export async function deleteHeroSlide(id: number): Promise<void> {
  await db.delete(heroSlides).where(eq(heroSlides.id, id));
}

/** 활동 갤러리 게시글과 연동된 슬라이드 */
export async function findHeroSlideByPostId(postId: number): Promise<HeroSlide | null> {
  return (await db.query.heroSlides.findFirst({ where: eq(heroSlides.postId, postId) })) ?? null;
}

/** 갤러리 게시글 저장 시 연동 슬라이드 생성·갱신 (문구·순서는 관리자가 바꾼 값 유지) */
export async function upsertHeroSlideForPost(
  postId: number,
  values: { imageUrl: string; imageAlt: string; title: string; linkUrl: string; isActive: boolean },
): Promise<void> {
  const existing = await findHeroSlideByPostId(postId);
  if (existing) {
    await db
      .update(heroSlides)
      .set({
        imageUrl: values.imageUrl,
        imageAlt: values.imageAlt,
        linkUrl: values.linkUrl,
        isActive: values.isActive,
      })
      .where(eq(heroSlides.id, existing.id));
  } else {
    await db.insert(heroSlides).values({ ...values, subtitle: "", postId, sortOrder: 0 });
  }
}

export async function deleteHeroSlidesByPostIds(postIds: number[]): Promise<number> {
  if (postIds.length === 0) return 0;
  const removed = await db
    .delete(heroSlides)
    .where(inArray(heroSlides.postId, postIds))
    .returning({ id: heroSlides.id });
  return removed.length;
}

// ── 관련 기관 사이트 ─────────────────────────────────────
export async function listRelatedSites({ visibleOnly = false } = {}): Promise<RelatedSite[]> {
  return db
    .select()
    .from(relatedSites)
    .where(visibleOnly ? eq(relatedSites.isVisible, true) : undefined)
    .orderBy(asc(relatedSites.sortOrder), asc(relatedSites.id));
}

export async function findRelatedSite(id: number): Promise<RelatedSite | null> {
  return (await db.query.relatedSites.findFirst({ where: eq(relatedSites.id, id) })) ?? null;
}

export async function saveRelatedSite(
  id: number | null,
  values: Omit<RelatedSite, "id">,
): Promise<void> {
  if (id) await db.update(relatedSites).set(values).where(eq(relatedSites.id, id));
  else await db.insert(relatedSites).values(values);
}

export async function deleteRelatedSite(id: number): Promise<void> {
  await db.delete(relatedSites).where(eq(relatedSites.id, id));
}
