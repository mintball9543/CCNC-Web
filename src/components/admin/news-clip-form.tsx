"use client";

import { ExternalLink } from "lucide-react";
import { useActionState, useState } from "react";
import { NewsClipCard } from "@/components/news/news-clip-card";
import { ActionForm } from "@/components/ui/action-form";
import { ButtonLink } from "@/components/ui/button";
import { Alert } from "@/components/ui/feedback";
import { Field, Input, Textarea } from "@/components/ui/form";
import { Fresh } from "@/components/ui/fresh";
import { SubmitButton } from "@/components/ui/submit-button";
import { saveNewsClipAction } from "@/lib/actions/news-clip.actions";
import { NEWS_SUMMARY_MAX, NEWS_TOPIC_IMAGES } from "@/lib/config/news-clips";
import { cn } from "@/lib/utils/cn";
import { toDateTimeLocalValue } from "@/lib/utils/format";
import { initialActionState, type NewsClip } from "@/types";
import { ImageUploadField } from "./image-upload-field";

function NewsClipFormInner({ clip }: { clip: NewsClip }) {
  const [state, action] = useActionState(saveNewsClipAction, initialActionState);
  const [title, setTitle] = useState(clip.title);
  const [summary, setSummary] = useState(clip.summary);
  const [sourceName, setSourceName] = useState(clip.sourceName);
  const [imageUrl, setImageUrl] = useState(clip.imageUrl);
  const err = (k: string) => state.fieldErrors?.[k];
  const published = clip.status === "published";

  return (
    <ActionForm
      action={action}
      className="grid grid-cols-1 gap-8 xl:grid-cols-[minmax(0,42rem)_minmax(0,1fr)]"
    >
      <div className="space-y-5">
        <input type="hidden" name="id" value={clip.id} />
        {state.message && !state.ok && <Alert tone="danger">{state.message}</Alert>}

        <div className="rounded-xl border border-border bg-muted/40 p-4 text-sm">
          <div className="flex items-center justify-between gap-3">
            <p className="font-semibold">원문</p>
            <a
              href={clip.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-medium text-primary hover:underline"
            >
              원문 열기 <ExternalLink className="size-3.5" aria-hidden />
            </a>
          </div>
          {clip.excerpt && (
            <p className="mt-2 leading-relaxed text-muted-foreground">{clip.excerpt}</p>
          )}
          <p className="mt-2 text-xs text-muted-foreground">
            원문 내용은 검토할 때 참고하는 용도이며 홈페이지에는 나오지 않습니다.
          </p>
        </div>

        <Field label="제목" htmlFor="title" required errors={err("title")}>
          <Input
            id="title"
            name="title"
            value={title}
            maxLength={200}
            onChange={(e) => setTitle(e.target.value)}
            required
          />
        </Field>
        <Field
          label="소개"
          htmlFor="summary"
          required
          errors={err("summary")}
          hint={`원문 문장을 그대로 옮기지 말고 센터의 말로 두세 줄 정도 써 주세요. (${summary.length}/${NEWS_SUMMARY_MAX}자)`}
        >
          <Textarea
            id="summary"
            name="summary"
            rows={5}
            value={summary}
            maxLength={NEWS_SUMMARY_MAX}
            onChange={(e) => setSummary(e.target.value)}
          />
        </Field>
        <div className="flex flex-wrap gap-5">
          <Field
            label="출처"
            htmlFor="sourceName"
            required
            errors={err("sourceName")}
            className="w-56"
          >
            <Input
              id="sourceName"
              name="sourceName"
              value={sourceName}
              maxLength={50}
              onChange={(e) => setSourceName(e.target.value)}
              required
            />
          </Field>
          <Field
            label="기사 날짜"
            htmlFor="publishedAt"
            required
            errors={err("publishedAt")}
            className="w-44"
          >
            <Input
              id="publishedAt"
              name="publishedAt"
              type="date"
              defaultValue={toDateTimeLocalValue(clip.publishedAt).slice(0, 10)}
              required
            />
          </Field>
        </div>

        <div className="space-y-2">
          <p className="text-sm font-medium">그림</p>
          <ul className="flex flex-wrap gap-2">
            {NEWS_TOPIC_IMAGES.map((image) => (
              <li key={image.url}>
                <button
                  type="button"
                  aria-pressed={imageUrl === image.url}
                  onClick={() => setImageUrl(image.url)}
                  className={cn(
                    "overflow-hidden rounded-lg border-2 text-xs transition",
                    imageUrl === image.url
                      ? "border-primary font-semibold text-primary"
                      : "border-border hover:border-primary",
                  )}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={image.url} alt="" className="h-14 w-24 object-cover" />
                  <span className="block py-1">{image.label}</span>
                </button>
              </li>
            ))}
          </ul>
          <div className="max-w-sm">
            <ImageUploadField
              name="imageUrl"
              value={imageUrl}
              onChange={setImageUrl}
              aspect="aspect-[16/9]"
              invalid={!!err("imageUrl")}
            />
          </div>
          {err("imageUrl")?.map((e) => (
            <p key={e} className="text-xs text-danger">
              {e}
            </p>
          ))}
          <p className="text-xs text-muted-foreground">
            위에서 고르거나 큰 그림을 눌러 다른 사진을 올릴 수 있습니다. 기사 사진은 언론사 허락
            없이 쓸 수 없으니, 허락받은 사진이나 센터 사진만 올려 주세요.
          </p>
        </div>

        <div className="flex flex-wrap gap-2 border-t border-border pt-5">
          {published ? (
            <SubmitButton pendingText="저장 중…">수정</SubmitButton>
          ) : (
            <>
              <SubmitButton name="intent" value="publish" pendingText="저장 중…">
                홈페이지에 게시
              </SubmitButton>
              <SubmitButton name="intent" value="save" variant="secondary" pendingText="저장 중…">
                게시하지 않고 저장
              </SubmitButton>
            </>
          )}
          <ButtonLink
            href={
              clip.status === "pending"
                ? "/admin/news-clips"
                : `/admin/news-clips?status=${clip.status}`
            }
            variant="secondary"
          >
            취소
          </ButtonLink>
        </div>
      </div>

      <aside className="xl:sticky xl:top-6 xl:self-start" aria-label="미리보기">
        <div className="rounded-xl border border-border bg-muted/40 p-5">
          <p className="text-sm font-semibold">홈페이지 미리보기</p>
          <p className="mt-1 text-xs text-muted-foreground">
            알림마당 &gt; 기후·탄소 뉴스에 이렇게 나옵니다.
          </p>
          <div className="mt-4 max-w-80">
            <NewsClipCard
              clip={{
                title: title || "제목",
                summary: summary || "소개를 쓰면 여기에 나옵니다.",
                sourceName: sourceName || "출처",
                url: clip.url,
                imageUrl,
                publishedAt: clip.publishedAt,
              }}
            />
          </div>
        </div>
      </aside>
    </ActionForm>
  );
}

export function NewsClipForm({ clip }: { clip: NewsClip }) {
  return (
    <Fresh dataKey={clip.updatedAt.getTime()}>
      <NewsClipFormInner clip={clip} />
    </Fresh>
  );
}
