import { describe, expect, it } from "vitest";
import { isAllowedClipImage, topicImageFor } from "@/lib/config/news-clips";
import { isPrivateAddress } from "./address";
import {
  cleanUrl,
  matchesKeywords,
  parseArticle,
  parseFeedDate,
  parseMceeExcerpt,
  parseMceeList,
  parseRss,
  plainText,
  urlKey,
} from "./parse";

describe("parseRss", () => {
  it("국내 언론사 RSS: CDATA 요약, 시간대 없는 날짜는 한국 시간", () => {
    const xml = `<?xml version="1.0" encoding="utf-8" ?>
      <rss version="2.0"><channel><title>환경신문 - 전체기사</title><link>https://news.example</link>
      <item><title>기후정책 &quot;70건&quot; 전달</title>
      <link>https://news.example/news/articleView.html?idxno=1</link>
      <description><![CDATA[<p>첫 문단.</p><p>둘째 &amp; 문단.</p>]]></description>
      <pubDate>2026-12-22 11:41:50</pubDate></item>
      <item><title>주소가 이상한 글</title><link>javascript:alert(1)</link></item>
      </channel></rss>`;
    expect(parseRss(xml, "https://news.example/rss.xml")).toEqual([
      {
        title: '기후정책 "70건" 전달',
        url: "https://news.example/news/articleView.html?idxno=1",
        excerpt: "첫 문단. 둘째 & 문단.",
        publishedAt: new Date("2026-12-22T02:41:50Z"),
      },
    ]);
  });

  it("Atom", () => {
    const xml = `<feed xmlns="http://www.w3.org/2005/Atom"><entry><title>탄소</title>
      <link rel="self" href="/self"/><link href="/a/1"/><updated>2026-12-01T00:00:00Z</updated></entry></feed>`;
    expect(parseRss(xml, "https://a.example/feed")?.[0]).toMatchObject({
      url: "https://a.example/a/1",
      publishedAt: new Date("2026-12-01T00:00:00Z"),
    });
  });

  it("RSS 가 아닌 화면은 null", () => {
    expect(parseRss("<html><body>목록</body></html>", "https://a.example/")).toBeNull();
  });
});

describe("기후에너지환경부 보도자료", () => {
  const list = `<table><tr><th>제목</th></tr><tr><td>19150</td><td class="al">
    <a href="/home/web/board/read.do?pagerOffset=0&amp;searchKey=&amp;menuId=10598&amp;boardId=1917440&amp;boardMasterId=939&amp;decorator=">
    &nbsp;해상풍력 경쟁력 높인다 </a></td><td>재생에너지과</td><td>2026-12-22</td><td>208</td></tr></table>`;

  it("목록에서 제목·날짜·바뀌지 않는 주소를 읽는다", () => {
    expect(parseMceeList(list, "https://www.mcee.go.kr/home/web/index.do?menuId=10598")).toEqual([
      {
        title: "해상풍력 경쟁력 높인다",
        url: "https://www.mcee.go.kr/home/web/board/read.do?menuId=10598&boardId=1917440&boardMasterId=939",
        excerpt: "",
        publishedAt: new Date("2026-12-22T00:00:00+09:00"),
      },
    ]);
  });

  it("쿠키 없이 읽으면 붙는 세션 값(;jsessionid)을 뺀다", () => {
    const base = "https://www.mcee.go.kr/";
    const withSession = list.replace("read.do?", "read.do;jsessionid=Hsw-Xc_q7.mehome2?");
    expect(parseMceeList(withSession, base)).toEqual(parseMceeList(list, base));
  });

  it("표가 없으면(화면 개편) null, 본문 앞부분을 읽는다", () => {
    expect(parseMceeList("<p>점검 중</p>", "https://www.mcee.go.kr/")).toBeNull();
    expect(parseMceeExcerpt('<div class="view_con"><p>본문</p><p>다음</p></div>')).toBe(
      "본문 다음",
    );
  });
});

describe("parseArticle", () => {
  it("og 태그에서 제목·매체·날짜, 없으면 제목 태그와 사이트 주소", () => {
    const html = `<head><title>기사 - 신문</title><meta property="og:title" content="기사">
      <meta property="og:site_name" content="신문"><meta property="og:description" content="요약">
      <meta property="article:published_time" content="2026-12-20T09:00:00+09:00"></head>`;
    expect(parseArticle(html, "https://www.news.example/1")).toEqual({
      title: "기사",
      excerpt: "요약",
      sourceName: "신문",
      publishedAt: new Date("2026-12-20T00:00:00Z"),
    });
    expect(parseArticle("<title>글</title>", "https://www.news.example/1")).toMatchObject({
      title: "글",
      sourceName: "news.example",
      publishedAt: null,
    });
  });
});

it("주소 비교: 추적 값·http/https·www·m. 차이를 무시하고, 기사 번호는 구분한다", () => {
  expect(cleanUrl("https://a.example/n?id=1&utm_source=rss#top")).toBe("https://a.example/n?id=1");
  expect(urlKey("http://www.a.example/n/?id=1&utm_source=rss")).toBe(
    urlKey("https://m.a.example/n?id=1"),
  );
  expect(urlKey("https://a.example/n?id=1")).not.toBe(urlKey("https://a.example/n?id=2"));
});

it("제목 단어: 하나라도 있으면, 대소문자 무시, 비우면 모두", () => {
  expect(matchesKeywords("re100 달성", "탄소, RE100")).toBe(true);
  expect(matchesKeywords("BRT 개통", "탄소, RE100")).toBe(false);
  expect(matchesKeywords("BRT 개통", " , ")).toBe(true);
});

it("날짜와 글자", () => {
  expect(parseFeedDate("Thu, 09 Apr 2026 14:02:07 +0000")).toEqual(
    new Date("2026-04-09T14:02:07Z"),
  );
  expect(parseFeedDate("없음")).toBeNull();
  expect(plainText("<script>x</script>&#8216;1.5도&#8217;<br>목표")).toBe("‘1.5도’ 목표");
});

it("내부망 주소를 막는다", () => {
  for (const ip of [
    "127.0.0.1",
    "10.1.2.3",
    "172.17.0.1",
    "192.168.0.1",
    "169.254.169.254",
    "::1",
    "::ffff:127.0.0.1",
    "fd00::1",
    "이상한값",
  ])
    expect(isPrivateAddress(ip), ip).toBe(true);
  for (const ip of ["8.8.8.8", "172.32.0.1", "2001:4860:4860::8888"])
    expect(isPrivateAddress(ip), ip).toBe(false);
});

it("그림: 제목에 맞는 기본 그림, 외부 사진 주소는 거부", () => {
  expect(topicImageFor("충남 해상풍력 추진")).toBe("/hero/offshore-wind.jpg");
  expect(topicImageFor("탄소중립 시행")).toBe("/hero/green-leaves.jpg");
  expect(isAllowedClipImage("/files/12")).toBe(true);
  expect(isAllowedClipImage("https://cdn.news.example/a.jpg")).toBe(false);
});
