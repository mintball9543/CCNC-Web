"use server";

import { updateTag } from "next/cache";
import { recordAudit } from "@/lib/audit/record";
import { requireAdmin } from "@/lib/auth/guard";
import { hashPassword, verifyPassword } from "@/lib/auth/password";
import { createSession } from "@/lib/auth/session";
import { cacheTags } from "@/lib/cache/tags";
import {
  homeSectionLabel,
  isHomeSectionKey,
  normalizeHomeSectionOrder,
} from "@/lib/config/home-sections";
import { sectionKey } from "@/lib/config/menu-visibility";
import { mainNavigation } from "@/lib/config/navigation";
import { findAdminById, updateAdminPassword } from "@/lib/repositories/admin-user.repository";
import * as settingsRepository from "@/lib/repositories/settings.repository";
import { formDataToObject, validationError } from "@/lib/validation/common";
import {
  contactSchema,
  homeKeyFiguresSchema,
  passwordChangeSchema,
} from "@/lib/validation/settings.schema";
import { KEY_FIGURE_KEYS, KEY_FIGURE_META } from "@/lib/content/home-key-figures";
import type { ActionState } from "@/types";

/** 메뉴 노출 설정 저장 — 체크된 항목(visible) 만 표시 */
export async function saveMenuSettingsAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireAdmin();
  const visible = new Set(formData.getAll("visible").map(String));
  const entries: Record<string, boolean> = {};
  for (const section of mainNavigation) {
    // 고정 대메뉴는 항상 표시로 저장
    entries[sectionKey(section.key)] = section.locked || visible.has(sectionKey(section.key));
    for (const item of section.items) entries[item.href] = section.locked || visible.has(item.href);
  }
  await settingsRepository.saveMenuSettings(entries);
  const hidden = mainNavigation.flatMap((section) =>
    !entries[sectionKey(section.key)]
      ? [`${section.title}(전체)`]
      : section.items
          .filter((item) => !entries[item.href])
          .map((item) => `${section.title} > ${item.title}`),
  );
  await recordAudit({
    action: "menu.update",
    target: "menu_settings",
    summary: `메뉴 표시 설정 변경 — 숨김: ${hidden.length ? hidden.join(", ") : "없음"}`,
  });
  updateTag(cacheTags.menu);
  return { ok: true, message: "메뉴 표시 설정을 저장했습니다." };
}

/** 메인 화면 영역 순서 저장 — 폼의 order 값 순서대로 */
export async function saveHomeSectionOrderAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireAdmin();
  const submitted = formData.getAll("order").map(String);
  if (submitted.length === 0 || !submitted.every(isHomeSectionKey)) {
    return { ok: false, message: "영역 순서를 확인할 수 없습니다. 새로고침 후 다시 시도하세요." };
  }
  const order = normalizeHomeSectionOrder(submitted);
  await settingsRepository.saveHomeSectionOrder(order);
  await recordAudit({
    action: "home-sections.update",
    target: "site_settings:homeSections",
    summary: `메인 화면 영역 순서 변경 — ${order.map(homeSectionLabel).join(" → ")}`,
  });
  updateTag(cacheTags.homeSections);
  return { ok: true, message: "메인 화면 영역 순서를 저장했습니다." };
}

/**
 * 메인 핵심 수치 상자 저장 — 정해진 5개 상자의 문구·값만 고친다 (새 상자 없음).
 * 'reset' 버튼으로 제출하면 저장 값을 지워 처음 값(기본 문구·자동 계산)으로 되돌린다.
 */
export async function saveHomeKeyFiguresAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireAdmin();
  if (formData.get("intent") === "reset") {
    await settingsRepository.deleteHomeKeyFigures();
    await recordAudit({
      action: "home-key-figures.reset",
      target: "site_settings:homeKeyFigures",
      summary: "메인 핵심 수치 상자를 처음 값으로 되돌림",
    });
    updateTag(cacheTags.homeKeyFigures);
    return { ok: true, message: "처음 값으로 되돌렸습니다." };
  }
  const str = (name: string) => String(formData.get(name) ?? "");
  const parsed = homeKeyFiguresSchema.safeParse({
    items: Object.fromEntries(
      KEY_FIGURE_KEYS.map((key) => [
        key,
        {
          visible: formData.get(`${key}.visible`) === "on",
          label: str(`${key}.label`),
          value: str(`${key}.value`),
          unit: str(`${key}.unit`),
          note: str(`${key}.note`),
        },
      ]),
    ),
    footnote: str("footnote"),
  });
  if (!parsed.success) {
    return { ok: false, message: "글자 수가 너무 깁니다. 입력값을 확인해 주세요." };
  }
  await settingsRepository.saveHomeKeyFigures(parsed.data);
  const hidden = KEY_FIGURE_KEYS.filter((key) => !parsed.data.items[key].visible).map(
    (key) => KEY_FIGURE_META[key].name,
  );
  await recordAudit({
    action: "home-key-figures.update",
    target: "site_settings:homeKeyFigures",
    summary: `메인 핵심 수치 상자 수정 — 숨김: ${hidden.length ? hidden.join(", ") : "없음"}`,
  });
  updateTag(cacheTags.homeKeyFigures);
  return { ok: true, message: "메인 핵심 수치를 저장했습니다." };
}

/** 기관 연락처 저장 (푸터·오시는 길) */
export async function saveContactAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireAdmin();
  const raw = formDataToObject(formData);
  const parsed = contactSchema.safeParse(raw);
  if (!parsed.success) return validationError(parsed.error, raw);
  await settingsRepository.saveContactSettings(parsed.data);
  await recordAudit({
    action: "contact.update",
    target: "site_settings:contact",
    summary: "기관 정보(주소·연락처) 수정",
  });
  updateTag(cacheTags.settings);
  return { ok: true, message: "기관 정보를 저장했습니다." };
}

/** 관리자 비밀번호 변경 */
export async function changePasswordAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const session = await requireAdmin();
  const parsed = passwordChangeSchema.safeParse(formDataToObject(formData));
  if (!parsed.success) return validationError(parsed.error);

  const admin = await findAdminById(session.userId);
  if (!admin || !(await verifyPassword(parsed.data.currentPassword, admin.passwordHash))) {
    await recordAudit({
      action: "auth.password_change_failed",
      summary: "관리자 비밀번호 변경 실패 (현재 비밀번호 불일치)",
    });
    return {
      ok: false,
      message: "현재 비밀번호가 올바르지 않습니다.",
      fieldErrors: { currentPassword: ["현재 비밀번호가 올바르지 않습니다."] },
    };
  }
  const newHash = await hashPassword(parsed.data.newPassword);
  await updateAdminPassword(admin.id, newHash);
  // 다른 브라우저·기기의 기존 로그인은 끊기고, 지금 브라우저만 새 비밀번호 기준으로 다시 발급
  await createSession(
    { userId: admin.id, username: admin.username, displayName: admin.displayName },
    newHash,
  );
  await recordAudit({
    action: "auth.password_change",
    target: `admin_users:${admin.id}`,
    summary: "관리자 비밀번호 변경",
  });
  return {
    ok: true,
    message:
      "비밀번호를 변경했습니다. 다른 브라우저·기기의 로그인은 모두 끊겼으며, 다음 로그인부터 새 비밀번호를 사용하세요.",
  };
}
