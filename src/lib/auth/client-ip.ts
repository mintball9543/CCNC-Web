import "server-only";
import { headers } from "next/headers";
import { ipFromHeaders } from "@/lib/audit/ip";

/** 요청 IP (리버스 프록시 뒤에서는 X-Forwarded-For 뒤에서부터 TRUSTED_PROXY_HOPS 번째 값 — audit/ip.ts) */
export async function getClientIp(): Promise<string> {
  return ipFromHeaders(await headers());
}
