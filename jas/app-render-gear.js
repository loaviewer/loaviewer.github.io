
function getGradeColorClass(grade) {
  if (grade === "상") return { cls: "sang", color: "#FE9600" };
  if (grade === "중") return { cls: "jung", color: "#A235FF" };
  if (grade === "하") return { cls: "ha", color: "#00B5FF" };
  return { cls: "none", color: "#7c88a5" };
}


// ===== 팔찌 툴팁(API FONT 색상) → 수치 색상 맵 / 라벨 색칠 =====
window.brColorMap = function (html) {
  var map = { stat: {}, num: {} };
  try {
    var h = String(html == null ? "" : html);
    var re = /<font[^>]*?color\s*=\s*\\?['"]?(#[0-9a-fA-F]{3,8})\\?['"]?[^>]*>\s*([+-]?\s*[0-9][0-9,]*(?:\.[0-9]+)?\s*%?)\s*<\/font>/gi, m;
    while ((m = re.exec(h))) {
      var raw = m[2].replace(/\s+/g, "").replace(/^[+-]/, "");
      var key = String(parseFloat(raw.replace(/,/g, ""))) + (/%$/.test(raw) ? "%" : "");
      var pre = h.slice(Math.max(0, m.index - 160), m.index).replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
      var sm = /(치명|특화|신속|제압|인내|숙련|힘|민첩|지능)\s*[+]?\s*$/.exec(pre);
      if (sm && !/%$/.test(raw)) { if (!map.stat[sm[1]]) map.stat[sm[1]] = m[1]; }
      else if (!map.num[key]) map.num[key] = m[1];
    }
  } catch (e) {}
  return map;
};
window.brColorize = function (label, item) {
  var esc = function (x) { return String(x).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); };
  try {
    var map = window.brColorMap(item && item.Tooltip);
    var mm = /^(힘|민첩|지능)\s*\+?\s*([0-9,]+)\s*\((\d+)%\)$/.exec(String(label).trim());
    if (mm) {   // 주스탯: 정보 탭과 같은 품질색
      var mcol = getMainStatQualityColor(parseInt(mm[3], 10));
      return esc(mm[1]) + ' <span style="color:' + mcol + ';font-weight:800">+' + esc(mm[2]) + '</span> <span style="color:#8d97ad">(' + esc(mm[3]) + '%)</span>';
    }
    var sm = /^(치명|특화|신속|제압|인내|숙련|힘|민첩|지능)\s*\+?\s*([0-9,]+)$/.exec(String(label).trim());
    if (sm && map.stat[sm[1]]) return esc(sm[1]) + ' <span style="color:' + map.stat[sm[1]] + ';font-weight:800">+' + esc(sm[2]) + '</span>';
    // DB 옵션(initial 문구)과 일치하면 정보 탭과 같은 등급색(상/중/하)으로 수치 색칠
    var base = String(label).replace(/\s*\(6중첩\)\s*$/, "").trim();
    var baseAlt = base.replace(/(재사용\s*쿨\s*\+?[0-9.]+%)\s*증가/, "$1 감소");   // 쿨 증가 표기 보정 전 DB 문구와도 매칭
    var ig = item && item.Grade, gc = null;
    var scan = function (o) {
      if (gc || !o || (o.initial !== base && o.initial !== baseAlt)) return;
      var gr = o[ig] || o["고대"] || o["유물"] || "";
      if (gr) gc = getGradeColorClass(gr).color;
    };
    var d1 = window.BRACELET_EFFECTS || (typeof BRACELET_EFFECTS !== "undefined" ? BRACELET_EFFECTS : null);
    if (d1) Object.keys(d1).forEach(function (c) { Object.keys(d1[c] || {}).forEach(function (k) { scan(d1[c][k]); }); });
    var d2 = window.BRACELET_OPTIONS_DB || (typeof BRACELET_OPTIONS_DB !== "undefined" ? BRACELET_OPTIONS_DB : null);
    if (d2) Object.keys(d2).forEach(function (k) { scan(d2[k]); });
    // 쿨타임 증가 패널티 수치는 붉은색
    var RED = "#ff5a5a";
    var cm = /(재사용\s*쿨\s*)(\+?[0-9.]+%)(?=\s*증가)/.exec(String(label));
    var cdFrom = cm ? cm.index + cm[1].length : -1, cdTo = cm ? cdFrom + cm[2].length : -1;
    var pos = 0;
    return String(label).split(/([+-]?\d(?:[\d,]*\d)?(?:\.\d+)?%?(?!\d|\s*중첩))/).map(function (tok, i) {
      var at = pos; pos += tok.length;
      if (i % 2 === 0) return esc(tok);
      var col;
      if (at >= cdFrom && at < cdTo) col = RED;
      else if (gc) col = gc;
      else {
        var raw = tok.replace(/^[+-]/, "");
        var key = String(parseFloat(raw.replace(/,/g, ""))) + (/%$/.test(raw) ? "%" : "");
        col = map.num[key];
      }
      return col ? '<span style="color:' + col + ';font-weight:800">' + esc(tok) + '</span>' : esc(tok);
    }).join("");
  } catch (e) { return esc(label); }
};

function getCombatStatColor(val) {
  var v = parseInt(String(val).replace(/,/g, ""), 10) || 0;
  if (v >= 111) return "#ffd200";
  if (v >= 100) return "#a235ff";
  if (v >= 85) return "#00b5ff";
  return "#8df901";
}

function getBraceletMainStatQuality(val, itemGrade) {
  var v = parseInt(String(val).replace(/,/g, ""), 10) || 0;
  var min = (itemGrade === "고대") ? 9600 : 6400;
  var max = (itemGrade === "고대") ? 16000 : 12800;
  var pct = Math.max(0, Math.min(100, ((v - min) / (max - min)) * 100));
  return Math.round(pct);
}

function getMainStatQualityColor(pct) {
  if (pct >= 100) return "#ffd200";
  if (pct >= 90) return "#a235ff";
  if (pct >= 80) return "#00b5ff";
  return "#8df901";
}

function formatBraceletOpts(body, itemGrade) {
  if (!body) return "";
  var rawLines = body.replace(/<[^>]+>/g, "\n").split("\n").map(function(s) { return s.trim(); }).filter(Boolean);
  var merged = [];
  for (var i = 0; i < rawLines.length; i++) {
    var line = rawLines[i];
    if (/^(치명|특화|신속|제압|인내|숙련|힘|민첩|지능)$/.test(line) && i + 1 < rawLines.length) {
      var next = rawLines[i + 1];
      if (/^[+-]?\d[\d,]*$/.test(next)) { line = line + " +" + next.replace(/[+-]/g, ""); i++; }
    }
    merged.push(line);
  }
  var combatStatItems = [];
  var mainStatItems = [];
  var normalizedSearch = "";
  for (var j = 0; j < merged.length; j++) {
    var ml = merged[j];
    var mainMatch = ml.match(/^(힘|민첩|지능)\s*\+?\s*([0-9,]+)$/);
    if (mainMatch) { mainStatItems.push({ name: mainMatch[1], val: mainMatch[2] }); continue; }
    var combatMatch = ml.match(/^(치명|특화|신속|제압|인내|숙련)\s*\+?\s*([0-9,]+)$/);
    if (combatMatch) { combatStatItems.push({ name: combatMatch[1], val: combatMatch[2] }); continue; }
    normalizedSearch += ml.replace(/\s+/g, "");
  }
  var allOpts = [];
  var db1 = window.BRACELET_EFFECTS || (typeof BRACELET_EFFECTS !== "undefined" ? BRACELET_EFFECTS : null);
  if (db1) { for (var cat of Object.keys(db1)) { for (var key of Object.keys(db1[cat])) { allOpts.push({ key: key, opt: db1[cat][key] }); } } }
  var db2 = window.BRACELET_OPTIONS_DB;
  if (db2) {
    for (var key2 of Object.keys(db2)) {
      var opt2 = db2[key2];
      if (opt2 && opt2["3"]) continue;
      allOpts.push({ key: key2, opt: opt2 });
    }
  }
  allOpts.sort(function(a, b) { return b.key.length - a.key.length; });
  var specialItems = [];
  for (var n = 0; n < allOpts.length; n++) {
    if (normalizedSearch.indexOf(allOpts[n].key) >= 0) {
      specialItems.push(allOpts[n].opt);
      normalizedSearch = normalizedSearch.replace(allOpts[n].key, "");
    }
  }
  var html = "";
  var boxStyle = "display:inline-flex;align-items:center;gap:4px;padding:2px 6px;border:1px solid rgba(255,255,255,.12);border-radius:5px;background:rgba(255,255,255,.04);font-size:11px;white-space:nowrap;max-width:100%;";
  var wrapStyle = "display:flex;flex-wrap:wrap;gap:4px;margin-bottom:6px;";
  var statBoxes = [];
  var brCm = window.brColorMap(body);
  for (var a = 0; a < combatStatItems.length; a++) {
    var s = combatStatItems[a];
    var color = (brCm.stat[s.name]) || getCombatStatColor(s.val);
    statBoxes.push('<span style="' + boxStyle + '"><span style="color:#fff;font-weight:600;">' + s.name + '</span><b style="color:' + color + ';font-weight:800;">+' + s.val + '</b></span>');
  }
  for (var b = 0; b < mainStatItems.length; b++) {
    var ms = mainStatItems[b];
    var pct = getBraceletMainStatQuality(ms.val, itemGrade);
    var mcolor = getMainStatQualityColor(pct);
    statBoxes.push('<span style="' + boxStyle + '"><span style="color:#fff;font-weight:600;">' + ms.name + '</span><b style="color:' + mcolor + ';font-weight:800;">' + ms.val + '</b><span style="color:var(--muted);font-size:10px;">(' + pct + '%)</span></span>');
  }
  if (statBoxes.length) html += '<div style="' + wrapStyle + '">' + statBoxes.join("") + '</div>';
  for (var c = 0; c < specialItems.length; c++) {
    var opt = specialItems[c];
    var grade = opt[itemGrade] || opt["고대"] || opt["유물"] || "";
    var g = getGradeColorClass(grade);
    var badgeStyle = "display:inline-flex;align-items:center;justify-content:center;width:18px;min-width:18px;height:18px;padding:0;border-radius:4px;font-size:10px;font-weight:800;line-height:1;box-sizing:border-box;background:" + g.color + ";color:#fff;border:1px solid " + g.color + ";";
    var badgeHtml = grade ? '<span style="' + badgeStyle + '">' + grade + '</span>' : '<span style="' + badgeStyle + '">-</span>';
    var displayName = opt.initial || "특수 옵션";
    displayName = displayName.replace(/(재사용\s*쿨\s*\+?[0-9.]+%)\s*감소/, "$1 증가");   // 쿨타임 증가 옵션 문구 보정
    (function () {
      var numRe = /([+\-]?\d(?:[\d,]*\d)?(?:\.\d+)?%?)/g;
      var paint = function (t, c) { return t.replace(numRe, '<b style="color:' + c + ';font-weight:800;">$1</b>'); };
      var cdm = /(재사용\s*쿨\s*)(\+?[0-9.]+%)(\s*증가)/.exec(displayName);
      if (cdm) {
        displayName = paint(displayName.slice(0, cdm.index), g.color) + cdm[1] +
          '<b style="color:#ff5a5a;font-weight:800;">' + cdm[2] + '</b>' + cdm[3] +
          paint(displayName.slice(cdm.index + cdm[0].length), g.color);
      } else displayName = paint(displayName, g.color);
    })();
    html += '<div class="line" style="margin:1px 0;">' + badgeHtml + ' <span class="opt-name" style="color:#e7ecf6;">' + displayName + '</span></div>';
  }
  return html;
}

