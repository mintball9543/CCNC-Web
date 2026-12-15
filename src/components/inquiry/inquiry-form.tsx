"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { ActionForm } from "@/components/ui/action-form";
import { Alert } from "@/components/ui/feedback";
import { Checkbox, Field, Input, Textarea } from "@/components/ui/form";
import { Fresh } from "@/components/ui/fresh";
import { SubmitButton } from "@/components/ui/submit-button";
import { createInquiryAction } from "@/lib/actions/inquiry.actions";
import { initialActionState } from "@/types";
import { inquiryConsent, inquiryOverseasConsent as oc } from "@/lib/config/privacy";

function InquiryFormInner() {
  const [state, action] = useActionState(createInquiryAction, initialActionState);
  const [isPrivate, setIsPrivate] = useState(true);
  const [consents, setConsents] = useState({ privacy: false, overseas: false });
  const err = (name: string) => state.fieldErrors?.[name];

  return (
    <ActionForm action={action} className="space-y-5" noValidate>
      {state.message && !state.ok && <Alert tone="danger">{state.message}</Alert>}

      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="이름" htmlFor="authorName" required errors={err("authorName")}>
          <Input
            id="authorName"
            name="authorName"
            autoComplete="name"
            required
            aria-invalid={!!err("authorName")}
          />
        </Field>
        <Field
          label="이메일"
          htmlFor="email"
          required
          errors={err("email")}
          hint="답변 안내를 위해 사용됩니다."
        >
          <Input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            required
            aria-invalid={!!err("email")}
          />
        </Field>
        <Field label="연락처" htmlFor="phone" errors={err("phone")}>
          <Input id="phone" name="phone" type="tel" autoComplete="tel" />
        </Field>
      </div>

      <Field label="제목" htmlFor="title" required errors={err("title")}>
        <Input id="title" name="title" required aria-invalid={!!err("title")} />
      </Field>
      <Field label="내용" htmlFor="content" required errors={err("content")}>
        <Textarea id="content" name="content" rows={10} required aria-invalid={!!err("content")} />
      </Field>

      {/* 스팸 방지 — 사람에게는 보이지 않는 필드 */}
      <div className="hidden" aria-hidden>
        <label htmlFor="website">웹사이트</label>
        <input id="website" name="website" tabIndex={-1} autoComplete="off" />
      </div>

      <fieldset className="space-y-3 rounded-xl border border-border p-4">
        <legend className="px-1 text-sm font-medium">공개 설정</legend>
        <Checkbox
          name="isPrivate"
          checked={isPrivate}
          onChange={(e) => setIsPrivate(e.target.checked)}
          label="비공개로 등록 (작성자와 관리자만 열람)"
        />
        <Field
          label="비밀번호"
          htmlFor="password"
          required={isPrivate}
          errors={isPrivate ? err("password") : undefined}
          hint={
            isPrivate
              ? "비공개 문의를 열람·수정·삭제할 때 필요합니다. (4자 이상)"
              : "공개 문의는 비밀번호가 필요 없습니다. 답변 전까지 이 브라우저에서 수정·삭제할 수 있습니다."
          }
          className="sm:max-w-sm"
        >
          <Input
            id="password"
            name="password"
            type="password"
            autoComplete="new-password"
            required={isPrivate}
            disabled={!isPrivate}
            placeholder={isPrivate ? undefined : "입력 불필요"}
            aria-invalid={isPrivate && !!err("password")}
          />
        </Field>
      </fieldset>

      <fieldset className="space-y-4 rounded-xl border border-border p-4 text-sm">
        <legend className="px-1 font-medium">개인정보 동의 (필수)</legend>
        {/* 모두 동의 — 이름이 없어 전송되지 않고 두 동의 칸만 함께 바꾼다. 동의는 법상 항목별로
            따로 받아야 하므로(개인정보 보호법 제22조 제1항, 제28조의8 제1항) 두 칸은 그대로 둔다 */}
        <Checkbox
          label={<strong>모두 동의합니다.</strong>}
          checked={consents.privacy && consents.overseas}
          onChange={(e) => setConsents({ privacy: e.target.checked, overseas: e.target.checked })}
          className="w-full border-b border-border pb-3"
        />

        <div className="space-y-2">
          <p className="font-medium">개인정보 수집·이용 동의</p>
          <ul className="list-disc space-y-1 pl-5 text-muted-foreground">
            <li>수집 항목: {inquiryConsent.items}</li>
            <li>수집 목적: {inquiryConsent.purpose}</li>
            <li>
              보유 기간: {inquiryConsent.retention ?? "개인정보처리방침에 따름 (확정 후 게시)"}{" "}
              (기간이 지나면 작성자 정보만 파기하고 문의 내용은 기록으로 보존)
            </li>
          </ul>
          <Checkbox
            name="privacyConsent"
            label="개인정보 수집·이용에 동의합니다."
            checked={consents.privacy}
            onChange={(e) => setConsents((c) => ({ ...c, privacy: e.target.checked }))}
          />
          {err("privacyConsent")?.map((e) => (
            <p key={e} className="text-xs text-danger" role="alert">
              {e}
            </p>
          ))}
        </div>

        <div className="space-y-2">
          <p className="font-medium">개인정보 국외 이전 동의</p>
          <p className="text-muted-foreground">
            입력하신 정보는 홈페이지 서버({oc[0].recipient}, {oc[0].country})에 보관되고, 답변 알림
            메일은 {oc[1].recipient}({oc[1].country})를 통해 발송됩니다.
          </p>
          <Checkbox
            name="overseasConsent"
            label="개인정보 국외 이전에 동의합니다."
            checked={consents.overseas}
            onChange={(e) => setConsents((c) => ({ ...c, overseas: e.target.checked }))}
          />
          {err("overseasConsent")?.map((e) => (
            <p key={e} className="text-xs text-danger" role="alert">
              {e}
            </p>
          ))}
        </div>

        <p className="text-muted-foreground">
          동의를 거부할 수 있으며, 거부하면 문의를 등록할 수 없습니다(전화·전자우편 문의는 가능).
          자세한 내용은{" "}
          <Link href="/privacy" className="text-primary underline">
            개인정보처리방침
          </Link>
          을 확인하세요.
        </p>
      </fieldset>

      <div className="flex justify-end gap-2">
        <Link
          href="/news/inquiry"
          className="inline-flex h-10 items-center rounded-lg border border-border px-4 text-sm hover:bg-muted"
        >
          취소
        </Link>
        <SubmitButton pendingText="등록 중…">문의 등록</SubmitButton>
      </div>
    </ActionForm>
  );
}

export function InquiryForm() {
  return (
    <Fresh>
      <InquiryFormInner />
    </Fresh>
  );
}
