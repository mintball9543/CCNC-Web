"use client";

import { useActionState } from "react";
import { ActionForm } from "@/components/ui/action-form";
import { ButtonLink } from "@/components/ui/button";
import { Alert } from "@/components/ui/feedback";
import { Checkbox, Field, Input, Textarea } from "@/components/ui/form";
import { Fresh } from "@/components/ui/fresh";
import { SubmitButton } from "@/components/ui/submit-button";
import { saveNewsFeedAction } from "@/lib/actions/news-clip.actions";
import { DEFAULT_NEWS_KEYWORDS } from "@/lib/config/news-clips";
import { initialActionState, type NewsFeed } from "@/types";

function NewsFeedFormInner({ feed }: { feed?: NewsFeed }) {
  const [state, action] = useActionState(saveNewsFeedAction, initialActionState);
  const err = (k: string) => state.fieldErrors?.[k];
  const fixedUrl = feed?.kind === "mcee";

  return (
    <ActionForm action={action} className="max-w-2xl space-y-5">
      {feed && <input type="hidden" name="id" value={feed.id} />}
      {state.message && !state.ok && <Alert tone="danger">{state.message}</Alert>}
      <Field
        label="출처 이름"
        htmlFor="name"
        required
        errors={err("name")}
        hint="홈페이지 카드에 출처로 표시됩니다."
      >
        <Input id="name" name="name" defaultValue={feed?.name} maxLength={50} required />
      </Field>
      <Field
        label={fixedUrl ? "보도자료 목록 주소" : "RSS 주소"}
        htmlFor="url"
        required
        errors={err("url")}
        hint={
          fixedUrl
            ? "RSS 를 제공하지 않아 목록 화면을 읽습니다. 주소는 바꿀 수 없습니다."
            : "저장할 때 실제로 읽어 보고, RSS 가 아니면 알려 드립니다."
        }
      >
        <Input
          id="url"
          name="url"
          type="url"
          defaultValue={feed?.url}
          readOnly={fixedUrl}
          placeholder="https://…/rss/allArticle.xml"
          required
        />
      </Field>
      <Field
        label="제목에 있어야 하는 단어"
        htmlFor="keywords"
        errors={err("keywords")}
        hint="쉼표로 나눠 쓰면 하나라도 있는 글을 가져옵니다. 비우면 모든 글을 가져옵니다."
      >
        <Textarea
          id="keywords"
          name="keywords"
          rows={3}
          maxLength={500}
          defaultValue={feed?.keywords ?? DEFAULT_NEWS_KEYWORDS}
        />
      </Field>
      <Checkbox
        name="isEnabled"
        defaultChecked={feed?.isEnabled ?? true}
        label="이 출처에서 수집하기"
      />
      <div className="flex gap-2 border-t border-border pt-5">
        <SubmitButton pendingText="확인 중…">{feed ? "수정" : "등록"}</SubmitButton>
        <ButtonLink href="/admin/news-clips/sources" variant="secondary">
          취소
        </ButtonLink>
      </div>
    </ActionForm>
  );
}

export function NewsFeedForm({ feed }: { feed?: NewsFeed }) {
  return (
    <Fresh dataKey={feed?.updatedAt.getTime()}>
      <NewsFeedFormInner feed={feed} />
    </Fresh>
  );
}
