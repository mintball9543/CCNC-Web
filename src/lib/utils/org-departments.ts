import type { OrgRole } from "@/types";

type WithDepartments = { department: string; extraRoles?: OrgRole[] };

/** 등록된 구성원의 소속(팀·부서) 목록 — 함께 맡은 소속도 포함, 빈 값은 제외하고 중복을 없앤다 */
export function departmentsOf(members: WithDepartments[]): string[] {
  return [
    ...new Set(
      members
        .flatMap((m) => [m.department, ...(m.extraRoles ?? []).map((r) => r.department)])
        .map((d) => d.trim())
        .filter(Boolean),
    ),
  ];
}

/** 소속이 둘 이상일 때만 소속별 구분을 보여 준다 (센터 하나뿐이면 구분이 무의미) */
export function hasMultipleDepartments(members: WithDepartments[]): boolean {
  return departmentsOf(members).length >= 2;
}

/** 관리자 목록용 소속 표시 — 직속은 '직속', 여러 소속은 쉼표로 */
export function departmentLabel(member: WithDepartments): string {
  const all = [member.department, ...(member.extraRoles ?? []).map((r) => r.department)].map(
    (d) => d.trim() || "직속",
  );
  return [...new Set(all)].join(", ");
}
