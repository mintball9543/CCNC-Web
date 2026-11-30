/**
 * 관리자 세션 토큰(JWT, HS256) 인코딩/검증.
 * next/headers 에 의존하지 않으므로 proxy.ts 와 서버 코드 양쪽에서 사용 가능하다.
 */
import { jwtVerify, SignJWT } from "jose";

export const SESSION_COOKIE = "ccnc_admin_session";
export const SESSION_MAX_AGE_SECONDS = 60 * 60 * 8; // 8시간
/** 무효 세션으로 로그인 화면에 보낼 때 붙이는 표시 — proxy 가 이 값을 보면 쿠키를 지운다 */
export const SESSION_EXPIRED_PARAM = "expired";

export interface AdminSession {
  userId: number;
  username: string;
  displayName: string;
}

/** 토큰에 담긴 세션 + 발급 당시 비밀번호 지문(sv). 비밀번호가 바뀌면 옛 토큰은 무효 */
export interface SessionToken extends AdminSession {
  sv: string | null;
}

const DEV_FALLBACK_SECRET = "ccnc-dev-only-secret-do-not-use-in-production-0000";

let warnedShortSecret = false;

function getSecretKey(): Uint8Array {
  const secret = process.env.AUTH_SECRET;
  if (!secret || secret.length < 32) {
    if (process.env.NODE_ENV === "production") {
      throw new Error("AUTH_SECRET 환경 변수(32자 이상)가 설정되지 않았습니다.");
    }
    if (secret && !warnedShortSecret) {
      warnedShortSecret = true;
      console.warn(
        `⚠ AUTH_SECRET 이 ${secret.length}자라서 무시되고 개발용 임시 키를 사용합니다. 32자 이상으로 설정하세요. (npm run env:check)`,
      );
    }
    return new TextEncoder().encode(DEV_FALLBACK_SECRET);
  }
  return new TextEncoder().encode(secret);
}

export async function encodeSession(session: AdminSession, sv: string): Promise<string> {
  return new SignJWT({ ...session, sv })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(String(session.userId))
    .setIssuedAt()
    .setExpirationTime(`${SESSION_MAX_AGE_SECONDS}s`)
    .sign(getSecretKey());
}

export async function decodeSession(token: string | undefined): Promise<SessionToken | null> {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, getSecretKey(), { algorithms: ["HS256"] });
    if (
      typeof payload.userId !== "number" ||
      typeof payload.username !== "string" ||
      typeof payload.displayName !== "string"
    ) {
      return null;
    }
    return {
      userId: payload.userId,
      username: payload.username,
      displayName: payload.displayName,
      sv: typeof payload.sv === "string" ? payload.sv : null,
    };
  } catch {
    return null;
  }
}
