# 디필레이드(Defilade) 한국어 올인원 계산기 — 버건디 (@burgundy_game)

비공식 팬 제작 정적 웹툴 (0원 · 백엔드 0 · 외부 유료 API 0). 링크 규칙: 광고·홍보 링크 0, 유일하게 허용된 유튜브 링크는 푸터·입문·공략 탭 맨 아래의 담백한 제작자 크레딧 `제작: 버건디 YouTube (@burgundy_game)` 1개뿐.
데이터 기준: **Early Access v0.1.277** (2026-12-26 패치 노트: 유닛 가격·체력·피해·사거리·속도 변동 없음) · 부대 가격은 **Skirmish 기준** · 2026-12-27 확인.
> 최신 패치·모드·가격과 일부 차이 있을 수 있음 — 화면 상단과 각주에 명시.

## 탭 구성 (6탭)
1. **부대·건물 비용 계산기** — 서방/동방/반군 선택, 병영·공장 수 슬라이더(각각 +2% 할인, 합산 최대 −20% / 같은 종류 1개당 생산 속도 +25%, 최대 ×2), 유닛 카드 수량 조절 → 총 보급, 건물 포함 총액, 총 인원(분대+승무원), 생산 시간(병렬/직렬, 대기열별), 차량·항공 대수, 시작 보급(840)·시작 인력 대비 남음/초과, 초기화·결과 복사.
2. **방어선 보급 계산기** — 19타일 건설 메뉴 19종(반군 전용 6종 포함), 예산(기본 500) 직접 조절, 역할별 배정 보급 바(대드론/대전차/대보병/기동·잠입/철거/보급·의무), 취약점 체크(대드론·대전차·대보병·보급 거점·예산 초과), 예시 편성 3종 + 초기화, 결과 복사.
3. **3진영 상성·치트시트** — 진영 카드(시작 인력·상한·회복), 3×3 상성·대처 매트릭스, 핵심 수치(자세·참호·폭발·장갑·의무·경제), 단축키 치트시트.
4. **한글패치·모드 허브** — 한글패치 4종 비교표 + 상세 카드(링크만), **Nexus 인기 모드 TOP 10 한국어 가이드**(설치 순서, 치트·샌드박스 모드 싱글·스커미시 전용 표시), 재배포 금지 안내.
5. **맵 코드·모드 호환** — 맵 코드 해독기(붙여넣기 → 설정 풀이; **게임 내 직접 입력·불러오기 미지원** 경고 고정), 코드 구성표, 맵 생성기(Classic) 설정 11행, 모드 호환성 메모, 맵 코드 예시 4개.
6. **입문·공략** — 초보 첫 판 5분 핵심 체크리스트(참호 0 보급·자세/엄폐·마을→FOB·의무병 6.0초 vs 11.5초·병영/공장 할인 −2%/개 최대 −20%; 항목별 출처), 자주 막히는 3가지(대FPV 드론·대장갑·보급 유지; 방어선 예시 편성으로 바로 이동하는 버튼), **버건디 한글패치 v1.0.1 10초 설치법**(FULL 3.99MB / KO_ONLY 318KB Google Drive 링크·옵션 표시명 `한국어 (버건디 v1)`·주의·기반 표기).

## 방문자 카운터 (0원·광고 0%·자체 쿠키/개인정보 0)
- **Abacus**(`https://abacus.jasoncameron.dev`, 무료 공개 카운터 API) — 누적 `ksj118.github.io/defilade-kr-calc-total`, 오늘(KST) `ksj118.github.io/defilade-kr-calc-d-YYYYMMDD`.
- 첫 방문(탭 세션)에만 `/hit`, 같은 탭 새로고침은 sessionStorage로 `/get`만 호출. 응답 실패·광고차단 시 배지는 `—` 유지(계산기 기능 무영향, 에러 문구 없음).
- 위치: 헤더 좌상단 배지(`#visitorPill`) + 푸터(`#visitorCount`).

## 버건디 한글패치 v1.0.1 (이 페이지 제작)
- 상단 배너(`#koBanner`) + 4탭 최상단 콜아웃 + 6탭 입문·공략 카드에 FULL/KO_ONLY 링크 배치. 옵션 표시명 `한국어 (버건디 v1)` · 10,725키 전수 검증 · `.exe` 0개 · `원클릭_설치.bat`·`제거.bat` 포함 · v0.1.277(build 26 Dec 12:20) 실기 정상 작동 확인.
- FULL(신규/다른 한패, 3.99MB): `https://drive.google.com/file/d/1EfsJvy6HC7gMEqtZfsVNtbefwRCokm4o/view?usp=drivesdk`
- KO_ONLY(기존 defilade-babel 덮어쓰기, 318KB): `https://drive.google.com/file/d/1utzW_TqGeS3C7lv9y6pQ0iAClhFrlf2a/view?usp=drivesdk`
- 기반: MIT `devjoi2018/defilade-babel` v1.1.1 + 버건디 용어·HUD·문장 120건 교정.

