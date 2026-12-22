"use client";

import { Plus, RefreshCw } from "lucide-react";
import { useActionState } from "react";
import { ActionForm } from "@/components/ui/action-form";
import { Alert } from "@/components/ui/feedback";
import { Field, Input } from "@/components/ui/form";
import { SubmitButton } from "@/components/ui/submit-button";
import { addNewsArticleAction, collectNewsAction } from "@/lib/actions/news-clip.actions";
import { initialActionState } from "@/types";

/** 지금 수집 · 기사 주소로 추가 */
export function NewsCollectPanel() {
  const [collected, collect] = useActionState(collectNewsAction, initialActionState);
  const [added, add] = useActionState(addNewsArticleAction, initialActionState);

  return (
    <div className="mb-6 space-y-4 rounded-xl bg-card p-4">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end">
        <ActionForm action={add} className="flex flex-1 items-end gap-2">
          <Field label="기사 주소로 추가" htmlFor="article-url" className="flex-1">
            <Input
              id="article-url"
              name="url"
              type="url"
              required
              placeholder="https://… 기사나 글의 주소를 붙여 넣으세요"
              defaultValue={added.values?.url}
            />
          </Field>
          <SubmitButton variant="secondary" pendingText="읽는 중…">
            <Plus className="size-4" aria-hidden />
            추가
          </SubmitButton>
        </ActionForm>
        <ActionForm action={collect}>
          <SubmitButton pendingText="수집 중…">
            <RefreshCw className="size-4" aria-hidden />
            지금 수집
          </SubmitButton>
        </ActionForm>
      </div>
      {added.message && <Alert tone="danger">{added.fieldErrors?.url?.[0] ?? added.message}</Alert>}
      {collected.message && (
        <Alert tone={collected.ok ? "success" : "danger"}>{collected.message}</Alert>
      )}
    </div>
  );
}
