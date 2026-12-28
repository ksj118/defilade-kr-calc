(function () {
  "use strict";
  var DF = window.DF;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var fmt = function (n) { return Math.round(n).toLocaleString("ko-KR"); };
  var rhu = function (x) { return Math.floor(x + 0.5); };
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  function fmtTime(sec) {
    if (sec == null || sec <= 0) return "0:00";
    var s = Math.max(0, Math.round(sec));
    return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0");
  }
  function toast(msg) {
    var t = $("#toast");
    if (!t) { t = document.createElement("div"); t.id = "toast"; t.className = "toast"; t.setAttribute("role", "status"); document.body.appendChild(t); }
    t.textContent = msg; t.classList.add("show");
    clearTimeout(t._t); t._t = setTimeout(function () { t.classList.remove("show"); }, 1800);
  }
  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () { toast("복사됨"); }, fallback);
    } else fallback();
    function fallback() {
      var ta = document.createElement("textarea"); ta.value = text; ta.style.position = "fixed"; ta.style.opacity = "0";
      document.body.appendChild(ta); ta.select();
      try { document.execCommand("copy"); toast("복사됨"); } catch (e) { toast("복사 실패"); }
      document.body.removeChild(ta);
    }
  }

  /* ───────── Tabs ───────── */
  var tabButtons = $$(".tab");
  tabButtons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      tabButtons.forEach(function (x) { var on = x === btn; x.classList.toggle("is-active", on); x.setAttribute("aria-selected", on ? "true" : "false"); });
      $$(".panel").forEach(function (p) { var on = p.id === "panel-" + btn.dataset.tab; p.classList.toggle("is-active", on); p.hidden = !on; });
      var mainTop = $("main").offsetTop - 60;
      if (window.scrollY > mainTop) window.scrollTo(0, Math.max(0, mainTop));
    });
  });

  /* ═════════ 1. 부대·건물 비용 계산기 ═════════ */
  var R = DF.rules;
  var army = { side: "west", barracks: 0, factory: 0, start: 840, qty: {} };
  var sideKeys = ["west", "east", "rebels"];

  function speedOf(n) { return Math.min(1 + Math.max(n - 1, 0) * R.speedPerExtra, R.speedMax); }
  function discOf(b, f) { return Math.min((b + f) * R.discountPerShed, R.discountMax); }

  function unitPrice(item, side, b, f) {
    if (item.priceBySide) return item.priceBySide[side] != null ? item.priceBySide[side] : null;
    var base = item.price;
    if (item.factor && item.factor[side] != null) base *= item.factor[side];
    if (!item.fixed) base *= (1 - discOf(b, f));
    return rhu(base);
  }
  function unitSpeed(item, b, f) {
    if (item.at === "BARRACKS") return speedOf(b);
    if (item.at === "FACTORY") return speedOf(f);
    return 1;
  }
  function lpt(times, sheds) {
    if (!times.length) return 0;
    var k = Math.max(1, Math.floor(sheds));
    if (k === 1) return times.reduce(function (a, c) { return a + c; }, 0);
    var load = new Array(k).fill(0), sorted = times.slice().sort(function (a, c) { return c - a; });
    sorted.forEach(function (t) {
      var mi = 0;
      for (var i = 1; i < k; i++) if (load[i] < load[mi]) mi = i;
      load[mi] += t;
    });
    return Math.max.apply(null, load);
  }

  var AT_LABEL = { BARRACKS: "병영", FACTORY: "공장", HELIPAD: "헬기장", MEDIC_TENT: "의무 천막", BASE: "기지", CALLIN: "소환" };
  var CAT_GROUP = [
    { key: "infantry", at: "BARRACKS", title: "보병", sub: "병영 · BARRACKS" },
    { key: "medic", at: "MEDIC_TENT", title: "의무", sub: "의무 천막 · MEDIC TENT" },
    { key: "vehicle", at: "FACTORY", title: "차량", sub: "공장 · FACTORY" },
    { key: "air", at: "HELIPAD", title: "항공", sub: "헬기장 · HELIPAD (연구소 선행)" },
    { key: "base", at: "BASE", title: "기지·보급", sub: "고정가" },
    { key: "callin", at: "CALLIN", title: "공중 지원", sub: "소환 · 대기열 없음" }
  ];

  function renderArmyCards() {
    var side = army.side, host = $("#armyCards"), html = "";
    CAT_GROUP.forEach(function (g) {
      var list = DF.items.filter(function (it) { return it.at === g.at && it.sides.indexOf(side) > -1; });
      if (!list.length) return;
      html += '<div class="group-h">' + esc(g.title) + " <small>" + esc(g.sub) + " · " + list.length + "종</small></div>";
      html += '<div class="cards grid">';
      list.forEach(function (it) {
        html += '<article class="card" data-id="' + it.id + '">' +
          '<div class="card-top"><div><div class="card-name">' + esc(it.name) + '<span class="card-en">' + esc(it.en) + "</span></div></div></div>" +
          '<div class="card-badges">' +
          (it.research && side !== "rebels" ? '<span class="badge blue">연구소 필요</span>' : "") +
          (it.fixed ? '<span class="badge">고정가 · 할인 없음</span>' : "") +
          (it.factor && it.factor[side] && it.factor[side] !== 1 ? '<span class="badge red">반군 −' + Math.round((1 - it.factor[side]) * 100) + "%</span>" : "") +
          (it.at === "CALLIN" && !it.fixed ? '<span class="badge gold">건물당 −2%</span>' : "") +
          "</div>" +
          '<div class="card-stats" data-stats></div>' +
          '<p class="card-desc">' + esc(it.desc || "") + "</p>" +
          '<div class="qty"><button type="button" data-act="dec" aria-label="' + esc(it.name) + ' 빼기">−</button><span class="n" data-n>0</span><button type="button" data-act="inc" aria-label="' + esc(it.name) + ' 더하기">+</button></div>' +
          "</article>";
      });
      html += "</div>";
    });
    host.innerHTML = html;
  }

  function updateArmyCards() {
    var side = army.side, b = army.barracks, f = army.factory, d = discOf(b, f);
    $$("#armyCards .card").forEach(function (card) {
      var it = DF.items.find(function (x) { return x.id === card.dataset.id; });
      if (!it) return;
      var q = army.qty[it.id] || 0;
      card.classList.toggle("on", q > 0);
      $("[data-n]", card).textContent = q;
      var p = unitPrice(it, side, b, f);
      var baseP = it.priceBySide ? it.priceBySide[side] : (it.factor && it.factor[side] != null ? it.factor[side] * it.price : it.price);
      var sp = unitSpeed(it, b, f);
      var t = it.time != null ? it.time / sp : null;
      var s = "<span>보급 <b>" + fmt(p) + "</b>" + (p !== rhu(baseP) ? "<s>" + fmt(baseP) + "</s>" : "") + "</span>";
      if (it.men) s += "<span>인원 <b>" + it.men + "</b>명</span>";
      s += "<span>" + (t != null ? "시간 <b>" + fmtTime(t) + "</b>" + (sp > 1 ? "<s>" + fmtTime(it.time) + "</s>" : "") : "대기열 없음") + "</span>";
      $("[data-stats]", card).innerHTML = s;
    });
  }

  function computeArmy() {
    var side = army.side, b = army.barracks, f = army.factory, d = discOf(b, f);
    var res = { supply: 0, men: 0, menSquad: 0, menCrew: 0, hulls: 0, rows: [], needResearch: false, needHelipad: false, needMedic: false };
    var queues = { BARRACKS: [], FACTORY: [], HELIPAD: [], MEDIC_TENT: [] };
    var sheds = { BARRACKS: b, FACTORY: f, HELIPAD: 1, MEDIC_TENT: 1 };
    DF.items.forEach(function (it) {
      var q = army.qty[it.id] || 0;
      if (!q || it.sides.indexOf(side) === -1) return;
      var p = unitPrice(it, side, b, f);
      res.supply += p * q;
      res.men += (it.men || 0) * q;
      if (it.cat === "vehicle" || it.cat === "air") res.hulls += q;
      if (it.cat === "infantry" || it.at === "MEDIC_TENT") res.menSquad += (it.men || 0) * q; else res.menCrew += (it.men || 0) * q;
      if (it.research && side !== "rebels") res.needResearch = true;
      if (it.at === "HELIPAD" || (it.helipad && side !== "rebels")) res.needHelipad = true;
      if (it.at === "MEDIC_TENT") res.needMedic = true;
      var sp = unitSpeed(it, b, f);
      var unitT = it.time != null ? it.time / sp : null;
      if (unitT != null && queues[it.at]) for (var i = 0; i < q; i++) queues[it.at].push(unitT);
      res.rows.push({ item: it, q: q, unit: p, total: p * q, t: unitT, sp: sp });
    });
    if (res.needHelipad && side !== "rebels") res.needResearch = true;
    res.queueInfo = [];
    res.serial = 0; res.parallel = 0;
    ["BARRACKS", "FACTORY", "HELIPAD", "MEDIC_TENT"].forEach(function (k) {
      var list = queues[k]; if (!list.length) return;
      var ser = list.reduce(function (a, c) { return a + c; }, 0);
      var par = lpt(list, sheds[k]);
      res.serial += ser; res.parallel += par;
      res.queueInfo.push({ key: k, n: list.length, serial: ser, parallel: par, sheds: sheds[k], speed: k === "BARRACKS" ? speedOf(b) : k === "FACTORY" ? speedOf(f) : 1 });
    });
    res.disc = d;
    res.bcost = (b ? b * R.buildingCost.BARRACKS : 0) + (f ? f * R.buildingCost.FACTORY : 0) + (res.needResearch ? R.buildingCost.RESEARCH : 0) + (res.needHelipad ? R.buildingCost.HELIPAD : 0) + (res.needMedic ? R.buildingCost.MEDIC_TENT : 0);
    res.buildingList = [];
    if (b) res.buildingList.push("병영 " + b + "×170");
    if (f) res.buildingList.push("공장 " + f + "×340");
    if (res.needResearch) res.buildingList.push("연구소 260");
    if (res.needHelipad) res.buildingList.push("헬기장 300");
    if (res.needMedic) res.buildingList.push("의무 천막 160");
    return res;
  }

  function renderArmy() {
    var side = army.side, s = DF.sides[side], b = army.barracks, f = army.factory;
    var r = computeArmy();
    var left = army.start - r.supply;
    var menLeft = s.manpower.start - r.men;
    $("#aSupply").textContent = fmt(r.supply);
    var lEl = $("#aLeft");
    lEl.textContent = left >= 0 ? "/ " + fmt(army.start) + " · 남음 " + fmt(left) : "/ " + fmt(army.start) + " · 초과 " + fmt(-left);
    lEl.style.color = left >= 0 ? "" : "var(--bad)";
    $("#aMen").textContent = fmt(r.men) + "명";
    var mEl = $("#aMenLeft");
    mEl.textContent = "시작 " + s.manpower.start + "명 · " + (menLeft >= 0 ? "남음 " + (Math.round(menLeft * 10) / 10) : "초과 " + (Math.round(-menLeft * 10) / 10));
    mEl.style.color = menLeft >= 0 ? "" : "var(--bad)";
    $("#aTimePar").textContent = fmtTime(r.parallel);
    $("#aTimeSer").textContent = "직렬 " + fmtTime(r.serial);
    $("#aHulls").textContent = r.hulls + "대";
    $("#aSeats").textContent = "분대 " + r.menSquad + "명 · 승무원 " + r.menCrew + "명";
    var bar = $("#aBar");
    bar.style.width = Math.min(100, army.start > 0 ? (r.supply / army.start) * 100 : 100) + "%";
    bar.classList.toggle("over", r.supply > army.start);

    var kv = "";
    kv += '<li class="total"><span>유닛만 합계</span><b>' + fmt(r.supply) + " 보급</b></li>";
    kv += '<li><span>건물 포함 총액</span><b>' + fmt(r.supply + r.bcost) + " 보급</b></li>";
    kv += '<li><span>건물 비용</span><b>' + (r.bcost ? fmt(r.bcost) + " (" + esc(r.buildingList.join(" + ")) + ")" : "없음") + "</b></li>";
    kv += '<li><span>할인 (병영 ' + b + " + 공장 " + f + ")</span><b>−" + Math.round(r.disc * 100) + "%</b></li>";
    kv += '<li><span>생산 속도</span><b>병영 ×' + speedOf(b) + " · 공장 ×" + speedOf(f) + "</b></li>";
    if (r.queueInfo.length) {
      r.queueInfo.forEach(function (q) {
        kv += '<li><span>' + AT_LABEL[q.key] + " " + q.n + "장" + (q.sheds > 1 ? " (" + q.key.toLowerCase() + " " + q.sheds + "개)" : "") + "</span><b>직렬 " + fmtTime(q.serial) + " / 병렬 " + fmtTime(q.parallel) + "</b></li>";
      });
    }
    if (r.rows.length) {
      kv += '<li><span>선택 항목</span><b>' + r.rows.length + "종 " + r.rows.reduce(function (a, c) { return a + c.q; }, 0) + "장</b></li>";
    }
    $("#aDetail").innerHTML = kv;

    $("#armyDiscChip").textContent = "할인 −" + Math.round(r.disc * 100) + "%";
    $("#armyDiscChip").classList.toggle("hot", r.disc > 0);
    $("#armySpeedChip").textContent = "병영 속도 ×" + speedOf(b) + " · 공장 속도 ×" + speedOf(f);
    $("#barracksOut").textContent = b + "개"; $("#factoryOut").textContent = f + "개";
    $("#barracksRange").value = b; $("#factoryRange").value = f;
    updateArmyCards();
  }

  function armyCopyText() {
    var side = army.side, s = DF.sides[side], r = computeArmy();
    var lines = [];
    lines.push("[디필레이드 부대 계산 · " + s.name + "(" + s.en + ") · " + DF.meta.version + " · Skirmish 가격]");
    lines.push("병영 " + army.barracks + " · 공장 " + army.factory + " → 할인 −" + Math.round(r.disc * 100) + "% · 속도 병영 ×" + speedOf(army.barracks) + " · 공장 ×" + speedOf(army.factory));
    if (!r.rows.length) lines.push("(선택한 유닛 없음)");
    r.rows.forEach(function (x) { lines.push("- " + x.item.name + " ×" + x.q + " = " + fmt(x.total) + " 보급" + (x.t != null ? " · " + fmtTime(x.t) + "씩" : "")); });
    lines.push("유닛 합계 " + fmt(r.supply) + " 보급 / 건물 포함 " + fmt(r.supply + r.bcost) + " 보급 (시작 " + fmt(army.start) + ", " + (army.start - r.supply >= 0 ? "남음 " : "초과 ") + fmt(Math.abs(army.start - r.supply)) + ")");
    lines.push("인원 " + r.men + "명 (분대 " + r.menSquad + " · 승무원 " + r.menCrew + ") / 시작 인력 " + s.manpower.start + "명");
    lines.push("생산 시간: 병렬 " + fmtTime(r.parallel) + " · 직렬 " + fmtTime(r.serial) + (r.queueInfo.length ? " (" + r.queueInfo.map(function (q) { return AT_LABEL[q.key] + " 병렬 " + fmtTime(q.parallel); }).join(" / ") + ")" : ""));
    lines.push("출처: 비공식 팬 툴 버건디 (@burgundy_game) · 데이터 v0.1.277 (2026-12-26)");
    return lines.join("\n");
  }

  $$("#armySides .seg-btn").forEach(function (btn) {
    btn.addEventListener("click", function () {
      army.side = btn.dataset.side;
      $$("#armySides .seg-btn").forEach(function (x) { x.classList.toggle("is-active", x === btn); });
      renderArmyCards();
      renderArmy();
    });
  });
  ["barracks", "factory"].forEach(function (key) {
    var range = $("#" + key + "Range");
    range.addEventListener("input", function () { army[key] = Math.max(0, Math.min(10, parseInt(range.value, 10) || 0)); renderArmy(); });
    $$('.step[data-shed="' + key + '"]').forEach(function (b2) {
      b2.addEventListener("click", function () { army[key] = Math.max(0, Math.min(10, army[key] + parseInt(b2.dataset.delta, 10))); renderArmy(); });
    });
  });
  $("#armyStart").addEventListener("input", function () { var v = parseInt(this.value, 10); army.start = isNaN(v) || v < 0 ? 0 : v; renderArmy(); });
  $("#armyCards").addEventListener("click", function (e) {
    var btn = e.target.closest("button[data-act]"); if (!btn) return;
    var card = btn.closest(".card"); var id = card.dataset.id;
    army.qty[id] = Math.max(0, Math.min(99, (army.qty[id] || 0) + (btn.dataset.act === "inc" ? 1 : -1)));
    renderArmy();
  });
  $("#aReset").addEventListener("click", function () { army.qty = {}; army.barracks = 0; army.factory = 0; army.start = 840; $("#armyStart").value = 840; renderArmy(); });
  $("#aCopy").addEventListener("click", function () { copyText(armyCopyText()); });
  $("#armySumToggle").addEventListener("click", function () {
    var s = $("#armySummary"); var open = s.classList.toggle("open");
    this.setAttribute("aria-expanded", open ? "true" : "false"); this.textContent = open ? "접기 ▴" : "상세 ▾";
  });

  /* ═════════ 2. 방어선 보급 계산기 ═════════ */
  var def = { side: "all", budget: 500, qty: {} };
  var ROLE_ORDER = ["antiDrone", "antiArmor", "antiInf", "mobility", "demo", "logi"];

  function defItemsVisible() {
    return DF.fortifications.filter(function (it) { return def.side === "all" || !it.rebelsOnly; });
  }
  function renderDefCards() {
    var host = $("#defCards"), list = defItemsVisible(), html = '<div class="cards grid">';
    list.forEach(function (it) {
      html += '<article class="card" data-fid="' + it.id + '">' +
        '<div class="card-top"><div><div class="card-name">' + esc(it.name) + '<span class="card-en">' + esc(it.en) + "</span></div></div></div>" +
        '<div class="card-badges">' + it.roles.map(function (r) { return '<span class="badge ' + (r === "antiDrone" ? "blue" : r === "antiArmor" ? "gold" : r === "antiInf" ? "red" : "") + '">' + esc(DF.roleLabels[r]) + "</span>"; }).join("") +
        (it.rebelsOnly ? '<span class="badge solo">반군 전용</span>' : "") + "</div>" +
        '<div class="card-stats"><span>보급 <b>' + fmt(it.cost) + "</b>" + (it.cost === 0 ? " (무료)" : "") + "</span></div>" +
        '<p class="card-desc">' + esc(it.desc) + "</p>" +
        '<div class="qty"><button type="button" data-fact="dec" aria-label="' + esc(it.name) + ' 빼기">−</button><span class="n" data-n>0</span><button type="button" data-fact="inc" aria-label="' + esc(it.name) + ' 더하기">+</button></div>' +
        "</article>";
    });
    host.innerHTML = html + "</div>";
  }
  function computeDef() {
    var used = 0, count = 0, pieces = 0, roleSpend = {}, roleItems = {};
    ROLE_ORDER.forEach(function (r) { roleSpend[r] = 0; roleItems[r] = []; });
    DF.fortifications.forEach(function (it) {
      var q = def.qty[it.id] || 0; if (!q) return;
      used += it.cost * q; count += 1; pieces += q;
      it.roles.forEach(function (r) { roleSpend[r] += it.cost * q; roleItems[r].push(it.name + "×" + q); });
    });
    return { used: used, count: count, pieces: pieces, left: def.budget - used, roleSpend: roleSpend, roleItems: roleItems };
  }
  function renderDef() {
    var r = computeDef();
    $("#dUsed").textContent = fmt(r.used);
    $("#dOf").textContent = "/ " + fmt(def.budget) + " 보급";
    var leftEl = $("#dLeft");
    leftEl.textContent = (r.left >= 0 ? fmt(r.left) : "−" + fmt(-r.left));
    leftEl.className = r.left >= 0 ? "ok" : "over";
    $("#dCount").textContent = r.count + "개 항목 · " + r.pieces + "개 배치";
    var bar = $("#dBar"); bar.style.width = Math.min(100, def.budget > 0 ? (r.used / def.budget) * 100 : 100) + "%"; bar.classList.toggle("over", r.left < 0);

    // role bars
    var maxSpend = Math.max(r.used, 1), html = "";
    ROLE_ORDER.forEach(function (ro) {
      var sp = r.roleSpend[ro], pct = Math.min(100, (sp / maxSpend) * 100);
      html += '<div class="rb role-' + ro + '"><span>' + esc(DF.roleLabels[ro]) + '</span><div class="track"><i style="width:' + pct.toFixed(1) + '%"></i></div><b>' + r.roleItems[ro].length + "종 · " + fmt(sp) + "</b></div>";
    });
    $("#roleBars").innerHTML = html;

    // vulnerability checks
    var v = "";
    function chk(role, okText, badText, hint, lvl) {
      var spend = r.roleSpend[role];
      if (spend > 0 || r.roleItems[role].length > 0) {
        v += '<li class="ok"><span class="ic">✓</span><span><b>' + okText + '</b><small>' + esc(r.roleItems[role].join(", ")) + (spend > 0 ? " · " + fmt(spend) + " 보급" : "") + "</small></span></li>";
      } else {
        v += '<li class="' + lvl + '"><span class="ic">' + (lvl === "bad" ? "✕" : "!") + '</span><span><b>' + badText + "</b><small>" + hint + "</small></span></li>";
      }
    }
    chk("antiDrone", "대드론 대응 있음", "대드론 대응 없음 — FPV·자폭 드론에 취약", "위장망 15 · 기관총 34 · 벙커 72", "bad");
    chk("antiArmor", "대전차 대응 있음", "대전차 대응 없음 — 전차 돌파에 취약", "지뢰 4 · 대전차 장애물 7 · 전차 참호 26 · IED 70", "warn");
    chk("antiInf", "대보병 대응 있음", "대보병 대응 없음 — 보병 러시에 취약", "참호 0 · 철조망 2 · 방어선 3 · 기관총 34", "warn");
    if (r.roleItems.logi.length) v += '<li class="ok"><span class="ic">✓</span><span><b>보급·의무 거점 있음</b><small>' + esc(r.roleItems.logi.join(", ")) + "</small></span></li>";
    else v += '<li class="warn"><span class="ic">!</span><span><b>보급 거점 없음</b><small>장기전 탄약·부상자 회복 여력이 없다 (보급 창고 60)</small></span></li>';
    if (r.left < 0) v = '<li class="bad"><span class="ic">✕</span><span><b>예산 초과 ' + fmt(-r.left) + ' 보급</b><small>예산 ' + fmt(def.budget) + " · 사용 " + fmt(r.used) + "</small></span></li>" + v;
    if (def.side !== "all" && def.side !== "rebels") {
      var hidden = DF.fortifications.some(function (it) { return it.rebelsOnly && (def.qty[it.id] || 0) > 0; });
      if (hidden) v += '<li class="warn"><span class="ic">!</span><span><b>숨긴 반군 전용 항목이 합계에 포함됨</b><small>초기화하거나 반군 진영을 선택하세요</small></span></li>';
    }
    $("#vulnList").innerHTML = v;

    $$("#defCards .card").forEach(function (card) {
      var id = card.dataset.fid, q = def.qty[id] || 0;
      card.classList.toggle("on", q > 0);
      $("[data-n]", card).textContent = q;
    });
  }
  function defCopyText() {
    var r = computeDef(), lines = [];
    lines.push("[디필레이드 방어선 보급 계산 · 예산 " + fmt(def.budget) + " · " + DF.meta.version + "]");
    var any = false;
    DF.fortifications.forEach(function (it) { var q = def.qty[it.id] || 0; if (q) { any = true; lines.push("- " + it.name + " ×" + q + " = " + fmt(it.cost * q) + " 보급 (" + it.roles.map(function (x) { return DF.roleLabels[x]; }).join("/") + ")"); } });
    if (!any) lines.push("(배치 없음)");
    lines.push("사용 " + fmt(r.used) + " / " + fmt(def.budget) + " · " + (r.left >= 0 ? "남은 " + fmt(r.left) : "초과 " + fmt(-r.left)));
    lines.push("역할별: " + ROLE_ORDER.map(function (ro) { return DF.roleLabels[ro] + " " + fmt(r.roleSpend[ro]); }).join(" · "));
    lines.push("출처: 비공식 팬 툴 버건디 (@burgundy_game) · 방어선 19종 v0.1.277");
    return lines.join("\n");
  }

  $("#defBudget").addEventListener("input", function () { var v = parseInt(this.value, 10); def.budget = isNaN(v) || v < 0 ? 0 : v; renderDef(); });
  $$("#defSides .seg-btn").forEach(function (btn) {
    btn.addEventListener("click", function () {
      def.side = btn.dataset.dside;
      $$("#defSides .seg-btn").forEach(function (x) { x.classList.toggle("is-active", x === btn); });
      renderDefCards(); renderDef();
    });
  });
  $("#defCards").addEventListener("click", function (e) {
    var btn = e.target.closest("button[data-fact]"); if (!btn) return;
    var id = btn.closest(".card").dataset.fid;
    def.qty[id] = Math.max(0, Math.min(99, (def.qty[id] || 0) + (btn.dataset.fact === "inc" ? 1 : -1)));
    renderDef();
  });
  $("#dReset").addEventListener("click", function () { def.qty = {}; def.budget = 500; def.side = "all"; $("#defBudget").value = 500; $$("#defSides .seg-btn").forEach(function (x) { x.classList.toggle("is-active", x.dataset.dside === "all"); }); renderDefCards(); renderDef(); });
  $("#dCopy").addEventListener("click", function () { copyText(defCopyText()); });
  (function () {
    var host = $("#defPresets"), html = "";
    DF.defencePresets.forEach(function (p) { html += '<button type="button" data-preset="' + p.id + '">' + esc(p.name) + "</button>"; });
    host.innerHTML = html;
    host.addEventListener("click", function (e) {
      var b = e.target.closest("button[data-preset]"); if (!b) return;
      var p = DF.defencePresets.find(function (x) { return x.id === b.dataset.preset; });
      def.qty = Object.assign({}, p.items);
      def.budget = p.budget; $("#defBudget").value = p.budget;
      def.side = p.rebel ? "rebels" : "all";
      $$("#defSides .seg-btn").forEach(function (x) { x.classList.toggle("is-active", x.dataset.dside === def.side); });
      renderDefCards(); renderDef();
      toast(p.id === "reset" ? "초기화됨" : p.name + " 적용");
    });
  })();
  $("#defSumToggle").addEventListener("click", function () {
    var s = $("#defSummary"); var open = s.classList.toggle("open");
    this.setAttribute("aria-expanded", open ? "true" : "false"); this.textContent = open ? "접기 ▴" : "상세 ▾";
  });

  /* ═════════ 3. 진영 상성 & 치트시트 ═════════ */
  function renderMatchup() {
    var h = "";
    // faction cards
    h += '<section class="section"><div class="sec-head"><h2>3진영 한눈에</h2><p>시작 인력·회복 수치는 v0.1.277 스커미시 기준</p></div><div class="grid3">';
    sideKeys.forEach(function (k) {
      var s = DF.sides[k], m = s.manpower;
      h += '<div class="box ' + k + '"><span class="en">' + esc(s.en) + '</span><h3>' + esc(s.name) + ' <small style="color:var(--muted);font-weight:600;font-size:12px">' + esc(s.tag) + "</small></h3><p>" + esc(s.summary) + "</p>" +
        '<ul class="factlist">' +
        "<li><span>시작 인력</span><b>" + m.start + "명</b></li>" +
        "<li><span>회복 상한</span><b>" + m.max + "명</b></li>" +
        "<li><span>초반 회복</span><b>" + m.early + "명/분</b></li>" +
        "<li><span>10분 이후 회복</span><b>" + m.late + "명/분</b></li>" +
        "</ul><div class=\"sig\">" + s.signature.map(function (x) { return "<span>" + esc(x) + "</span>"; }).join("") + "</div></div>";
    });
    h += "</div></section>";

    // matrix
    h += '<section class="section"><div class="sec-head"><h2>상성·대처 매트릭스</h2><p>행 = 내 진영 · 열 = 상대 진영. 수치는 계산기와 같은 v0.1.277 표.</p></div><div class="table-wrap"><table class="matrix"><thead><tr><th>내 진영 ↓ / 상대 →</th>';
    sideKeys.forEach(function (k) { h += "<th>" + esc(DF.sides[k].name) + "</th>"; });
    h += "</tr></thead><tbody>";
    sideKeys.forEach(function (row) {
      h += "<tr><th>" + esc(DF.sides[row].name) + "</th>";
      sideKeys.forEach(function (col) {
        h += '<td class="' + (row === col ? "self" : "") + '">' + esc(DF.factionMatrix[row][col]) + "</td>";
      });
      h += "</tr>";
    });
    h += "</tbody></table></div></section>";

    // key numbers
    h += '<section class="section"><div class="sec-head"><h2>첫 판 핵심 수치</h2><p>전부 확인된 출처가 있는 값만 · 각 항목 아래 출처 표기</p></div><div class="numgrid">';
    DF.cheatNumbers.forEach(function (g) {
      h += '<div class="numcard"><h4>' + esc(g.group) + "</h4><ul>";
      g.items.forEach(function (it) { h += "<li><em>" + esc(it[0]) + "</em><span>" + esc(it[1]) + "</span><small>" + esc(it[2]) + "</small></li>"; });
      h += "</ul></div>";
    });
    h += "</div></section>";

    // hotkeys
    h += '<section class="section"><div class="sec-head"><h2>단축키·조작 치트시트</h2><p>기본 키 · v0.1.277 기준 (빌드별로 일부 다를 수 있음)</p></div><div class="box"><ul class="keys list">';
    DF.hotkeys.forEach(function (k) { h += "<li><kbd>" + esc(k[0]) + "</kbd><span>" + esc(k[1]) + "</span></li>"; });
    h += "</ul></div></section>";

    $("#matchupRoot").innerHTML = h;
  }

  /* ═════════ 4. 한글패치·모드 허브 ═════════ */
  var PATCH_COMPARE = [
    ["한글패치 스튜디오", "한글패치 스튜디오", "완료 · 패치 20261226 (12/26 라이브)", "게임 0.1.275 · 3차 검수 · 13,784항목", "설치 마법사(.exe) · 스팀덱 플러그인 · 중국어(간체) 자리", "최신 본편 기준. VirusTotal 1/66 '의심'(Bkav Pro)"],
    ["HSLABS 한국어 패치 + 전술 메뉴", "이희선", "v0.2.3 (12/17)", "게임 v0.1.246 기준", "DefiladeSE 필요 · mods 폴더에 추가 · F8 전술 메뉴", "약 9,570문장. 재배포·재생성 금지. 전술 메뉴는 싱글 전용"],
    ["MAC-Glthub 데모 한글패치", "MAC-Glthub", "v1.0.2 (12/10)", "데모 v0.1.212 (빌드 27136715)", "DefiladeSE 1.1.0 · F9에서 켜기", "데모 12/19 종료 · 본편에 복사 금지"],
    ["Defilade_AOS_Korean 런처", "magicianaos", "v1.5.11 (루도아 12/27 확인)", "빌드 27690032 부분 / 27672840·27669923 전체", "런처 방식 · '안전망만 설치' 옵션", "이전 런처 Defender 탐지 이력(해소 미확인)"]
  ];

  function renderPatch() {
    var h = "";
    // 버건디 한글패치 v1.0.1 (이 페이지 제작) — 상단 강조 + 파일 링크
    var BP = DF.guide.burgPatch;
    h += '<div class="notice gold burgcallout" id="burgPatchCallout"><strong>' + esc(BP.name) + ' — 옵션 표시명 <code>' + esc(BP.option) + '</code></strong> · ' + esc(BP.badges.join(" · ")) + '<br><span class="verified-inline">✓ ' + esc(BP.verified) + '</span><div class="links">' +
      BP.files.map(function (f) { return '<a class="dlbtn" href="' + esc(f.url) + '" target="_blank" rel="noopener noreferrer">' + esc(f.id) + ' (' + esc(f.size) + ') 받기 ↗</a>'; }).join("") +
      '<button type="button" class="gobtn" data-goto="guide">입문·공략 탭 10초 설치법 보기 →</button></div>' +
      '<p class="mini-note">' + esc(BP.caution) + ' ' + esc(BP.base) + '</p></div>';
    h += '<div class="notice"><strong>비공식 한국어 패치 현황</strong> — 공식 한국어는 아직 영어·중국어 간체뿐입니다. 다른 제작자의 한글패치는 4곳에 나뉘어 있고 기준 게임 버전이 서로 다릅니다. 이 페이지는 <strong>다른 제작자의 파일을 배포하지 않고 원문 링크만</strong> 연결합니다(이 페이지 제작의 <strong>버건디 한글패치 v1.0.1</strong>은 위 링크로 직접 받습니다). 게임이 업데이트되면 새 문장이 영어로 보일 수 있습니다.</div>';

    // compare table
    h += '<section class="section"><div class="sec-head"><h2>한글패치 4종 비교표</h2><p>2026-12-27 확인 · 버전·기준 게임은 각 제작자 표기</p></div><div class="table-wrap"><table><thead><tr><th>패치</th><th>제작</th><th>최신 상태</th><th>기준 게임</th><th>방식 · 요구</th><th>주의</th></tr></thead><tbody>';
    PATCH_COMPARE.forEach(function (r) {
      h += "<tr><td><b>" + esc(r[0]) + "</b></td><td>" + esc(r[1]) + "</td><td>" + esc(r[2]) + "</td><td>" + esc(r[3]) + "</td><td>" + esc(r[4]) + "</td><td>" + esc(r[5]) + "</td></tr>";
    });
    h += "</tbody></table></div></section>";

    // patch cards
    h += '<section class="section"><div class="sec-head"><h2>한글패치 상세</h2><p>링크만 연결 · 파일 재배포 없음</p></div><div class="grid2">';
    DF.patches.forEach(function (p) {
      h += '<article class="box patchcard"><span class="status">' + esc(p.status) + "</span><h3>" + esc(p.name) + '</h3><div class="meta">' + esc(p.author) + " · " + esc(p.version) + " · " + esc(p.meta) + "</div><ul>";
      p.features.forEach(function (f) { h += "<li>" + esc(f) + "</li>"; });
      h += '</ul><div class="caution">⚠ ' + esc(p.caution) + '</div><div class="links">' + p.links.map(function (l) { return '<a href="' + esc(l[1]) + '" target="_blank" rel="noopener noreferrer">' + esc(l[0]) + " ↗</a>"; }).join("") + "</div></article>";
    });
    h += "</div></section>";

    // mods top10
    h += '<section class="section"><div class="sec-head"><h2>Nexus 인기 모드 TOP 10 한국어 가이드</h2><p>다운로드·추천 수는 2026-12-26 Nexus 표시 스냅샷(변동됨) · 설명은 공개 모드 페이지 요약</p></div>';
    h += '<div class="notice gold"><strong>설치 순서:</strong> ① Steam 라이브러리 → Defilade 우클릭 → 관리 → 로컬 파일 보기(Defilade.exe가 있는 폴더) → ② <strong>DefiladeSE를 먼저 설치</strong>(F9로 메뉴가 열리는지 확인) → ③ 모드 압축을 풀어 mods 폴더에 넣기 → ④ 게임 실행 후 F9(또는 모드별 단축키)로 켜기. <strong>치트·샌드박스 모드(Cheat and Sandbox, 전술 메뉴)는 싱글·스커미시 전용이며 온라인 멀티에서는 쓰지 않습니다.</strong> 모드 파일은 재배포하지 않고 Nexus 원문 링크만 연결합니다.</div>';
    h += '<div class="modlist">';
    DF.modsTop10.forEach(function (m) {
      h += '<article class="modrow"><div class="rk">' + m.rank + '</div><div><h4>' + esc(m.name) + "</h4>" +
        '<div class="sub"><span>제작 ' + esc(m.author) + "</span><span>" + esc(m.ver) + '</span><span class="dl">' + esc(m.dl) + "</span>" +
        '<span class="tag k">' + esc(m.hotkey) + "</span>" + (m.solo ? '<span class="tag solo">싱글 전용</span>' : "") + '<span class="tag' + (/한국어/.test(m.ko) && m.ko !== "없음" ? " ko" : "") + '">' + esc(m.ko) + "</span></div>" +
        "<p>" + esc(m.desc) + '</p><div class="links"><a href="' + esc(m.link) + '" target="_blank" rel="noopener noreferrer">Nexus Mods에서 보기 ↗</a></div></div></article>';
    });
    h += "</div></section>";

    h += '<div class="notice"><strong>재배포 금지 안내</strong> — 한글패치와 모드의 권리는 각 제작자에게 있습니다. HSLABS 한국어 패치는 All rights reserved(허락 없는 재배포·재생성 금지, 무료·비영리), 다른 패치·모드도 제작자별 라이선스를 따릅니다. 번역문·모드 파일을 복사해 재업로드하지 말고 원문 링크에서 직접 내려받으세요.</div>';
    $("#patchRoot").innerHTML = h;
  }

  /* ═════════ 5. 맵 코드 / 모드 호환 ═════════ */
  var BIOME = { W: "겨울 (Winter)", A: "가을 (Autumn)", D: "사막 (Desert)" };
  var SIZE = { "1": "소형 Small · 1.1km", "2": "중형 Medium · 1.5km", "3": "대형 Large · 2.2km" };
  var RIVER = ["없음 (NONE)", "하나 (ONE)", "둘 (TWO)"];
  var HILL = ["없음 (NONE)", "약간 (SOME)", "많음 (LOTS)"];
  var WOOD = { W: ["적음 (FEW)", "약간 (SOME)", "많음 (MANY)"], A: ["적음 (FEW)", "약간 (SOME)", "많음 (MANY)"], D: ["적음", "약간", "많음 (PALMS)"] };
  var STARTS = { F: "FACING (반대편 정렬)", X: "ACROSS (대각)", R: "ANY (자동)" };

  function decodeMapCode(raw) {
    var code = String(raw || "").trim().toUpperCase().replace(/\s+/g, "");
    if (!code) return { error: "코드를 입력하세요. 예: W2-1C4T-R1H1W1-F-JJ3A2" };
    var parts = code.split("-");
    if (parts.length < 4) return { error: "형식이 맞지 않습니다. 예: W2-1C4T-R1H1W1-F-JJ3A2" };
    var p1 = /^([WAD])([123])$/.exec(parts[0]);
    if (!p1) return { error: "첫 칸은 바이옴(W/A/D) + 크기(1/2/3)여야 합니다. 예: W2" };
    var biome = p1[1], size = p1[2];
    var placesRaw = parts[1], places = { C: 0, I: 0, T: 0 }, m, ok = true, covered = 0;
    var re = /(\d+)([CIT])/g;
    while ((m = re.exec(placesRaw))) { places[m[2]] = parseInt(m[1], 10); covered += m[0].length; }
    if (!covered || covered !== placesRaw.length) ok = false;
    if (!ok) return { error: "두 번째 칸은 장소 수여야 합니다. 예: 1C4T (도시 C · 산업 I · 마을 T)" };
    var p3 = /^R([0-2])H([0-2])W([0-2])$/.exec(parts[2]);
    if (!p3) return { error: "세 번째 칸은 R·H·W 각 0~2여야 합니다. 예: R1H1W1" };
    var rivers = +p3[1], hills = +p3[2], woods = +p3[3];
    var p4 = /^([FXR])([DC]*)$/.exec(parts[3]);
    if (!p4) return { error: "네 번째 칸은 시작 방식(F/X/R) + 선택 표시(D·C)여야 합니다. 예: F 또는 FD" };
    var startKey = p4[1], flags = p4[2].split("");
    var mapNum = parts.slice(4).join("-");
    if (!mapNum) return { error: "마지막 칸(맵 번호)이 없습니다. 예: JJ3A2" };
    return {
      biome: biome, size: size, places: places, rivers: rivers, hills: hills, woods: woods,
      startKey: startKey, dusk: flags.indexOf("D") > -1, classic: flags.indexOf("C") > -1, mapNum: mapNum,
      text: (biome === "D" ? "사막" : biome === "W" ? "겨울" : "가을") + " · " + SIZE[size].replace(/^.*?· /, "") +
        " · 도시 " + places.C + " · 산업 " + places.I + " · 마을 " + places.T +
        " · 강 " + RIVER[rivers].replace(/ \(.*/, "") + " · 언덕 " + HILL[hills].replace(/ \(.*/, "") + " · 숲 " + WOOD[biome][woods].replace(/ \(.*/, "") +
        " · 시작 " + STARTS[startKey].split(" ")[0] + (flags.indexOf("D") > -1 ? " · 황혼(DUSK)" : "") + (flags.indexOf("C") > -1 ? " · CLASSIC 지형" : "") + " · 맵 번호 " + mapNum
    };
  }

  function renderMaps() {
    var h = "";
    h += '<div class="notice"><strong>⚠ 맵 코드는 “읽기 전용 라벨”입니다 — 게임 내 직접 입력·불러오기 미지원.</strong> 코드는 지금 보고 있는 맵의 설정(바이옴·크기·장소 수·지형·시작 방식)과 그 맵의 고유 번호를 적어 둔 것일 뿐, 게임 어디에도 코드를 붙여 넣어 그 맵을 다시 불러오는 기능이 없습니다. (맵을 텍스트로 옮겨 다시 여는 “Copy map code”는 <strong>MapForge 모드끼리만</strong> 통하는 별개 기능입니다.)</div>';

    // decoder
    h += '<section class="section"><div class="sec-head"><h2>맵 코드 해독기</h2><p>붙여 넣으면 설정을 한국어로 풀어 읽어 줍니다 (저장·불러오기 아님)</p></div><div class="box">' +
      '<div class="codebox"><input type="text" id="mapCodeInput" placeholder="예: W2-1C4T-R1H1W1-F-JJ3A2" aria-label="맵 코드 입력" autocomplete="off" spellcheck="false"><button type="button" class="btn gold" id="mapDecodeBtn">해독</button></div>' +
      '<div class="decode" id="mapDecodeOut" aria-live="polite"></div>' +
      '<h3 style="margin:14px 0 0;font-size:13px">예시 코드 (누르면 해독)</h3><ul class="examples" id="mapExamples">';
    DF.mapGen.examples.forEach(function (ex) { h += '<li><code data-code="' + esc(ex[0]) + '">' + esc(ex[0]) + "</code><span>" + esc(ex[1]) + "</span></li>"; });
    h += "</ul></div></section>";

    // code parts guide
    h += '<section class="section"><div class="sec-head"><h2>맵 코드 구성</h2><p>예: W2-1C4T-R1H1W1-F-JJ3A2</p></div><div class="table-wrap"><table><thead><tr><th>칸</th><th>예</th><th>뜻</th><th>값</th></tr></thead><tbody>' +
      "<tr><td>바이옴 + 크기</td><td><b>W2</b></td><td>바이옴 첫 글자 + 크기 숫자</td><td>W 겨울 · A 가을 · D 사막 / 1 소형(1.1km) · 2 중형(1.5km) · 3 대형(2.2km)</td></tr>" +
      "<tr><td>장소</td><td><b>1C4T</b></td><td>도시(C) · 산업 지구(I) · 마을(T) 수</td><td>예: 1C4T = 도시 1, 마을 4</td></tr>" +
      "<tr><td>지형</td><td><b>R1H1W1</b></td><td>강(R) · 언덕(H) · 숲(W) 각 0~2</td><td>강 0 없음·1 하나·2 둘 / 언덕 0 없음·1 약간·2 많음 / 숲 0 적음·1 약간·2 많음(사막은 PALMS)</td></tr>" +
      "<tr><td>시작 지점</td><td><b>F</b></td><td>두 기지 배치 + 표시</td><td>F FACING(반대편 정렬) · X ACROSS(대각) · R ANY(자동) · 뒤에 D(황혼) · C(CLASSIC 지형)가 붙음</td></tr>" +
      "<tr><td>맵 번호</td><td><b>JJ3A2</b></td><td>이 배치만의 고유 코드</td><td>같은 설정이어도 마지막 칸은 다름</td></tr>" +
      "</tbody></table></div></section>";

    // generator settings
    h += '<section class="section"><div class="sec-head"><h2>맵 생성기 설정 (Classic)</h2><p>기본값: ' + esc(DF.mapGen.defaults) + "</p></div><div class=\"table-wrap\"><table><thead><tr><th>설정</th><th>값</th><th>제한</th></tr></thead><tbody>";
    DF.mapGen.rows.forEach(function (r) { h += "<tr><td><b>" + esc(r[0]) + "</b></td><td>" + esc(r[1]) + "</td><td>" + esc(r[2]) + "</td></tr>"; });
    h += "</tbody></table></div><p class=\"hint\">v0.1.274 크리스마스 업데이트부터 <strong>실사풍 가을 V2</strong>(호수·언덕·마을·도시)가 먼저 열리고, 기존 생성기는 화살표 한 번 뒤 <strong>클래식</strong>이라는 이름으로 있습니다. NEW MAP은 설정을 그대로 두고 배치만 다시 뽑습니다. 시작 지점이 한쪽으로 치우쳤는지 미리보기의 빨강·파랑 표식을 꼭 확인하세요. 강이 있는 맵에서만 서방 가교 전차 카드가 보입니다.</p></section>";

    // compat
    h += '<section class="section"><div class="sec-head"><h2>모드 호환성 안내</h2><p>모드·한글패치를 여러 개 쓸 때 확인할 것</p></div><div class="table-wrap"><table><thead><tr><th>항목</th><th>내용</th></tr></thead><tbody>';
    DF.compatNotes.forEach(function (n) { h += "<tr><td><b>" + esc(n[0]) + "</b></td><td>" + esc(n[1]) + "</td></tr>"; });
    h += "</tbody></table></div></section>";

    $("#mapsRoot").innerHTML = h;

    var input = $("#mapCodeInput"), out = $("#mapDecodeOut");
    function show(codeStr) {
      input.value = codeStr;
      var d = decodeMapCode(codeStr);
      if (d.error) { out.innerHTML = '<div class="err">' + esc(d.error) + "</div>"; return; }
      out.innerHTML = '<div class="pills">' +
        '<span class="pill">바이옴 <b>' + esc(BIOME[d.biome]) + "</b></span>" +
        '<span class="pill">크기 <b>' + esc(SIZE[d.size]) + "</b></span>" +
        '<span class="pill">도시 <b>' + d.places.C + "</b></span>" +
        '<span class="pill">산업 <b>' + d.places.I + "</b></span>" +
        '<span class="pill">마을 <b>' + d.places.T + "</b></span>" +
        '<span class="pill">강 <b>' + esc(RIVER[d.rivers]) + "</b></span>" +
        '<span class="pill">언덕 <b>' + esc(HILL[d.hills]) + "</b></span>" +
        '<span class="pill">숲 <b>' + esc(WOOD[d.biome][d.woods]) + "</b></span>" +
        '<span class="pill">시작 <b>' + esc(STARTS[d.startKey]) + "</b></span>" +
        (d.dusk ? '<span class="pill">시간대 <b>황혼(DUSK)</b></span>' : '<span class="pill">시간대 <b>낮(DAY)</b></span>') +
        (d.classic ? '<span class="pill">지형 <b>CLASSIC</b></span>' : "") +
        '<span class="pill">맵 번호 <b>' + esc(d.mapNum) + "</b></span>" +
        '</div><p class="hint" style="margin:4px 0 0">' + esc(d.text) + ' — 코드는 라벨일 뿐, 게임에 입력해 불러오는 기능은 없습니다.</p>';
    }
    $("#mapDecodeBtn").addEventListener("click", function () { show(input.value); });
    input.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); show(input.value); } });
    $("#mapExamples").addEventListener("click", function (e) { var c = e.target.closest("code[data-code]"); if (c) { show(c.dataset.code); input.scrollIntoView({ block: "nearest" }); } });
    show(DF.mapGen.examples[0][0]);
  }

  /* ═════════ 6. 입문·공략 ═════════ */
  function renderGuide() {
    var G = DF.guide, h = "";
    h += '<div class="notice"><strong>처음 시작하는 분을 위한 5분 입문.</strong> 여기 있는 수치는 1탭 계산기 · 2탭 방어선 · 3탭 치트시트와 같은 검증 출처(EA v0.1.277 기준)만 다시 쓴 것입니다. 출처가 없는 수치나 없는 기능은 넣지 않았습니다.</div>';

    // 1) 첫 판 5분 체크리스트
    h += '<section class="section" id="guideChecklist"><div class="sec-head"><h2>초보 첫 판 5분 핵심 체크리스트</h2><p>처음 5분에 이 5개만 챙기면 됩니다 · 항목마다 출처 표기</p></div><div class="checklist">';
    G.checklist.forEach(function (c, i) {
      h += '<article class="chk"><span class="n" aria-hidden="true">' + (i + 1) + '</span><div class="chk-b">' +
        '<h3>' + esc(c.t) + ' <span class="k">' + esc(c.k) + '</span></h3>' +
        '<p>' + c.body + '</p>' +
        '<p class="src">출처: ' + esc(c.src) + '</p>' +
        (c.go ? '<button type="button" class="gobtn" data-goto="' + esc(c.go[0]) + '"' + (c.go[1] ? ' data-preset="' + esc(c.go[1]) + '"' : '') + '>' + esc(c.go[2]) + '</button>' : '') +
        '</div></article>';
    });
    h += '</div></section>';

    // 2) 자주 막히는 3가지
    h += '<section class="section" id="guideBlockers"><div class="sec-head"><h2>자주 막히는 3가지</h2><p>대FPV 드론 · 대장갑 · 보급 유지 — 2탭 방어선 계산기·1탭 계산기와 같은 수치</p></div><div class="grid3">';
    G.blockers.forEach(function (b) {
      h += '<article class="blocker" data-blocker="' + esc(b.id) + '"><span class="btag">' + esc(b.tag) + '</span>' +
        '<h3>' + esc(b.title) + '</h3><ul>' +
        b.facts.map(function (f) { return '<li>' + f + '</li>'; }).join("") + '</ul>' +
        '<div class="tip">' + b.tip + '</div>' +
        (b.action ? '<button type="button" class="gobtn" data-goto="' + esc(b.action.goto) + '"' + (b.action.preset ? ' data-preset="' + esc(b.action.preset) + '"' : '') + '>' + esc(b.action.label) + '</button>' : '') +
        '<p class="src">출처: ' + esc(b.src) + '</p></article>';
    });
    h += '</div></section>';

    // 3) 버건디 한글패치 v1.0.1 — 10초 설치법
    var P = G.burgPatch;
    h += '<section class="section" id="guidePatch"><div class="sec-head"><h2>' + esc(P.name) + ' — 10초 설치법</h2><p>이 페이지 제작 패치 · 옵션 표시명 <code>' + esc(P.option) + '</code></p></div>' +
      '<div class="burghero">' +
      '<div class="burghead"><h3>' + esc(P.name) + ' <span class="badge gold">' + esc(P.option) + '</span></h3>' +
      '<div class="chiprow">' + P.badges.map(function (b) { return '<span class="chip' + (b === "v1.0.1 수정본" ? " hot" : "") + '">' + esc(b) + '</span>'; }).join("") + '</div></div>' +
      '<p class="verified">✓ ' + esc(P.verified) + '</p>' +
      '<div class="filecards">' + P.files.map(function (f) {
        return '<article class="filecard" data-file="' + esc(f.id) + '"><div class="fh"><b>' + esc(f.id) + '</b><span class="sz">' + esc(f.size) + '</span></div>' +
          '<p class="fl">' + esc(f.label) + '</p><p class="fd">' + esc(f.desc) + '</p>' +
          '<a class="dlbtn" href="' + esc(f.url) + '" target="_blank" rel="noopener noreferrer">' + esc(f.id) + ' 받기 (' + esc(f.size) + ') ↗</a></article>';
      }).join("") + '</div>' +
      '<ol class="steps">' + P.steps.map(function (s) { return '<li>' + s + '</li>'; }).join("") + '</ol>' +
      '<div class="caution">⚠ ' + esc(P.caution) + '</div>' +
      '<div class="burgnotes"><p><strong>압축 풀기</strong> — ' + P.where + '</p><p><strong>v1.0.1 수정</strong> — ' + P.fix + '</p><p>' + esc(P.base) + '</p><p class="mini-note">' + esc(P.note) + '</p></div>' +
      '<div class="links"><button type="button" class="gobtn" data-goto="patch">4탭 한글패치·모드에서도 보기 →</button></div>' +
      '</div></section>' +
      '<p class="guidecredit"><a class="ytcredit" href="https://www.youtube.com/@burgundy_game" target="_blank" rel="noopener noreferrer">제작: 버건디 YouTube (@burgundy_game) ↗</a></p>';

    $("#guideRoot").innerHTML = h;
  }

  /* ───────── 내부 탭 이동 버튼 (입문·공략 → 계산기·방어선·한글패치 탭) ───────── */
  document.addEventListener("click", function (e) {
    var b = e.target.closest ? e.target.closest("[data-goto]") : null;
    if (!b) return;
    var tb = $('.tab[data-tab="' + b.getAttribute("data-goto") + '"]');
    if (!tb) return;
    tb.click();
    var anchor = b.getAttribute("data-anchor");
    if (anchor) {
      var el = document.getElementById(anchor);
      if (el) {
        var y = el.getBoundingClientRect().top + window.scrollY - 64;
        try { window.scrollTo({ top: Math.max(0, y), behavior: "instant" }); } catch (e) { window.scrollTo(0, Math.max(0, y)); }
      }
    }
    var preset = b.getAttribute("data-preset");
    if (preset) {
      var pb = $('#defPresets button[data-preset="' + preset + '"]');
      if (pb) pb.click();
    }
  });

  /* ───────── 방문자 카운터 ─────────
     외부 무료 카운터 Abacus(abacus.jasoncameron.dev)의 익명 숫자 카운터.
     · 누적: {ns}/{totalKey}   · 오늘(KST): {ns}/{dayPrefix}YYYYMMDD
     · 같은 탭의 새로고침은 sessionStorage로 다시 세지 않음
     · 실패(광고차단·오프라인 등)해도 배지는 "—"로 두고 계산기에는 영향 없음 */
  (function initVisitorCounter() {
    var VC = DF.visitorCounter || {};
    if (!VC.ns || !VC.totalKey || !VC.dayPrefix) return;
    var BASE = "https://abacus.jasoncameron.dev";
    var flagKey = "df_vc_counted_v1", flags = {};
    try { flags = JSON.parse(sessionStorage.getItem(flagKey) || "{}") || {}; } catch (e) { flags = {}; }
    function kstDay() {
      var d = new Date(Date.now() + 9 * 3600 * 1000);
      var p = function (n) { return (n < 10 ? "0" : "") + n; };
      return d.getUTCFullYear() + p(d.getUTCMonth() + 1) + p(d.getUTCDate());
    }
    function saveFlags() { try { sessionStorage.setItem(flagKey, JSON.stringify(flags)); } catch (e) {} }
    function num(n) { return Number(n).toLocaleString("ko-KR"); }
    function render(kind, v) {
      $$('[data-vc="' + kind + '"]').forEach(function (el) { el.textContent = num(v); });
    }
    function ask(key, kind, sessionKey) {
      var counted = !!flags[sessionKey];
      var url = BASE + (counted ? "/get/" : "/hit/") + encodeURIComponent(VC.ns) + "/" + encodeURIComponent(key);
      var opts = { cache: "no-store", mode: "cors" };
      if (typeof AbortController !== "undefined") {
        var ctl = new AbortController(); opts.signal = ctl.signal;
        setTimeout(function () { try { ctl.abort(); } catch (e) {} }, 5000);
      }
      fetch(url, opts).then(function (r) {
        if (!r.ok) throw new Error("http " + r.status);
        return r.json();
      }).then(function (j) {
        if (!j || typeof j.value !== "number" || !isFinite(j.value) || j.value < 0) return;
        render(kind, j.value);
        if (!counted) { flags[sessionKey] = 1; saveFlags(); }
      }).catch(function () { /* 조용히 무시 — 배지는 "—" 유지 */ });
    }
    try {
      var day = kstDay();
      ask(VC.totalKey, "total", "total");
      ask(VC.dayPrefix + day, "today", "day:" + day);
    } catch (e) {}
  })();

  /* ───────── 비공개 카운터 (UV · 다운로드 클릭) ─────────
     공개 화면에는 표시하지 않고 '웹툴 관제탑'에서만 조회하는 Abacus 익명 카운터.
     · UV: 같은 브라우저 평생 1회(seen_total) · 하루 1회(seen_d_YYYYMMDD)만 /hit/
     · 다운로드 클릭: '한패·다운로드·패치·Nexus·Drive·GitHub' 다운로드성 외부 링크를
       누를 때 같은 브라우저 1회(seen_dl_total) · 하루 1회(seen_dl_d_YYYYMMDD)만 /hit/
     · localhost·127.0.0.1·file:// · ?nocounter=1 에서는 호출하지 않음 */
  (function initPrivateCounters() {
    var VC = DF.visitorCounter || {};
    if (!VC.ns || !VC.uvTotalKey || !VC.uvDayPrefix) return;
    var proto = location.protocol, host = location.hostname;
    if (proto !== "https:" && proto !== "http:") return;
    if (host === "localhost" || host === "127.0.0.1" || host === "0.0.0.0" || host === "[::1]") return;
    if (/[?&]nocounter=1/.test(location.search)) return;

    var BASE = "https://abacus.jasoncameron.dev";
    function kstDay() {
      var d = new Date(Date.now() + 9 * 3600 * 1000);
      var p = function (n) { return (n < 10 ? "0" : "") + n; };
      return d.getUTCFullYear() + p(d.getUTCMonth() + 1) + p(d.getUTCDate());
    }
    function seen(k) { try { return localStorage.getItem(k) === "1"; } catch (e) { return false; } }
    function mark(k) { try { localStorage.setItem(k, "1"); } catch (e) {} }
    function hit(key, flagKey, keepalive) {
      if (!key || seen(flagKey)) return;
      var opts = { cache: "no-store", mode: "cors" };
      if (keepalive) opts.keepalive = true;
      try {
        fetch(BASE + "/hit/" + encodeURIComponent(VC.ns) + "/" + encodeURIComponent(key), opts)
          .then(function (r) { if (!r.ok) throw new Error("http " + r.status); return r.json(); })
          .then(function (j) { if (j && typeof j.value === "number" && isFinite(j.value) && j.value >= 0) mark(flagKey); })
          .catch(function () { /* 조용히 무시 — 다음 방문/클릭 때 다시 시도 */ });
      } catch (e) {}
    }
    try {
      var day = kstDay();
      hit(VC.uvTotalKey, "seen_total");
      hit(VC.uvDayPrefix + day, "seen_d_" + day);
    } catch (e) {}

    if (VC.dlTotalKey && VC.dlDayPrefix) {
      var DL_RE = /한패|다운로드|패치|nexus|drive\.google|github|받기/i;
      document.addEventListener("click", function (e) {
        var a = e.target && e.target.closest ? e.target.closest("a[href]") : null;
        if (!a) return;
        var href = a.getAttribute("href") || "";
        if (!/^https?:\/\//i.test(href)) return;
        try { if (new URL(href, location.href).hostname === location.hostname) return; } catch (err) { return; }
        var label = (a.textContent || "") + " " + (a.getAttribute("title") || "") + " " + (a.getAttribute("aria-label") || "") + " " + href;
        if (!DL_RE.test(label)) return;
        var dlDay = kstDay();
        hit(VC.dlTotalKey, "seen_dl_total", true);
        hit(VC.dlDayPrefix + dlDay, "seen_dl_d_" + dlDay, true);
      }, true);
    }
  })();

  /* footer sources */
  $("#sourceList").innerHTML = DF.sources.map(function (s) { return '<li><a href="' + esc(s[1]) + '" target="_blank" rel="noopener noreferrer">' + esc(s[0]) + "</a></li>"; }).join("");

  /* init */
  renderArmyCards(); renderArmy();
  renderDefCards(); renderDef();
  renderMatchup();
  renderPatch();
  renderMaps();
  renderGuide();
})();