function renderEng(eng) {
  var list = $("engList"); if (!list) return;
  list.innerHTML = "";
  var effects = eng ? (eng.ArkPassiveEffects || []) : [];
  if ($("engSub")) $("engSub").textContent = effects.length ? effects.length + "개" : "";
  if (!effects.length) { list.innerHTML = '<div style="color:var(--muted);font-size:12px">각인 정보 없음</div>'; return; }
  for (var i = 0; i < effects.length; i++) {
    var e = effects[i];
    var g = gradeStyle(e.Grade);
    var row = document.createElement("div");
    row.className = "eng-item";
    var ic = document.createElement("div");
    ic.className = "eng-ic";
    ic.style.background = g.bg;
    ic.style.borderColor = g.c + "55";
    var iconUrl = (typeof ENGRAVE_ICONS !== "undefined" && ENGRAVE_ICONS[e.Name]) ? ENGRAVE_ICONS[e.Name] : null;
    if (iconUrl) {
      var img = document.createElement("img");
      img.src = iconUrl; img.alt = e.Name || ""; img.loading = "lazy";
      img.onerror = function() { ic.textContent = (e.Name || "?").charAt(0); ic.style.color = g.c; };
      ic.appendChild(img);
    } else {
      ic.style.color = g.c;
      ic.textContent = (e.Name || "?").charAt(0);
    }
    var mid = document.createElement("div");
    mid.className = "eng-mid";
    var nm = document.createElement("span");
    nm.className = "eng-nm";
    nm.textContent = e.Name || "-";
    nm.style.color = g.c;
    mid.appendChild(nm);
    if (e.AbilityStoneLevel != null) {
      var badge = document.createElement("span");
      badge.className = "eng-lv-badge";
      badge.appendChild(engBullet(3, 18, 13));
      var lvText = document.createElement("span");
      lvText.textContent = "Lv." + e.AbilityStoneLevel;
      badge.appendChild(lvText);
      mid.appendChild(badge);
    }
    var right = document.createElement("span");
    right.className = "eng-right";
    var pts = e.Level != null ? e.Level : 4;
    right.appendChild(engBullet(114, 27, 18));
    var xText = document.createElement("span");
    xText.textContent = "x " + pts;
    right.appendChild(xText);
    row.append(ic, mid, right);
    var relicC = (typeof GRADE !== "undefined" && GRADE["유물"]) ? GRADE["유물"].c : "#E24A00";
    var desc = e.Description || "";
    var stoneLv = e.AbilityStoneLevel;
    var stoneHtml = stoneLv != null ? '<span class="eng-tip-chip">' + engBulletHtml(3, 18, 13) + '<span class="eng-tip-chip-t">Lv.' + stoneLv + '</span></span>' : "";
    var ptsHtml = pts != null ? '<span class="eng-tip-chip">' + engBulletHtml(114, 27, 22) + '<span class="eng-tip-chip-t">x ' + pts + '</span></span>' : "";
    var icHtml = '<span class="eng-tip-ic" style="background:' + (iconUrl ? "url('" + iconUrl + "') center/cover no-repeat, " : "") + g.bg + ';border-color:' + g.c + '88">' + (iconUrl ? "" : (e.Name || "?").charAt(0)) + '</span>';
    var descLines = String(desc).replace(/<BR\s*\/?>/gi, "\n").split(/\n|(?<=다\.)\s+|(?<=[,，])\s+/).map(function(x) { return x.trim(); }).filter(Boolean);
    var descHtml = descLines.map(function(x) { return '<div class="eng-tip-line">' + x + '</div>'; }).join("");
    var tipHtml = '<div class="tip-hd eng-tip-hd2">' + icHtml + '<div class="eng-tip-tx"><div class="eng-tip-name" style="color:' + relicC + '">' + (e.Name || "") + '</div><div class="eng-tip-chips">' + stoneHtml + ptsHtml + '</div></div></div>' + (descHtml ? '<div class="tip-bd eng-tip-bd">' + descHtml + '</div>' : "");
    if (desc || stoneHtml || ptsHtml) bindTip(row, tipHtml);
    list.appendChild(row);
  }
}

// 미장착 슬롯 아이콘 (공식 CDN, 배열은 좌/우 슬롯 순서)
var EQ_SLOT_CDN = "https://cdn-lostark.game.onstove.com/2018/obt/assets/images/common/game/";
var EMPTY_SLOT_ICON = {
  "투구": ["bg_equipment_slot1.png"],
  "어깨": ["bg_equipment_slot2.png"],
  "상의": ["bg_equipment_slot3.png"],
  "하의": ["bg_equipment_slot4.png"],
  "장갑": ["bg_equipment_slot5.png"],
  "무기": ["bg_equipment_slot6.png"],
  "완갑": ["bg_equipment_slot20.png"],
  "보주": ["bg_equipment_slot_orb.png"],
  "목걸이": ["bg_equipment_slot7.png"],
  "귀걸이": ["bg_equipment_slot8.png", "bg_equipment_slot9.png"],
  "반지": ["bg_equipment_slot10.png", "bg_equipment_slot11.png"],
  "어빌리티 스톤": ["bg_equipment_slot12.png"],
  "팔찌": ["bg_equipment_slot19.png"],
};
var EMPTY_SLOT_OVERLAY = { "보주": "bg_equipment_slot_orb_over.png" };

function makeEmptySlotIcon(type, idx) {
  var wrap = document.createElement("div");
  wrap.style.cssText = "position:relative;width:45px;height:45px;line-height:0;";
  var fallback = function() {
    wrap.innerHTML = "";
    wrap.style.cssText = "width:45px;height:45px;background:rgba(255,255,255,0.03);border:1px dashed rgba(255,255,255,0.1);border-radius:4px;display:flex;align-items:center;justify-content:center;color:var(--muted-2);font-size:9px;line-height:normal;";
    wrap.textContent = type;
  };
  var files = EMPTY_SLOT_ICON[type];
  if (!files) { fallback(); return wrap; }
  var img = new Image();
  img.alt = type;
  img.style.cssText = "position:absolute;inset:0;width:100%;height:100%;object-fit:contain;display:block;";
  img.onerror = fallback;
  img.src = EQ_SLOT_CDN + files[Math.min(idx || 0, files.length - 1)];
  wrap.appendChild(img);
  if (EMPTY_SLOT_OVERLAY[type]) {
    var ov = new Image();
    ov.alt = "";
    ov.style.cssText = "position:absolute;inset:0;width:100%;height:100%;object-fit:contain;display:block;pointer-events:none;";
    ov.src = EQ_SLOT_CDN + EMPTY_SLOT_OVERLAY[type];
    wrap.appendChild(ov);
  }
  return wrap;
}


