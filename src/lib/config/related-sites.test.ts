import { describe, expect, it } from "vitest";
import { groupRelatedSites, relatedSiteCategoryLabel } from "./related-sites";

describe("groupRelatedSites", () => {
  it("정해진 유형 순서로 묶고 빈 유형은 뺀다", () => {
    const groups = groupRelatedSites([
      { id: 1, category: "research" },
      { id: 2, category: "chungnam" },
      { id: 3, category: "research" },
    ]);
    expect(groups.map((g) => g.key)).toEqual(["chungnam", "research"]);
    expect(groups[1].sites.map((s) => s.id)).toEqual([1, 3]);
  });

  it("모르는 유형은 '기타'로 보낸다", () => {
    const groups = groupRelatedSites([{ id: 1, category: "old" }]);
    expect(groups).toHaveLength(1);
    expect(groups[0].key).toBe("etc");
    expect(relatedSiteCategoryLabel("old")).toBe("기타");
  });
});
