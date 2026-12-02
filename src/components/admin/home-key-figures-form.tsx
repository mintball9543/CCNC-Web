"use client";

import { useActionState } from "react";
import { ActionForm } from "@/components/ui/action-form";
import { ConfirmSubmitButton } from "@/components/ui/confirm-submit-button";
import { Alert } from "@/components/ui/feedback";
import { Fresh } from "@/components/ui/fresh";
import { Checkbox, Field, Input, Textarea } from "@/components/ui/form";
import { SubmitButton } from "@/components/ui/submit-button";
import { saveHomeKeyFiguresAction } from "@/lib/actions/settings.actions";
import {
  type AutoKeyFigure,
  type HomeKeyFigures,
  KEY_FIGURE_KEYS,
  KEY_FIGURE_LIMITS as L,
  KEY_FIGURE_META,
  type KeyFigureKey,
} from "@/lib/content/home-key-figures";
import { initialActionState } from "@/types";

/**
 * 메인 핵심 수치 상자 — 정해진 5개 상자의 문구·값을 고친다 (새 상자 추가·삭제 없음).
 * 값·단위는 비워 두면 도표 관리 자료에서 자동 계산한 값이 들어간다.
 */
export function HomeKeyFiguresForm({
  settings,
  auto,
  baseYear,
}: {
  settings: HomeKeyFigures;
  auto: Record<KeyFigureKey, AutoKeyFigure | null>;
  baseYear: string;
}) {
  const [state, action] = useActionState(saveHomeKeyFiguresAction, initialActionState);
  return (
    <div className="max-w-4xl space-y-6">
      {state.message && <Alert tone={state.ok ? "success" : "danger"}>{state.message}</Alert>}
      {/* 저장·되돌리기 후 새 값으로 입력칸을 다시 그린다 */}
      <Fresh dataKey={JSON.stringify(settings)}>
        <ActionForm action={action} className="space-y-4">
          <ol className="space-y-4">
            {KEY_FIGURE_KEYS.map((key, i) => (
              <FigureFields
                key={key}
                index={i}
                name={key}
                setting={settings.items[key]}
                auto={auto[key]}
                baseYear={baseYear}
              />
            ))}
          </ol>

          <Field
            label="상자 아래 설명 문장"
            htmlFor="footnote"
            hint="비우면 표시하지 않습니다. 줄바꿈은 그대로 보입니다."
          >
            <Textarea
              id="footnote"
              name="footnote"
              rows={4}
              maxLength={L.footnote}
              defaultValue={settings.footnote}
              className="min-h-24"
            />
          </Field>

          <SubmitButton pendingText="저장 중…">저장</SubmitButton>
        </ActionForm>
      </Fresh>

      <ActionForm action={action} className="border-t border-border pt-4">
        <input type="hidden" name="intent" value="reset" />
        <p className="mb-2 text-sm text-muted-foreground">
          고친 내용을 모두 지우고 처음 문구와 자동 계산 값으로 되돌립니다.
        </p>
        <ConfirmSubmitButton
          message="메인 핵심 수치를 처음 값으로 되돌리시겠습니까? 고친 문구가 모두 지워집니다."
          variant="secondary"
        >
          처음 값으로 되돌리기
        </ConfirmSubmitButton>
      </ActionForm>
    </div>
  );
}

function FigureFields({
  index,
  name,
  setting,
  auto,
  baseYear,
}: {
  index: number;
  name: KeyFigureKey;
  setting: HomeKeyFigures["items"][KeyFigureKey];
  auto: AutoKeyFigure | null;
  baseYear: string;
}) {
  const meta = KEY_FIGURE_META[name];
  const id = (field: string) => `${name}-${field}`;
  const years = [
    auto?.year && `{연도} → ${auto.year}`,
    name === "target" && baseYear && `{기준연도} → ${baseYear}`,
  ].filter(Boolean);
  return (
    <li className="rounded-xl border border-border bg-card p-4">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-semibold">
          <span className="mr-2 text-primary">{index + 1}</span>
          {meta.name}
        </h2>
        <Checkbox name={`${name}.visible`} defaultChecked={setting.visible} label="메인에 표시" />
      </div>
      <div className="grid gap-3 sm:grid-cols-[2fr_1fr_1fr]">
        <Field
          label="제목"
          htmlFor={id("label")}
          hint={years.length > 0 ? `자동 연도: ${years.join(", ")}` : undefined}
        >
          <Input
            id={id("label")}
            name={`${name}.label`}
            maxLength={L.label}
            defaultValue={setting.label}
          />
        </Field>
        <Field
          label="값"
          htmlFor={id("value")}
          hint={auto ? `비우면 자동: ${auto.value}` : "자동 계산 값 없음 — 비우면 숨김"}
        >
          <Input
            id={id("value")}
            name={`${name}.value`}
            maxLength={L.value}
            defaultValue={setting.value}
            placeholder={auto?.value ?? ""}
          />
        </Field>
        <Field
          label="단위"
          htmlFor={id("unit")}
          hint={auto ? `비우면 자동: ${auto.unit}` : undefined}
        >
          <Input
            id={id("unit")}
            name={`${name}.unit`}
            maxLength={L.unit}
            defaultValue={setting.unit}
            placeholder={auto?.unit ?? ""}
          />
        </Field>
      </div>
      <Field label="설명 (산정 기준 등)" htmlFor={id("note")} className="mt-3">
        <Input
          id={id("note")}
          name={`${name}.note`}
          maxLength={L.note}
          defaultValue={setting.note}
        />
      </Field>
      <p className="mt-2 text-xs text-muted-foreground">자동 값: {meta.source}</p>
    </li>
  );
}
