import "server-only";
import { lookup } from "node:dns/promises";
import { siteConfig } from "@/lib/config/site";
import { isPrivateAddress } from "./address";

const TIMEOUT_MS = 15_000;
const MAX_BYTES = 5 * 1024 * 1024;
const MAX_REDIRECTS = 5;

/** 관리자에게 그대로 보여 줄 수 있는 수집 오류 */
export class NewsFetchError extends Error {}

/** 관리자가 넣은 주소로 서버 내부망에 접근하지 못하게 막는다 */
async function assertPublicHost(url: URL) {
  if (!/^https?:$/.test(url.protocol)) throw new NewsFetchError("http(s) 주소만 쓸 수 있습니다.");
  const host = url.hostname.replace(/^\[|\]$/g, "");
  const found = await lookup(host, { all: true }).catch(() => {
    throw new NewsFetchError("주소를 찾을 수 없습니다.");
  });
  if (found.some((a) => isPrivateAddress(a.address)))
    throw new NewsFetchError("내부망 주소는 쓸 수 없습니다.");
}

/** 외부 문서를 글자로 받는다 (시간·크기 제한, EUC-KR 지원). 넘겨진 최종 주소도 돌려준다 */
export async function fetchDocument(href: string): Promise<{ text: string; url: string }> {
  let url = new URL(href);
  const signal = AbortSignal.timeout(TIMEOUT_MS);
  try {
    for (let i = 0; i <= MAX_REDIRECTS; i++) {
      await assertPublicHost(url);
      const res = await fetch(url, {
        redirect: "manual",
        cache: "no-store",
        signal,
        headers: {
          "User-Agent": `Mozilla/5.0 (compatible; CCNC-News/1.0; +${siteConfig.url})`,
          Accept: "application/rss+xml, application/xml, text/html;q=0.9, */*;q=0.5",
          "Accept-Language": "ko",
        },
      });
      const location = res.headers.get("location");
      if (res.status >= 300 && res.status < 400 && location) {
        await res.body?.cancel();
        url = new URL(location, url);
        continue;
      }
      if (!res.ok) throw new NewsFetchError(`사이트가 오류로 답했습니다. (HTTP ${res.status})`);
      return {
        text: decode(await readLimited(res), res.headers.get("content-type")),
        url: url.href,
      };
    }
    throw new NewsFetchError("주소가 너무 여러 번 넘겨집니다.");
  } catch (error) {
    if (error instanceof NewsFetchError) throw error;
    if (signal.aborted) throw new NewsFetchError("사이트가 15초 안에 답하지 않았습니다.");
    throw new NewsFetchError("사이트에 연결하지 못했습니다.");
  }
}

async function readLimited(res: Response): Promise<Buffer> {
  const chunks: Uint8Array[] = [];
  let size = 0;
  if (!res.body) return Buffer.alloc(0);
  for await (const chunk of res.body as unknown as AsyncIterable<Uint8Array>) {
    size += chunk.byteLength;
    if (size > MAX_BYTES) throw new NewsFetchError("문서가 너무 큽니다. (5MB 초과)");
    chunks.push(chunk);
  }
  return Buffer.concat(chunks);
}

function decode(body: Buffer, contentType: string | null): string {
  const head = body.subarray(0, 2048).toString("latin1");
  const charset =
    /charset=["']?([\w-]+)/i.exec(contentType ?? "")?.[1] ??
    /<\?xml[^>]+encoding=["']([\w-]+)/i.exec(head)?.[1] ??
    /<meta[^>]+charset=["']?([\w-]+)/i.exec(head)?.[1] ??
    "utf-8";
  try {
    return new TextDecoder(charset).decode(body);
  } catch {
    return new TextDecoder().decode(body);
  }
}
