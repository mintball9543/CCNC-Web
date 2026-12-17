import "server-only";
import { notFound, redirect } from "next/navigation";
import { getSession } from "./session";
import { SESSION_EXPIRED_PARAM, type AdminSession } from "./token";

/**
 * 관리자 인증 확인 (Data Access Layer).
 * proxy.ts 의 낙관적 검사와 별개로, 모든 관리자 페이지·Server Action 에서 반드시 호출한다.
 */
export async function requireAdmin(): Promise<AdminSession> {
  const session = await getSession();
  // 서명은 맞지만 무효가 된 세션(비밀번호 변경 등): proxy 가 쿠키를 지우고 로그인 화면을 보여 준다
  if (!session) redirect(`/admin/login?${SESSION_EXPIRED_PARAM}=1`);
  return session;
}

/** 관리자 확인 후 주소의 [id] 로 항목을 찾는다. 없으면 404 (관리자 '수정' 화면 공통) */
export async function requireAdminItem<T>(
  params: Promise<{ id: string }>,
  find: (id: number) => Promise<T | null>,
): Promise<T> {
  await requireAdmin();
  const item = await find(Number((await params).id));
  if (!item) notFound();
  return item;
}
