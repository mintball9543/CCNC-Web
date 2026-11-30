import "server-only";
import { createHash } from "node:crypto";
import { cookies } from "next/headers";
import { cache } from "react";
import { findAdminById } from "@/lib/repositories/admin-user.repository";
import {
  decodeSession,
  encodeSession,
  SESSION_COOKIE,
  SESSION_MAX_AGE_SECONDS,
  type AdminSession,
} from "./token";

/**
 * 비밀번호 지문 — 세션 토큰에 넣어 두고 요청마다 DB 값과 비교한다.
 * 비밀번호를 바꾸면(관리자 화면·npm run admin:password) 그 전에 발급된 세션은 모두 무효가 된다.
 */
export function sessionVersion(passwordHash: string): string {
  return createHash("sha256").update(passwordHash).digest("base64url").slice(0, 22);
}

export async function createSession(session: AdminSession, passwordHash: string): Promise<void> {
  const token = await encodeSession(session, sessionVersion(passwordHash));
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_MAX_AGE_SECONDS,
  });
}

export async function deleteSession(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE);
}

/** 같은 요청 안에서 여러 번 불려도 DB 는 한 번만 조회 */
const loadAdmin = cache((id: number) => findAdminById(id));

export async function getSession(): Promise<AdminSession | null> {
  const cookieStore = await cookies();
  const token = await decodeSession(cookieStore.get(SESSION_COOKIE)?.value);
  if (!token) return null;
  const admin = await loadAdmin(token.userId);
  if (!admin || token.sv !== sessionVersion(admin.passwordHash)) return null;
  return { userId: admin.id, username: admin.username, displayName: admin.displayName };
}
