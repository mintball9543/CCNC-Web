import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { checkUpload } from "./policy";
import { findSvgProblem } from "./svg";

const encode = (text: string) => new TextEncoder().encode(text);
const NS = 'xmlns="http://www.w3.org/2000/svg"';
const check = (text: string) => findSvgProblem(encode(text));

describe("findSvgProblem", () => {
  it("일반 로고 허용 (XML 선언·주석·DOCTYPE·style 포함)", () => {
    expect(check(`<svg ${NS}><path d="M0 0h1"/></svg>`)).toBeNull();
    expect(
      check(
        `\uFEFF<?xml version="1.0" encoding="utf-8"?>\n<!-- Generator: Adobe Illustrator -->\n<!DOCTYPE svg PUBLIC "-//W3C//DTD SVG 1.1//EN" "http://www.w3.org/Graphics/SVG/1.1/DTD/svg11.dtd">\n<svg version="1.1" ${NS} viewBox="0 0 1 1"><style>.a{fill:#fff}</style><text font-size="1">로고</text></svg>`,
      ),
    ).toBeNull();
  });

  it("저장소에 있는 기존 SVG 로고 허용", () => {
    const dir = "public/related-sites";
    const logos = readdirSync(dir).filter((name) => name.endsWith(".svg"));
    expect(logos.length).toBeGreaterThan(0);
    for (const name of logos) expect(findSvgProblem(readFileSync(`${dir}/${name}`))).toBeNull();
  });

  it.each([
    `<svg ${NS}><script>alert(1)</script></svg>`,
    `<svg ${NS} xmlns:s="http://www.w3.org/2000/svg"><s:script>alert(1)</s:script></svg>`,
    `<svg ${NS} onload="alert(1)"/>`,
    `<svg ${NS}><image href="x"onerror='alert(1)'/></svg>`,
    `<svg ${NS}><a href="javascript:alert(1)"><path/></a></svg>`,
    `<svg ${NS}><foreignObject><p/></foreignObject></svg>`,
    `<!DOCTYPE svg [<!ENTITY x "y">]><svg ${NS}>&x;</svg>`,
  ])("실행될 수 있는 내용 거부: %s", (text) => {
    expect(check(text)).not.toBeNull();
  });

  it("SVG 가 아니거나 표시할 수 없는 파일 거부", () => {
    expect(check("<html><svg></svg></html>")).not.toBeNull();
    expect(check("<svg><path/></svg>")).toContain("xmlns");
    expect(findSvgProblem(new Uint8Array([0xff, 0xfe, 0x3c, 0x00]))).toContain("UTF-8");
  });
});

describe("checkUpload — SVG", () => {
  const svg = encode(`<svg ${NS}/>`);
  it("로고로만 허용", () => {
    expect(checkUpload("로고.svg", svg.length, svg, "logo")).toEqual({
      ok: true,
      mime: "image/svg+xml; charset=utf-8",
      extension: "svg",
    });
    expect(checkUpload("로고.svg", svg.length, svg, "image").ok).toBe(false);
    expect(checkUpload("로고.svg", svg.length, svg, "attachment").ok).toBe(false);
  });
});