## 파일
- `index.html` · `styles.css` · `data.js` · `app.js` — 사이트 본체 (정적, 그대로 호스팅 가능)
- `defilade_kr_calculator.html` — CSS/JS 인라인 단일 HTML (파일 하나로 열기/배포용)
- `build_single.py` — 단일 HTML 재생성 (`python3 build_single.py`)
- `test_ui.py` — Playwright 자동 테스트 + 스크린샷 생성 (로컬 http.server 8765 필요)
- `screenshots/` — PC 1440×900 · 모바일 390×844 검증 스크린샷
- `README.md` — 이 문서 (출처·계산식·충돌 각주·검증 결과)

## 계산식 (게임 규칙 → 코드)
- 할인: `1 − min((병영+공장)×0.02, 0.20)` — 훈련 카드에만 적용. 고정가(할인 제외): ATGM조(700)·스커드(2,200)·보급 트럭(135)·탄약 트럭(308)·A-10/Su-35(900)·유도 폭탄(1,500)·네이팜(2,000)·자폭 드론(동방 1,700 / 반군 1,900). 공중 지원(2,000)과 지뢰 살포(2,000)는 건물당 −2% 할인.
- 반올림: 게임과 같이 half-up (`Math.floor(x+0.5)`), 가격은 항목별 반올림. (예: 275×0.98=269.5→270, 42×0.96=40.32→40, 227×0.96=217.92→218)
- 반군 보병: 병영 생산 분대 ×0.5 (ATGM조 제외) 후 할인 적용. (예: 275→137.5→2개 병영 −4% → 132)
- 생산 속도: 병영 `min(1+(병영−1)×0.25, 2)`, 공장 동일. 헬기장·의무 천막·기지는 ×1. 카드 시간 = 기본 시간 ÷ 속도.
- 병렬 대기열: 같은 종류 건물 수만큼 LPT(긴 작업 우선) 분배 → 최소 완료 시간. 직렬 = 합계.
- 연구소/헬기장/의무 천막 비용(건물 포함 총액): 연구 필요(서방·동방)=260(헬기장 있으면 자동 포함), 헬기장=300, 의무 천막=160, 병영 170×n, 공장 340×n. 첫 HQ는 무료.
- 시작 보급 840(스커미시) · 시작 인력 서방 30.6 / 동방 36 / 반군 45 (v0.1.277 planner).

## 데이터 출처 (모두 공개 페이지 직접 열람, 2026-12-27)
| 항목 | 출처 | 비고 |
|---|---|---|
| 부대 가격·생산시간·인원·시작 인력·할인/속도 규칙 | `defilade.wikitactics.com/planner/` (v0.1.277) | Skirmish 가격. 40품목 + v0.1.277 buildings 페이지의 소환 6종 |
| 방어선 19종 가격·설명, 추가 방어물 | `defilade.wikitactics.com/buildings/` (v0.1.277), `defiladerts.wiki/buildings/` (0.1.249-ea), `defilade.online/items` | 19타일 건설 메뉴 |
| 단축키 | `defilade.wikitactics.com/controls/` (v0.1.277) | |
| 자세·참호·폭발·장갑·의무 수치 | `wikily.gg/defilade/cover`, `/healing` (12-14) | |
| 의무병 6.0s vs 일반 11.5s (교차검증) | wikily.gg/healing · defilade.online/classes/medic · allthings.how/defilade-medics-wounded · games.gg (12-24) · wikitactics/soldiers | 5곳 일치 |
| 30m 명중률·엄폐 7m/노출 32m | allthings.how/defilade-beginner-tips (v0.1.246→0.1.261) | |
| 진영 인력 수치·상성 | defilade.online/guide/factions · /rebels · /guide/east-vs-west, wikitactics planner | |
| 한글패치 4종 | hangulpatchstudio.com/g/defilade · nexusmods.com/defilade/mods/121 · github seonilee11/defilade-korean-patch · MAC-Glthub/Defilade-Korean · magicianaos/Defilade_AOS_Korean · ludoa.info | 링크만, 파일 재배포 없음 |
| Nexus 모드 TOP 10 | Nexus mods #3(DefiladeSE), #1(Cheat & Sandbox), #57(Call to Defilade), #106(FPS Optimizer), #5(Brutal Gore), #259(MapForge), #295(Zero-Loss), #121(HSLABS), #58(Battle Log), #38(battle stats) | DL·추천은 2026-12-26 Nexus 표시 스냅샷 |
| 맵 코드·생성기 설정 | allthings.how/defilade-map-generator (2026-12-21 갱신) | 게임 내 코드 입력 불가 명시 |

