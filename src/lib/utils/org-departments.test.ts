import { describe, expect, it } from "vitest";
import { departmentLabel, departmentsOf, hasMultipleDepartments } from "./org-departments";

const m = (...departments: string[]) => departments.map((department) => ({ department }));

describe("departmentsOf", () => {
  it("빈 값을 빼고 중복 없이 반환한다", () => {
    expect(departmentsOf(m("정책지원팀", "", " 정책지원팀 ", "운영위원회"))).toEqual([
      "정책지원팀",
      "운영위원회",
    ]);
  });
});

describe("hasMultipleDepartments", () => {
  it("소속이 없거나 하나뿐이면 false", () => {
    expect(hasMultipleDepartments(m())).toBe(false);
    expect(hasMultipleDepartments(m("", ""))).toBe(false);
    expect(hasMultipleDepartments(m("센터", "센터"))).toBe(false);
  });
  it("서로 다른 소속이 둘 이상이면 true", () => {
    expect(hasMultipleDepartments(m("정책지원팀", "운영위원회"))).toBe(true);
  });
});

describe("함께 맡은 소속", () => {
  it("소속 목록에 함께 맡은 소속도 들어간다", () => {
    expect(
      departmentsOf([{ department: "", extraRoles: [{ department: "정책연구", duties: "" }] }]),
    ).toEqual(["정책연구"]);
  });

  it("관리자 목록 표시는 직속·팀을 쉼표로 잇는다", () => {
    expect(
      departmentLabel({ department: "", extraRoles: [{ department: "정책연구", duties: "" }] }),
    ).toBe("직속, 정책연구");
    expect(departmentLabel({ department: "정보관리" })).toBe("정보관리");
  });
});
