/* 디필레이드 한국어 올인원 계산기 — 데이터 (검증 출처는 README.md / index.html 하단 각주 참조)
   기준: Early Access v0.1.277 (2026-12-26 패치 노트: "Prices, HP, damage, ranges and speeds of units — No change")
   부대 가격: Skirmish 가격 (wikitactics.com Army planner v0.1.277 데이터, 2026-12-27 확인)
*/
window.DF = {
  meta: {
    version: "EA v0.1.277",
    patchDate: "2026-12-26",
    checked: "2026-12-27",
    basis: "Skirmish 가격 · v0.1.277 위키 데이터"
  },

  // 방문자 카운터 — 외부 무료 카운터 Abacus(abacus.jasoncameron.dev)의 공개 숫자 카운터 (0원·광고 0·자체 쿠키 0)
  visitorCounter: {
    ns: "ksj118.github.io",
    totalKey: "defilade-kr-calc-total",
    dayPrefix: "defilade-kr-calc-d-",
    // 비공개 카운터 — 공개 화면에 표시하지 않고 '웹툴 관제탑'에서만 조회 (Abacus · 같은 브라우저 최초 1회만 hit)
    uvTotalKey: "defilade-kr-calc-uv-total",
    uvDayPrefix: "defilade-kr-calc-uv-d-",
    dlTotalKey: "defilade-kr-calc-dl-total",
    dlDayPrefix: "defilade-kr-calc-dl-d-"
  },

  rules: {
    startSupply: 840,
    discountPerShed: 0.02,
    discountMax: 0.20,
    speedPerExtra: 0.25,
    speedMax: 2,
    fobBase: 175,
    fobStep: 0.20,
    buildingCost: { BARRACKS: 170, FACTORY: 340, RESEARCH: 260, HELIPAD: 300, MEDIC_TENT: 160 }
  },

  sides: {
    west: {
      name: "서방",
      en: "WEST · BLUFOR",
      tag: "정밀 복합전력",
      startSupply: 840,
      manpower: { start: 30.6, max: 16, early: 3, late: 1.6 },
      summary: "정규군. 레오파르트 계열 2A7V 전차·M2A3·아파치·A-10으로 정밀 화력 우위. 인력 상한 16명으로 동방보다 4명 적고, 10분 이후 회복은 1.6명/분.",
      signature: ["2A7V 전차 1,220", "M2A3 842", "아파치 건십 1,552", "UH-60 1,287", "M119 곡사포 650", "A-10 스트라이크 900"]
    },
    east: {
      name: "동방",
      en: "EAST · REDFOR",
      tag: "중장갑·화력",
      startSupply: 840,
      manpower: { start: 36, max: 20, early: 3, late: 2 },
      summary: "정규군. T-90·BMP·하인드·KA-52에 그라드·TOS-1A 화력. 시작 인력 36명, 상한 20명, 후반 회복 2.0명/분으로 인력 여유가 크다.",
      signature: ["T-90 전차 1,344", "BMP 842", "TOS-1A 2,000", "그라드 671", "KA-52 1,552", "Su-35 스트라이크 900"]
    },
    rebels: {
      name: "반군",
      en: "REBELS",
      tag: "터널·매복 비대칭",
      startSupply: 840,
      manpower: { start: 45, max: 26, early: 3.99, late: 2.66 },
      summary: "비정규군. 연구소·헬기장이 없는 대신 보병 가격이 서방·동방의 50%(ATGM조 제외), 터널 4/26/120/130과 IED 70, 지상 드론 270. 시작 인력 45명·상한 26명.",
      signature: ["소총 분대 138 (50%)", "IED 70", "터널 4 · 해치 26", "지상 드론 270", "T-72 1,344", "카튜샤 186"]
    }
  },

  // cat: infantry | vehicle | air | base | callin
  // at : BARRACKS | FACTORY | HELIPAD | MEDIC_TENT | BASE | CALLIN
  // fixed: 할인 미적용 (고정가)
  items: [
    // ── 보병 (병영) ──
    { id: "sq-rifles", name: "소총 분대", en: "Rifle squad", cat: "infantry", at: "BARRACKS", price: 275, men: 9, time: 40.32, sides: ["west", "east", "rebels"], factor: { rebels: 0.5 }, desc: "9인 라인 분대(의무병 1명 포함). 서방·동방은 연구 시 지정사수 추가." },
    { id: "sq-mg", name: "기관총조", en: "MG team", cat: "infantry", at: "BARRACKS", price: 190, men: 5, time: 32, sides: ["west", "east", "rebels"], factor: { rebels: 0.5 }, desc: "5명, 기관총 2정. 진지 사수 전용 편성." },
    { id: "sq-at", name: "대전차조", en: "AT team", cat: "infantry", at: "BARRACKS", price: 145, men: 3, time: 19.2, sides: ["west", "east", "rebels"], factor: { rebels: 0.5 }, desc: "RPG 사수 2명 + 소총수 1명. 근거리 전차 킬러." },
    { id: "sq-recon", name: "정찰조", en: "Recon team", cat: "infantry", at: "BARRACKS", price: 420, men: 4, time: 25.6, sides: ["west", "east", "rebels"], factor: { rebels: 0.5 }, desc: "지정사수 1 · 드론 조종 1 · 소총수 2. 맵을 가장 먼저 확인." },
    { id: "sq-engineers", name: "공병 분대", en: "Engineers", cat: "infantry", at: "BARRACKS", price: 440, men: 6, time: 38.4, sides: ["west", "east", "rebels"], factor: { rebels: 0.5 }, desc: "수리 · 건설 · 굴착 담당." },
    { id: "sq-manpads", name: "MANPADS조", en: "MANPADS team", cat: "infantry", at: "BARRACKS", price: 400, men: 2, time: 12.8, sides: ["west", "east", "rebels"], factor: { rebels: 0.5 }, desc: "어깨 발사 대공 미사일 사수 + 엄호 1명. 헬기 전담." },
    { id: "sq-mortar", name: "박격포 분대", en: "Mortar section", cat: "infantry", at: "BARRACKS", price: 440, men: 4, time: 25.6, sides: ["west", "east", "rebels"], factor: { rebels: 0.5 }, desc: "간접 사격. v0.1.250부터 FRONTLINES 외 모드 사거리 250m." },
    { id: "sq-snipers", name: "저격조", en: "Sniper pair", cat: "infantry", at: "BARRACKS", price: 600, men: 2, time: 12.8, sides: ["west", "east", "rebels"], factor: { rebels: 0.5 }, research: true, desc: "위장 저격수 + 관측병. 서방·동방은 연구소가 있어야 양성." },
    { id: "sq-atgm", name: "ATGM조", en: "ATGM team", cat: "infantry", at: "BARRACKS", price: 700, men: 3, time: 19.2, sides: ["west", "east", "rebels"], fixed: true, desc: "고정가(할인 없음). v0.1.250에서 스커미시 가격 1,000 → 700." },
    { id: "sq-support", name: "지원 분대", en: "Support squad", cat: "infantry", at: "BARRACKS", price: 60, men: 3, time: 19.2, sides: ["west", "east", "rebels"], factor: { rebels: 0.5 }, desc: "카빈 3명. 값싼 보조·방어용." },
    { id: "sq-sf", name: "특수부대", en: "Special forces", cat: "infantry", at: "BARRACKS", price: 750, men: 5, time: null, sides: ["west", "east"], factor: { rebels: 0.5 }, desc: "콜인(낙하산) 투입. 생산 대기열을 건너뜀(생산 시간 없음)." },
    { id: "medevac", name: "의료 후송조", en: "Medevac", cat: "infantry", at: "MEDIC_TENT", price: 42, men: 1, time: 8, sides: ["west", "east", "rebels"], desc: "들것 1조. 부상자·전사자 후송. 의무 천막에서 양성(천막당 3명)." },

    // ── 차량 (공장) ──
    { id: "v-utility-vehicle-west", name: "다목적 차량 (서방)", en: "Utility vehicle West", cat: "vehicle", at: "FACTORY", price: 227, men: 2, time: 30.8, sides: ["west"], desc: "2인승 수송·견인 차량." },
    { id: "v-utility-vehicle-east", name: "다목적 차량 (동방)", en: "Utility vehicle East", cat: "vehicle", at: "FACTORY", price: 227, men: 2, time: 30.8, sides: ["east"], desc: "2인승 수송·견인 차량." },
    { id: "v-m2a3", name: "M2A3 브래들리", en: "M2A3", cat: "vehicle", at: "FACTORY", price: 842, men: 3, time: 30.8, sides: ["west"], desc: "보병전투차. 자동포로 경장갑·보병 제압." },
    { id: "v-2a7v", name: "2A7V 전차", en: "2A7V", cat: "vehicle", at: "FACTORY", price: 1220, men: 4, time: 30.8, sides: ["west"], research: true, desc: "서방 주력 전차. 연구소 필요." },
    { id: "v-m1130", name: "M1130 스트라이커", en: "M1130", cat: "vehicle", at: "FACTORY", price: 430, men: 3, time: 30.8, sides: ["west"], desc: "8륜 장갑차." },
    { id: "v-mrap-west", name: "MRAP (서방)", en: "MRAP West", cat: "vehicle", at: "FACTORY", price: 440, men: 2, time: 30.8, sides: ["west"], desc: "지뢰 방호 차량." },
    { id: "v-m119-howitzer", name: "M119 곡사포", en: "M119 howitzer", cat: "vehicle", at: "FACTORY", price: 650, men: 3, time: 30.8, sides: ["west"], research: true, desc: "견인 곡사포. 연구소 필요." },
    { id: "v-flakpanzer", name: "플락판처 대공", en: "Flakpanzer", cat: "vehicle", at: "FACTORY", price: 400, men: 3, time: 30.8, sides: ["west"], desc: "자주 대공기관포." },
    { id: "v-bmp", name: "BMP", en: "BMP", cat: "vehicle", at: "FACTORY", price: 842, men: 3, time: 30.8, sides: ["east"], desc: "동방 보병전투차." },
    { id: "v-t-90", name: "T-90 전차", en: "T-90", cat: "vehicle", at: "FACTORY", price: 1344, men: 3, time: 30.8, sides: ["east"], research: true, desc: "동방 주력 전차. 연구소 필요." },
    { id: "v-btr-80", name: "BTR-80", en: "BTR-80", cat: "vehicle", at: "FACTORY", price: 430, men: 3, time: 30.8, sides: ["east"], desc: "8륜 장갑차." },
    { id: "v-mrap-east", name: "MRAP (동방)", en: "MRAP East", cat: "vehicle", at: "FACTORY", price: 410, men: 2, time: 30.8, sides: ["east"], desc: "지뢰 방호 차량." },
    { id: "v-grad", name: "그라드", en: "Grad", cat: "vehicle", at: "FACTORY", price: 671, men: 3, time: 30.8, sides: ["east"], desc: "다연장 로켓포. 광역 제압." },
    { id: "v-kub", name: "쿠브 대공", en: "Kub", cat: "vehicle", at: "FACTORY", price: 285, men: 3, time: 30.8, sides: ["east"], desc: "대공 미사일 차량." },
    { id: "v-tos-1a", name: "TOS-1A", en: "TOS-1A", cat: "vehicle", at: "FACTORY", price: 2000, men: 3, time: 30.8, sides: ["east"], research: true, desc: "열압력 로켓포. 연구소 필요." },
    { id: "v-technical", name: "무장 픽업트럭", en: "Technical", cat: "vehicle", at: "FACTORY", price: 390, men: 2, time: 30.8, sides: ["rebels"], desc: "비장갑 픽업. 쌍열 중기관총." },
    { id: "v-4x4", name: "4x4", en: "4x4", cat: "vehicle", at: "FACTORY", price: 300, men: 4, time: 30.8, sides: ["rebels"], desc: "지상 최속. 4명 이동 사격." },
    { id: "v-t-72", name: "T-72 전차", en: "T-72", cat: "vehicle", at: "FACTORY", price: 1344, men: 3, time: 30.8, sides: ["rebels"], desc: "반군 전차." },
    { id: "v-katyusha", name: "카튜샤", en: "Katyusha", cat: "vehicle", at: "FACTORY", price: 186, men: 3, time: 30.8, sides: ["rebels"], desc: "로켓포. 빠른 장전, 큰 산포." },
    { id: "v-scud", name: "스커드", en: "Scud", cat: "vehicle", at: "FACTORY", price: 2200, men: 3, time: 30.8, sides: ["rebels"], fixed: true, desc: "고정가(할인 없음). 탄도 미사일." },
    { id: "v-land-drone", name: "지상 드론", en: "Land drone", cat: "vehicle", at: "FACTORY", price: 270, men: 0, time: 30.8, sides: ["rebels"], desc: "폭발성 무인 지상차." },
    { id: "v-digger", name: "굴착기", en: "Digger", cat: "vehicle", at: "FACTORY", price: 320, men: 1, time: 30.8, sides: ["west", "east", "rebels"], desc: "참호·건물 건설. 공장이 없으면 기지에서 나옴." },

    // ── 항공 (헬기장) ──
    { id: "v-apache-gunship", name: "아파치 건십", en: "Apache gunship", cat: "air", at: "HELIPAD", price: 1552, men: 3, time: 21.7, sides: ["west"], desc: "서방 공격헬기. 헬기장 필요(연구소 선행)." },
    { id: "v-uh-60", name: "UH-60 블랙호크", en: "UH-60", cat: "air", at: "HELIPAD", price: 1287, men: 4, time: 21.7, sides: ["west"], desc: "수송 헬기(좌석 12). 헬기장 필요." },
    { id: "v-hind-gunship", name: "하인드 건십", en: "Hind gunship", cat: "air", at: "HELIPAD", price: 1552, men: 3, time: 21.7, sides: ["east"], desc: "동방 공격수송헬기. 헬기장 필요." },
    { id: "v-ka-52", name: "KA-52", en: "KA-52", cat: "air", at: "HELIPAD", price: 1552, men: 2, time: 21.7, sides: ["east"], desc: "동방 공격헬기(v0.1.246 추가). 헬기장 필요." },

    // ── 기지·보급 ──
    { id: "v-supply-lorry", name: "보급 트럭", en: "Supply lorry", cat: "base", at: "BASE", price: 135, men: 0, time: null, sides: ["west", "east", "rebels"], fixed: true, desc: "고정가. 보급 수송." },
    { id: "v-ammo-truck", name: "탄약 트럭", en: "Ammo truck", cat: "base", at: "BASE", price: 308, men: 0, time: 30.8, sides: ["west", "east", "rebels"], fixed: true, desc: "고정가. 정차해 주변 유닛에 탄약 재보급." },

    // ── 공중 지원 (소환) ──
    { id: "cin-air", name: "공중 지원", en: "Air strike", cat: "callin", at: "CALLIN", price: 2000, men: 0, time: null, sides: ["west", "east"], helipad: true, research: true, desc: "폭격 10발. 헬기장+연구소. 건물당 −2% 할인(2,000 → 1,960 → 1,920…)." },
    { id: "cin-jet", name: "A-10 / Su-35 스트라이크", en: "A-10 / Su-35 strike", cat: "callin", at: "CALLIN", price: 900, men: 0, time: null, sides: ["west", "east"], helipad: true, research: true, fixed: true, desc: "서방 A-10, 동방 Su-35. 고정가. 헬기장+연구소." },
    { id: "cin-bomb", name: "유도 폭탄", en: "Guided bomb", cat: "callin", at: "CALLIN", price: 1500, men: 0, time: null, sides: ["west", "east"], helipad: true, research: true, fixed: true, desc: "고정가. 표적 지점에 유도 폭탄. 헬기장+연구소." },
    { id: "cin-minedrop", name: "지뢰 살포", en: "Mine drop", cat: "callin", at: "CALLIN", price: 2000, men: 0, time: null, sides: ["west", "east"], helipad: true, research: true, desc: "B-52가 대전차·대인 지뢰 살포. 건물당 −2% 할인. 헬기장+연구소." },
    { id: "cin-napalm", name: "네이팜", en: "Napalm", cat: "callin", at: "CALLIN", price: 2000, men: 0, time: null, sides: ["west", "east"], helipad: true, research: true, fixed: true, desc: "고정가. 불 속은 참호·건물 안도 사망. 헬기장+연구소." },
    { id: "cin-owd", name: "자폭 드론", en: "One-way drone", cat: "callin", at: "CALLIN", price: 0, sides: ["east", "rebels"], fixed: true, desc: "v0.1.246 추가. 고정가 — 동방 1,700 / 반군 1,900. 기관총으로 격추 가능. 선행 건물 없음.", priceBySide: { east: 1700, rebels: 1900 } }
  ],

  // 방어선 19종 빌드 메뉴 (19타일 건설 메뉴 기준. 일부 가격은 사이트별 충돌 → 최신 추적 위키 v0.1.277 값 채택)
  // roles: antiInf 대보병 | antiArmor 대전차 | antiDrone 대드론 | mobility 기동·잠입 | demo 철거 | logi 보급·의무·생산
  fortifications: [
    { id: "trench", name: "참호", en: "Trench", cost: 0, rebelsOnly: false, roles: ["antiInf"], desc: "보병이 가까운 참호를 직접 팜. 참호 사격 위치: 흩어짐 60%, 안정 1.43배, 피해 +34%, 시야 +15%." },
    { id: "wire", name: "철조망", en: "Wire", cost: 2, rebelsOnly: false, roles: ["antiInf"], desc: "통행을 늦춤. 적은 보이면 우회함." },
    { id: "defence", name: "방어선", en: "Defence Line", cost: 3, rebelsOnly: false, roles: ["antiInf"], desc: "저렴한 흙둑. 능선·참호 곡선을 따라 드래그해 배치." },
    { id: "mines", name: "지뢰", en: "Mines", cost: 4, rebelsOnly: false, roles: ["antiInf", "antiArmor"], desc: "발견되기 전까지 은폐. 도로·접근로 차단." },
    { id: "tanktraps", name: "대전차 장애물", en: "Tank Traps", cost: 7, rebelsOnly: false, roles: ["antiArmor"], desc: "차량 통과 불가. 보병은 위로 사격." },
    { id: "cwall", name: "콘크리트 벽", en: "Concrete Wall", cost: 11, rebelsOnly: false, roles: ["antiInf", "antiArmor"], desc: "소구경 화기 차단. 대전차 3발에 붕괴." },
    { id: "camo", name: "위장망", en: "Camo Net", cost: 15, rebelsOnly: false, roles: ["antiDrone"], desc: "아래 참호·차량에 드론 1회 공격 차단. 참호 위에서 3초 정숙하면 15m 안에서만 발각." },
    { id: "sandbags", name: "모래주머니", en: "Sandbags", cost: 20, rebelsOnly: false, roles: ["antiInf"], desc: "빠른 사격용 엄폐. 사격구(loophole) 흩어짐 50%." },
    { id: "tanktrench", name: "전차 참호", en: "Tank Trench", cost: 26, rebelsOnly: false, roles: ["antiArmor"], desc: "전차용 굴착·그물 진지. 폭발 피해 30%." },
    { id: "mg", name: "기관총", en: "Machine Gun", cost: 34, rebelsOnly: false, roles: ["antiInf", "antiDrone"], desc: "삼각대 중기관총. 1명 운용. 자폭 드론 격추 가능." },
    { id: "tower", name: "타워", en: "The Tower", cost: 58, rebelsOnly: false, roles: ["antiInf"], desc: "고지 관측·장거리 사격 통제." },
    { id: "dump", name: "보급 창고", en: "Supply Dump", cost: 60, rebelsOnly: false, roles: ["logi"], desc: "전방 탄약·보급 거점. 습격 주의." },
    { id: "bunker", name: "벙커", en: "Bunker", cost: 72, rebelsOnly: false, roles: ["antiInf", "antiArmor", "antiDrone"], desc: "참호 위 지붕. 박격포·드론 사격 차단. 전차 5발에 붕괴." },
    { id: "tunnel", name: "터널", en: "Tunnel", cost: 4, rebelsOnly: true, roles: ["mobility"], desc: "땅속에서 직선으로 굴착. 위에서는 보이지 않음." },
    { id: "shaft", name: "터널 해치", en: "Tunnel Hatch", cost: 26, rebelsOnly: true, roles: ["mobility"], desc: "터널로 내려가는 출입구 사다리." },
    { id: "c4", name: "C4 폭약", en: "C4 Charge", cost: 16, rebelsOnly: true, roles: ["demo"], desc: "터널 구간을 폭파해 무너뜨림." },
    { id: "ied", name: "IED", en: "IED", cost: 70, rebelsOnly: true, roles: ["antiArmor", "antiInf"], desc: "쓰레기로 위장한 폭탄. 인계철선을 드래그해 설치, 클릭해 기폭." },
    { id: "aidpost", name: "터널 의무소", en: "Tunnel Aid Post", cost: 120, rebelsOnly: true, roles: ["logi"], desc: "지하 부상자 회복 거점(침상·의사·들것꾼 2명)." },
    { id: "tunnelbarracks", name: "터널 병영", en: "Tunnel Barracks", cost: 130, rebelsOnly: true, roles: ["logi"], desc: "지하 분대 양성. 지상 병영보다 4배 느림(v0.1.261). v0.1.277에서 터널 시점에서 선택 가능." }
  ],

  defencePresets: [
    { id: "reset", name: "초기화", budget: 500, items: {} },
    { id: "antifpv", name: "예시 · 대FPV 거점", budget: 500, items: { trench: 4, wire: 6, mines: 5, camo: 4, mg: 2, bunker: 1, dump: 1 } },
    { id: "antiarmor", name: "예시 · 대장갑 차단선", budget: 500, items: { trench: 3, mines: 8, tanktraps: 6, tanktrench: 3, cwall: 2, camo: 2, mg: 2, dump: 1 } },
    { id: "rebelhub", name: "예시 · 반군 터널 허브", budget: 724, rebel: true, items: { trench: 2, mines: 6, ied: 2, tunnel: 12, shaft: 2, aidpost: 1, tunnelbarracks: 1, camo: 2, dump: 1 } }
  ],

  roleLabels: {
    antiDrone: "대드론",
    antiArmor: "대전차",
    antiInf: "대보병",
    mobility: "기동·잠입",
    demo: "철거",
    logi: "보급·의무"
  },

  factionMatrix: {
    west: {
      east: "거울 경제. 같은 물량이면 동방이 인력 5.4명 앞선다(시작 36 vs 30.6). 서방은 2A7V(1,220)·M2A3(842)·아파치(1,552) 정밀 화력, 동방은 TOS-1A(2,000)·그라드(671) 화력과 후반 인력 회복 2.0명/분. 장기전 전에 깃발을 쥐어 인력 회복을 앞서라.",
      rebels: "도로는 소총 분대·정찰조로 먼저 훑어 IED(70)를 피하고, FOB·포병 뒤는 전초기지(100)로 경계. 픽업트럭·지상 드론은 M2A3(842)·기관총조로 잘라내고, 드론 습격은 위장망(15)·벙커(72)로 막는다.",
      west: "동일 진영 미러. 병영·공장을 2개 이상 먼저 지어 할인(−2%/개, 최대 −20%)과 생산 속도(+25%/개, 최대 ×2)에서 앞서는 싸움."
    },
    east: {
      west: "인력 여유(시작 36·상한 20·후반 2.0명/분)를 살려 소모전으로 끌고 가라. 서방 2A7V는 1,220에 인원 4명, 동방 T-90은 1,344에 3명 — 같은 전차 1대를 사도 동방이 인력을 1명 덜 쓴다.",
      rebels: "도로 선검색으로 IED(70)를 피하고 전초기지(100)로 후방 경계. BMP(842) 자동포와 기관총조가 픽업트럭·지상 드론을 잘라낸다. 위장망(15)·벙커(72)로 드론 습격 차단.",
      east: "동일 진영 미러. TOS-1A(2,000)·그라드(671) 광역 화력으로 참호선을 먼저 무너뜨리는 쪽이 유리. 건물 할인·병렬 생산을 먼저 확보."
    },
    rebels: {
      west: "정면 전차전 금지. IED(70)로 1,220~1,552짜리 전차·헬기를 잡고, 전차 후면(피해 ×3)·측면(×1.5)을 노려라. 터널(4·26)로 배후에 튀어나오고, 포격이 오면 터널로 들어가라. 소총 분대가 138(50%).",
      east: "정면 전차전 금지. IED(70)와 지상 드론(270)으로 T-90(1,344)·TOS-1A(2,000)를 노려라. 하인드·KA-52(1,552)는 MANPADS조(200)로. 터널로 화력 뒤를 찌르고 즉시 이탈.",
      rebels: "터널·IED 대결. 값싼 소총 분대(138)로 해치 주변을 먼저 훑고, 지뢰(4)·기관총(34)으로 출입구를 봉쇄. 상대 IED는 보병을 앞세워 터뜨려라."
    }
  },

  cheatNumbers: [
    { group: "자세·사격", items: [
      ["조준 흩어짐 (배율)", "서기 100% · 앉기 78% · 엎드리기 60% · 양각대 48%", "wikily.gg/defilade/cover"],
      ["참호 사격 위치", "흩어짐 60%(모래주머니 사격구 50%) · 안정 1.43배 빠름 · 피해 +34% · 시야 +15%", "wikily.gg/defilade/cover"],
      ["참호 집단 사격", "25m 안에서 참호 사격 중인 병사 3명 이상 → 적 제압 최대 2배", "wikily.gg/defilade/cover"],
      ["위장망 참호", "3초 정숙하면 15m 안에서만 발각", "wikily.gg/defilade/cover"],
      ["30m 소총수 명중률", "첫 발 26% · 안정 시 서기 81% · 앉기 91% · 엎드리기 98% · 참호 98%", "allthings.how (v0.1.246~0.1.261 기준)"],
      ["피격(발각) 거리", "엄폐 중 7m 안에서 발각 · 노출 시 32m부터 보임", "allthings.how"],
      ["제압(PINNED)", "제압된 분대는 전진 불가 → 후퇴하거나 연막을 던져라", "allthings.how"]
    ]},
    { group: "폭발·장갑", items: [
      ["폭발 피해 배율", "서기 100% · 엎드리기 30% · 참호 10% (위장망 덮인 참호 15%, 손상된 참호 46%)", "wikily.gg/defilade/cover"],
      ["파편 명중 확률", "서기 18.0% · 앉기 9.9% · 엎드리기 5.4% · 참호 1.8%", "wikily.gg/defilade/cover"],
      ["벙커 지붕", "지붕 아래 병사는 바깥 폭발 피해·파편 0", "wikily.gg/defilade/cover"],
      ["네이팜", "불속은 참호·건물 안에 있어도 사망", "wikily.gg/defilade/cover"],
      ["전차 피해 배수", "정면 ×1 · 측면 ×1.5 · 후면 ×3 (후미 30° 이내·곡사·지붕 타격은 정상 피해)", "wikily.gg/defilade/cover"],
      ["전차 참호", "폭발 피해 30%. 흙둑이 적 로켓·차량 조준 차단", "wikily.gg/defilade/cover"]
    ]},
    { group: "의무·후송", items: [
      ["부상자 일으키기", "의무병·후송병 6.0초 vs 일반 병사 11.5초", "wikily.gg/defilade/healing · defilade.online · allthings.how"],
      ["의무병 반응 거리", "의무병 61.5m vs 일반 32m", "wikily.gg/defilade/healing"],
      ["출혈 시간", "첫 부상 104초 → 62초 → 37초 (매회 60%) · 치료·운반 중에는 정지", "wikily.gg/defilade/healing"],
      ["재기동 체력", "58 → 40.6 → 28.4 (매회 70%)", "wikily.gg/defilade/healing"],
      ["의료 천막", "160 보급 · 후송조 3명(42보급·1명·8초) · 30초 후 완전 회복 · 12m 내 부상자 6초 치료", "wikily.gg/defilade/healing · defilade.online/classes/medic"],
      ["후송 범위", "천막 170m 안, 부상자 반경 11m에 적이 없을 때", "wikily.gg/defilade/healing"]
    ]},
    { group: "경제·건설", items: [
      ["스커미시 시작 보급", "840 (튜토리얼은 1,600)", "wikitactics planner · defilade.online FAQ"],
      ["시작 인력", "서방 30.6 · 동방 36 · 반군 45 (회복 상한 16 / 20 / 26)", "wikitactics planner v0.1.277"],
      ["인력 회복", "초반 3명/분(반군 3.99) · 10분 후 서방 1.6·동방 2.0·반군 2.66명/분", "wikitactics planner · defilade.online/guide/factions"],
      ["깃발 보너스", "첫 5분 동안 깃발마다 +3명/분", "defilade.online FAQ"],
      ["생산 할인", "병영·공장 1개당 −2%, 최대 −20% (10개) · 가격은 각각 반올림(half up)", "wikitactics planner · wikily.gg"],
      ["생산 속도", "같은 종류 추가 건물 1개당 +25%, 최대 ×2 (병영2 ×1.25 · 3 ×1.5 · 4 ×1.75 · 5+ ×2)", "defiladerts.wiki/army-planner"],
      ["할인 제외", "ATGM조·스커드·보급 트럭·탄약 트럭·A-10/Su-35·유도 폭탄·네이팜·자폭 드론", "wikitactics planner · defilade.fit/ko"],
      ["전진 기지(FOB)", "첫 FOB 175 → 다음 FOB마다 +20% (210 → 245…) = 기지 1개당 +35", "defiladerts.wiki · wikitactics buildings"],
      ["반군 보병 가격", "병영 생산 분대 전부 50% (ATGM조만 1,000 고정)", "defiladerts.wiki/army-planner"],
      ["전초기지", "100 보급 · 기관총 2정·모래주머니·철조망·탄약고 포함", "wikitactics buildings"]
    ]}
  ],

  hotkeys: [
    ["Space", "일시정지 (싱글에서 명령 가능, 온라인은 전원 정지)"],
    ["Ctrl (누름)", "디필레이드 렌즈 — 적이 볼 수 있는 땅 표시"],
    ["H", "선택 부대 정지·고정"],
    ["Z", "자세 전환 (자동 · 앉기 · 엎드리기)"],
    ["X / C / G", "연막 / 수류탄 / 로켓 던지기"],
    ["V", "사격 중지 ↔ 사격 자유"],
    ["Tab (누름)", "명령 휠"],
    ["R", "차량 후진 · 두 번 누르면 자기 궤도로 40m 후진"],
    ["F", "전차 직접 사격 (포탑이 마우스를 따라감)"],
    ["B", "건설 휠 (참호·방어선 등)"],
    ["Backspace", "방금 찍은 참호 표시·명령 취소"],
    [", / .", "참호 도구: 이전/다음 종류 · [ ] 패턴 · ; 포치 방향"],
    ["`", "터널 시점 아래로 내려가기 (반군)"],
    ["WASD / 방향키", "화면 이동 (경계 스크롤은 전체 화면에서만)"],
    ["Q / E", "시점 회전"],
    ["+ / − (또는 마우스 휠)", "확대 / 축소"],
    ["휠클릭 드래그 · Shift+드래그", "지도 잡고 이동"],
    ["좌클릭 · 드래그", "개별 선택 · 사각형 안 전원 선택"],
    ["더블클릭", "그 병사의 분대 전체 선택"],
    ["Shift+클릭", "선택에 추가 / 제외"],
    ["우클릭", "이동 · 적 공격"],
    ["우드래그", "엄폐선 지정 · 차량/전차 정면 방향"],
    ["Shift+우클릭 (또는 Alt)", "경유지 추가"],
    ["Ctrl+숫자 · Shift+숫자", "선택 그룹 저장 · 해당 그룹 추가"],
    ["1~9, 0", "분대·그룹 선택 (두 번 누르면 그곳으로 카메라)"],
    ["Shift+S · Delete", "분대 편성 · 분대 해체"],
    ["Alt+1~9 · PageUp/PageDown", "건물의 층 보기"],
    ["Y", "핑 찍기"],
    ["F4 · F8 · F11", "유닛 UI 숨기기 · 틸트시프트 · 전체 화면"],
    ["L · M · R(기록)", "버그 메모 · 순간 표시 · 클립 녹화"],
    ["Enter 또는 T", "채팅 (멀티플레이)"]
  ],

  patches: [
    {
      name: "한글패치 스튜디오 — 디필레이드",
      author: "한글패치 스튜디오 (hangulpatchstudio.com)",
      status: "완료 · 2026-12-26 라이브",
      version: "패치 20261226 · 게임 0.1.275 기준 · 3차 검수",
      meta: "번역 항목 13,784개 · ZIP 37.5MB · 설치 마법사(.exe) · 스팀덱 플러그인 지원",
      features: [
        "메뉴·전투 화면·인게임 위키·튜토리얼·전투 후 보고서·패치 노트 전체 번역",
        "튜토리얼 교관 음성 자막과 무전 문구 한국어 표시",
        "위키 속 영어 화면 사진 11장 한글화 · 화면별 한글 글꼴 적용",
        "게임이 업데이트돼도 그대로인 문장은 한국어 유지 · 음성은 영어",
        "게임의 중국어(간체) 언어 자리를 사용 · [LANGUAGE]에서 변경"
      ],
      caution: "2026-12-26 VirusTotal 검사 1/66 '의심'(베트남 Bkav Pro 탐지명 W32.Malware.12483D75). 국내 백신 V3·알약·Windows Defender 등은 안전 표기. 제작자 안내: 서명 없는 실행 파일의 오탐으로 보며 SHA-256 제공.",
      links: [["패치 페이지", "https://hangulpatchstudio.com/g/defilade"]]
    },
    {
      name: "HSLABS 한국어 패치 + 전술 메뉴",
      author: "이희선 (leeheeseon / seonilee11)",
      status: "v0.2.3 · 2026-12-17 · 게임 v0.1.246 기준",
      version: "Nexus #121 · GitHub Releases · 약 9,570문장",
      meta: "필요: DefiladeSE(모드 로더) · 원본 파일 수정 없음(mods 폴더에 추가) · 중국어(간체) 언어 칸 사용",
      features: [
        "게임 파일에서 직접 추출한 약 9,570문장 번역 — 메뉴·HUD·건물/유닛 정보·교육·전투 보고",
        "계급·부대는 한국군 명칭(분대·소대·중대, 병장·하사·중위 등)",
        "F9 → 한국어 패치에서 글꼴·굵게·자간 조절",
        "선택: HSLABS 전술 메뉴(F8) — 싱글 전용 치트·샌드박스, 온라인 멀티에서는 자동 잠금. 번역만 원하면 mods\\hslabs_tactical 폴더 삭제",
        "v0.2.3: 12월 17일 업데이트(빠른 매치, 로비 버전 표시·필터, 구급차 위생병, 교량전차 웨이브) 새 문장 반영"
      ],
      caution: "권리: All rights reserved, 오픈소스 아님. 허락 없는 재배포·재생성(번역문을 뽑아 다른 모드로 만드는 것 포함) 금지. 무료·비영리. 게임 업데이트로 새로 생긴 문장은 영어로 보일 수 있음.",
      links: [["Nexus Mods #121", "https://www.nexusmods.com/defilade/mods/121"], ["GitHub 저장소", "https://github.com/seonilee11/defilade-korean-patch"]]
    },
    {
      name: "MAC-Glthub Defilade 데모 한국어 패치",
      author: "MAC-Glthub",
      status: "v1.0.2 · 2026-12-10 · 데모 전용",
      version: "Defilade Demo v0.1.212 (빌드 27136715) · DefiladeSE 1.1.0",
      meta: "GitHub 저장소 · Defilade-Korean-v1.0.2.zip (171.1KB, 다운로드 804회) · DefiladeSE 합본 풀 패키지도 배포",
      features: [
        "데모의 메뉴·튜토리얼·건설/생산 카드·유닛 상태창·전투 알림·무전 자막 번역",
        "설치: F9 → Mods & Settings에서 'Defilade 한국어' 켜기",
        "1.0.1~1.0.2: 전체 번역 개선, 유닛 이름 번역, 튜토리얼 번역 개선"
      ],
      caution: "무료 데모는 2026-12-19 종료. 데모용 번역 파일·로더를 본편(Early Access)에 그대로 복사하지 말 것.",
      links: [["GitHub 저장소", "https://github.com/MAC-Glthub/Defilade-Korean"], ["릴리스", "https://github.com/MAC-Glthub/Defilade-Korean/releases/tag/korean"]]
    },
    {
      name: "Defilade_AOS_Korean — 한글패치 런처",
      author: "magicianaos",
      status: "v1.5.11 · 원문 확인 2026-12-27 (루도아 등재)",
      version: "Steam Windows — 빌드 27690032 부분 지원 · 27672840 / 27669923 전체 지원",
      meta: "GitHub 저장소 · 런처 방식(수동판 v1.5.10은 이전 빌드용)",
      features: [
        "현재 빌드 27690032에서는 번역표에 있는 문구만 지원 — 런처에서 '안전망만 설치' 후 설정에서 한국어 선택",
        "전체 패치는 빌드 27672840·27669923용 · 수동판 v1.5.10은 이전 빌드용",
        "루도아 안내: 원문 확인일은 설치·실행 테스트 날짜가 아님"
      ],
      caution: "이전 런처에서 Windows Defender 탐지 보고가 있었고 해소 여부는 확인되지 않았다고 루도아가 적고 있음. 백신이 차단하면 실행하지 말 것.",
      links: [["GitHub 저장소", "https://github.com/magicianaos/Defilade_AOS_Korean"], ["루도아 소개", "https://ludoa.info/collections/korean-patch-games"]]
    }
  ],

  // Nexus Defilade 인기 모드 TOP 10 — 다운로드·추천 수는 2026-12-26 Nexus 표시 스냅샷(조사 문서). 수치는 변동됨.
  modsTop10: [
    { rank: 1, name: "Defilade Script Extender and Mod Menu (DefiladeSE)", author: "P3LAY", ver: "v1.3.0 · 12/25", dl: "58.8k DL · 추천 155", hotkey: "F9", solo: false, ko: "F9 일부 한국어 지원", desc: "모드 로더 · F9 설정 메뉴 · 콘솔 · 라이브 인스펙터. 사실상 모든 모드의 필수 선행 — 모드 설치는 여기서 시작.", link: "https://www.nexusmods.com/defilade/mods/3" },
    { rank: 2, name: "Defilade Cheat and Sandbox Menu", author: "P3LAY", ver: "v28 파일 · 12/26", dl: "23.5k DL · 추천 75", hotkey: "F10", solo: true, ko: "없음", desc: "보급·인력·샌드박스, 무적·무한 탄약, 안개 걷기, 카메라 중앙 소환. ★ 싱글·스커미시 전용 — 온라인 멀티에서는 자동 잠금.", link: "https://www.nexusmods.com/defilade/mods/1" },
    { rank: 3, name: "Call to Defilade", author: "KrissyTheCatboi", ver: "v4.4.2 · 12/26 · v0.1.275 테스트", dl: "16k DL · 추천 88", hotkey: "F9", solo: false, ko: "없음", desc: "Call to Arms풍 직접 조종, 신규 유닛·차량·건물, 선택적 3D 카메라, 성능 개선. 스커미시·방어전·프론트라인·샌드박스·멀티 지원.", link: "https://www.nexusmods.com/defilade/mods/57" },
    { rank: 4, name: "Defilade FPS Optimizer Mega-Battle Booster", author: "P3LAY", ver: "12/26 · v0.1.239 기준 · DefiladeSE v1.1.3+", dl: "7.5k DL · 추천 33", hotkey: "F8", solo: false, ko: "없음", desc: "대규모 전투의 10 FPS 물리 데스스파이럴 해결, 파티클 그림자 컬, Godot Auto-LOD·적응형 FSR, 병목 HUD. 온라인에선 동기화에 영향 없는 시각 설정만 적용.", link: "https://www.nexusmods.com/defilade/mods/106" },
    { rank: 5, name: "Defilade Brutal Gore and Persistent Battlefield", author: "P3LAY", ver: "v7 파일 · 12/26", dl: "6k DL · 추천 23", hotkey: "F9", solo: false, ko: "없음", desc: "피·잔해 연출 강화와 최적화된 시체·전차 잔해 유지(FIFO 상한·그림자 컬). F9에서 Realistic/Brutal/Extreme/Performance 4개 프리셋. 게임플레이 중립·멀티 안전.", link: "https://www.nexusmods.com/defilade/mods/5" },
    { rank: 6, name: "MapForge — Map Editor and Generator", author: "ZGON1233", ver: "v1.8.0 · 12/25 · v0.1.275", dl: "415 DL · 추천 7", hotkey: "F7", solo: false, ko: "없음 (EN/PL)", desc: "게임 내 맵 에디터 — 도시·마을·도로·강·숲·언덕·기지 편집, 텍스트 코드로 맵 공유(MapForge끼리). 스커미시·샌드박스, 멀티 로비로 전송 가능.", link: "https://www.nexusmods.com/defilade/mods/259" },
    { rank: 7, name: "Zero-Loss Performance Optimizer", author: "Nexus #295", ver: "12/26 · v0.1.277 검증", dl: "추천 1", hotkey: "—", solo: false, ko: "없음 (EN/PT-BR)", desc: "익스트림 200% 오버샘플링 수정·FPS 최적화.", link: "https://www.nexusmods.com/defilade/mods/295" },
    { rank: 8, name: "Korean Language Patch and Tactical(Cheat) Menu — HSLABS", author: "leeheeseon", ver: "v0.2.3 · 12/17 · 게임 v0.1.246 기준", dl: "추천 9", hotkey: "F8(전술 메뉴)", solo: true, ko: "한국어 (약 9,570문장)", desc: "한국어 패치 + 선택적 싱글 전용 전술(치트) 메뉴. 번역만 쓰면 mods\\hslabs_tactical 폴더 삭제. ★ 전술 메뉴는 싱글 전용 — 온라인 자동 잠금.", link: "https://www.nexusmods.com/defilade/mods/121" },
    { rank: 9, name: "Defilade Battle Log", author: "gorlock777", ver: "v1.4 · 12/12", dl: "추천 0", hotkey: "F6", solo: false, ko: "없음", desc: "타임스탬프 전투 기록 — 킬·부상·의무병·전멸 분대·고장/좌초 차량·무전 호출. 줄 클릭 시 카메라 점프, HOLD/CLR/COPY(전투 보고서용 텍스트).", link: "https://www.nexusmods.com/defilade/mods/58" },
    { rank: 10, name: "battle stats", author: "hgyjvtnhgjftynvgfchbvn", ver: "v1 · 12/8", dl: "추천 0", hotkey: "우하단", solo: false, ko: "없음", desc: "양측 포병 포탄 수, 총 사망·후송 수, 경기 시간, 종료 요약 카운터. 로드 직후 '모두 0으로' 클릭으로 초기화.", link: "https://www.nexusmods.com/defilade/mods/38" }
  ],

  // 게임 내 맵 생성기(Classic) 설정 — allthings.how/defilade-map-generator (2026-12-21 갱신) 확인값
  mapGen: {
    rows: [
      ["크기 (Size)", "SMALL · MEDIUM · LARGE", "가로 1.1km · 1.5km · 2.2km"],
      ["바이옴 (Biome)", "WINTER · AUTUMN · DESERT", "제한 없음"],
      ["지형 표현 (Ground)", "REALISTIC · CLASSIC", "겨울(Winter)에서만 선택 가능"],
      ["시간대 (Time)", "DAY · DUSK", "제한 없음"],
      ["도시 (Cities)", "0 ~ 2", "Small·Medium은 최대 1"],
      ["산업 지구 (Industry)", "0 ~ 2", "Small·Medium은 최대 1 (도시와 같은 자리 공유)"],
      ["마을 (Towns)", "최대 8", "Small 3 · Medium 5 · Large 8"],
      ["강 (Rivers)", "NONE · ONE · TWO", "Small은 최대 1"],
      ["언덕 (Hills)", "NONE · SOME · LOTS", "제한 없음"],
      ["숲 (Woods)", "FEW · SOME · MANY", "사막에서는 PALMS로 표시"],
      ["시작 지점 (Starts)", "FACING · ACROSS · ANY", "FACING 반대편 정렬 · ACROSS 대각 · ANY 자동"],
    ],
    defaults: "MEDIUM · WINTER · REALISTIC · DAY · 도시 1 · 산업 0 · 마을 4 · 강 ONE · 언덕 SOME · 숲 SOME · FACING",
    examples: [
      ["W2-1C4T-R1H1W1-F-JJ3A2", "중형(1.5km) 겨울 · 도시 1·마을 4 · 강 1·언덕 약간·숲 약간 · FACING"],
      ["W1-1C0T-R0H1W1-F-A0QQX", "소형(1.1km) 겨울 · 도시 1·마을 0 · 강 없음 · 언덕 약간·숲 약간 · FACING (HRABYNKA)"],
      ["A1-1C2T-R0H1W1-F-N1Q0K", "소형 가을 · 도시 1·마을 2 · 강 없음 (LYSAVKA)"],
      ["W3-1C4T-R1H1W1-F-IOBXZ", "대형(2.2km) 겨울 · 도시 1·마을 4 · 강 1"]
    ]
  },

  // 모드 호환성 메모
  compatNotes: [
    ["설치 순서", "모드는 모두 DefiladeSE가 먼저 필요. F9로 로더가 열리는지 확인한 뒤 폴더를 mods\\(모드폴더)\\mod.json 형태로 넣는다."],
    ["패치 직후", "게임 업데이트(예: v0.1.275·v0.1.277) 뒤 모드·한글패치가 깨지거나 일부 문장이 영어로 돌아갈 수 있다. 모드 제작자 업데이트를 기다리거나 만들어진 게임 버전을 확인한다."],
    ["치트·샌드박스", "Defilade Cheat and Sandbox Menu(F10), HSLABS 전술 메뉴(F8), DefiladeSE 콘솔은 싱글·스커미시 전용. 온라인 멀티에 들어가기 전에 끈다(일부는 온라인에서 자동 잠금)."],
    ["키 충돌", "MapForge F7 · Battle Log F6 · FPS Optimizer F8 · 전술 메뉴 F8 · Battle Log는 F9 설정 공유. 같은 키를 쓰는 모드를 함께 켜면 겹칠 수 있다."],
    ["데모용 파일", "무료 데모(2026-12-19 종료)용 한글패치·모드를 본편 Early Access 폴더에 복사하지 않는다. FPS 모드도 본편 #106과 데모 #51을 섞지 않는다."],
    ["맵 생성 mod", "MapForge는 맵 생성기를 바꾸는 다른 모드(Urban Warfare, Mega City Generator)나 F7을 쓰는 모드와 함께 검증되지 않았다. 멀티는 Skirmish RTS 로비에서 모든 플레이어가 같은 버전이어야 한다."],
    ["재배포 금지", "한글패치·모드 파일은 재배포하지 않는다. 이 페이지는 제작자 원문(Nexus·GitHub·한글패치 스튜디오) 링크만 연결한다."]
  ],

  // 6탭 입문·공략 — 이 페이지의 기존 검증 수치(1탭 계산기 · 2탭 방어선 · 3탭 치트시트)와 같은 출처만 재사용. 새 수치 창작 금지.
  guide: {
    checklist: [
      {
        k: "0 보급",
        t: "참호부터 판다 — 참호는 무료",
        body: "참호는 <b>0 보급</b>. 건설 메뉴에서 드래그로 설치합니다. 참호 사격 위치에서는 흩어짐 60% · 안정 1.43배 · 피해 +34% · 시야 +15%. 25m 안에서 참호 사격 중인 병사가 3명 이상이면 적 제압 최대 2배.",
        src: "wikily.gg/defilade/cover",
        go: ["defence", null, "방어선 보급 계산기에서 참호 배치 →"]
      },
      {
        k: "자세 · 엄폐",
        t: "서지 말고 엎드린다",
        body: "조준 흩어짐은 서기 100% → 앉기 78% → 엎드리기 60% → 양각대 48%. 30m 소총수 안정 명중률은 엎드리기 98% · 참호 98% (서기 81% · 앉기 91%). 엄폐 중에는 7m 안에서만 발각되고, 노출되면 32m부터 보입니다. 폭발 피해도 서기 100% → 엎드리기 30% → 참호 10%.",
        src: "wikily.gg/defilade/cover · allthings.how"
      },
      {
        k: "마을 · FOB",
        t: "마을(깃발)을 먼저 잡고 전진기지(FOB)를 세운다",
        body: "첫 5분 동안은 깃발마다 인력 <b>+3명/분</b>. 전진 기지(FOB)는 첫 FOB <b>175 보급</b>이고 다음 FOB마다 +20% (210 → 245…). 보급 창고(60)는 전방 탄약·보급 거점이지만 습격을 받을 수 있습니다.",
        src: "defilade.online FAQ · defiladerts.wiki · wikitactics buildings"
      },
      {
        k: "6.0초 vs 11.5초",
        t: "의무병이 있으면 병력이 남는다",
        body: "부상자 일으키기: 의무병·후송병 <b>6.0초</b> vs 일반 병사 <b>11.5초</b>. 의무 천막(160 보급)은 후송조 3명(42 보급·1명·8초)이 170m 안 부상자를 6초에 치료하고 30초 후 완전 회복. 출혈 시간은 첫 부상 104초 → 62초 → 37초라 빨리 데려와야 합니다.",
        src: "wikily.gg/defilade/healing · defilade.online · allthings.how"
      },
      {
        k: "−2%/개 · 최대 −20%",
        t: "병영·공장을 먼저 지어 할인과 속도를 챙긴다",
        body: "병영·공장을 합쳐 <b>1개당 −2% (최대 −20%, 10개)</b>, 같은 종류가 늘면 생산 속도 <b>+25%/개 (최대 ×2)</b>. 스커미시 시작 보급 840 · 시작 인력 서방 30.6 / 동방 36 / 반군 45. ATGM조·스커드·보급/탄약 트럭·A-10/Su-35·유도 폭탄·네이팜·자폭 드론은 할인 제외(고정가).",
        src: "wikitactics planner v0.1.277",
        go: ["army", null, "부대·건물 비용 계산기 열기 →"]
      }
    ],
    blockers: [
      {
        id: "fpv",
        tag: "대FPV 드론",
        title: "대FPV 드론 — 참호가 그대로 녹는다",
        facts: [
          "위장망 15 — 아래 참호·차량에 드론 공격 1회 차단. 참호 위에서 3초 정숙하면 15m 안에서만 발각",
          "기관총 34 — 1명 운용, 자폭 드론 격추 가능",
          "벙커 72 — 참호 위 지붕. 박격포·드론 사격 차단 (전차 5발에 붕괴)",
          "지뢰 4 · 철조망 2로 접근로를 늦춘다"
        ],
        tip: "예시 편성 <b>대FPV 거점</b>: 참호 4 · 철조망 6 · 지뢰 5 · 위장망 4 · 기관총 2 · 벙커 1 · 보급 창고 1 = <b>292 / 500 보급</b>",
        action: { goto: "defence", preset: "antifpv", label: "방어선 탭 · 대FPV 예시 불러오기" },
        src: "defilade.wikitactics.com/buildings v0.1.277 · 방어선 19종"
      },
      {
        id: "armor",
        tag: "대장갑",
        title: "대장갑 — 전차는 정면으로 못 막는다",
        facts: [
          "전차 피해 배수: 정면 ×1 · 측면 ×1.5 · 후면 ×3 (후미 30° 이내·곡사·지붕 타격은 정상 피해)",
          "대전차 장애물 7(차량 통과 불가) · 지뢰 4 · 콘크리트 벽 11(대전차 3발에 붕괴) · 전차 참호 26(폭발 피해 30%)",
          "대전차조 145(RPG 사수 2+소총수 1) · ATGM조 700(고정가)",
          "반군은 IED 70으로 후면을 노리고, 소총 분대가 138(50%)"
        ],
        tip: "예시 편성 <b>대장갑 차단선</b>: 참호 3 · 지뢰 8 · 대전차 장애물 6 · 전차 참호 3 · 콘크리트 벽 2 · 위장망 2 · 기관총 2 · 보급 창고 1 = <b>332 / 500 보급</b>",
        action: { goto: "defence", preset: "antiarmor", label: "방어선 탭 · 대장갑 차단선 불러오기" },
        src: "wikily.gg/defilade/cover · 방어선 19종"
      },
      {
        id: "supply",
        tag: "보급 유지",
        title: "보급 유지 — 창고·FOB·트럭",
        facts: [
          "전진 기지(FOB): 첫 FOB 175 → 다음 FOB마다 +20% (210 → 245…) = 기지 1개당 +35",
          "보급 창고 60 — 전방 탄약·보급 거점(습격 주의) · 전초기지 100 — 기관총 2정·모래주머니·철조망·탄약고 포함",
          "보급 트럭 135 · 탄약 트럭 308 — 고정가(할인 제외). 탄약 트럭은 정차해 주변 유닛에 탄약 재보급",
          "보급이 마르면 깃발 수입(첫 5분 깃발마다 +3명/분)과 보급 거점을 먼저 챙기고, 참호 0 · 철조망 2 같은 싼 방어물로 버틴다"
        ],
        tip: "방어선 계산기의 <b>취약점 체크</b>는 보급·의무 거점이 없으면 경고를 띄웁니다 (보급 창고 60).",
        action: { goto: "army", label: "부대·건물 비용 탭에서 트럭·건물 가격 보기 →" },
        src: "wikitactics planner · buildings v0.1.277 · defiladerts.wiki"
      }
    ],
    burgPatch: {
      name: "버건디 한글패치 v1.0.1",
      option: "한국어 (버건디 v1)",
      verified: "v0.1.277 (build 26 Dec 12:20) 실기 정상 작동 확인",
      badges: ["10,725키 전수 검증", ".exe 0개", "원클릭_설치.bat · 제거.bat 포함", "v1.0.1 수정본"],
      base: "기반: MIT devjoi2018/defilade-babel v1.1.1 + 버건디 용어·HUD·문장 120건 교정",
      files: [
        { id: "FULL", size: "3.99MB", label: "신규 / 다른 한글패치 사용자", url: "https://drive.google.com/file/d/1EfsJvy6HC7gMEqtZfsVNtbefwRCokm4o/view?usp=drivesdk", desc: "처음 설치하거나 다른 한글패치를 쓰고 있으면 FULL 하나만 받으세요." },
        { id: "KO_ONLY", size: "318KB", label: "기존 defilade-babel 덮어쓰기", url: "https://drive.google.com/file/d/1utzW_TqGeS3C7lv9y6pQ0iAClhFrlf2a/view?usp=drivesdk", desc: "이미 defilade-babel 한글패치가 깔려 있으면 이 파일로 덮어쓰기." }
      ],
      steps: [
        "게임을 종료한 뒤, 위 두 파일 중 해당하는 것을 <b>하나만</b> 받습니다.",
        "압축을 풀고 <code>원클릭_설치.bat</code>을 실행합니다. (.exe 파일 없음)",
        "게임 실행 → 언어 설정에서 <code>한국어 (버건디 v1)</code> 선택.",
        "제거할 때는 <code>제거.bat</code> → <code>y</code>."
      ],
      where: "게임 폴더(<code>steamapps\\common\\Defilade</code>) 안에 바로 압축을 풀어도 되고, 바탕화면에 풀고 <code>원클릭_설치.bat</code>을 눌러도 됩니다.",
      fix: "게임 폴더에 바로 압축을 풀면 원클릭_설치.bat이 <code>Cannot perform a cyclic copy</code>로 멈추던 문제를 수정했습니다.",
      caution: "한글패치는 하나만 설치하세요(동시 설치 시 충돌). 제거는 제거.bat → y.",
      note: "제작 환경이 Linux라 .bat 설치는 정적 검사만 마쳤습니다. Windows에서 처음 실행해 오류가 있으면 댓글·제보로 알려 주세요."
    }
  },

  sources: [
    ["wikitactics.com — Army planner / Buildings / Controls / Patch notes (v0.1.277, 2026-12-26)", "https://defilade.wikitactics.com/planner/"],
    ["wikily.gg — Cover, Stances · Healing and Repair", "https://wikily.gg/defilade/cover"],
    ["defiladerts.wiki — Army Cost Planner (EA build 0.1.249-ea) · Buildings", "https://defiladerts.wiki/army-planner/"],
    ["defilade.online — Factions · Rebels · Medic · Controls", "https://www.defilade.online/guide/factions"],
    ["defiladeguide.com — 19 Build-Menu Fortifications Supply Calculator · Opening Build Orders", "https://defiladeguide.com/tools/trench-planner/"],
    ["allthings.how — Defilade Beginner Tips · Medics and Wounded (v0.1.246 → v0.1.261)", "https://allthings.how/defilade-beginner-tips/"],
    ["defilade.online — East vs West 비교표 (반올림 검증)", "https://www.defilade.online/guide/east-vs-west"],
    ["한글패치 스튜디오 — 디필레이드", "https://hangulpatchstudio.com/g/defilade"],
    ["HSLABS 한국어 패치 — Nexus Mods #121 / GitHub", "https://www.nexusmods.com/defilade/mods/121"],
    ["MAC-Glthub Defilade-Korean — GitHub", "https://github.com/MAC-Glthub/Defilade-Korean"],
    ["Defilade_AOS_Korean — GitHub / 루도아", "https://github.com/magicianaos/Defilade_AOS_Korean"],
    ["Nexus Mods — Defilade mods (DefiladeSE #3, Cheat & Sandbox #1, Brutal Gore #5, Call to Defilade #57, Battle Log #58, FPS Optimizer #106, MapForge #259, Zero-Loss #295)", "https://www.nexusmods.com/defilade/mods/58"],
    ["allthings.how — Defilade Map Generator Settings and Map Codes Explained (2026-12-21 갱신)", "https://allthings.how/defilade-map-generator/"]
  ]
};
