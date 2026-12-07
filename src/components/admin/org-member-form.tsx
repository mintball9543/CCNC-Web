"use client";

import { Fresh } from "@/components/ui/fresh";
import type { ComponentProps } from "react";
import { ActionForm } from "@/components/ui/action-form";
import { useActionState, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { Button, ButtonLink } from "@/components/ui/button";
import { Alert } from "@/components/ui/feedback";
import { Checkbox, Field, Input, Select, Textarea } from "@/components/ui/form";
import { SubmitButton } from "@/components/ui/submit-button";
import { saveOrgMemberAction } from "@/lib/actions/content.actions";
import { initialActionState, type OrgMember, type OrgRole } from "@/types";

const MAX_EXTRA_ROLES = 5;

function parseRoles(json: string | undefined): OrgRole[] | null {
  if (!json) return null;
  try {
    const parsed = JSON.parse(json);
    return Array.isArray(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

/**
 * 함께 맡은 소속 — 한 사람이 두 팀 이상을 맡을 때 (예: 사무국장이 정책연구도 맡음).
 * 조직도에는 소속마다 나오고, 담당자 연락처에는 한 번만 나온다.
 */
function ExtraRolesEditor({ initial, error }: { initial: OrgRole[]; error?: string[] }) {
  const [roles, setRoles] = useState<OrgRole[]>(initial);
  const update = (i: number, patch: Partial<OrgRole>) =>
    setRoles((rs) => rs.map((r, j) => (j === i ? { ...r, ...patch } : r)));
  return (
    <fieldset className="space-y-3 rounded-xl border border-border p-4">
      <legend className="px-1 text-sm font-semibold">함께 맡은 소속</legend>
      <p className="text-xs text-muted-foreground">
        다른 팀 업무도 맡고 있으면 추가하세요. 조직도에는 그 팀 칸에도 나오고, 담당자 연락처에는 한
        번만 나옵니다. 같은 사람을 구성원으로 두 번 등록하지 마세요.
      </p>
      <input type="hidden" name="extraRoles" value={JSON.stringify(roles)} />
      {roles.map((role, i) => (
        <div
          key={i}
          className="grid gap-3 border-t border-border pt-3 sm:grid-cols-[12rem_1fr_auto]"
        >
          <Field label={`소속 ${i + 2}`} htmlFor={`extraRole-dept-${i}`}>
            <Input
              id={`extraRole-dept-${i}`}
              list="department-list"
              value={role.department}
              onChange={(e) => update(i, { department: e.target.value })}
            />
          </Field>
          <Field label="이 소속에서 맡은 업무" htmlFor={`extraRole-duties-${i}`}>
            <Textarea
              id={`extraRole-duties-${i}`}
              rows={3}
              value={role.duties}
              onChange={(e) => update(i, { duties: e.target.value })}
              className="min-h-20"
            />
          </Field>
          <div className="flex items-end">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setRoles((rs) => rs.filter((_, j) => j !== i))}
              aria-label={`소속 ${i + 2} 삭제`}
            >
              <Trash2 className="size-4" aria-hidden />
            </Button>
          </div>
        </div>
      ))}
      {error && <p className="text-sm text-danger">{error.join(" ")}</p>}
      {roles.length < MAX_EXTRA_ROLES && (
        <Button
          variant="secondary"
          size="sm"
          onClick={() => setRoles((rs) => [...rs, { department: "", duties: "" }])}
        >
          <Plus className="size-4" aria-hidden />
          소속 추가
        </Button>
      )}
    </fieldset>
  );
}

function OrgMemberFormInner({
  member,
  departments,
}: {
  member?: OrgMember;
  departments: string[];
}) {
  const [state, action] = useActionState(saveOrgMemberAction, initialActionState);
  const v = state.values;
  const err = (k: string) => state.fieldErrors?.[k];
  const checked = (k: "isHead" | "isVisible", fallback: boolean) => (v ? v[k] === "on" : fallback);
  return (
    <ActionForm action={action} className="max-w-2xl space-y-4">
      {member && <input type="hidden" name="id" value={member.id} />}
      {state.message && !state.ok && <Alert tone="danger">{state.message}</Alert>}
      <Field
        label="조직도 구분"
        htmlFor="kind"
        errors={err("kind")}
        hint="'공동 연구(지원)'은 센터 직원이 아닌 연구원 겸직 인력으로, 조직도 왼쪽 상자에 이름만 표시됩니다."
      >
        <Select id="kind" name="kind" defaultValue={v?.kind ?? member?.kind ?? "staff"}>
          <option value="staff">센터 직원 (센터장·직속·팀)</option>
          <option value="support">공동 연구(지원) — 연구원 겸직</option>
        </Select>
      </Field>
      <div className="grid gap-4 sm:grid-cols-3">
        <Field
          label="주 소속 (팀·부서)"
          htmlFor="department"
          errors={err("department")}
          hint="정책연구·정보관리처럼 조직도의 팀 이름입니다. 센터장 바로 아래 직속(예: 사무국장)이면 비워 두세요."
        >
          <Input
            id="department"
            name="department"
            list="department-list"
            defaultValue={v?.department ?? member?.department}
          />
          <datalist id="department-list">
            {departments.map((d) => (
              <option key={d} value={d} />
            ))}
          </datalist>
        </Field>
        <Field label="직위" htmlFor="position" required errors={err("position")}>
          <Input
            id="position"
            name="position"
            defaultValue={v?.position ?? member?.position}
            required
          />
        </Field>
        <Field label="성명" htmlFor="name" required errors={err("name")}>
          <Input id="name" name="name" defaultValue={v?.name ?? member?.name} required />
        </Field>
      </div>
      <Field label="담당 업무 (주 소속)" htmlFor="duties" errors={err("duties")}>
        <Textarea
          id="duties"
          name="duties"
          rows={4}
          defaultValue={v?.duties ?? member?.duties}
          className="min-h-24"
        />
      </Field>
      <ExtraRolesEditor
        initial={parseRoles(v?.extraRoles) ?? member?.extraRoles ?? []}
        error={err("extraRoles")}
      />
      <div className="grid gap-4 sm:grid-cols-3">
        <Field label="전화" htmlFor="phone" errors={err("phone")}>
          <Input id="phone" name="phone" defaultValue={v?.phone ?? member?.phone ?? ""} />
        </Field>
        <Field label="이메일" htmlFor="email" errors={err("email")} hint="기관 도메인 메일">
          <Input
            id="email"
            name="email"
            type="email"
            defaultValue={v?.email ?? member?.email ?? ""}
          />
        </Field>
        <Field label="정렬 순서" htmlFor="sortOrder" errors={err("sortOrder")} hint="작을수록 앞">
          <Input
            id="sortOrder"
            name="sortOrder"
            type="number"
            min={0}
            defaultValue={v?.sortOrder ?? member?.sortOrder ?? 0}
          />
        </Field>
      </div>
      <div className="flex flex-wrap gap-6">
        <Checkbox
          name="isHead"
          defaultChecked={checked("isHead", member?.isHead ?? false)}
          label="조직도 최상단에 표시 (센터장 등)"
        />
        <Checkbox
          name="isVisible"
          defaultChecked={checked("isVisible", member?.isVisible ?? true)}
          label="홈페이지에 표시"
        />
      </div>
      <div className="flex gap-2 border-t border-border pt-5">
        <SubmitButton pendingText="저장 중…">{member ? "수정" : "등록"}</SubmitButton>
        <ButtonLink href="/admin/organization" variant="secondary">
          취소
        </ButtonLink>
      </div>
    </ActionForm>
  );
}

export function OrgMemberForm(props: ComponentProps<typeof OrgMemberFormInner>) {
  return (
    <Fresh dataKey={props.member?.updatedAt?.getTime()}>
      <OrgMemberFormInner {...props} />
    </Fresh>
  );
}
