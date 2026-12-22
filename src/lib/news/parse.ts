import { DomUtils, parseDocument } from "htmlparser2";

/** 수집한 문서(RSS·Atom·목록 화면·기사 페이지) 읽기 — 순수 함수 */

export interface FeedItem {
  title: string;
  url: string;
  excerpt: string;
  publishedAt: Date | null;
}

type Document = ReturnType<typeof parseDocument>;
type Element = ReturnType<typeof DomUtils.getElementsByTagName>[number];

const EXCERPT_LENGTH = 400;
const clean = (text: string) => text.replace(/[\s\u00a0]+/g, " ").trim();

/** HTML 조각 → 글자만 (태그·엔티티 제거) */
export function plainText(html: string): string {
  const doc = parseDocument(html);
  for (const el of DomUtils.getElementsByTagName((n) => /^(script|style)$/.test(n), doc, true))
    DomUtils.removeElement(el);
  // 문단 사이가 붙지 않도록 블록 끝에 공백을 넣는다
  return clean(DomUtils.textContent(parseSpaced(DomUtils.getOuterHTML(doc))));
}
const parseSpaced = (html: string) =>
  parseDocument(html.replace(/<\/(p|div|li|tr|h\d)>|<br\s*\/?>/gi, " $&"));

const shorten = (text: string) =>
  text.length > EXCERPT_LENGTH ? `${text.slice(0, EXCERPT_LENGTH).trimEnd()}…` : text;

/** 시간대가 없는 'YYYY-MM-DD HH:mm:ss' 는 한국 시간으로 본다 (국내 언론사 RSS 형식) */
export function parseFeedDate(value: string | null | undefined): Date | null {
  const text = value?.trim();
  if (!text) return null;
  const local = /^(\d{4})[-./](\d{1,2})[-./](\d{1,2})(?:[ T](\d{1,2}):(\d{2})(?::(\d{2}))?)?$/.exec(
    text,
  );
  const pad = (v: string | undefined) => (v ?? "0").padStart(2, "0");
  const date = local
    ? new Date(
        `${local[1]}-${pad(local[2])}-${pad(local[3])}T${pad(local[4])}:${pad(local[5])}:${pad(local[6])}+09:00`,
      )
    : new Date(text);
  return Number.isNaN(date.getTime()) ? null : date;
}

const childElements = (parent: Element, name: string): Element[] =>
  DomUtils.getElementsByTagName((n) => n.toLowerCase() === name, parent.children, false);

function childText(parent: Element, names: string[]): string {
  for (const name of names) {
    const [el] = childElements(parent, name);
    const text = el && DomUtils.textContent(el).trim();
    if (text) return text;
  }
  return "";
}

function resolveHttpUrl(href: string | undefined, base: string): string | null {
  if (!href) return null;
  try {
    const url = new URL(href.trim(), base);
    return /^https?:$/.test(url.protocol) ? url.href : null;
  } catch {
    return null;
  }
}

/** RSS 2.0 / RDF / Atom. 형식이 아니면 null */
export function parseRss(xml: string, baseUrl: string): FeedItem[] | null {
  const doc: Document = parseDocument(xml, { xmlMode: true });
  const root = DomUtils.getElementsByTagName(
    (name) => /^(rss|rdf:rdf|feed)$/i.test(name),
    doc,
    true,
  )[0];
  if (!root) return null;
  return DomUtils.getElementsByTagName((name) => /^(item|entry)$/i.test(name), root, true).flatMap(
    (item) => {
      const links = childElements(item, "link");
      const atom = links.find(
        (l) => l.attribs.href && (l.attribs.rel ?? "alternate") === "alternate",
      );
      const url = resolveHttpUrl(atom?.attribs.href ?? childText(item, ["link"]), baseUrl);
      const title = plainText(childText(item, ["title"]));
      if (!url || !title) return [];
      return [
        {
          title,
          url,
          excerpt: shorten(
            plainText(childText(item, ["description", "summary", "content:encoded", "content"])),
          ),
          publishedAt: parseFeedDate(
            childText(item, ["pubdate", "dc:date", "published", "updated"]),
          ),
        },
      ];
    },
  );
}

