import type { HeroSlide } from "@/types";

/**
 * 메인 상단 대표 비주얼 맨 앞에 나오는 배경 영상 (코드 고정).
 * 관리자 > 메인 상단 대표 사진에 올린 사진은 이 영상들 뒤에 이어서 나온다.
 *
 * 영상은 Pexels 무료 영상(Pexels 라이선스: 상업적 이용 무료, 출처 표기 의무 없음)을
 * 12~13초·1920×1080·소리 없음으로 줄여 `public/hero/` 에 둔다. 포스터(jpg)는 영상 첫 장면.
 * 원본 주소는 `source` 에 남긴다. ISSUES.md FEAT-020
 */
export const HERO_VIDEOS: (HeroSlide & { videoUrl: string; source: string })[] = [
  {
    id: -1,
    videoUrl: "/hero/wind-turbines.mp4",
    imageUrl: "/hero/wind-turbines.jpg",
    imageAlt: "푸른 하늘 아래 들판에서 돌아가는 풍력발전기",
    source: "https://www.pexels.com/video/video-of-windmills-in-the-countryside-9136352/",
  },
  {
    id: -4,
    videoUrl: "/hero/offshore-wind.mp4",
    imageUrl: "/hero/offshore-wind.jpg",
    imageAlt: "바다 위에 줄지어 선 해상풍력발전기",
    source: "https://www.pexels.com/video/offshore-wind-turbines-spinning-in-the-ocean-34742972/",
  },
  {
    id: -5,
    videoUrl: "/hero/tidal-flat.mp4",
    imageUrl: "/hero/tidal-flat.jpg",
    imageAlt: "물이 빠진 넓은 갯벌과 바다",
    source: "https://www.pexels.com/video/scenic-aerial-view-of-peaceful-tidal-flats-32701061/",
  },
  {
    id: -2,
    videoUrl: "/hero/green-leaves.mp4",
    imageUrl: "/hero/green-leaves.jpg",
    imageAlt: "햇빛을 받아 흔들리는 초록 잎",
    source: "https://www.pexels.com/video/green-plants-under-sunbeams-11700405/",
  },
  {
    id: -3,
    videoUrl: "/hero/solar-farm.mp4",
    imageUrl: "/hero/solar-farm.jpg",
    imageAlt: "넓은 들판에 줄지어 놓인 태양광 패널",
    source: "https://www.pexels.com/video/expansive-solar-panel-field-in-sunny-landscape-33005014/",
  },
].map((v, i) => ({
  ...v,
  title: "",
  subtitle: "",
  linkUrl: null,
  postId: null,
  isActive: true,
  sortOrder: i,
}));
