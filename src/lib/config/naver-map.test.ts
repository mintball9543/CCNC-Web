import { describe, expect, it } from "vitest";
import {
  naverMapAuthFailureHint,
  naverMapScriptSrc,
  naverMapSearchUrl,
  naverMapServiceUrls,
  resolveNaverMapConfig,
} from "./naver-map";

describe("resolveNaverMapConfig", () => {
  it("Client ID 가 없으면 null", () => {
    expect(resolveNaverMapConfig({})).toBeNull();
    expect(resolveNaverMapConfig({ NAVER_MAP_CLIENT_ID: "  " })).toBeNull();
  });
  it("좌표가 올바를 때만 center 를 쓴다", () => {
    expect(
      resolveNaverMapConfig({
        NAVER_MAP_CLIENT_ID: "abc",
        NAVER_MAP_LAT: "36.6",
        NAVER_MAP_LNG: "126.6",
      }),
    ).toEqual({ clientId: "abc", center: { lat: 36.6, lng: 126.6 } });
    expect(
      resolveNaverMapConfig({
        NAVER_MAP_CLIENT_ID: "abc",
        NAVER_MAP_LAT: "x",
        NAVER_MAP_LNG: "126.6",
      })?.center,
    ).toBeNull();
    expect(
      resolveNaverMapConfig({ NAVER_MAP_CLIENT_ID: "abc", NAVER_MAP_LAT: "36.6" })?.center,
    ).toBeNull();
  });
});

describe("naverMapScriptSrc", () => {
  it("좌표가 없으면 geocoder 서브모듈을 함께 불러온다", () => {
    expect(naverMapScriptSrc({ clientId: "a b", center: null })).toBe(
      "https://oapi.map.naver.com/openapi/v3/maps.js?ncpKeyId=a+b&submodules=geocoder",
    );
    expect(naverMapScriptSrc({ clientId: "abc", center: { lat: 1, lng: 2 } })).toBe(
      "https://oapi.map.naver.com/openapi/v3/maps.js?ncpKeyId=abc",
    );
  });
});

it("naverMapSearchUrl 은 주소를 인코딩한다", () => {
  expect(naverMapSearchUrl("가 1-2")).toBe("https://map.naver.com/p/search/%EA%B0%80%201-2");
});

describe("naverMapServiceUrls", () => {
  it("사이트 주소의 origin 과 localhost 를 돌려준다", () => {
    expect(naverMapServiceUrls("https://ccnc.or.kr/about")).toEqual([
      "https://ccnc.or.kr",
      "http://localhost:3000",
    ]);
  });
  it("localhost 이거나 비어 있거나 잘못된 주소면 localhost 만", () => {
    expect(naverMapServiceUrls("http://localhost:3000")).toEqual(["http://localhost:3000"]);
    expect(naverMapServiceUrls(undefined)).toEqual(["http://localhost:3000"]);
    expect(naverMapServiceUrls("ccnc.or.kr")).toEqual(["http://localhost:3000"]);
  });
});

it("naverMapAuthFailureHint 는 접속 주소를 담는다", () => {
  expect(naverMapAuthFailureHint("https://abc.trycloudflare.com")).toContain(
    "https://abc.trycloudflare.com",
  );
});
