import { describe, expect, it } from "vitest";
import { inquirySchema } from "./inquiry.schema";
import { popupSchema } from "./popup.schema";
import { postSchema } from "./post.schema";
import { orgMemberSchema, relatedSiteSchema } from "./settings.schema";

const basePopup = {
  title: "팝업",
  content: "내용",
  position: "custom",
  left: "10",
  top: "20",
  width: "400",
  height: "",
  sortOrder: "0",
};

describe("popupSchema", () => {
  it("체크박스 미체크(필드 없음)는 false 로 처리된다", () => {
    const result = popupSchema.parse(basePopup);
    expect(result.isActive).toBe(false);
    expect(result.height).toBeNull();
    expect(result.left).toBe(10);
  });

  it("체크박스 'on' 은 true", () => {
    expect(popupSchema.parse({ ...basePopup, isActive: "on" }).isActive).toBe(true);
  });

  it("종료 일시가 시작 일시보다 빠르면 실패", () => {
    const result = popupSchema.safeParse({
      ...basePopup,
      startsAt: "2026-12-10T10:00",
      endsAt: "2026-12-01T10:00",
    });
    expect(result.success).toBe(false);
  });

  it("이미지 사용 시 대체 텍스트 필수", () => {
    const result = popupSchema.safeParse({ ...basePopup, imageUrl: "https://example.com/a.png" });
    expect(result.success).toBe(false);
  });

  it("javascript: 링크는 거부", () => {
    expect(popupSchema.safeParse({ ...basePopup, linkUrl: "javascript:alert(1)" }).success).toBe(
      false,
    );
    expect(popupSchema.safeParse({ ...basePopup, linkUrl: "//evil.com" }).success).toBe(false);
    expect(popupSchema.safeParse({ ...basePopup, linkUrl: "/news/notice" }).success).toBe(true);
  });
});

describe("postSchema", () => {
  it("체크박스 미체크 시 false", () => {
    const result = postSchema.parse({ boardKey: "notice", title: "t", content: "c", author: "a" });
    expect(result.isPinned).toBe(false);
    expect(result.isPublished).toBe(false);
    expect(result.category).toBeNull();
  });
});

describe("inquirySchema", () => {
  const base = {
    title: "문의",
    content: "열 글자 이상 문의 내용입니다.",
    authorName: "홍길동",
    email: "hong@example.com",
    password: "1234",
    privacyConsent: "on",
    overseasConsent: "on",
  };

  it("정상 입력", () => {
    expect(inquirySchema.safeParse(base).success).toBe(true);
  });

  it("개인정보 동의 필수", () => {
    const { privacyConsent: _omit, ...rest } = base;
    void _omit;
    expect(inquirySchema.safeParse(rest).success).toBe(false);
  });

  it("국외 이전 동의 필수", () => {
    const { overseasConsent: _omit, ...rest } = base;
    void _omit;
    expect(inquirySchema.safeParse(rest).success).toBe(false);
  });

  it("허니팟 필드에 값이 있으면 거부", () => {
    expect(inquirySchema.safeParse({ ...base, website: "http://spam" }).success).toBe(false);
  });
});

describe("orgMemberSchema 함께 맡은 소속", () => {
  const base = { position: "사무국장", name: "공상현" };

  it("값이 없으면 빈 목록, 빈 줄은 버린다", () => {
    expect(orgMemberSchema.parse(base).extraRoles).toEqual([]);
    const parsed = orgMemberSchema.parse({
      ...base,
      extraRoles: JSON.stringify([
        { department: " 정책연구 ", duties: "이행점검" },
        { department: "", duties: "" },
      ]),
    });
    expect(parsed.extraRoles).toEqual([{ department: "정책연구", duties: "이행점검" }]);
  });

  it("JSON 이 깨지면 오류", () => {
    expect(orgMemberSchema.safeParse({ ...base, extraRoles: "{" }).success).toBe(false);
  });
});

describe("relatedSiteSchema 소개", () => {
  const base = {
    name: "탄소중립녹색성장위원회",
    url: "https://www.2050cnc.go.kr",
    category: "government",
    sortOrder: "0",
  };

  it("소개는 선택 — 비우면 null", () => {
    expect(relatedSiteSchema.parse(base).description).toBeNull();
    expect(relatedSiteSchema.parse({ ...base, description: "  " }).description).toBeNull();
  });

  it("앞뒤 공백을 지우고 200자까지 받는다", () => {
    expect(relatedSiteSchema.parse({ ...base, description: " 국가 위원회 " }).description).toBe(
      "국가 위원회",
    );
    expect(relatedSiteSchema.safeParse({ ...base, description: "가".repeat(201) }).success).toBe(
      false,
    );
  });
});

describe("relatedSiteSchema 유형", () => {
  const base = { name: "충남연구원", url: "https://www.cni.re.kr/", sortOrder: "0" };

  it("정해진 유형만 받는다", () => {
    expect(relatedSiteSchema.parse({ ...base, category: "chungnam" }).category).toBe("chungnam");
    expect(relatedSiteSchema.safeParse({ ...base, category: "없는유형" }).success).toBe(false);
    expect(relatedSiteSchema.safeParse(base).success).toBe(false);
  });
});