/** 정보탭용 심볼 (이관 탭과 비슷한 뱃지) */
function infoBdg(txt, color) {
  var c = color || "#9aa3b5";
  var s = document.createElement("span");
  s.className = "info-bdg";
  s.style.cssText = "display:inline-flex;align-items:center;height:18px;padding:0 7px;border-radius:5px;font-size:10px;font-weight:800;line-height:1;color:" + c +
    ";background:" + c + "18;border:1px solid " + c + "55;white-space:nowrap;margin:0;";
  s.textContent = txt;
  return s;
}
function parseEqUpgrade(item) {
  var name = String((item && item.Name) || "").replace(/<[^>]+>/g, "");
  var m = /\+(\d+)/.exec(name);
  return m ? parseInt(m[1], 10) : 0;
}
function parseEqItemLevel(item, tip) {
  tip = tip || parseTip(item && item.Tooltip);
  var blob = "";
  if (tip) {
    try { blob = JSON.stringify(tip); } catch (e) { blob = ""; }
  }
  blob += " " + String((item && item.Tooltip) || "");
  // 아이템 레벨만 (품질·티어 숫자와 구분)
  var m = /아이템\s*레벨\s*([0-9]{3,4}(?:\.[0-9]+)?)/.exec(blob.replace(/<[^>]+>/g, " "));
  if (m) return Math.floor(parseFloat(m[1]));
  if (tip) {
    for (var k of Object.keys(tip)) {
      var v = tip[k];
      if (v && v.type === "ItemTitle" && v.value) {
        var l2 = String(v.value.leftStr2 || "").replace(/<[^>]+>/g, " ");
        var m2 = /(?:레벨|Lv\.?)\s*([0-9]{3,4})/.exec(l2);
        if (m2) return parseInt(m2[1], 10);
        // leftStr2 가 순수 큰 숫자인 경우만
        var m3 = /^\s*([0-9]{3,4}(?:\.[0-9]+)?)\s*$/.exec(l2);
        if (m3) return Math.floor(parseFloat(m3[1]));
      }
    }
  }
  return 0;
}
function parseEqTier(item, tip) {
  tip = tip || parseTip(item && item.Tooltip);
  var blob = "";
  if (tip) {
    for (var k of Object.keys(tip)) {
      var v = tip[k];
      if (v && v.type === "ItemTitle" && v.value) blob += " " + (v.value.leftStr0 || "") + " " + (v.value.leftStr2 || "");
    }
  }
  blob += " " + String((item && item.Tooltip) || "") + " " + String((item && item.Name) || "");
  var m = /티어\s*([0-9])/.exec(blob);
  if (m) return parseInt(m[1], 10);
  // 고대/유물 4티어 추정 (현재 엔드)
  if ((item && item.Grade) === "고대" || (item && item.Grade) === "유물") return 4;
  if ((item && item.Grade) === "전설") return 3;
  return 0;
}
function slotDisplayName(type) {
  var map = {
    "투구": "투구", "어깨": "견갑", "상의": "상의", "하의": "하의", "장갑": "장갑",
    "무기": "무기", "완갑": "완갑", "보주": "보주",
    "목걸이": "목걸이", "귀걸이": "귀걸이", "반지": "반지",
    "어빌리티 스톤": "스톤", "팔찌": "팔찌"
  };
  return map[type] || type || "";
}
function buildInfoSymRow(item, tip, g) {
  tip = tip || parseTip(item && item.Tooltip);
  g = g || gradeStyle(item.Grade);
  var row = document.createElement("div");
  row.className = "info-sym";
  row.style.cssText = "display:flex;flex-wrap:wrap;align-items:center;gap:3px;";
  if (item.Grade) row.appendChild(infoBdg(item.Grade, g.c));
  var il = parseEqItemLevel(item, tip);
  if (il > 0) row.appendChild(infoBdg(String(il), g.c));
  var tier = parseEqTier(item, tip);
  if (tier > 0) row.appendChild(infoBdg(tier + "티어", "#9aa3b5"));
  var up = parseEqUpgrade(item);
  if (up > 0 && /무기|투구|어깨|상의|하의|장갑|완갑/.test(item.Type || "")) {
    // 강화는 이름에 이미 +N 이 있으므로 심볼에는 등급·레벨·티어 우선
  }
  return row;
}