/** 기후에너지환경부 보도자료 목록 화면. 표를 찾지 못하면(화면 개편 등) null */
export function parseMceeList(html: string, baseUrl: string): FeedItem[] | null {
  const doc = parseDocument(html);
  const items = DomUtils.getElementsByTagName("tr", doc, true).flatMap((row) => {
    const link = DomUtils.getElementsByTagName("a", row, true).find((a) =>
      /\/board\/read\.do[;?]/.test(a.attribs.href ?? ""),
    );
    const href = resolveHttpUrl(link?.attribs.href, baseUrl);
    if (!link || !href) return [];
    // 목록 쪽 번호·검색 값을 뺀, 바뀌지 않는 주소로 만든다
    const from = new URL(cleanUrl(href));
    const url = new URL(from.pathname, from.origin);
    for (const key of ["menuId", "boardId", "boardMasterId"])
      url.searchParams.set(key, from.searchParams.get(key) ?? "");
    const date = DomUtils.getElementsByTagName("td", row, true)
      .map((td) => clean(DomUtils.textContent(td)))
      .find((text) => /^\d{4}-\d{2}-\d{2}$/.test(text));
    return [
      {
        title: clean(DomUtils.textContent(link)),
        url: url.href,
        excerpt: "",
        publishedAt: parseFeedDate(date),
      },
    ];
  });
  return items.length > 0 ? items : null;
}

/** 기후에너지환경부 보도자료 본문 앞부분 */
export function parseMceeExcerpt(html: string): string {
  const doc = parseDocument(html);
  const body = DomUtils.findOne(
    (el) => (el.attribs.class ?? "").split(/\s+/).includes("view_con"),
    doc.children,
  );
  return body ? shorten(plainText(DomUtils.getInnerHTML(body))) : "";
}

export interface ArticleInfo {
  title: string;
  excerpt: string;
  sourceName: string;
  publishedAt: Date | null;
}

/** 기사 페이지의 공유용 정보(og 태그)에서 제목·매체·날짜 읽기 — '주소로 추가' */
export function parseArticle(html: string, pageUrl: string): ArticleInfo {
  const doc = parseDocument(html);
  const metas = new Map<string, string>();
  for (const meta of DomUtils.getElementsByTagName("meta", doc, true)) {
    const key = (meta.attribs.property ?? meta.attribs.name ?? "").toLowerCase();
    if (key && meta.attribs.content && !metas.has(key)) metas.set(key, clean(meta.attribs.content));
  }
  const titleTag = DomUtils.getElementsByTagName("title", doc, true)[0];
  return {
    title: metas.get("og:title") || (titleTag ? clean(DomUtils.textContent(titleTag)) : ""),
    excerpt: shorten(metas.get("og:description") || metas.get("description") || ""),
    sourceName: metas.get("og:site_name") || new URL(pageUrl).hostname.replace(/^www\./, ""),
    publishedAt: parseFeedDate(metas.get("article:published_time")),
  };
}

/** 제목에 단어가 하나라도 있는지 (단어가 없으면 모두 해당) */
export function matchesKeywords(title: string, keywords: string): boolean {
  const words = keywords
    .split(",")
    .map((w) => w.trim().toLowerCase())
    .filter(Boolean);
  const lower = title.toLowerCase();
  return words.length === 0 || words.some((w) => lower.includes(w));
}

const TRACKING = /^(utm_.*|fbclid|gclid|ref|rss)$/i;

/** 광고·유입 추적 값, 접속마다 바뀌는 세션 값(;jsessionid=…), #위치를 뺀 주소 */
export function cleanUrl(href: string): string {
  const url = new URL(href);
  for (const key of [...url.searchParams.keys()])
    if (TRACKING.test(key)) url.searchParams.delete(key);
  url.pathname = url.pathname.replace(/;jsessionid=[^/]*/i, "");
  url.hash = "";
  return url.href;
}

/** 같은 글인지 비교하는 값 — http/https, www·m., 끝의 / 차이를 없앤다 */
export function urlKey(href: string): string {
  const url = new URL(cleanUrl(href));
  url.searchParams.sort();
  return `${url.host.replace(/^(www|m)\./, "")}${url.pathname.replace(/\/+$/, "")}${url.search}`;
}