### 가격 충돌 각주 (최신 추적 위키 값 채택)
- 기관총 **34** (v0.1.277·0.1.249) vs 36 (defiladeguide)
- 전차 참호 **26** vs 24 (defiladeguide)
- 터널 병영 **130** (v0.1.277, defilade.online, Steam 스크린샷 해독) vs 120 (defiladeguide)
- Flakpanzer 400 vs 구 데모 Gepard 285 표기 (east-vs-west 페이지) — v0.1.277 planner 400 채택
- 자폭 드론 1,700(동방)·1,900(반군)은 v0.1.277 buildings 값. 0.1.249 planner에는 1,000으로 적혀 있어 최신 값 채택
- M119 650 vs 구 데모 405 표기(defilade.fit/ko) — v0.1.277 650 채택
- 19종 목록 밖: 방폭벽 8 · 콘크리트 벙커 480 · 전초기지 100 (v0.1.249+ 추가, 계산기 2탭은 19타일 메뉴만 수록)

### 한국어 콘텐츠 현황 (정직 표기)
- 한국어 **자동번역 위키**는 존재: `defilade.fit/ko` (데모 시점 데이터), `defiladewiki.org/ko` (v0.1.256, 2페이지), `games.gg/ko/defilade` (가이드).
- 한글패치 4종도 존재(위 표).
- 다만 **EA v0.1.277 기준 한국어 상호작용 계산기(부대+방어선+상성+한글패치·모드+맵 코드)** 는 2026-12-27 검색 기준 확인되지 않음 → 페이지에는 "0곳"처럼 단정하지 않고, 위 한국어 사이트·한글패치 존재를 하단 각주와 4탭에 사실대로 적음.

## 검증 (2026-12-27, 로컬 http.server 8765 + Playwright Chromium 160)
`python3 test_ui.py` 실행 결과 — 콘솔 에러 0, 모바일 5탭 전부 가로 넘침 0 (`scrollWidth 390 = clientWidth 390`).
- 서방 + 병영 2개 → `할인 −4%`, `병영 속도 ×1.25 · 공장 ×1`, 소총 분대 `275 → 264`, 2개 담기 = 528 보급 / 남음 312 / 인력 18명(시작 30.6 · 남음 12.6) / 병렬 0:32 · 직렬 1:05
- 서방 병영2+공장1 → `할인 −6%`; 소총2 + 메디박1 = 557; 건물 포함 총액 1,397 (병영 340 + 공장 340 + 의무 천막 160 = 840)
- 반군 전환: 남은 선택(소총2+메디박1) 유지 → 소총 분대 `138 → 129` (275×0.5×0.94=129.25), 메디박 42×0.94=39 → 합계 297 ✓
- 초기화 → 0 / 840
- 방어선 예시 "대FPV 거점" → 사용 292 / 남음 208 (7항목 23배치), 대드론·대전차·대보병·보급 모두 ✓
- 예시 "반군 터널 허브" → 예산 724, 사용 604, 남음 120, 반군 진영 카드 19종 표시
- 초기화 상태 → 대드론 ✕ / 대전차 ! / 대보병 ! / 보급 거점 ! 경고 4개
- 서방·동방 필터 → 카드 13종
- 4탭: 모드 행 10, 한글패치 카드 4, 모드 링크 10
- 5탭 해독: `W2-1C4T-R1H1W1-F-JJ3A2` → 겨울 중형 1.5km · 도시1 · 산업0 · 마을4 · 강 하나 · 언덕 약간 · 숲 약간 · FACING · 맵번호 JJ3A2; `A1-1C2T-R0H1W1-FD-N1Q0K` → 가을 소형 · 황혼(DUSK); `XYZ` → 형식 오류 안내; 예시 코드 클릭 → 입력창 반영

스크린샷 (`screenshots/`):
- `pc_01_army_west_barracks2.png` (1440×900) — 서방 병영 2개, 할인 −4%, 소총 분대 2
- `pc_02_army_full.png` — 전체 페이지
- `pc_03_defence_antifpv.png` — 방어선 대FPV 예시 292/500
- `pc_04_matchup.png` — 진영 상성 매트릭스
- `pc_05_patch_mods.png`, `pc_05b_patch_mods_full.png` — 한글패치 4종 비교 + Nexus 모드 TOP 10
- `pc_06_maps.png` — 맵 코드 해독기
- `mobile_01_army.png`, `mobile_01b_army_scrolled.png`, `mobile_02_army_detail.png`, `mobile_03_defence.png`, `mobile_04_defence_cards.png`, `mobile_05_patch.png`, `mobile_06_maps.png` (390×844 @2x)

## 배포 메모
- 라이브: **https://ksj118.github.io/defilade-kr-calc/** · 저장소: **https://github.com/ksj118/defilade-kr-calc** (GitHub Pages, `index.html` 루트 · README.md/app.js/data.js/index.html/styles.css 5개 파일).
- 재배포: 수정 후 `git add -A && git commit && git push` → GitHub Pages 자동 반영(1~2분).
- 로컬 단일 HTML 검증: `python3 test_guide_counter.py` (Abacus 요청은 mock 처리해 실제 카운터 미오염).