function renderGear(list, avatarList) {
  var eqList = $("eqList"), accList = $("accList");
  if (!eqList || !accList) return;
  eqList.innerHTML = ""; accList.innerHTML = "";
  var armors = list.filter(function(x) { return ARMOR.indexOf(x.Type) >= 0; }).sort(function(a, b) { return ORDER.indexOf(a.Type) - ORDER.indexOf(b.Type); });
  var extras = list.filter(function(x) { return ARMOR_EXTRA.indexOf(x.Type) >= 0; }).sort(function(a, b) { return ARMOR_EXTRA.indexOf(a.Type) - ARMOR_EXTRA.indexOf(b.Type); });
  var eqAll = armors.concat(extras);
  var accs = list.filter(function(x) { return ACC.indexOf(x.Type) >= 0; });

  // 고정 슬롯 순서대로 배치 (장착 아이템이 있으면 그 자리에, 없으면 빈 슬롯)
  function arrangeBySlots(equipped, slotOrder) {
    var pool = equipped.slice();
    var seen = {};
    var out = [];
    for (var i = 0; i < slotOrder.length; i++) {
      var t = slotOrder[i];
      var nth = seen[t] || 0;
      seen[t] = nth + 1;
      var idx = -1;
      for (var k = 0; k < pool.length; k++) { if (pool[k].Type === t) { idx = k; break; } }
      if (idx >= 0) out.push(pool.splice(idx, 1)[0]);
      else out.push({ Type: t, Name: "", Icon: "", Grade: "", Tooltip: "", SlotIdx: nth });
    }
    return out.concat(pool); // 정의되지 않은 타입은 뒤에 그대로
  }
  var allSlots = ["투구", "어깨", "상의", "하의", "장갑", "무기", "완갑", "보주"];
  eqAll = arrangeBySlots(eqAll, allSlots);
  var accSlots = ["목걸이", "귀걸이", "귀걸이", "반지", "반지", "어빌리티 스톤", "팔찌"];
  accs = arrangeBySlots(accs, accSlots);

  // 특수 장비(나침반/부적/문장): 보주 행 오른쪽에 구분선과 함께 표시
  function makeSpDivider() {
    var dv = document.createElement("span");
    dv.className = "sp-divider";
    return dv;
  }
  function buildSpecialBlock() {
    var box = document.createElement("div");
    box.className = "sp-inline";
    var specials = list.filter(function(x) { return SPECIAL_EQ.indexOf(x.Type) >= 0; });
    var lab = document.createElement("span");
    lab.className = "sp-label";
    lab.textContent = "특수 장비";
    box.appendChild(lab);
    for (var t = 0; t < SPECIAL_EQ.length; t++) {
      var item = specials.find(function(s) { return s.Type === SPECIAL_EQ[t]; });
      if (item) {
        var img = document.createElement("img");
        img.className = "sp-icon";
        img.src = item.Icon || "";
        img.alt = item.Name || SPECIAL_EQ[t];
        img.loading = "lazy";
        var gs = gradeStyle(item.Grade);
        img.style.borderColor = gs.c + "55";
        img.style.background = ancientIconBg(item.Grade, gs.bg);
        bindTip(img, buildTipHtml(item.Tooltip, item.Name));
        box.appendChild(img);
      } else {
        var empty = document.createElement("div");
        empty.className = "sp-empty";
        empty.textContent = "·";
        box.appendChild(empty);
      }
    }
    return box;
  }

  // 장비 행 우측 아바타: 전설 우선, 없으면 영웅 (투구/상의/하의/무기)
  var avatars = avatarList || [];
  function pickAvatarForEq(eqType) {
    var typeMap = { "투구": ["머리 아바타", "머리"], "상의": ["상의 아바타", "상의"], "하의": ["하의 아바타", "하의"], "무기": ["무기 아바타", "무기"] };
    var keys = typeMap[eqType];
    if (!keys) return null;
    function match(a, grade) {
      if (!a || a.Grade !== grade) return false;
      var t = a.Type || "";
      return keys.some(function (k) { return t === k || t.indexOf(k) >= 0; });
    }
    for (var gi = 0; gi < avatars.length; gi++) if (match(avatars[gi], "전설")) return avatars[gi];
    for (var gi2 = 0; gi2 < avatars.length; gi2++) if (match(avatars[gi2], "영웅")) return avatars[gi2];
    return null;
  }
  function avatarOptText(av) {
    if (!av || !av.Tooltip) return "";
    var tip = parseTip(av.Tooltip);
    if (!tip) return "";
    for (var k of Object.keys(tip)) {
      var v = tip[k];
      if (v && v.type === "ItemPartBox" && v.value) {
        var body = strip(v.value.Element_001 || "");
        if (/\+/.test(body)) return body.replace(/\s+/g, " ");
      }
    }
    return "";
  }
  function makeEqAvatarChip(av) {
    if (!av) return null;
    var g = gradeStyle(av.Grade);
    var chip = document.createElement("div");
    chip.className = "eq-av-chip";
    chip.style.cssText = "display:flex;flex-direction:row;align-items:center;align-self:center;gap:8px;flex-shrink:0;margin-left:auto;margin-right:6px;flex-wrap:nowrap;position:relative;top:6px;";
    var img = document.createElement("img");
    img.src = av.Icon || ""; img.alt = ""; img.loading = "lazy";
    img.width = 48; img.height = 48;
    img.style.cssText = "width:48px!important;height:48px!important;min-width:48px;min-height:48px;max-width:48px;max-height:48px;object-fit:contain;border-radius:9px;border:1px solid " + (g.c || "#fff") + "66;background:" + (g.bg || "#151922") + ";display:block;box-sizing:border-box;flex:0 0 48px;";
    var lab = document.createElement("span");
    lab.className = "eq-av-lab";
    lab.style.cssText = "color:" + g.c + ";font-size:11px;font-weight:800;white-space:nowrap;line-height:1.2;flex:0 0 auto;";
    lab.textContent = avatarOptText(av) || (av.Grade || "");
    chip.append(img, lab);
    bindTip(chip, buildTipHtml(av.Tooltip, av.Name));
    return chip;
  }

  for (var i = 0; i < eqAll.length; i++) {
    var eq = eqAll[i];
    if (!eq.Icon) {
      var emptyRow = document.createElement("div");
      emptyRow.className = "item-row";
      var emptyWrap = document.createElement("div");
      emptyWrap.className = "item-ic-wrap";
      emptyWrap.style.position = "relative";
      emptyWrap.style.lineHeight = "0";
      emptyWrap.appendChild(makeEmptySlotIcon(eq.Type, 0));
      var emptyMid = document.createElement("div");
      emptyMid.className = "item-mid";
      emptyMid.style.marginLeft = "8px";
      var emptyNm = document.createElement("div");
      emptyNm.className = "item-nm";
      emptyNm.style.color = "var(--muted-2)";
      emptyNm.textContent = "미장착";
      var emptySb = document.createElement("div");
      emptySb.className = "item-sb";
      emptySb.textContent = eq.Type;
      emptyMid.append(emptyNm, emptySb);
      emptyRow.append(emptyWrap, emptyMid);
      if (eq.Type === "보주") emptyRow.append(makeSpDivider(), buildSpecialBlock());
      eqList.appendChild(emptyRow);
      continue;
    }
    var tip = parseTip(eq.Tooltip);
    var qv = tipQuality(tip);
    var g = gradeStyle(eq.Grade);
    var row = document.createElement("div");
    row.className = "item-row";
    var hasBorder = BORDER_TYPES.has(eq.Type);
    if (eq.Type === "완갑") {
      var cleanName = String(eq.Name || "").replace(/<[^>]+>/g, "");
      var upgradeMatch = cleanName.match(/\+(\d+)/);
      var level = upgradeMatch ? parseInt(upgradeMatch[1], 10) : 0;
      if (level < 20) hasBorder = false;
    }
    var iconWrap = makeIconWithQuality(eq.Icon, qv, ancientIconBg(eq.Grade, g.bg), g.c + "44", hasBorder);
    var mid = document.createElement("div"); mid.className = "item-mid eq-mid";
    mid.style.cssText = "margin-left:10px;display:flex;flex-direction:column;justify-content:center;align-self:center;gap:7px;";
    var nm = document.createElement("div");
    nm.className = "item-nm";
    nm.style.color = g.c;
    var upN = parseEqUpgrade(eq);
    var slotNm = slotDisplayName(eq.Type) || eq.Type;
    nm.textContent = (upN > 0 ? ("+" + upN + " " + slotNm) : slotNm);
    var sym = buildInfoSymRow(eq, tip, g);
    mid.append(nm, sym);
    var orbMeta = null, nir = null;
    if (eq.Type === "보주") {
      nir = parseOrbNirvana(tip, eq.Tooltip);
      if (nir) {
        orbMeta = document.createElement("div");
        orbMeta.className = "orb-meta";
        orbMeta.textContent = "시즌" + nir.season + ": " + formatNirvana(nir.value);
      }
    }
    if (eq.Type === "보주") {
      if (nir) {
        iconWrap.style.position = "relative";
        var seasonTag = document.createElement("span");
        seasonTag.className = "orb-season";
        seasonTag.textContent = "시즌 " + nir.season;
        iconWrap.appendChild(seasonTag);
      }
      row.append(iconWrap, mid);
    } else {
      row.append(iconWrap, mid);
    }
    if (eq.Type === "보주") {
      row.append(makeSpDivider(), buildSpecialBlock());
      var orbTip = buildTipHtml(eq.Tooltip, eq.Name);
      bindTip(iconWrap, orbTip); bindTip(mid, orbTip);
    } else {
      var avChip = makeEqAvatarChip(pickAvatarForEq(eq.Type));
      if (avChip) row.appendChild(avChip);
      bindTip(row, buildTipHtml(eq.Tooltip, eq.Name));
    }
    eqList.appendChild(row);
  }

  var spEl = $("specialEq");
  if (spEl) { spEl.innerHTML = ""; spEl.style.display = "none"; }

  for (var j = 0; j < accs.length; j++) {
    var eq2 = accs[j];
    var tip2 = parseTip(eq2.Tooltip);
    var qv2 = tipQuality(tip2);
    var parts = tipParts(tip2);
    var g2 = gradeStyle(eq2.Grade);
    var row2 = document.createElement("div");
    row2.className = "item-row";

    var accBorderImg = "";
    if (eq2.Type === "팔찌") {
      accBorderImg = "https://cdn-lostark.game.onstove.com/2018/obt/assets/images/common/game/bg_equipment_arkpassive3.png";
    } else if (eq2.Type === "목걸이" || eq2.Type === "귀걸이" || eq2.Type === "반지" || eq2.Type === "어빌리티 스톤") {
      accBorderImg = "https://cdn-lostark.game.onstove.com/2018/obt/assets/images/common/game/bg_equipment_arkpassive2.png";
    }

    if (!eq2.Icon) {
      var emptyRow2 = document.createElement("div");
      emptyRow2.className = "item-row";
      var emptyWrap2 = document.createElement("div");
      emptyWrap2.className = "item-ic-wrap";
      emptyWrap2.style.position = "relative";
      emptyWrap2.style.lineHeight = "0";
      emptyWrap2.appendChild(makeEmptySlotIcon(eq2.Type, eq2.SlotIdx || 0));
      var emptyMid2 = document.createElement("div");
      emptyMid2.className = "item-mid";
      emptyMid2.style.marginLeft = "19px";
      var emptyNm2 = document.createElement("div");
      emptyNm2.className = "item-nm";
      emptyNm2.style.color = "var(--muted-2)";
      emptyNm2.textContent = "미장착";
      emptyMid2.appendChild(emptyNm2);
      emptyRow2.append(emptyWrap2, emptyMid2);
      accList.appendChild(emptyRow2);
      continue;
    }

    var iconWrap2 = makeIconWithQuality(eq2.Icon, qv2, ancientIconBg(eq2.Grade, g2.bg), g2.c + "44", false, accBorderImg);
    var mid2 = document.createElement("div"); mid2.className = "item-mid";
    mid2.style.marginLeft = "10px";
    var opts = document.createElement("div"); opts.className = "item-opts";

    if (eq2.Type === "팔찌") {
      var br = parts.find(function(p) { return /팔찌\s*효과/.test(p.title); });
      opts.innerHTML = br ? formatBraceletOpts(br.body, eq2.Grade) : (eq2.Name || "팔찌");
      opts.style.paddingLeft = "12px";

      var bag = sumGearStats(window.__fullData ? (window.__fullData.ArmoryEquipment || []) : []);
      var engBag = sumEngraveEffects(window.__fullData ? window.__fullData.ArmoryEngraving : null);
      var finalCritRate = window.__realCritRate || 75;
      var finalCritDmg = window.__realCritDmg || (200 + (bag.critDmg || 0) + (engBag.critDmg || 0));

      var braceletEff = calcBraceletEfficiency(eq2, {
        critRate: finalCritRate,
        critDmg: finalCritDmg,
        weaponAtk: bag.weaponAtk || 265000,
        mainStat: bag.mainStat || 500000,
        extraDmg: bag.extraDmg || 39.5
      });

      if (window.braceletApplySpeed) braceletEff = window.braceletApplySpeed(eq2, braceletEff);
      if (braceletEff && braceletEff.totalEff > 0) {
        var effVal = braceletEff.totalEff;
        var effColor = "#ffffff";
        var effGlow = "rgba(255,255,255,0.08)";
        if (effVal >= 17) { effColor = "#FFD200"; effGlow = "rgba(255,210,0,0.25)"; }
        else if (effVal >= 14) { effColor = "#A235FF"; effGlow = "rgba(162,53,255,0.25)"; }
        else if (effVal >= 11) { effColor = "#00B5FF"; effGlow = "rgba(0,181,255,0.25)"; }
        else if (effVal >= 8) { effColor = "#8DF901"; effGlow = "rgba(141,249,1,0.25)"; }

        iconWrap2.style.display = "flex";
        iconWrap2.style.flexDirection = "column";
        iconWrap2.style.alignItems = "center";
        iconWrap2.style.overflow = "visible";
        iconWrap2.style.width = "auto";

        var effBadge = document.createElement("div");
        effBadge.className = "bracelet-eff-badge";
        effBadge.style.cssText = "display:inline-block;width:fit-content;margin:6px auto 0 auto;padding:3px 8px;background:" + effGlow + ";color:#ffffff;font-size:12px;font-weight:800;text-align:center;border-radius:4px;line-height:1.3;box-shadow:0 1px 4px rgba(0,0,0,.4);border:1px solid " + effColor + "80;cursor:help;letter-spacing:-0.2px;white-space:nowrap;";
        effBadge.textContent = effVal.toFixed(2) + "%";

        var tooltipHtml = '<div class="tip-hd beff-hd"><span class="beff-t">팔찌 옵션별 효율</span><span class="beff-sum" style="color:' + effColor + '">합계 ' + effVal.toFixed(2) + '%</span></div><div class="tip-bd beff-bd">';
        for (var r = 0; r < braceletEff.rows.length; r++) {
          tooltipHtml += '<div class="beff-row"><span class="beff-n">' + window.brColorize(braceletEff.rows[r].name, eq2) + '</span><b class="beff-v">+' + braceletEff.rows[r].pct.toFixed(2) + '%</b></div>';
        }
        tooltipHtml += '</div>';
        bindTip(effBadge, tooltipHtml);

        effBadge.addEventListener("mouseenter", function() {
          var t = document.getElementById("loa-tip");
          if (t) { t.style.setProperty("min-width", "320px", "important"); t.style.setProperty("max-width", "440px", "important"); }
        });
        effBadge.addEventListener("mouseleave", function() {
          var t = document.getElementById("loa-tip");
          if (t) { t.style.removeProperty("min-width"); t.style.removeProperty("max-width"); }
        });
        iconWrap2.appendChild(effBadge);
      }
    } else if (eq2.Type === "어빌리티 스톤") {
      var title = document.createElement("div");
      title.className = "item-nm";
      title.style.color = g2.c;
      title.textContent = eq2.Name || "어빌리티 스톤";
      var engs = parseStoneEngraves(tip2).filter(function(en) { return !en.bonus; });
      if (!engs.length) {
        var blob = typeof eq2.Tooltip === "string" ? eq2.Tooltip : JSON.stringify(tip2 || {});
        var re = /\[([^\]]+)\][\s\S]*?Lv\.?\s*(\d+)/gi;
        var m; var seen = new Set();
        while ((m = re.exec(blob))) {
          var name = strip(m[1]);
          if (!name || seen.has(name)) continue;
          seen.add(name);
          var neg = /감소|FE2E2E/.test(m[0]);
          engs.push({ name: name, lv: parseInt(m[2], 10), neg: neg, bonus: false });
        }
      }
      var line = document.createElement("div");
      line.className = "stone-compact";
      for (var ei = 0; ei < engs.length; ei++) {
        var en = engs[ei];
        var span = document.createElement("span");
        span.className = en.neg ? "sc-neg" : "sc-pos";
        span.innerHTML = en.name + " <b>" + (en.lv != null ? en.lv : "") + "</b>";
        line.appendChild(span);
      }
      opts.appendChild(title);
      if (engs.length) opts.appendChild(line);
      var posSum = engs.filter(function(en) { return !en.neg; }).reduce(function(s, en) { return s + (en.lv || 0); }, 0);
      var allEngs = parseStoneEngraves(tip2);
      var bonusFromTip = allEngs.find(function(en) { return en.bonus; });
      if (posSum >= 5 || bonusFromTip) {
        var bonus = document.createElement("div");
        bonus.className = "stone-bonus";
        bonus.textContent = (bonusFromTip && bonusFromTip.name) ? bonusFromTip.name : "공격력 +1.5%";
        opts.appendChild(bonus);
      }
    } else {
      var polish = parts.find(function(p) { return /연마|추가 효과/.test(p.title); });
      opts.innerHTML = polish ? formatAccOpts(polish.body) : formatPlainLines(((parts.find(function(p) { return /기본/.test(p.title); })) || {}).body || eq2.Name || eq2.Type);
    }
    mid2.appendChild(opts);
    row2.append(iconWrap2, mid2);
    bindTip(row2, buildTipHtml(eq2.Tooltip, eq2.Name));
    accList.appendChild(row2);
  }
}

