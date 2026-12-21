-- 대전광역시 탄소중립지원센터 (2026-12-21 확인). 대전세종연구원 → 대전연구원(dji.re.kr)으로 바뀌어 연구원 누리집 안의 센터 메뉴로 연결
INSERT INTO `related_sites` (`name`, `url`, `description`, `category`, `sort_order`) SELECT '대전광역시 탄소중립지원센터', 'https://www.dji.re.kr/menu.es?mid=a10223000000', '운영: 대전연구원', 'regional-center', 55 WHERE NOT EXISTS (SELECT 1 FROM `related_sites` WHERE `url` LIKE '%dji.re.kr%');
