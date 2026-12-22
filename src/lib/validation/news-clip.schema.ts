import { z } from "zod";
import { isAllowedClipImage, NEWS_SUMMARY_MAX } from "@/lib/config/news-clips";
import { checkbox } from "./common";

const httpUrl = z
  .string()
  .trim()
  .max(1000)
  .refine((v) => URL.canParse(v) && /^https?:\/\//i.test(v), {
    message: "http:// 또는 https:// 로 시작하는 주소를 입력하세요.",
  });

const summary = z.string().trim().max(NEWS_SUMMARY_MAX, `${NEWS_SUMMARY_MAX}자 이내로 입력하세요.`);

export const newsClipSchema = z.object({
  title: z.string().trim().min(1, "제목을 입력하세요.").max(200, "200자 이내로 입력하세요."),
  summary,
  sourceName: z.string().trim().min(1, "출처를 입력하세요.").max(50, "50자 이내로 입력하세요."),
  imageUrl: z.string().refine(isAllowedClipImage, "기본 그림을 고르거나 사진을 올려 주세요."),
  publishedAt: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "기사 날짜를 입력하세요.")
    .transform((v) => new Date(`${v}T00:00:00+09:00`))
    .refine((d) => !Number.isNaN(d.getTime()), "기사 날짜를 확인하세요."),
});

/** 게시할 때는 소개 글이 있어야 한다 */
export const newsClipPublishSchema = newsClipSchema.extend({
  summary: summary.min(1, "홈페이지에 나올 소개를 한두 문장 써 주세요."),
});

export const newsArticleUrlSchema = z.object({ url: httpUrl });

export const newsFeedSchema = z.object({
  name: z.string().trim().min(1, "출처 이름을 입력하세요.").max(50, "50자 이내로 입력하세요."),
  url: httpUrl,
  keywords: z.string().trim().max(500, "500자 이내로 입력하세요."),
  isEnabled: checkbox,
});