// ===== 악세사리(목걸이·귀걸이·반지) 연마 효과 효율 =====
// 팔찌 효율(calcBraceletEfficiency)과 같은 방식: 옵션 하나하나가 피해를 몇 % 올리는지 계산해 곱한다.
//  · 추가 피해: 기존 추가 피해 합과의 상대 합연산 / 적에게 주는 피해: 그대로 / 치적·치피: 현재 치명 스탯 기준
//  · 무기 공격력(정수·%): √ 공식 / 공격력(정수·%): 기준 연마 효과 화면에 맞춘 보정
//  · 서폿: 아군 공격력 강화(=아공강)·아군 피해량 강화(=아피강)는 팔찌와 같은 서폿 모델, 낙인력은 기본 10% × (1+낙인력 합) 100% 유지로 계산, 무기 공격력은 공증(순수 공격력 기반)으로 환산
// 악세사리 연마 옵션 상/중/하 색 (기존 장비 칸 등급색과 동일(상 주황 / 중 보라 / 하 파랑))
var ACC_GRADE_COLOR = [getGradeColorClass("상").color, getGradeColorClass("중").color, getGradeColorClass("하").color];
function accOptGradeColor(name, v, isPct) {
  var T = null;
  if (/낙인력/.test(name)) T = [8, 4.8, 2.15];
  else if (/게이지\s*획득량/.test(name)) T = [6, 3.6, 1.6];
  else if (/아군.*공격력/.test(name)) T = [5, 3, 1.35];
  else if (/아군.*피해량/.test(name)) T = [7.5, 4.5, 2];
  else if (/무기\s*공격력/.test(name)) T = isPct ? [3, 1.8, 0.8] : [960, 480, 195];
  else if (/^공격력$/.test(name)) T = isPct ? [1.55, 0.95, 0.4] : [390, 195, 80];
  else if (/추가\s*피해/.test(name)) T = [2.6, 1.6, 0.7];
  else if (/적에게\s*주는\s*피해/.test(name)) T = [2, 1.2, 0.55];
  else if (/치명타\s*적중/.test(name)) T = [1.55, 0.95, 0.4];
  else if (/치명타\s*피해/.test(name)) T = [4, 2.4, 1.1];
  if (!T) return "";
  return v >= T[0] * 0.995 ? ACC_GRADE_COLOR[0] : (v >= T[1] * 0.995 ? ACC_GRADE_COLOR[1] : ACC_GRADE_COLOR[2]);
}

function accCharStats() {
  var fd = window.__fullData || {};
  var bag = sumGearStats(fd.ArmoryEquipment || []);
  var engBag = sumEngraveEffects(fd.ArmoryEngraving);
  return {
    critRate: window.__realCritRate || 75,
    critDmg: window.__realCritDmg || (200 + (bag.critDmg || 0) + (engBag.critDmg || 0)),
    weaponAtk: bag.weaponAtk || 265000,
    mainStat: bag.mainStat || 500000,
    extraDmg: bag.extraDmg || 39.5
  };
}

