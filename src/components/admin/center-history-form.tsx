"use client";

import { useActionState } from "react";
import { ActionForm } from "@/components/ui/action-form";
import { ButtonLink } from "@/components/ui/button";
import { Alert } from "@/components/ui/feedback";
import { Checkbox, Field, Input, Select } from "@/components/ui/form";
import { Fresh } from "@/components/ui/fresh";
import { SubmitButton } from "@/components/ui/submit-button";
import { saveCenterHistoryAction } from "@/lib/actions/content.actions";
import { initialActionState, type CenterHistoryItem } from "@/types";

const MONTHS = Array.from({ length: 12 }, (_, i) => i + 1);

function CenterHistoryFormInner({ item }: { item?: CenterHistoryItem }) {
  const [state, action] = useActionState(saveCenterHistoryAction, initialActionState);
  const v = state.values;
  const err = (k: string) => state.fieldErrors?.[k];
  return (
    <ActionForm action={action} className="max-w-2xl space-y-4">
      {item && <input type="hidden" name="id" value={item.id} />}
      {state.message && !state.ok && <Alert tone="danger">{state.message}</Alert>}
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="연도" htmlFor="year" required errors={err("year")}>
          <Input
            id="year"
            name="year"
            type="number"
            min={2000}
            max={2100}
            defaultValue={v?.year ?? item?.year ?? new Date().getFullYear()}
            required
          />
        </Field>
        <Field label="월" htmlFor="month" errors={err("month")} hint="비우면 연도만 표시">
          <Select id="month" name="month" defaultValue={v?.month ?? item?.month ?? ""}>
            <option value="">(월 없음)</option>
            {MONTHS.map((m) => (
              <option key={m} value={m}>
                {m}월
              </option>
            ))}
          </Select>
        </Field>
      </div>
      <Field
        label="내용"
        htmlFor="text"
        required
        errors={err("text")}
        hint="예: 충남 탄소중립포럼 출범"
      >
        <Input
          id="text"
          name="text"
          defaultValue={v?.text ?? item?.text}
          maxLength={200}
          required
        />
      </Field>
      <Checkbox
        name="isVisible"
        defaultChecked={v ? v.isVisible === "on" : (item?.isVisible ?? true)}
        label="홈페이지에 표시"
      />
      <div className="flex gap-2 border-t border-border pt-5">
        <SubmitButton pendingText="저장 중…">{item ? "수정" : "등록"}</SubmitButton>
        <ButtonLink href="/admin/history" variant="secondary">
          취소
        </ButtonLink>
      </div>
    </ActionForm>
  );
}

export function CenterHistoryForm({ item }: { item?: CenterHistoryItem }) {
  return (
    <Fresh dataKey={item?.updatedAt?.getTime()}>
      <CenterHistoryFormInner item={item} />
    </Fresh>
  );
}
