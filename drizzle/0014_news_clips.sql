CREATE TABLE `news_clips` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`status` text DEFAULT 'pending' NOT NULL,
	`title` text NOT NULL,
	`summary` text DEFAULT '' NOT NULL,
	`excerpt` text DEFAULT '' NOT NULL,
	`url` text NOT NULL,
	`url_key` text NOT NULL,
	`source_name` text NOT NULL,
	`image_url` text NOT NULL,
	`published_at` integer NOT NULL,
	`created_at` integer DEFAULT (unixepoch()) NOT NULL,
	`updated_at` integer DEFAULT (unixepoch()) NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `news_clips_url_key_unique` ON `news_clips` (`url_key`);--> statement-breakpoint
CREATE INDEX `news_clips_status_idx` ON `news_clips` (`status`,`published_at`);--> statement-breakpoint
CREATE TABLE `news_feeds` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`name` text NOT NULL,
	`url` text NOT NULL,
	`kind` text DEFAULT 'rss' NOT NULL,
	`keywords` text DEFAULT '' NOT NULL,
	`is_enabled` integer DEFAULT true NOT NULL,
	`last_checked_at` integer,
	`last_added` integer DEFAULT 0 NOT NULL,
	`last_error` text,
	`created_at` integer DEFAULT (unixepoch()) NOT NULL,
	`updated_at` integer DEFAULT (unixepoch()) NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `news_feeds_url_unique` ON `news_feeds` (`url`);--> statement-breakpoint
-- 기본 수집 출처 (2026-12-22 RSS·목록 화면 확인). 관리자 > 기후·탄소 뉴스 > 수집 출처에서 바꿀 수 있다
INSERT INTO `news_feeds` (`name`, `url`, `kind`, `keywords`) VALUES
	('기후에너지환경부', 'https://www.mcee.go.kr/home/web/index.do?menuId=10598', 'mcee', '탄소, 기후, 온실가스, 넷제로, 재생에너지, 태양광, 풍력, 배출권, RE100, 에너지전환'),
	('뉴스펭귄', 'https://www.newspenguin.com/rss/allArticle.xml', 'rss', '탄소, 기후, 온실가스, 넷제로, 재생에너지, 태양광, 풍력, 배출권, RE100, 에너지전환'),
	('임팩트온', 'https://www.impacton.net/rss/allArticle.xml', 'rss', '탄소, 기후, 온실가스, 넷제로, 재생에너지, 태양광, 풍력, 배출권, RE100, 에너지전환'),
	('이투뉴스', 'https://www.e2news.com/rss/allArticle.xml', 'rss', '탄소, 기후, 온실가스, 넷제로, 재생에너지, 태양광, 풍력, 배출권, RE100, 에너지전환'),
	('환경일보', 'https://www.hkbs.co.kr/rss/allArticle.xml', 'rss', '탄소, 기후, 온실가스, 넷제로, 재생에너지, 태양광, 풍력, 배출권, RE100, 에너지전환'),
	('충청투데이', 'https://www.cctoday.co.kr/rss/allArticle.xml', 'rss', '탄소, 기후, 온실가스, 넷제로, 재생에너지, 태양광, 풍력, 배출권, RE100, 에너지전환'),
	('대전일보', 'https://www.daejonilbo.com/rss/allArticle.xml', 'rss', '탄소, 기후, 온실가스, 넷제로, 재생에너지, 태양광, 풍력, 배출권, RE100, 에너지전환');