function calcAccessoryEfficiency(eq, cs) {
  if (!eq || !/목걸이|귀걸이|반지/.test(eq.Type || "")) return null;
  var tip = parseTip(eq.Tooltip);
  if (!tip) return null;
  var polish = tipParts(tip).find(function (p) { return /연마|추가 효과/.test(p.title); });
  if (!polish || !polish.body) return null;
  cs = cs || accCharStats();
  var isSup = typeof checkIsSupportMode === "function" ? checkIsSupportMode(window.__fullData, window.__charClass || "") : false;
  var critRate = (cs.critRate || 75), critDmg = (cs.critDmg || 200);   // % 단위 (100% 초과 = 다중 치명타, 뭉가 시 80% 제한 + 진피 전환은 calcCritAvgMul 이 처리)
  var W = (cs.weaponAtk && cs.weaponAtk > 50000) ? cs.weaponAtk : 265000;
  var S = (cs.mainStat && cs.mainStat > 10000) ? cs.mainStat : 500000;
  var baseED = cs.extraDmg || 39.5;
  var hasSup = typeof calcSupBraceletEff === "function" && typeof SUP_BR !== "undefined";
  var rows = [], prod = 1, supA = 0, supLn = 0, supBr = 0, supGg = 0;
  // 서폿: 공증 = 순수 공격력 × 22% × (1 + 공증 합) → 무기 공격력이 오르면 순수 공격력(√)이 올라 공증이 비례 증가,
  //       낙인 = 10% × (1 + 낙인력 합) 은 100% 유지로 계산. (공격력 %/정수는 공증에 안 들어가므로 제외)
  var sctx = (isSup && typeof window.__supCtx === "function") ? window.__supCtx() : null;
  var sAsum = sctx ? sctx.aSum : 80, sBsum = sctx ? sctx.bSum : null, sBB = sctx ? sctx.baseBrand : 10;
  function brandF(b) { return 1 + sBB * (1 + b / 100) / 100; }

  polish.body.split(/<br\s*\/?>/i).forEach(function (raw) {
    var clean = String(raw || "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
    var m = clean.match(/^(.+?)\s*\+\s*([0-9.,]+)\s*(%?)/);
    if (!m) return;
    var name = m[1].trim(), v = parseFloat(m[2].replace(/,/g, "")), isPct = m[3] === "%";
    if (!(v > 0)) return;
    var label = name + " +" + m[2] + (isPct ? "%" : ""), pct = null;

    if (isSup) {
      if (/아군.*공격력/.test(name) && hasSup) { supA += v; pct = calcSupBraceletEff(v, 0, 0, 0); }
      else if (/아군.*피해량/.test(name) && hasSup) { supLn += SUP_BR.K_DMG * v; pct = calcSupBraceletEff(0, SUP_BR.K_DMG * v, 0, 0); }
      else if (/낙인력/.test(name)) {
        supBr += v;
        pct = sBsum == null ? null : (brandF(sBsum) / brandF(Math.max(sBsum - v, 0)) - 1) * 100;
      }
      else if (/게이지\s*획득량/.test(name)) {
        // 아덴 게이지 획득량: 6% ≈ 0.425% (참고 글 0.40~0.45%, 각성기 미적용 등 가동률 반영) → 1%당 0.0708%
        supGg += v; pct = v * 0.425 / 6;
      }
      else if (/무기\s*공격력/.test(name) && hasSup) {
        var rW = isPct ? Math.sqrt(1 + v / 100 / 1.065) - 1 : Math.sqrt((W + v) / W) - 1;   // 순수 공격력 증가율
        var eqA = rW * (100 + sAsum);                                                       // 공증 합으로 환산
        supA += eqA; pct = calcSupBraceletEff(eqA, 0, 0, 0);
      }
      else return;
    } else if (/추가\s*피해/.test(name)) pct = ((100 + baseED + v) / (100 + baseED) - 1) * 100;
    else if (/적에게\s*주는\s*피해/.test(name)) pct = v;
    else if (/무기\s*공격력/.test(name)) pct = isPct ? (Math.sqrt(1 + v / 100 / 1.065) - 1) * 100 : (Math.sqrt((W + v) / W) - 1) * 100;   // 무기 공격력 +3% → 1.40%
    else if (/^공격력$/.test(name)) pct = isPct ? v / 1.107 : v / 200000 * 100;   // 기준 연마 효과 화면: 공격력 +1.55% → 1.40%, +80 → 0.04%
    else if (/치명타\s*적중/.test(name)) {
      pct = (calcCritAvgMul(critRate + v, critDmg) / calcCritAvgMul(critRate, critDmg) - 1) * 100;
    } else if (/치명타\s*피해/.test(name)) {
      pct = (calcCritAvgMul(critRate, critDmg + v) / calcCritAvgMul(critRate, critDmg) - 1) * 100;
    } else return;

    if (pct != null && pct > 0 && !isSup) prod *= 1 + pct / 100;
    rows.push({ name: label, pct: pct, optName: name, optVal: "+" + m[2] + (isPct ? "%" : ""), color: accOptGradeColor(name, v, isPct) });
  });
  if (!rows.length) return null;
  var supEff = (isSup && hasSup && (supA || supLn)) ? calcSupBraceletEff(supA, supLn, 0, 0) : 0;
  var brMul = (isSup && supBr && sBsum != null) ? brandF(sBsum) / brandF(Math.max(sBsum - supBr, 0)) : 1;
  brMul *= 1 + supGg * 0.425 / 6 / 100;
  return { totalEff: ((1 + supEff / 100) * brMul * prod - 1) * 100, rows: rows, isSupport: isSup, supA: supA, supLn: supLn, supBr: supBr, supGg: supGg };
}

function attachAccEffBadge(iconWrap, eff, eq) {
  if (!eff || !(eff.totalEff > 0)) return;
  var v = eff.totalEff, col = "#ffffff", glow = "rgba(255,255,255,0.08)";
  if (v >= 5) { col = "#FFD200"; glow = "rgba(255,210,0,0.25)"; }
  else if (v >= 4) { col = "#A235FF"; glow = "rgba(162,53,255,0.25)"; }
  else if (v >= 3) { col = "#00B5FF"; glow = "rgba(0,181,255,0.25)"; }
  else if (v >= 2) { col = "#8DF901"; glow = "rgba(141,249,1,0.25)"; }
  iconWrap.style.display = "flex";
  iconWrap.style.flexDirection = "column";
  iconWrap.style.alignItems = "center";
  iconWrap.style.overflow = "visible";
  iconWrap.style.width = "auto";
  var b = document.createElement("div");
  b.className = "bracelet-eff-badge";
  b.style.cssText = "display:inline-block;width:fit-content;margin:6px auto 0 auto;padding:3px 8px;background:" + glow + ";color:#ffffff;font-size:12px;font-weight:800;text-align:center;border-radius:4px;line-height:1.3;box-shadow:0 1px 4px rgba(0,0,0,.4);border:1px solid " + col + "80;cursor:help;letter-spacing:-0.2px;white-space:nowrap;";
  b.textContent = v.toFixed(2) + "%";
  var html = '<div class="tip-hd beff-hd"><span class="beff-t">' + (eq.Type || "악세사리") + ' 옵션별 효율</span><span class="beff-sum" style="color:' + col + '">합계 ' + v.toFixed(2) + '%</span></div><div class="tip-bd beff-bd">';
  eff.rows.forEach(function (r) {
    html += '<div class="beff-row"><span class="beff-n">' + r.name + '</span><b class="beff-v">' + (r.pct == null ? "계산 불가" : "+" + r.pct.toFixed(2) + "%") + '</b></div>';
  });
  html += '</div>';
  bindTip(b, html);
  iconWrap.appendChild(b);
}

function renderAvatars(list) {
  var el = $("avList"); if (!el) return;
  el.innerHTML = "";
  if (!list || !list.length) { el.innerHTML = '<div style="color:var(--muted);font-size:12px">아바타 없음</div>'; return; }
  var order = [
    { key: "머리", types: ["머리 아바타"] },
    { key: "얼굴1", types: ["얼굴1 아바타"] },
    { key: "얼굴2", types: ["얼굴2 아바타"] },
    { key: "상의", types: ["상의 아바타"] },
    { key: "하의", types: ["하의 아바타"] },
    { key: "무기", types: ["무기 아바타"] },
    { key: "이동효과", types: ["이동 효과", "이동효과"] }
  ];
  function pick(types, grade) {
    return list.find(function(a) {
      var t = a.Type || "";
      if (a.Grade !== grade) return false;
      return types.some(function(k) { return t === k || t.indexOf(k) >= 0; });
    }) || null;
  }
  function optText(av) {
    if (!av || !av.Tooltip) return "";
    var tip = parseTip(av.Tooltip);
    if (!tip) return "";
    for (var k of Object.keys(tip)) {
      var v = tip[k];
      if (v && v.type === "ItemPartBox" && v.value) {
        var body = strip(v.value.Element_001 || "");
        if (/\+/.test(body)) return body.replace(/\s+/g, " ");
      }
    }
    return "";
  }
  function fillSlot(parent, av) {
    if (!av) {
      parent.innerHTML = '<div class="sp-empty" style="width:36px;height:36px">·</div><div class="meta"><div class="nm" style="color:var(--muted-2)">미착용</div></div>';
      return;
    }
    var g = gradeStyle(av.Grade);
    var img = document.createElement("img");
    img.src = av.Icon || ""; img.alt = ""; img.loading = "lazy";
    img.style.background = g.bg; img.style.borderColor = g.c + "55";
    var meta = document.createElement("div"); meta.className = "meta";
    var opt = document.createElement("div"); opt.className = "opt";
    opt.style.color = g.c;
    opt.textContent = optText(av) || (av.Grade || "");
    meta.append(opt);
    parent.append(img, meta);
    bindTip(parent, buildTipHtml(av.Tooltip, av.Name));
  }
  for (var i = 0; i < order.length; i++) {
    var slot = order[i];
    var row = document.createElement("div");
    row.className = "av-row";
    var left = document.createElement("div"); left.className = "av-slot";
    var right = document.createElement("div"); right.className = "av-slot";
    fillSlot(left, pick(slot.types, "전설"));
    fillSlot(right, pick(slot.types, "영웅"));
    row.append(left, right);
    var badge = document.createElement("div");
    badge.style.cssText = "font-size:10px;font-weight:800;color:var(--muted);width:28px;flex-shrink:0;";
    badge.textContent = slot.key;
    left.prepend(badge);
    el.appendChild(row);
  }
}

// 보석 계열명 → 해당 슬롯의 스킬들 (기본 + 변신 스킬은 보석을 공유)
// 왼쪽: 보석 툴팁에 나오는 이름 / 오른쪽: 실제 스킬 이름들
var GEM_SKILL_FAMILIES = {
  "리벤지 블로우 계열": ["리벤지 블로우", "리벤지 스피어"],
  "스피닝 플레임 계열": ["스피닝 플레임", "아바돈 플레임"],
  "윙 스팅어 계열": ["윙 스팅어", "윙 래시"],
  "블레이즈 스윕 계열": ["블레이즈 스윕", "블레이즈 플래시"],
  "렌딩 피니셔 계열": ["렌딩 피니셔", "익스플로전 피니셔"]
};
function gemNorm(n) { return String(n == null ? "" : n).replace(/\s+/g, ""); }
// 정규화된 이름(계열명, 각 스킬명) → 스킬 이름 배열
var GEM_FAMILY_INDEX = (function () {
  var idx = {};
  Object.keys(GEM_SKILL_FAMILIES).forEach(function (label) {
    var members = GEM_SKILL_FAMILIES[label] || [];
    var group = members.slice();
    idx[gemNorm(label)] = group;
    members.forEach(function (m) { idx[gemNorm(m)] = group; });
  });
  return idx;
})();

// 스킬 API 목록에 없는 스킬(변신 후 Z 스킬 등)의 아이콘을 직접 지정
// 키: 스킬 이름 (공백 무시), 값: 이미지 경로 또는 URL
var GEM_SKILL_ICON_FALLBACK = {
};
var GEM_SKILL_ICON_FALLBACK_N = (function () {
  var o = {};
  Object.keys(GEM_SKILL_ICON_FALLBACK).forEach(function (k) { o[gemNorm(k)] = GEM_SKILL_ICON_FALLBACK[k]; });
  return o;
})();

function renderGems(gemData, skills) {
  var el = $("gemList"); if (!el) return;
  el.innerHTML = "";
  var gems = gemData ? (gemData.Gems || []) : [];
  var skillIcon = {};
  for (var i = 0; i < (skills || []).length; i++) {
    var s = skills[i];
    if (s.Name && s.Icon) { skillIcon[s.Name] = s.Icon; skillIcon["\u0000" + s.Name.replace(/\s+/g, "")] = s.Icon; }
  }
  // 이름 → 아이콘: 정확히 일치 → 공백 무시 → 계열(기본/변신 스킬) 순으로 탐색
  function findSkillIcon(name) {
    if (!name) return "";
    if (skillIcon[name]) return skillIcon[name];
    var n = gemNorm(name);
    if (skillIcon["\u0000" + n]) return skillIcon["\u0000" + n];
    var group = GEM_FAMILY_INDEX[n];
    if (group) {
      for (var gi = 0; gi < group.length; gi++) {
        var ic = skillIcon[group[gi]] || skillIcon["\u0000" + gemNorm(group[gi])];
        if (ic) return ic;
      }
    }
    return GEM_SKILL_ICON_FALLBACK_N[n] || skillIconByName(name) || "";   // 스킬창에 없는 스킬(아이덴티티)은 보석 효과 목록의 아이콘 사용
  }
  var dmg = [], cool = [];
  for (var j = 0; j < gems.length; j++) {
    if (gemIsCooldown(gems[j])) cool.push(gems[j]); else dmg.push(gems[j]);
  }
  var baseAtkPct = 0;
  for (var k = 0; k < gems.length; k++) {
    var tip = parseTip(gems[k].Tooltip);
    var blob = tip ? JSON.stringify(tip) : "";
    var m = blob.match(/기본 공격력\s*([0-9.]+)\s*%/);
    if (m) baseAtkPct += parseFloat(m[1]) || 0;
  }
  if ($("gemSub")) $("gemSub").textContent = "딜증 " + dmg.length + " · 쿨감 " + cool.length;
  var wrap = document.createElement("div");
  wrap.className = "gem-wrap";
  // 보석 슬롯 고정 배치: 총 11칸, 피해 6 / 쿨감 5 기본 (장착 수가 더 많으면 그쪽 우선)
  var GEM_SLOT_MAX = 11;
  var dmgSlots = 0, coolSlots = 0;
  if (gemData) {
    dmgSlots = Math.max(dmg.length, Math.min(6, GEM_SLOT_MAX - cool.length));
    coolSlots = Math.max(cool.length, GEM_SLOT_MAX - dmgSlots);
  }
  function addGroup(glist, label, cls, slots) {
    if (!glist.length && !slots) return;
    var grp = document.createElement("div");
    grp.className = "gem-group";
    var lab = document.createElement("span");
    lab.className = "gem-group-label " + cls;
    lab.textContent = label;
    grp.appendChild(lab);
    for (var i = 0; i < glist.length; i++) {
      var g = glist[i];
      var gs = gradeStyle(g.Grade);
      var cell = document.createElement("div"); cell.className = "gem";
      cell.style.borderColor = gs.c + "55";
      cell.style.background = gs.bg;
      var sk = parseGemSkillName(g);
      var skIcon = sk && findSkillIcon(sk);
      if (!skIcon && !(window.SPECIAL_SKILL_ICONS && window.SPECIAL_SKILL_ICONS[sk])) {
        console.warn("[gem] 스킬 아이콘 매칭 실패:", strip(g.Name), "| 추출된 스킬명:", sk, "| 스킬 목록에 있음:", (skills || []).some(function (x) { return gemNorm(x.Name) === gemNorm(sk); }));
      }
      if (!skIcon && sk && window.SPECIAL_SKILL_ICONS && window.SPECIAL_SKILL_ICONS[sk]) {
        var special = window.SPECIAL_SKILL_ICONS[sk];
        skIcon = typeof special === "string" ? special : (special[window.__charClass] || "");
      }
      if (skIcon) {
        var simg = document.createElement("img");
        simg.className = "gem-skill"; simg.src = skIcon; simg.alt = sk || ""; simg.loading = "lazy";
        cell.appendChild(simg);
      } else if (g.Icon) {
        var bg = document.createElement("img");
        bg.className = "gem-skill"; bg.src = g.Icon; bg.alt = ""; bg.loading = "lazy";
        cell.appendChild(bg);
      }
      if (g.Icon && skIcon) {
        var badge = document.createElement("img");
        badge.className = "gem-badge g-" + g.Grade; badge.src = g.Icon; badge.alt = ""; badge.loading = "lazy";
        cell.appendChild(badge);
      }
      var lv = document.createElement("span"); lv.className = "lv"; lv.textContent = g.Level != null ? g.Level : "";
      cell.appendChild(lv);
      bindTip(cell, buildTipHtml(g.Tooltip, strip(g.Name)));
      grp.appendChild(cell);
    }
    // 미장착 칸: 보석이 들어갈 자리를 그대로 유지
    for (var e = glist.length; e < slots; e++) {
      var empty = document.createElement("div");
      empty.className = "gem gem-slot-empty";
      empty.textContent = "·";
      grp.appendChild(empty);
    }
    wrap.appendChild(grp);
  }
  addGroup(dmg, "피해", "dmg", dmgSlots);
  addGroup(cool, "쿨감", "cool", coolSlots);
  if (baseAtkPct > 0) {
    var atk = document.createElement("div");
    atk.className = "gem-atk";
    atk.textContent = "기본 공격력 " + baseAtkPct.toFixed(2) + "%";
    wrap.appendChild(atk);
  }
  el.appendChild(wrap);
}

// 카드 등급 → 공식 프레임 스프라이트(img_card_grade.png, 가로 6칸) 인덱스
// 스프라이트 순서: 0 일반(회색) · 1 고급(초록) · 2 희귀(파랑) · 3 영웅(보라) · 4 전설(주황) · 5 (미사용)
var CARD_FRAME_COUNT = 6;
var CARD_GRADE_TIER = {
  "\uC77C\uBC18": 0, // 일반
  "\uACE0\uAE09": 1, // 고급
  "\uD76C\uADC0": 2, // 희귀
  "\uC601\uC6C5": 3, // 영웅
  "\uC804\uC124": 4  // 전설
};
// 카드 등급 → 이름 텍스트 색상 (기존 UI 등급 색상 기준)
var CARD_GRADE_COLOR = {
  "\uC77C\uBC18": "#c9ced8", // 일반
  "\uACE0\uAE09": "#8DF901", // 고급
  "\uD76C\uADC0": "#00B5FF", // 희귀
  "\uC601\uC6C5": "#A235FF", // 영웅
  "\uC804\uC124": "#FE9600"  // 전설
};
var CARD_FRAME_SPRITE = "https://cdn-lostark.game.onstove.com/2018/obt/assets/images/pc/profile/img_card_grade.png";
var CARD_GEM_SPRITE = "https://cdn-lostark.game.onstove.com/2018/obt/assets/images/pc/profile/img_profile_awake.png";
var CARD_GEM_COLS = 5; // 실측: 보석 스프라이트 120px ÷ 5칸(24px)

var CARD_ATTR_ICON = {
  "성": "img/card-icon-light.png",
  "암": "img/card-icon-dark.png",
  "화": "img/card-icon-fire.png",
  "수": "img/card-icon-water.png",
  "토": "img/card-icon-earth.png",
  "뇌": "img/card-icon-lightning.png",
};

// 카드 세트명 → 속성 (딜러용 / 서포터용)
var CARD_SET_ATTR = {
  // 딜러용
  "세상을 구하는 빛": "성",
  "카제로스의 군단장": "암",
  "날랜 뇌전의 숨결": "뇌",
  "굳센 대지의 숨결": "토",
  "거센 파도의 숨결": "수",
  "힘찬 화염의 숨결": "화",
  // 서포터용
  "남겨진 바람의 절벽": "성",
  "신념의 길": "암",
  "몰아치는 뇌전의 가호": "뇌",
  "잠재우는 대지의 가호": "토",
  "노래하는 파도의 가호": "수",
  "피어나는 화염의 가호": "화",
};
function detectCardSetAttr(name) {
  var n = String(name || "").replace(/\s+/g, "");
  var keys = Object.keys(CARD_SET_ATTR);
  for (var i = 0; i < keys.length; i++) {
    if (n.indexOf(keys[i].replace(/\s+/g, "")) >= 0) return CARD_SET_ATTR[keys[i]];
  }
  return "";
}

// 세우라제(세 우마르가 오리라 + 라제니스의 운명) 조합 감지
// 둘 다 장착돼 있을 때만 전용 뱃지를 보여주기 위한 헬퍼
function detectSeUraje(effects, cards) {
  var ori = 0, laje = 0, oriBase = false, lajeBase = false, slots = [];
  (effects || []).forEach(function (eff) {
    var touched = false;
    (eff.Items || []).forEach(function (it) {
      var n = String(it.Name || "");
      var mO = n.match(/\uC138\s*\uC6B0\uB9C8\uB974\uAC00\s*\uC624\uB9AC\uB77C.*?\((\d+)\s*\uAC01\uC131\uD569\uACC4\)/); // 세 우마르가 오리라 (...각성합계)
      var mL = n.match(/\uB77C\uC81C\uB2C8\uC2A4\uC758\s*\uC6B4\uBA85.*?\((\d+)\s*\uAC01\uC131\uD569\uACC4\)/); // 라제니스의 운명 (...각성합계)
      if (mO) { ori = Math.max(ori, parseInt(mO[1], 10)); touched = true; }
      else if (/\uC138\s*\uC6B0\uB9C8\uB974\uAC00\s*\uC624\uB9AC\uB77C/.test(n)) { oriBase = true; touched = true; }
      if (mL) { laje = Math.max(laje, parseInt(mL[1], 10)); touched = true; }
      else if (/\uB77C\uC81C\uB2C8\uC2A4\uC758\s*\uC6B4\uBA85/.test(n)) { lajeBase = true; touched = true; }
    });
    if (touched) slots = slots.concat(eff.CardSlots || []);
  });
  if (!oriBase || !lajeBase) return null; // 둘 다 있어야 세우라제로 인정
  var minSlot = slots.length ? Math.min.apply(null, slots) : null;
  var firstCard = minSlot != null ? (cards || []).filter(function (c) { return c.Slot === minSlot; })[0] : null;
  return { ori: ori, laje: laje, icon: firstCard ? (firstCard.Icon || "") : "" };
}

function renderCards(cardData) {
  var listEl = $("cardList"), titleEl = $("cardTitle"), infoEl = $("cardInfo");
  if (!listEl) return;
  listEl.innerHTML = "";
  if (infoEl) infoEl.innerHTML = "";
  var cards = cardData ? (cardData.Cards || []) : [];
  var effects = cardData ? (cardData.Effects || []) : [];
  var awakeSum = 0;
  for (var i = 0; i < cards.length; i++) awakeSum += (cards[i].AwakeCount || 0);
  var items = [];
  for (var j = 0; j < effects.length; j++) { for (var it of (effects[j].Items || [])) items.push(it); }
  var seuraje = detectSeUraje(effects, cards);
  var setBase = "카드";
  if (items.length) setBase = (items[0].Name || "").replace(/\s*\d*세트.*$/, "").trim() || "카드";
  var setLabel = seuraje ? "\uC138\uC6B0\uB77C\uC81C" : (setBase + (awakeSum ? " " + awakeSum + "각" : ""));
  if (titleEl) titleEl.textContent = "카드";
  var tipBody = items.map(function(it) { return '<div class="tip-line">' + strip(it.Name || "") + ' — ' + strip(it.Description || "") + '</div>'; }).join("");
  var tipHtml = tipBody ? '<div class="tip-hd">' + setLabel + '</div><div class="tip-bd">' + tipBody + '</div>' : "";
  for (var k = 0; k < cards.length; k++) {
    var c = cards[k];
    if (!c.Icon) continue;
    var cell = document.createElement("div");
    cell.className = "card-cell";
    var thumbWrap = document.createElement("div");
    thumbWrap.className = "card-thumb-wrap";

    var img = document.createElement("img");
    img.className = "card-thumb";
    img.src = c.Icon; img.alt = c.Name || ""; img.loading = "lazy";

    var gradeKey = String(c.Grade || "").trim();
    var tierIdx = CARD_GRADE_TIER[gradeKey];
    var frame = document.createElement("div");
    frame.className = "card-frame";
    if (tierIdx != null) {
      frame.style.backgroundImage = "url(" + CARD_FRAME_SPRITE + ")";
      frame.style.backgroundPosition = (tierIdx / (CARD_FRAME_COUNT - 1) * 100) + "% 0%";
    }

    var nameTag = document.createElement("div");
    nameTag.className = "card-name-tag";
    nameTag.textContent = c.Name || "";
    nameTag.style.color = CARD_GRADE_COLOR[gradeKey] || "#eef1f8";

    // 낱개로 자르지 않고, 공식 사이트처럼 "꽉 찬 줄" 이미지를 통째로 쓰고
    // 미달성분만 오른쪽에서 꺼짐(회색) 줄로 덮는 방식 (오벌 장식이 잘리지 않음)
    var gems = document.createElement("div");
    gems.className = "card-gems";
    var total = c.AwakeTotal || 5;
    var on = c.AwakeCount || 0;
    var rowW = 65; // px, thumbWrap 실제 폭(72px) 기준 89.6%
    var rowH = rowW * (36 / 120); // 실측 원본 비율 유지

    var onLayer = document.createElement("div");
    onLayer.className = "gem-row gem-row-on";
    onLayer.style.backgroundImage = "url(" + CARD_GEM_SPRITE + ")";
    onLayer.style.backgroundSize = rowW + "px " + (rowH * 2) + "px";
    onLayer.style.backgroundPosition = "0px " + (-rowH) + "px";
    gems.appendChild(onLayer);

    if (on < total) {
      var offW = rowW * ((total - on) / total);
      var offLayer = document.createElement("div");
      offLayer.className = "gem-row gem-row-off";
      offLayer.style.width = offW + "px";
      offLayer.style.backgroundImage = "url(" + CARD_GEM_SPRITE + ")";
      offLayer.style.backgroundSize = rowW + "px " + (rowH * 2) + "px";
      offLayer.style.backgroundPosition = (-(rowW - offW)) + "px 0px";
      gems.appendChild(offLayer);
    }

    thumbWrap.append(img, frame, nameTag, gems);
    cell.append(thumbWrap);
    bindTip(cell, tipHtml || '<div class="tip-hd">' + (c.Name || "") + '</div>');
    listEl.appendChild(cell);
  }
  if (infoEl) {
    var attrs = ["성", "암", "화", "수", "토", "뇌"];
    var firstIcon = (seuraje && seuraje.icon) || (cards[0] && cards[0].Icon) || "";
    var activeAttr = detectCardSetAttr(setBase);
    // 세트 효과 이름의 "(N각성합계)" 중 가장 높은 단계 = 현재 도달한 각성 단계(12/18/24/30)
    var tier = 0;
    items.forEach(function(it) {
      var m = String(it.Name || "").match(/\((\d+)\s*각/);
      if (m) tier = Math.max(tier, parseInt(m[1], 10));
    });
    var awakeVal = tier || Math.min(awakeSum, 30);
    // 장착 세트의 속성 칸에만 값 표시, 나머지는 "-"
    var tiles = attrs.map(function(a) {
      var icon = CARD_ATTR_ICON[a] || "";
      var isOn = (a === activeAttr);
      var v = isOn ? (awakeVal || "-") : "-";
      return '<div class="ci-tile' + (isOn ? ' on' : ' zero') + '">' +
        (icon ? '<img src="' + icon + '" alt="' + a + '">' : '<span class="ci-tile-dot"></span>') +
        '<span class="ci-tile-val">' + v + '</span>' +
        '<span class="ci-tile-label">' + a + '</span>' +
        '</div>';
    }).join("");
    var fxBody = items.map(function(it) {
      return '<div class="ci-fx-line"><b>' + strip(it.Name || "") + '</b><span>' + strip(it.Description || "") + '</span></div>';
    }).join("");
    var setBadgeHtml = seuraje ? (
      '<div class="ci-set-badge">' +
        '<div class="ci-set-badge-name">\uC138\uC6B0\uB77C\uC81C ' + seuraje.ori + '+' + seuraje.laje + '\uAC01</div>' +
        '<div class="ci-set-badge-sub">\uC138 \uC6B0\uB9C8\uB974\uAC00 \uC624\uB9AC\uB77C ' + seuraje.ori + '\uAC01 \u00B7 \uB77C\uC81C\uB2C8\uC2A4\uC758 \uC6B4\uBA85 ' + seuraje.laje + '\uAC01</div>' +
      '</div>'
    ) : "";
    infoEl.innerHTML =
      '<div class="ci-equip">' +
        (firstIcon ? '<img class="ci-equip-icon" src="' + firstIcon + '" alt="">' : '<div class="ci-equip-icon ci-equip-icon-empty"></div>') +
        '<div class="ci-equip-text">' +
          '<div class="ci-equip-label">장착중인 카드</div>' +
          '<div class="ci-equip-name">' + setLabel + '</div>' +
        '</div>' +
        (fxBody ? '<button type="button" class="ci-fx-btn">카드 효과 ▼</button>' : '') +
      '</div>' +
      (seuraje ? '' : '<div class="ci-stats">' + tiles + '</div>') +
      setBadgeHtml +
      (fxBody ? '<div class="ci-fx-panel" hidden>' + fxBody + '</div>' : '');
    var fxBtn = infoEl.querySelector(".ci-fx-btn");
    var fxPanel = infoEl.querySelector(".ci-fx-panel");
    if (infoEl.__fxOff) document.removeEventListener("click", infoEl.__fxOff);
    if (fxBtn && fxPanel) {
      fxBtn.addEventListener("click", function(e) {
        e.stopPropagation();
        fxPanel.hidden = !fxPanel.hidden;
        fxBtn.textContent = fxPanel.hidden ? "카드 효과 ▼" : "카드 효과 ▲";
      });
      infoEl.__fxOff = function(e) {
        if (!infoEl.contains(e.target)) { fxPanel.hidden = true; fxBtn.textContent = "카드 효과 ▼"; }
      };
      document.addEventListener("click", infoEl.__fxOff);
    }
  }
}

function loadExpedition() {
  var p = window.__fullData ? window.__fullData.ArmoryProfile : null;
  if (!p || !p.CharacterName) return;
  if (window.__expeditionLoadedFor === p.CharacterName) return;
  var groupsEl = $("expGroups");
  if (groupsEl) groupsEl.innerHTML = '<div class="exp-loading">불러오는 중...</div>';
  fetch(PROXY + "/character/" + encodeURIComponent(p.CharacterName) + "/siblings").then(function(res) {
    if (!res.ok) throw new Error("원정대 조회 실패");
    return res.json();
  }).then(function(data) {
    var siblings = Array.isArray(data.Siblings) ? data.Siblings : [];
    window.__expeditionLoadedFor = p.CharacterName;
    renderExpedition(siblings, p);
  }).catch(function() {
    if (groupsEl) groupsEl.innerHTML = '<div class="exp-loading">원정대 정보를 불러오지 못했습니다.</div>';
  });
}

function renderExpedition(siblings, currentProfile) {
  var container = $("expGroups");
  if (!container) return;
  if (!siblings.length) { container.innerHTML = '<div class="exp-loading">원정대 캐릭터가 없습니다.</div>'; return; }
  var groups = new Map();
  siblings.forEach(function(c) {
    var server = c.ServerName || "-";
    if (!groups.has(server)) groups.set(server, []);
    groups.get(server).push(c);
  });
  var lvOf = function(c) { return parseFloat(String(c.ItemAvgLevel || "0").replace(/,/g, "")) || 0; };
  var groupMax = function(list) { return list.reduce(function(m, c) { return Math.max(m, lvOf(c)); }, 0); };
  container.innerHTML = Array.from(groups.entries()).sort(function(x, y) {
    return groupMax(y[1]) - groupMax(x[1]);   // 장비레벨이 가장 높은 캐릭터가 있는 서버를 맨 위로
  }).map(function(entry) {
    var server = entry[0]; var list = entry[1];
    var sorted = list.slice().sort(function(a, b) {
      var av = parseFloat(String(a.ItemAvgLevel || "0").replace(/,/g, "")) || 0;
      var bv = parseFloat(String(b.ItemAvgLevel || "0").replace(/,/g, "")) || 0;
      return bv - av;
    });
    var cards = sorted.map(function(c, ci) {
      var isActive = c.CharacterName === currentProfile.CharacterName;
      var iconFile = JOB_ICON_FILE[c.CharacterClassName];
      var avatarHtml = iconFile ? '<img src="' + JOB_ICON_BASE + iconFile + '" alt="' + (c.CharacterClassName || "") + '">' : (c.CharacterName || "").slice(0, 2);
      return '<div class="exp-card ' + (isActive ? "active" : "") + '" data-name="' + (c.CharacterName || "") + '"><div class="exp-avatar">' + avatarHtml + '</div><div class="exp-info"><div class="exp-lv">Lv.' + (c.CharacterLevel != null ? c.CharacterLevel : "-") + ' ' + (c.CharacterClassName || "") + '</div><div class="exp-nick">' + (c.CharacterName || "-") + '</div><div class="exp-nums"><span class="exp-il">Lv.' + (c.ItemAvgLevel || "-") + '</span></div></div></div>';
    }).map(function(h, ci, arr) { return h + ((ci % 6 === 5 && ci < arr.length - 1) ? '<div class="exp-divider"></div>' : ''); }).join("");
    return '<div class="exp-group"><div class="exp-group-head"><span class="server">' + server + '</span><span class="dot"></span><span class="cnt">보유 캐릭터 <b>' + list.length + '개</b></span></div><div class="exp-grid">' + cards + '</div></div>';
  }).join("");
  container.querySelectorAll(".exp-card").forEach(function(card) {
    card.addEventListener("click", function() {
      var name = card.dataset.name;
      if (name && name !== currentProfile.CharacterName) {
        if (typeof q !== "undefined" && q) q.value = name;
        if (typeof go === "function") go(name);
      }
    });
  });
}
