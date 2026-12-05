/*!
 * ads.js — 로아뷰 광고 통합 관리 (GAM + AdSense)
 *
 * 규칙
 *  - 페이지 로드·폰트·헤더가 끝난 뒤 0.1~0.3초 후 첫 요청 (한 번에 묶어서)
 *  - GAM 슬롯은 "보이는 시간"만 누적해서 새로고침 (탭 숨김 / 창 포커스 없음 / 50% 미만 노출이면 정지, 돌아오면 이어서)
 *  - 좌우 레일: 35초 / 상단 수평: 40초 / 캐릭터 상단 대형: 40초 / 모바일 하단: 40초
 *  - 레일은 본문 옆 여백에 맞는 크기(300/160/120)만 요청, 안 들어가면 요청 자체를 안 함
 *  - 푸터 위 대형 수평(AdSense 반응형)은 푸터 근처에 왔을 때만 1회 로드, 새로고침 없음
 *  - HTML에는 <div data-lv-ad="top"> 처럼 자리만 선언 (페이지가 다시 그려져도 자동 인식)
 *
 * 디버그: 주소 뒤에 ?addebug=1 (콘솔 로그) / ?ads=off (광고 끄기) / 콘솔에서 LVAds.dump()
 */
(function () {
  'use strict';
  if (window.__LV_ADS) return;
  window.__LV_ADS = true;
  if (/[?&]ads=off\b/.test(location.search)) return;

  /* ===================== 설정 (여기만 수정) ===================== */
  var CFG = {
    net: '/23371069561/',                       // GAM 네트워크
    client: 'ca-pub-6403244403995841',          // AdSense 퍼블리셔
    footerSlot: '3822424969',                   // 푸터 위 대형 수평 (로아뷰_가로배너_공통)
    footerGap: 40,                              // 푸터 광고 위 본문과의 간격(px). 페이지마다 다른 아래쪽 여백을 이 값으로 통일 (-1 이면 끔)
    cap: 12,                                    // 슬롯 1개당 페이지 최대 요청 수 (첫 요청 포함)
    typeCap: 36,                                // 같은 종류 슬롯이 다시 그려져도 페이지 전체 최대 요청 수
    settleMin: 100, settleMax: 300,             // 로딩 완료 후 첫 요청까지 대기(ms)
    mobileMax: 760,                             // 이 폭 이하는 모바일
    railMinH: 640,                              // 레일은 화면 높이가 이 이상일 때만
    slots: {
      // 상단 수평 (모바일 포함)
      'top': {
        path: 'loaview_top1107_refresh', refreshSec: 40, pos: 'top',
        sizes: [[970, 90], [728, 90], [320, 100], [320, 50]],
        mapping: [[1010, [[970, 90], [728, 90]]], [760, [[728, 90]]], [0, [[320, 100], [320, 50]]]]
      },
      // 캐릭터 조회·직각 티어 상단 대형
      'char-top': {
        path: 'loaview_top_refresh', refreshSec: 40, pos: 'char-top',
        sizes: [[970, 250], [970, 90], [728, 90], [320, 100], [320, 50]],
        mapping: [[1010, [[970, 250], [970, 90], [728, 90]]], [760, [[728, 90]]], [0, [[320, 100], [320, 50]]]]
      },
      // 모바일 하단 (푸터 위, 가까이 오면 요청)
      'bottom': {
        path: 'loaview_top1107_refresh', refreshSec: 40, pos: 'bottom', lazy: true, mobileOnly: true,
        sizes: [[320, 100], [320, 50]],
        mapping: [[0, [[320, 100], [320, 50]]]]
      },
      // 좌우 레일 (크기는 본문 옆 여백으로 결정)
      'left':  { path: 'loaview_side_left', refreshSec: 35, pos: 'left',  rail: 'left',  sizes: [[300, 600], [160, 600], [120, 600]] },
      'right': { path: 'loaview_side2',     refreshSec: 35, pos: 'right', rail: 'right', sizes: [[300, 600], [160, 600], [120, 600]] }
    }
  };
  /* ============================================================== */

  var DEBUG = /[?&]addebug=1\b/.test(location.search) || lsGet('loaview-ad-debug') === '1';
  var S = { ready: false, gptReady: false, slots: [], seq: 0, queue: [], flushT: 0, typeUsed: {}, adsense: false, last: 0 };
  var visIO = null, lazyIO = null, footerIO = null;

  function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function log() { if (DEBUG) try { console.info.apply(console, ['[lvads]'].concat([].slice.call(arguments))); } catch (e) {} }
  function isMobile() { return window.matchMedia('(max-width:' + CFG.mobileMax + 'px)').matches; }
  function now() { return (window.performance && performance.now) ? performance.now() : Date.now(); }

  function loadScript(src, attrs) {
    var s = document.createElement('script');
    s.async = true; s.src = src;
    for (var k in (attrs || {})) s.setAttribute(k, attrs[k]);
    (document.head || document.documentElement).appendChild(s);
    return s;
  }

  /* ---------------- CSS ---------------- */
  function injectCss() {
    if (document.getElementById('lv-ads-css')) return;
    var st = document.createElement('style');
    st.id = 'lv-ads-css';
    st.textContent =
      '.lv-ad-inner{margin:0 auto;display:flex;justify-content:center;align-items:center;max-width:100%}' +
      '.lv-footer-ads{max-width:1160px;margin:28px auto 0;padding:0 20px;box-sizing:border-box;clear:both}' +
      '.lv-fa-pc{display:block;min-height:100px;text-align:center}' +
      '.lv-fa-mo{display:none;min-height:50px;justify-content:center;align-items:center}' +
      '@media(max-width:' + CFG.mobileMax + 'px){.lv-fa-pc{display:none}.lv-fa-mo{display:flex}.lv-footer-ads{margin-top:20px;padding:0 8px}}';
    document.head.appendChild(st);
  }

  /* ---------------- GPT ---------------- */
  function initGpt() {
    window.googletag = window.googletag || { cmd: [] };
    if (!document.querySelector('script[src*="gpt.js"]')) {
      loadScript('https://securepubads.g.doubleclick.net/tag/js/gpt.js');
    }
    googletag.cmd.push(function () {
      var pa = googletag.pubads();
      pa.disableInitialLoad();                    // 요청 시점은 전부 이 파일이 결정
      pa.addEventListener('slotRenderEnded', onRender);
      pa.addEventListener('slotRequested', function (e) { log('requested', e.slot.getSlotElementId()); });
      googletag.enableServices();
      S.gptReady = true;
      S.slots.forEach(tryFill);
    });
  }

  function buildMapping(arr) {
    var m = googletag.sizeMapping();
    arr.forEach(function (x) { m.addSize([x[0], 0], x[1]); });
    return m.build();
  }
  function railMapping(w) { return googletag.sizeMapping().addSize([0, 0], [[w, 600]]).build(); }

  function findByGpt(g) {
    for (var i = 0; i < S.slots.length; i++) if (S.slots[i].gpt === g) return S.slots[i];
    return null;
  }

  function onRender(e) {
    var s = findByGpt(e.slot);
    if (!s) return;
    s.rendered = true; s.acc = 0; s.empty = !!e.isEmpty; s.size = e.size;
    log('rendered', s.type, s.empty ? 'EMPTY' : e.size);
  }

  function createGpt(s) {
    var c = s.cfg;
    googletag.cmd.push(function () {
      if (s.dead) return;
      var g = null;
      try { g = googletag.defineSlot(CFG.net + c.path, c.sizes, s.id); } catch (e) {}
      if (!g) { s.failed = true; log('defineSlot 실패', s.type); return; }
      g.addService(googletag.pubads());
      g.setTargeting('pos', c.pos || s.type);
      if (c.rail) g.defineSizeMapping(railMapping(s.railSize.w));
      else if (c.mapping) g.defineSizeMapping(buildMapping(c.mapping));
      s.gpt = g;
      googletag.display(s.id);                    // 등록만 (initialLoad 비활성)
      queueRequest(s);
    });
  }

  function canRequest(s) {
    return s.count < CFG.cap && (S.typeUsed[s.type] || 0) < CFG.typeCap;
  }

  function queueRequest(s) {
    if (!canRequest(s)) return;
    if (S.queue.indexOf(s) < 0) S.queue.push(s);
    if (S.flushT) return;
    S.flushT = setTimeout(flush, 30);             // 같은 순간에 모인 슬롯은 한 번에 요청
  }

  function flush() {
    S.flushT = 0;
    var list = S.queue.splice(0).filter(function (s) { return s.gpt && !s.dead; });
    if (!list.length) return;
    var t = now();
    list.forEach(function (s) {
      s.count++; S.typeUsed[s.type] = (S.typeUsed[s.type] || 0) + 1;
      s.reqAt = t; s.rendered = false; s.acc = 0;
    });
    googletag.cmd.push(function () {
      googletag.pubads().refresh(list.map(function (s) { return s.gpt; }));
    });
    log('flush', list.map(function (s) { return s.type + '#' + s.count; }).join(','));
  }

  /* ---------------- 슬롯 등록 ---------------- */
  function register(el, type) {
    if (el.__lv) return;
    var c = CFG.slots[type];
    if (!c) return;
    while (el.firstChild) el.removeChild(el.firstChild);   // 구버전 광고 div 잔재 제거
    var s = {
      type: type, cfg: c, el: el, id: 'lv-ad-' + (++S.seq), inner: null, gpt: null,
      filled: false, dead: false, rendered: false, visible: false, near: !c.lazy,
      acc: 0, count: 0, interval: (c.refreshSec || 0) * 1000, reqAt: 0,
      parent: el.parentNode, moveTries: 0, railSize: null, size: null, empty: false
    };
    el.__lv = s;
    var inner = document.createElement('div');
    inner.id = s.id; inner.className = 'lv-ad-inner';
    el.appendChild(inner);
    s.inner = inner;
    inner.__lvs = s; el.__lvs = s;
    S.slots.push(s);
    if (visIO) visIO.observe(inner); else s.visible = true;
    if (c.lazy) { if (lazyIO) lazyIO.observe(el); else s.near = true; }
    scheduleFill(s);
    return s;
  }

  function scheduleFill(s) {
    if (s.filled || s.dead || !S.ready) return;
    clearTimeout(s.fillT);
    s.fillT = setTimeout(function () { tryFill(s); }, 150);
  }

  function tryFill(s) {
    if (s.filled || s.dead || !S.ready || !S.gptReady) return;
    if (!s.el.isConnected) return;
    if (s.cfg.lazy && !s.near) return;
    if (s.cfg.mobileOnly && !isMobile()) return;
    if (s.parent !== s.el.parentNode && s.moveTries < 5) {      // 자리가 옮겨지는 중이면 잠깐 더 기다림
      s.parent = s.el.parentNode; s.moveTries++;
      return scheduleFill(s);
    }
    if (s.cfg.rail) {
      var sz = railSize(s);
      if (!sz) return;                                           // 들어갈 자리가 없으면 요청하지 않음
      s.railSize = sz;
    }
    if (!canRequest(s)) return;
    s.filled = true;
    createGpt(s);
  }

  function scan() {
    document.querySelectorAll('[data-lv-ad]').forEach(function (el) {
      if (el.__lv) return;
      register(el, el.getAttribute('data-lv-ad'));
    });
  }

  function sweep() {
    S.slots = S.slots.filter(function (s) {
      if (s.el.isConnected) return true;
      s.dead = true;
      try { if (visIO) visIO.unobserve(s.inner); if (lazyIO) lazyIO.unobserve(s.el); } catch (e) {}
      if (s.gpt) googletag.cmd.push(function () { try { googletag.destroySlots([s.gpt]); } catch (e) {} });
      log('removed', s.type);
      return false;
    });
  }

  /* 선언이 빠진 상단 광고 자리에 자동으로 container 추가 (common.js가 만든 래퍼 대응) */
  function ensureTopContainers() {
    if (document.body.classList.contains('lvs-topad-page')) return;
    document.querySelectorAll('#tourney-ad-wrapper, .simple-top-ad-wrap, .ad-slot-responsive, .lv-top-slot').forEach(function (w) {
      if (w.closest('.lvs-gptslot')) return;     // 캐릭터 전용 자리만 제외 (.lvs-top 은 일반 페이지의 헤더 묶음이라 제외하면 안 됨)
      if (w.hasAttribute('data-lv-has')) return;
      var up = w.parentElement && w.parentElement.closest('[data-lv-has]');
      if (up) return;
      if (w.querySelector('[data-lv-ad]')) { w.setAttribute('data-lv-has', '1'); return; }
      var d = document.createElement('div');
      d.className = 'loaview-center-ad';
      d.setAttribute('data-lv-ad', 'top');
      w.appendChild(d);
      w.setAttribute('data-lv-has', '1');
    });
  }

  /* ---------------- 좌우 레일 ---------------- */
  var EDGE = 8, MIN_GAP = 16, MAX_GAP = 150;
  function contentRef() {
    var c = ['.app', '.page', '.home-main-area', '.gnb-shell', '.content-grid', 'main']
      .map(function (q) { return document.querySelector(q); }).filter(Boolean);
    var vw = document.documentElement.clientWidth;
    for (var i = 0; i < c.length; i++) {
      var w = c[i].getBoundingClientRect().width;
      if (w > 200 && w < vw - 80) return c[i];
    }
    return document.querySelector('.gnb-shell') || document.querySelector('.page') || document.querySelector('.app');
  }
  function pickRail(margin) {
    if (margin >= 300 + MIN_GAP) return { w: 300, h: 600 };
    if (margin >= 160 + 10) return { w: 160, h: 600 };
    if (margin >= 120 + MIN_GAP) return { w: 120, h: 600 };
    return null;
  }
  function railGeom(s) {
    if (isMobile() || window.innerHeight < CFG.railMinH) return null;
    var ref = contentRef(); if (!ref) return null;
    var r = ref.getBoundingClientRect();
    var vw = document.documentElement.clientWidth;
    var margin = s.cfg.rail === 'left' ? r.left - EDGE : vw - r.right - EDGE;
    var sz = pickRail(margin);
    if (!sz) return null;
    var gap = Math.max(MIN_GAP, Math.min(MAX_GAP, margin - sz.w));
    sz.left = s.cfg.rail === 'left' ? r.left - gap - sz.w : r.right + gap;
    return sz;
  }
  function railSize(s) { var g = railGeom(s); return g ? { w: g.w, h: g.h } : null; }

  function ensureRails() {
    ['left', 'right'].forEach(function (side) {
      var id = side === 'left' ? 'anchorRailLeft' : 'anchorRailRight';
      if (document.getElementById(id)) return;
      var el = document.createElement('div');
      el.id = id;
      el.className = 'anchor-side-rail anchor-side-rail-' + side;
      el.style.display = 'none'; el.style.opacity = '0';
      el.setAttribute('data-lv-ad', side);
      document.body.appendChild(el);
    });
  }

  function layoutRails() {
    S.slots.forEach(function (s) {
      if (!s.cfg.rail || s.dead) return;
      var g = railGeom(s);
      if (!g) { s.el.style.display = 'none'; s.el.style.opacity = '0'; s.visible = false; return; }
      s.el.style.width = g.w + 'px';
      s.el.style.left = g.left + 'px';
      s.inner.style.minWidth = g.w + 'px';
      s.inner.style.minHeight = g.h + 'px';
      s.el.style.display = 'block';
      s.el.style.opacity = '1';
      if (!s.filled) { scheduleFill(s); return; }
      if (s.gpt && (!s.railSize || s.railSize.w !== g.w)) {      // 더 작은(또는 큰) 광고로 교체
        s.railSize = { w: g.w, h: g.h };
        googletag.cmd.push(function () { try { s.gpt.defineSizeMapping(railMapping(g.w)); } catch (e) {} });
        if (S.ready && now() - s.reqAt > 8000) queueRequest(s);
      }
    });
  }

  /* ---------------- 새로고침 엔진 (보이는 시간만 누적) ---------------- */
  function pageActive() {
    if (document.visibilityState !== 'visible') return false;
    try { if (!document.hasFocus()) return false; } catch (e) {}
    return true;
  }
  function startTicker() {
    S.last = now();
    setInterval(function () {
      var t = now(), dt = Math.min(t - S.last, 1000);
      S.last = t;
      var active = pageActive();
      S.slots.forEach(function (s) {
        if (!s.gpt || s.dead || !s.interval) return;
        if (!s.rendered) {                                        // 응답이 너무 안 오면 15초 뒤 재개
          if (s.reqAt && t - s.reqAt > 15000) s.rendered = true;
          return;
        }
        if (!active || !s.visible) return;                        // 정지 (누적값은 유지)
        if (!canRequest(s)) return;
        s.acc += dt;
        if (s.acc >= s.interval) { s.acc = 0; queueRequest(s); }
      });
    }, 500);
  }

  /* ---------------- 푸터 위 대형 수평 (AdSense, 새로고침 없음) ---------------- */
  function loadAdsenseLib() {
    if (S.adsense) return;
    S.adsense = true;
    if (document.querySelector('script[src*="adsbygoogle.js"]')) return;
    loadScript('https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=' + CFG.client, { crossorigin: 'anonymous' });
  }


  /* ---------------- 푸터 광고 위 간격 통일 ---------------- */
  // 페이지마다 본문 아래에 남아 있는 여백(옛 하단 고정 광고용 여백 등)이 달라서,
  // "마지막으로 보이는 내용"의 아래 끝에서 광고까지의 거리가 footerGap 보다 크면 그만큼만 줄임 (늘리지는 않음)
  var LEAF_TAGS = { IMG: 1, SVG: 1, CANVAS: 1, INPUT: 1, BUTTON: 1, SELECT: 1, TEXTAREA: 1, VIDEO: 1, IFRAME: 1 };
  function isLeafContent(el) {                                  // 글자·이미지·입력창처럼 "실제로 보이는 내용"
    if (LEAF_TAGS[String(el.tagName).toUpperCase()]) return true;
    for (var n = el.firstChild; n; n = n.nextSibling) if (n.nodeType === 3 && /\S/.test(n.nodeValue)) return true;
    return false;
  }
  function isBoxLike(cs) {                                      // 배경·테두리가 있는 상자
    if (parseFloat(cs.borderBottomWidth) > 0 && cs.borderBottomStyle !== 'none') return true;
    var bg = cs.backgroundColor;
    if (bg && bg !== 'transparent' && !/,\s*0\)$/.test(bg)) return true;
    return !!(cs.backgroundImage && cs.backgroundImage !== 'none');
  }
  function trimFooterGap() {
    if (CFG.footerGap < 0) return;
    var box = document.getElementById('lvFooterAds');
    if (!box || !box.isConnected) return;
    box.style.marginTop = '';                                   // 이전 보정 제거 후 다시 측정
    var base = box.getBoundingClientRect().top + window.pageYOffset;
    var leaves = [], boxes = [], all = document.body.querySelectorAll('*'), skip = null;
    var vw = document.documentElement.scrollWidth;
    for (var i = 0; i < all.length; i++) {
      var el = all[i];
      if (skip && skip.contains(el)) continue;                  // 화면에 고정된 요소(숨은 메뉴 서랍, 배너 등)의 안쪽은 전부 제외
      if (el === box || box.contains(el) || el.contains(box)) continue;
      if (!(box.compareDocumentPosition(el) & Node.DOCUMENT_POSITION_PRECEDING)) continue;
      var r = el.getBoundingClientRect();
      if (r.height <= 0 || r.width <= 0) continue;
      if (r.right <= 0 || r.left >= vw) continue;               // 화면 옆으로 밀려나 숨겨진 요소
      var cs = getComputedStyle(el);
      if (cs.position === 'fixed' || cs.visibility === 'hidden' || cs.opacity === '0') { if (cs.position === 'fixed') skip = el; continue; }
      var b = r.bottom + window.pageYOffset;
      if (isLeafContent(el)) leaves.push({ el: el, b: b });
      else if (isBoxLike(cs)) boxes.push({ el: el, b: b });
    }
    var bottom = 0;
    leaves.forEach(function (l) { if (l.b > bottom) bottom = l.b; });
    // 상자는 "안의 내용에 딱 붙어 있을 때"만 내용으로 인정 (내용 아래로 한참 늘어난 빈 배경 래퍼는 무시)
    boxes.forEach(function (bx) {
      var inner = 0;
      leaves.forEach(function (l) { if (l.b > inner && bx.el.contains(l.el)) inner = l.b; });
      if (!inner || bx.b - inner <= 48) { if (bx.b > bottom) bottom = bx.b; }
    });
    if (!bottom) return;
    var gap = base - bottom, excess = gap - CFG.footerGap;
    if (excess > 4) {
      var cur = parseFloat(getComputedStyle(box).marginTop) || 0;
      box.style.marginTop = (cur - excess) + 'px';
      log('footer gap', Math.round(gap) + 'px →', CFG.footerGap + 'px');
    }
  }
  var gapT = 0, gapLast = 0, gapRO = null;
  function scheduleGapTrim(delay) {                             // 연속 호출돼도 타이머를 밀지 않음 (예전에는 DOM이 계속 바뀌면 보정이 계속 뒤로 밀렸음)
    if (gapT) return;
    var wait = Math.max(delay || 0, gapLast + 1000 - Date.now(), 0);
    gapT = setTimeout(function () { gapT = 0; gapLast = Date.now(); trimFooterGap(); }, wait);
  }
  function watchFooterGap(box) {                                // 본문이 늘어나면(직업 선택 등) 같은 프레임 안에서 바로 다시 계산 → 광고가 본문을 덮지 않음
    if (gapRO || !('ResizeObserver' in window)) return;
    var prev = box.previousElementSibling || box.parentNode;
    if (!prev) return;
    var lastH = prev.getBoundingClientRect().height;
    gapRO = new ResizeObserver(function () {
      var h = prev.getBoundingClientRect().height;
      if (Math.abs(h - lastH) < 2) return;
      lastH = h; trimFooterGap();
    });
    gapRO.observe(prev);
  }

  function ensureFooter() {
    if (document.getElementById('lvFooterAds')) return;
    var anchor = document.getElementById('static-footer') || document.getElementById('lv-footer');
    var box = document.createElement('div');
    box.id = 'lvFooterAds';
    box.className = 'lv-footer-ads';
    box.innerHTML = '<div class="lv-fa-pc" data-lv-footer="1"></div><div class="lv-fa-mo" data-lv-ad="bottom"></div>';
    if (anchor && anchor.parentNode) anchor.parentNode.insertBefore(box, anchor);
    else (document.querySelector('.app') || document.body).appendChild(box);
    var pc = box.querySelector('.lv-fa-pc');
    trimFooterGap();                                            // 광고를 요청·표시하기 전에 먼저 간격을 맞춤 (보인 뒤에 움직이지 않도록)
    watchFooterGap(box);
    if (footerIO) footerIO.observe(pc); else fillFooter(pc);
  }

  function fillFooter(pc) {
    if (pc.__done || isMobile()) return;
    pc.__done = true;
    var tries = 0;
    var ins = document.createElement('ins');
    ins.className = 'adsbygoogle';
    ins.style.display = 'block';
    ins.setAttribute('data-ad-client', CFG.client);
    ins.setAttribute('data-ad-slot', CFG.footerSlot);
    ins.setAttribute('data-ad-format', 'auto');
    ins.setAttribute('data-full-width-responsive', 'true');
    pc.appendChild(ins);
    (function push() {
      if (ins.getAttribute('data-adsbygoogle-status')) return;
      if (ins.offsetWidth <= 0 && ++tries < 8) return setTimeout(push, 400);
      try { (window.adsbygoogle = window.adsbygoogle || []).push({}); log('footer adsense'); }
      catch (e) { log('footer push 실패', e && e.message); }
    })();
  }

  /* ---------------- 시작 ---------------- */
  function setupObservers() {
    if (!('IntersectionObserver' in window)) return;
    visIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        var s = en.target.__lvs;
        if (s) s.visible = en.isIntersecting && en.intersectionRatio >= 0.5;
      });
    }, { threshold: [0, 0.5, 1] });
    lazyIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        var s = en.target.__lvs;
        if (s && en.isIntersecting) { s.near = true; scheduleFill(s); }
      });
    }, { rootMargin: '500px 0px' });
    footerIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting && !isMobile()) { loadAdsenseLib(); fillFooter(en.target); footerIO.unobserve(en.target); }
      });
    }, { rootMargin: '600px 0px' });
  }

  function waitLayout(cb) {
    var fired = false;
    function fire() {
      if (fired) return; fired = true;
      setTimeout(cb, CFG.settleMin + Math.random() * (CFG.settleMax - CFG.settleMin));
    }
    function chrome() {
      var n = 0;
      (function chk() {
        if (!document.documentElement.classList.contains('lv-pending-chrome') || ++n > 20) fire();
        else setTimeout(chk, 100);
      })();
    }
    function afterLoad() {
      var fonts = (document.fonts && document.fonts.ready) ? document.fonts.ready : Promise.resolve();
      Promise.race([fonts, new Promise(function (r) { setTimeout(r, 1500); })]).then(chrome, chrome);
    }
    if (document.readyState === 'complete') afterLoad();
    else window.addEventListener('load', afterLoad);
    setTimeout(fire, 7000);                                       // 안전장치
  }

  var moT = 0;
  function onMutation() {
    clearTimeout(moT);
    moT = setTimeout(function () {
      ensureTopContainers(); scan(); sweep(); layoutRails();
      scheduleGapTrim(0);
    }, 150);
  }

  function boot() {
    injectCss();
    setupObservers();
    initGpt();                                                    // GPT 스크립트는 미리 받아 둠
    waitLayout(function () {
      S.ready = true;
      loadAdsenseLib();                                           // 자동 광고(전면 등) 설정 유지를 위해 기존처럼 전 페이지 로드
      if (!isMobile()) ensureRails();
      ensureTopContainers();
      ensureFooter();
      scan();
      layoutRails();
      S.slots.forEach(tryFill);
      startTicker();
      try { new MutationObserver(onMutation).observe(document.body, { childList: true, subtree: true }); } catch (e) {}
      var rT = 0;
      window.addEventListener('resize', function () { clearTimeout(rT); rT = setTimeout(layoutRails, 200); });
      if ('ResizeObserver' in window) {
        var ref = contentRef();
        if (ref) new ResizeObserver(function () { clearTimeout(rT); rT = setTimeout(layoutRails, 200); }).observe(ref);
      }
      [800, 2500].forEach(function (ms) { setTimeout(layoutRails, ms); });
      [1500, 4000].forEach(function (ms) { scheduleGapTrim(ms); });
      window.addEventListener('resize', function () { scheduleGapTrim(400); });   // 폰트·이미지가 늦게 바뀌는 경우
      log('ready');
    });
  }

  window.LVAds = {
    dump: function () {
      return S.slots.map(function (s) {
        return { type: s.type, id: s.id, filled: s.filled, rendered: s.rendered, empty: s.empty, visible: s.visible,
          count: s.count, acc: Math.round(s.acc / 1000) + 's', size: s.size, rail: s.railSize };
      });
    },
    refresh: function (type) {
      S.slots.forEach(function (s) { if (s.gpt && (!type || s.type === type)) queueRequest(s); });
    }
  };

  try { boot(); } catch (e) { log('boot 실패', e && e.message); }
})();
