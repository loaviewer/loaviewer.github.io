/* ===== 상단 크롬 동기 삽입 (common.js 최상단) =====
 * GNB + (비메인) 검색 히어로를 파서가 이 스크립트를 실행하는 시점에 바로 넣는다.
 * 깜빡임을 없애려면 common.js 를 defer/async 없이 #common-shell 바로 다음에 둘 것.
 * 예) <div id="common-shell"></div><script src="./js/common.js"></script>
 * 아래 본문은 이미 삽입된 DOM을 덮어쓰지 않고 이벤트·배너만 연결한다.
 */
(function () {
  if (window.__loaviewChromeCritical) return;
  window.__loaviewChromeCritical = true;

  var shell = document.getElementById("common-shell");
  if (!shell) return;

  var rawPath = location.pathname || "/";
  var isLocal =
    location.hostname === "127.0.0.1" ||
    location.hostname === "localhost" ||
    location.protocol === "file:";

  function cleanPathname(pathname) {
    if (pathname === "/index.html" || pathname === "/index") return "/";
    if (pathname.endsWith("/index.html")) return pathname.slice(0, -10) + "/";
    if (pathname.endsWith("/index")) return pathname.slice(0, -5) + "/";
    if (pathname.endsWith(".html")) return pathname.slice(0, -5);
    return pathname;
  }

  var path = isLocal ? rawPath : cleanPathname(rawPath);
  var cs = document.currentScript;
  var siteRoot = (function () {
    var src = (cs && cs.src) || "";
    var m = src.match(/^(.*)\/js\/(?:common|chrome-critical)\.js(?:\?.*)?$/);
    if (m) return m[1] + "/";
    var s = document.querySelector('script[src*="/js/common.js"],script[src*="chrome-critical.js"]');
    if (s && s.src) {
      var m2 = s.src.match(/^(.*)\/js\/(?:common|chrome-critical)\.js(?:\?.*)?$/);
      if (m2) return m2[1] + "/";
    }
    return location.origin ? location.origin + "/" : "./";
  })();
  var ext = isLocal ? ".html" : "";

  function matchesPath(target) {
    if (target === "/") return path === "/" || path === "/index" || path === "/index.html";
    return path === target || path === target + "/" || path === target + ".html";
  }

  var isDps = path.indexOf("/dps/") !== -1;
  var isRank = matchesPath("/rank");
  var isTools = path.indexOf("/tools/") !== -1;
  var isClass = path.indexOf("/class/") !== -1;
  var isRankDir = path.indexOf("/rank/") !== -1;
  var isHome = !isDps && !isRank && !isTools && matchesPath("/");

  var isLevelPage = matchesPath("/dps/level");
  var isRaidLevelPage = matchesPath("/dps/raid");
  var isSerkaPage = matchesPath("/dps/serka");
  var isCathedralPage = matchesPath("/dps/cathedral");
  var isBelgardinPage = matchesPath("/dps/belgardin");
  var isGuardianPage = matchesPath("/dps/guardian");
  var isExtremePage = matchesPath("/dps/extreme");
  var isSynergyPage = matchesPath("/class/synergy");
  var isArcGridPage = matchesPath("/class/arc-grid");
  var isArkPassivePage = matchesPath("/class/arkPassive");
  var isAuctionPage = matchesPath("/tools/auction");
  var isMarketPage = matchesPath("/tools/market");
  var isRankingPage = matchesPath("/rank/ranking");
  var isTierPage = matchesPath("/rank/tier");
  var isWinratePage = matchesPath("/rank/winrate");
  var isClassWinPage = matchesPath("/rank/class-win");
  var isHistoryPage = matchesPath("/rank/history");
  var isInfoPage = matchesPath("/about") || matchesPath("/guide") || matchesPath("/privacy");

  var isSimpleGroupActive = isLevelPage || isRaidLevelPage;
  var isPrecisionGroupActive = isSerkaPage || isCathedralPage || isBelgardinPage || isGuardianPage || isExtremePage;
  var isClassGroupActive = isSynergyPage || isArcGridPage || isArkPassivePage;
  var isToolsGroupActive = isAuctionPage || isMarketPage;
  var isRankGroupActive = isRank || isRankingPage || isTierPage || isWinratePage || isClassWinPage || isHistoryPage || isRankDir;

  var homeHref = isLocal ? siteRoot + "index.html" : siteRoot;
  var rankHref = siteRoot + "rank" + ext;
  var levelHref = siteRoot + "dps/level" + ext;
  var raidHref = siteRoot + "dps/raid" + ext;
  var serkaHref = siteRoot + "dps/serka" + ext;
  var cathedralHref = siteRoot + "dps/cathedral" + ext;
  var belgardinHref = siteRoot + "dps/belgardin" + ext;
  var extremeHref = siteRoot + "dps/extreme" + ext;
  var guardianHref = siteRoot + "dps/guardian" + ext;
  var auctionHref = siteRoot + "tools/auction" + ext;
  var marketHref = siteRoot + "tools/market" + ext;
  var synergyHref = siteRoot + "class/synergy" + ext;
  var arcGridHref = siteRoot + "class/arc-grid" + ext;
  var arkPassiveHref = siteRoot + "class/arkPassive" + ext;
  var rankingHref = siteRoot + "rank/ranking" + ext;
  var tierHref = siteRoot + "rank/tier" + ext;
  var winrateHref = siteRoot + "rank/winrate" + ext;
  var classWinHref = siteRoot + "rank/class-win" + ext;
  var historyHref = siteRoot + "rank/history" + ext;

  // GNB — 아래 common.js 본문의 gnbHtml 과 "완전히 같은" 마크업(PC 메뉴 + 모바일 드로어 전체 메뉴).
  // 메뉴 이름/순서/뱃지 대상을 바꿀 때는 아래 gnbHtml(본문)과 이 템플릿을 같이 수정하세요.
  if (!shell.querySelector(".gnb")) {
    shell.innerHTML = '<div class="common-aurora"></div>' + `
    <header class="gnb">
      <div class="gnb-shell">
        <div class="gnb-bar">
          <button class="gnb-hamburger" id="gnbHamburgerBtn" type="button" aria-label="메뉴 열기" aria-expanded="false">
            <span></span><span></span><span></span>
          </button>
          <div class="gnb-brand">
            <a href="${homeHref}" class="gnb-brand-name"><img src="https://loaviewer.github.io/favicon.ico" alt="" class="gnb-favicon"> 로아뷰<span class="gnb-brand-sub"> · LOA VIEWER</span></a>
          </div>
          <nav class="gnb-nav">
            <ul class="gnb-nav-list">
              <li class="gnb-nav-item">
                <a href="${homeHref}" class="gnb-link ${(isHome || isInfoPage) ? "active" : ""}">홈</a>
              </li>
              <li class="gnb-nav-item has-submenu">
                <button class="gnb-trigger ${isSimpleGroupActive ? "active" : ""}" type="button">잔혈컷 간편보기<span class="gnb-caret">▼</span></button>
                <div class="gnb-dropdown">
                  <a href="${levelHref}" class="gnb-dropdown-link ${isLevelPage ? "active" : ""}">레벨별 보기</a>
                  <a href="${raidHref}" class="gnb-dropdown-link ${isRaidLevelPage ? "active" : ""}">레이드별 보기</a>
                </div>
              </li>
              <li class="gnb-nav-item has-submenu">
                <button class="gnb-trigger ${isPrecisionGroupActive ? "active" : ""}" type="button">잔혈컷 정밀계산<span class="gnb-caret">▼</span></button>
                <div class="gnb-dropdown">
                  <a href="${serkaHref}" class="gnb-dropdown-link ${isSerkaPage ? "active" : ""}">세르카</a>
                  <a href="${cathedralHref}" class="gnb-dropdown-link ${isCathedralPage ? "active" : ""}">지평의 성당</a>
                  <a href="${belgardinHref}" class="gnb-dropdown-link ${isBelgardinPage ? "active" : ""}">벨가르딘</a>
                  <a href="${guardianHref}" class="gnb-dropdown-link ${isGuardianPage ? "active" : ""}">가디언 토벌</a>
                  <a href="${extremeHref}" class="gnb-dropdown-link is-dim ${isExtremePage ? "active" : ""}">익스트림</a>
                </div>
              </li>
             
              <li class="gnb-nav-item has-submenu">
                <button class="gnb-trigger ${isRankGroupActive ? "active" : ""}" type="button">직각 토너먼트 <span class="gnb-caret">▼</span></button>
                <div class="gnb-dropdown">
                  <a href="${rankHref}" class="gnb-dropdown-link ${isRank ? "active" : ""}">토너먼트 시작</a>
                  <a href="${tierHref}" class="gnb-dropdown-link ${isTierPage ? "active" : ""}">티어표 (최근)</a>
                  <a href="${rankingHref}" class="gnb-dropdown-link ${isRankingPage ? "active" : ""}">직각 랭킹보드</a>
                  <a href="${winrateHref}" class="gnb-dropdown-link ${isWinratePage ? "active" : ""}">직각 OP승률표</a>
                  <a href="${classWinHref}" class="gnb-dropdown-link ${isClassWinPage ? "active" : ""}">우승자 분석</a>
                  <a href="${historyHref}" class="gnb-dropdown-link ${isHistoryPage ? "active" : ""}">승률 변화표</a>
                </div>
              </li>
              <li class="gnb-nav-item has-submenu">
                <button class="gnb-trigger ${isClassGroupActive ? "active" : ""}" type="button">클래스 정보 <span class="gnb-caret">▼</span></button>
                <div class="gnb-dropdown">
                  <a href="${synergyHref}" class="gnb-dropdown-link ${isSynergyPage ? "active" : ""}">시너지표</a>
                  <a href="${arcGridHref}" class="gnb-dropdown-link ${isArcGridPage ? "active" : ""}">아크그리드</a>
                  <a href="${arkPassiveHref}" class="gnb-dropdown-link ${isArkPassivePage ? "active" : ""}">아크패시브</a>
                </div>
              </li>
              <li class="gnb-nav-item has-submenu">
                <button class="gnb-trigger ${isToolsGroupActive ? "active" : ""}" type="button">편의 도구 <span class="gnb-caret">▼</span></button>
                <div class="gnb-dropdown">
                  <a href="${auctionHref}" class="gnb-dropdown-link ${isAuctionPage ? "active" : ""}">경매 계산기</a>
                  <a href="${marketHref}" class="gnb-dropdown-link ${isMarketPage ? "active" : ""}">시세 정보</a>
                </div>
              </li>
            </ul>
          </nav>
          <div class="gnb-cta-group">
            <a href="${rankHref}" class="gnb-cta op">🏆 토너먼트 참여</a>
          </div>
        </div>
      </div>
    </header>

    <div class="divider common-divider-top"><hr class="divider-line"></div>

    <div class="gnb-drawer-overlay" id="gnbDrawerOverlay"></div>
    <aside class="gnb-drawer" id="gnbDrawer" aria-hidden="true" inert>
      <div class="gnb-drawer-header">
        <a href="${homeHref}" class="gnb-drawer-brand"><img src="https://loaviewer.github.io/favicon.ico" alt="" class="gnb-favicon"> 로아뷰 <span class="gnb-drawer-brand-home ${(isHome || isInfoPage) ? "active" : ""}">· 홈으로</span></a>
        <button class="gnb-drawer-close" id="gnbDrawerClose" type="button" aria-label="메뉴 닫기">✕</button>
      </div>
      <nav class="gnb-drawer-nav">
        <div class="gnb-drawer-group">
          <div class="gnb-drawer-group-title">잔혈컷 간편보기</div>
          <div class="gnb-drawer-links-grid">
            <a href="${levelHref}" class="gnb-drawer-link ${isLevelPage ? "active" : ""}">레벨별 보기</a>
            <a href="${raidHref}" class="gnb-drawer-link ${isRaidLevelPage ? "active" : ""}">레이드별 보기</a>
          </div>
        </div>
        <div class="gnb-drawer-group">
          <div class="gnb-drawer-group-title">잔혈컷 정밀계산</div>
          <div class="gnb-drawer-links-grid">
            <a href="${serkaHref}" class="gnb-drawer-link ${isSerkaPage ? "active" : ""}">세르카</a>
            <a href="${cathedralHref}" class="gnb-drawer-link ${isCathedralPage ? "active" : ""}">지평의 성당</a>
            <a href="${belgardinHref}" class="gnb-drawer-link ${isBelgardinPage ? "active" : ""}">벨가르딘</a>
            <a href="${guardianHref}" class="gnb-drawer-link ${isGuardianPage ? "active" : ""}">가디언 토벌</a>
            <a href="${extremeHref}" class="gnb-drawer-link is-dim ${isExtremePage ? "active" : ""}">익스트림</a>
          </div>
        </div>
       
        <div class="gnb-drawer-group">
          <div class="gnb-drawer-group-title">직각 토너먼트</div>
          <div class="gnb-drawer-links-grid">
            <a href="${rankHref}" class="gnb-drawer-link ${isRank ? "active" : ""}">토너먼트 시작</a>
            <a href="${tierHref}" class="gnb-drawer-link ${isTierPage ? "active" : ""}">티어표 (최근)</a>
            <a href="${rankingHref}" class="gnb-drawer-link ${isRankingPage ? "active" : ""}">직각 랭킹보드</a>
            <a href="${winrateHref}" class="gnb-drawer-link ${isWinratePage ? "active" : ""}">직각 OP승률표</a>
            <a href="${classWinHref}" class="gnb-drawer-link ${isClassWinPage ? "active" : ""}">우승자 분석</a>
            <a href="${historyHref}" class="gnb-drawer-link ${isHistoryPage ? "active" : ""}">승률 변화표</a>
          </div>
        </div>
        <div class="gnb-drawer-group">
          <div class="gnb-drawer-group-title">클래스 정보</div>
          <div class="gnb-drawer-links-grid">
            <a href="${synergyHref}" class="gnb-drawer-link ${isSynergyPage ? "active" : ""}">시너지표</a>
            <a href="${arcGridHref}" class="gnb-drawer-link ${isArcGridPage ? "active" : ""}">아크그리드</a>
            <a href="${arkPassiveHref}" class="gnb-drawer-link ${isArkPassivePage ? "active" : ""}">아크패시브</a>
          </div>
        </div>
        <div class="gnb-drawer-group">
          <div class="gnb-drawer-group-title">편의 도구</div>
          <div class="gnb-drawer-links-grid">
            <a href="${auctionHref}" class="gnb-drawer-link ${isAuctionPage ? "active" : ""}">경매 계산기</a>
            <a href="${marketHref}" class="gnb-drawer-link ${isMarketPage ? "active" : ""}">시세 정보</a>
          </div>
        </div>
        <div class="gnb-drawer-group">
          <div class="gnb-drawer-group-title">도장 정보</div>
          <div class="gnb-drawer-links-grid">
            <button class="gnb-drawer-link" id="btnStampGuideMobile" type="button">🏅 도장 안내</button>
          </div>
        </div>
      </nav>
    </aside>

    <!-- 도장 안내 통합 모달 -->
    <div class="stamp-modal-overlay" id="stampGuideOverlay">
      <div class="stamp-modal-combined" role="dialog" aria-modal="true" aria-labelledby="stampGuideTitle">
        <div class="stamp-modal-header">
          <h3 id="stampGuideTitle">🏅 도장 안내</h3>
          <button class="stamp-modal-close" id="stampGuideClose" type="button" aria-label="닫기">✕</button>
        </div>
        <div class="stamp-modal-body" id="stampGuideBody">
          <div class="stamp-modal-loading">불러오는 중...</div>
        </div>
      </div>
    </div>
  `;
  }

  shell.setAttribute("data-chrome-critical", "1");

  // 비메인: 검색 히어로를 최종 레이아웃으로 한 번에 삽입 (최근 검색 자리 포함)
  var skipSub =
    isHome ||
    document.body.hasAttribute("data-no-subhero") ||
    document.body.classList.contains("lvs-topad-page") ||
    document.getElementById("lvSearch") ||
    document.querySelector(".hero.lv-hero");

  if (!skipSub) {
    if (!document.getElementById("lvBanner")) {
      var banner = document.createElement("div");
      banner.className = "lv-banner";
      banner.id = "lvBanner";
      banner.setAttribute("aria-hidden", "true");
      banner.innerHTML = '<div class="lv-banner-layer"></div><div class="lv-banner-layer"></div>';
      document.body.insertBefore(banner, document.body.firstChild);
    }

    if (!document.querySelector(".lvs-hero")) {
      var hero = document.createElement("section");
      hero.className = "lvs-hero lvs-hero-char";
      hero.setAttribute("data-chrome-critical", "1");
      hero.innerHTML =
        '<div class="lvs-tag">↓ 조회 시 인게임 정보 · 다중 치명타 · 각종 스탯 효율 한눈에 확인</div>' +
        '<div class="lvs-search-row">' +
        '<form class="lvs-search" id="lvsSearch" role="search">' +
        '<input id="lvsSearchInput" type="search" placeholder="🔍 캐릭터명을 입력해 조회하세요" autocomplete="off" aria-label="캐릭터 조회">' +
        '<span class="lvs-kbd">Ctrl K</span><button type="submit">조회</button></form>' +
        '<div class="lvs-recent-host" id="lvsRecentHost"></div>' +
        "</div>";
      shell.insertAdjacentElement("afterend", hero);
    }
  }

  window.__loaviewChromeMeta = {
    siteRoot: siteRoot,
    ext: ext,
    isHome: isHome,
    path: path,
  };

  function loaviewRevealChrome() {
    document.documentElement.classList.add("lv-chrome-ready");
    document.documentElement.classList.remove("lv-pending-chrome");
  }
  // 스크립트가 shell 중간에 있으면 아래 HTML 이 아직 없음 → DOM 완성 후 한꺼번에 표시 (헤더만 뜨는 깜빡임 방지)
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", loaviewRevealChrome);
  } else {
    loaviewRevealChrome();
  }
})();


/* ============================================================
   헤더 뱃지 자동 연결
   - menu-badges-pill.js 를 common.js 와 같은 폴더에서 자동으로 불러옵니다.
   - common.js 가 들어간 모든 페이지에 한 번에 적용되므로,
     각 HTML 에 menu-badges-pill.js <script> 를 따로 넣을 필요가 없습니다.
   - 뱃지 종류/색/표시 페이지 설정은 menu-badges-pill.js 에서 수정하세요.
   ============================================================ */
(function () {
  try {
    var cs = document.currentScript;
    if (!cs || !cs.src) return;
    var already = Array.prototype.some.call(document.scripts, function (el) {
      return /menu-badges-pill\.js/.test(el.src || "");
    });
    if (already) return;
    var el = document.createElement("script");
    el.src = new URL("menu-badges-pill.js", cs.src).href;
    el.defer = true;
    (document.head || document.documentElement).appendChild(el);
  } catch (e) {}
})();

// console.log("common.js loaded");




// ===== GoatCounter (캐릭터 조회 영역) =====
//  · Pages 집계: /character, /gakgak-tier 만 (스탯·스킬 등 다른 탭 pageview 제외)
//  · path: ?name= 무시, .html 제거
//  · Events: 조회 성공 시 닉네임 (window.loaviewTrackChar) — app.js 에서 호출
//  · /rank · 메인 등 다른 페이지는 건드리지 않음
(function () {
  var p = (location.pathname || "/").replace(/\.html$/i, "") || "/";
  var isCharArea = /^\/(character|stat|skill|arkgrid|arkpassive|expedition|gakgak-tier)$/.test(p);
  var allowPage = (p === "/character" || p === "/gakgak-tier");

  if (!isCharArea) return;

  window.goatcounter = window.goatcounter || {};
  window.goatcounter.path = function () {
    return (location.pathname || "/").replace(/\.html$/i, "") || "/";
  };
  if (!allowPage) window.goatcounter.no_onload = true;

  window.loaviewTrackChar = function (name) {
    name = String(name || "").trim();
    if (!name) return;
    function send() {
      if (!window.goatcounter || typeof window.goatcounter.count !== "function") return false;
      try {
        window.goatcounter.count({
          path: "캐릭터 조회: " + name,
          title: name,
          event: true
        });
      } catch (e) {}
      return true;
    }
    if (send()) return;
    var n = 0, t = setInterval(function () {
      if (send() || ++n > 40) clearInterval(t);
    }, 100);
  };

  if (!document.querySelector('script[data-goatcounter], script[src*="gc.zgo.at/count"]')) {
    var s = document.createElement("script");
    s.dataset.goatcounter = "https://loaviewer.goatcounter.com/count";
    s.async = true;
    s.src = "//gc.zgo.at/count.js";
    (document.head || document.documentElement).appendChild(s);
  }
})();

// ===== 간편/정밀보기 레이아웃 CSS는 common.css (:root --lvs-css:1)에 있음. JS 주입 없음 =====
function lvsCssInFile() {
  try { return getComputedStyle(document.documentElement).getPropertyValue("--lvs-css").trim() === "1"; } catch (e) { return false; }
}


// ===== 최근 검색 / 즐겨찾기 (캐릭터 페이지와 같은 브라우저 저장소를 공유) =====
//  저장소: loaview-recent(최근 조회 이름+시각), loaview-fav(즐겨찾기), loaview-recent-hidden(삭제한 항목), loaview-class(직업 마크)
//  캐릭터 페이지는 자기 쪽 기능(app.js)을 그대로 쓰고, 메인/나머지 페이지는 이 모듈로 같은 기록을 보여줌
(function () {
  const RECENT_KEY = "loaview-recent", FAV_KEY = "loaview-fav", HID_KEY = "loaview-recent-hidden", CLS_KEY = "loaview-class", MAX = 20;
  const EMB = {
    "워로드":"warlord","버서커":"berserker","디스트로이어":"destroyer","홀리나이트":"holyknight","슬레이어":"berserker_female","발키리":"valkyrie",
    "배틀마스터":"battle_master","인파이터":"infighter","기공사":"force_master","창술사":"lance_master","스트라이커":"battle_master_male","브레이커":"infighter_male",
    "데빌헌터":"devil_hunter","블래스터":"blaster","호크아이":"hawk_eye","스카우터":"scouter","건슬링어":"devil_hunter_female",
    "바드":"bard","서머너":"summoner","아르카나":"arcana","소서리스":"elemental_master","블레이드":"blade","데모닉":"demonic","리퍼":"reaper","소울이터":"soul_eater",
    "도화가":"yinyangshi","기상술사":"weather_artist","환수사":"alchemist","가디언나이트":"dragon_knight","차원술사":"dimension_master",
  };
  const rd = (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } };
  const wr = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  const arr = (k) => { const v = rd(k); return Array.isArray(v) ? v : []; };
  const embUrl = (cls) => {
    const f = EMB[String(cls || "").replace(/\s+/g, "")];
    return f ? "https://cdn-lostark.game.onstove.com/2018/obt/assets/images/common/thumb/emblem_" + f + ".png" : "";
  };

  function injectCss() { /* styles in common.css */ }

  window.loaviewMountRecent = function (host, onPick) {
    injectCss();
    const wrap = document.createElement("div");
    wrap.className = "lvr";
    wrap.innerHTML =
      '<button type="button" class="lvr-btn" aria-expanded="false">최근 검색 <span class="lvr-caret">▼</span></button>' +
      '<div class="lvr-list" hidden>' +
      '<div class="lvr-tabs" role="tablist"><button type="button" class="lvr-tab active" data-t="recent">최근검색</button><i aria-hidden="true"></i><button type="button" class="lvr-tab" data-t="fav">즐겨찾기</button></div>' +
      '<ul class="lvr-items" role="listbox"></ul>' +
      '<div class="lvr-foot"><button type="button" class="lvr-clear">전체삭제</button></div></div>';
    host.appendChild(wrap);

    const btn = wrap.querySelector(".lvr-btn"), pop = wrap.querySelector(".lvr-list"), ul = wrap.querySelector(".lvr-items");
    let tab = "recent";

    function render() {
      const favs = arr(FAV_KEY), hidden = new Set(arr(HID_KEY)), cls = rd(CLS_KEY) || {};
      pop.querySelectorAll(".lvr-tab").forEach((b) => b.classList.toggle("active", b.dataset.t === tab));
      let names;
      if (tab === "fav") names = favs.slice();
      else {
        const rec = arr(RECENT_KEY).map((x) => x && x.n).filter(Boolean).filter((n) => !hidden.has(n)).slice(0, MAX);
        names = rec.filter((n) => favs.includes(n)).concat(rec.filter((n) => !favs.includes(n))); // 즐겨찾기 우선
      }
      ul.textContent = "";
      if (!names.length) {
        const li = document.createElement("li");
        li.className = "empty";
        li.textContent = tab === "fav" ? "즐겨찾기한 캐릭터가 없어요" : "최근 검색 기록이 없어요";
        ul.appendChild(li);
        return;
      }
      names.forEach((n) => {
        const on = favs.includes(n);
        const li = document.createElement("li");
        li.dataset.name = n;
        li.setAttribute("role", "option");
        const st = document.createElement("button");
        st.type = "button"; st.className = "lvr-star" + (on ? " on" : ""); st.textContent = on ? "★" : "☆";
        st.title = on ? "즐겨찾기 해제" : "즐겨찾기 추가"; st.dataset.act = "star";
        const nm = document.createElement("span");
        nm.className = "lvr-nm"; nm.textContent = n;
        const x = document.createElement("button");
        x.type = "button"; x.className = "lvr-x"; x.textContent = "✕"; x.title = "삭제"; x.dataset.act = "del";
        const url = embUrl(cls[n]);
        if (url) {
          const em = document.createElement("i");
          em.className = "lvr-emb"; em.style.backgroundImage = 'url("' + url + '")';
          li.append(st, em, nm, x);
        } else li.append(st, nm, x);
        ul.appendChild(li);
      });
    }

    const setOpen = (open) => {
      pop.hidden = !open;
      btn.classList.toggle("open", open);
      btn.setAttribute("aria-expanded", String(open));
      if (open) render();
    };
    btn.addEventListener("click", (e) => { e.stopPropagation(); setOpen(pop.hidden); });
    document.addEventListener("click", (e) => { if (!e.target.closest(".lvr")) setOpen(false); });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") setOpen(false); });

    pop.addEventListener("click", (e) => {
      const t = e.target.closest(".lvr-tab, .lvr-clear, [data-act]");
      if (t) {
        if (t.classList.contains("lvr-tab")) { tab = t.dataset.t; render(); return; }
        if (t.classList.contains("lvr-clear")) {
          if (!confirm(tab === "fav" ? "즐겨찾기를 모두 삭제할까요?" : "최근 검색을 모두 삭제할까요?\n(즐겨찾기는 유지됩니다)")) return;
          if (tab === "fav") wr(FAV_KEY, []);
          else wr(HID_KEY, Array.from(new Set(arr(HID_KEY).concat(arr(RECENT_KEY).map((x) => x && x.n).filter(Boolean)))));
          render(); return;
        }
        const li = t.closest("li[data-name]");
        if (!li) return;
        const n = li.dataset.name, favs = arr(FAV_KEY);
        if (t.dataset.act === "star") wr(FAV_KEY, favs.includes(n) ? favs.filter((x) => x !== n) : [n].concat(favs));
        else if (t.dataset.act === "del") {
          if (tab === "fav") wr(FAV_KEY, favs.filter((x) => x !== n));
          else wr(HID_KEY, Array.from(new Set(arr(HID_KEY).concat(n))));
        }
        render();
        return;
      }
      const li = e.target.closest("li[data-name]");
      if (!li) return;
      setOpen(false);
      onPick(li.dataset.name);
    });
    return wrap;
  };
})();

// ===== 캐릭터/직각 티어: 상단 대형 광고 자리(.lvs-gptslot)를 GPT보다 먼저 확보 =====
//  head에서 실행되면 body가 아직 없을 수 있어, 가능하면 즉시 / 아니면 DOMContentLoaded에 생성
(function () {
  function ensureTopAdSlot() {
    if (!document.body || !document.body.classList.contains("lvs-topad-page")) return;
    if (document.querySelector(".lvs-top")) return;
    const sh = document.getElementById("common-shell");
    if (!sh || !sh.parentNode) return;
    const slot = document.createElement("div");
    slot.className = "lvs-gptslot";
    slot.innerHTML = '<div class="lvs-gptslot-ad" data-lv-ad="char-top"></div>';
    const top = document.createElement("div");
    top.className = "lvs-top";
    sh.parentNode.insertBefore(top, sh);
    top.appendChild(sh);
    top.appendChild(slot);
  }
  if (document.body) ensureTopAdSlot();
  else document.addEventListener("DOMContentLoaded", ensureTopAdSlot);
  // 탭 전환 등 늦게 shell이 생기는 경우 대비 (한 번만)
  if (document.documentElement && !document.documentElement.dataset.lvsTopAdObs) {
    document.documentElement.dataset.lvsTopAdObs = "1";
    const mo = new MutationObserver(() => {
      if (document.querySelector(".lvs-top")) { mo.disconnect(); return; }
      if (document.body && document.body.classList.contains("lvs-topad-page") && document.getElementById("common-shell")) {
        ensureTopAdSlot();
        if (document.querySelector(".lvs-top")) mo.disconnect();
      }
    });
    mo.observe(document.documentElement, { childList: true, subtree: true });
    setTimeout(() => mo.disconnect(), 8000);
  }
})();

function loaviewInitShellAndChrome() {
  const shell = document.getElementById("common-shell");
  if (!shell) return;

  const rawPath = location.pathname;

  const isLocalhost =
    location.hostname === "127.0.0.1" ||
    location.hostname === "localhost";

  function cleanPathname(pathname) {
    if (pathname === "/index.html" || pathname === "/index") return "/";
    if (pathname.endsWith("/index.html")) return pathname.slice(0, -10) + "/";
    if (pathname.endsWith("/index")) return pathname.slice(0, -5) + "/";
   if (pathname.endsWith(".html")) return pathname.slice(0, -5);
    return pathname;
  }

  const path = isLocalhost ? rawPath : cleanPathname(rawPath);

  if (!isLocalhost && path !== rawPath) {
    history.replaceState(null, "", path + location.search + location.hash);
  }

  const commonScript =
    Array.from(document.scripts).find((s) => s.src.includes("/js/common.js")) ||
    document.currentScript;

  const siteRoot =
    commonScript && commonScript.src.includes("/js/common.js")
      ? commonScript.src.split("/js/common.js")[0] + "/"
      : (location.origin ? location.origin + "/" : "./");

  const ext = isLocalhost ? ".html" : "";

  function matchesPath(target) {
    if (target === "/") {
      return path === "/" || path === "/index" || path === "/index.html";
    }
    return path === target || path === `${target}/` || path === `${target}.html`;
  }

  const isDps = path.includes("/dps/");
  const isRank = matchesPath("/rank");
  const isTools = path.includes("/tools/");
  const isClass = path.includes("/class/");
  const isRankDir = path.includes("/rank/");
  const isStandaloneDpsPage = document.body.classList.contains("standalone-dps-page");

  const isHome = !isDps && !isRank && !isTools && matchesPath("/");

  const isLevelPage = matchesPath("/dps/level");
  const isRaidLevelPage = matchesPath("/dps/raid");
  const isSerkaPage = matchesPath("/dps/serka");
  const isCathedralPage = matchesPath("/dps/cathedral");
  const isBelgardinPage = matchesPath("/dps/belgardin");
  const isGuardianPage = matchesPath("/dps/guardian");
  const isExtremePage = matchesPath("/dps/extreme");

  const isSynergyPage = matchesPath("/class/synergy");
  const isArcGridPage = matchesPath("/class/arc-grid");
  const isArkPassivePage = matchesPath("/class/arkPassive");

  const isAuctionPage = matchesPath("/tools/auction");
  const isMarketPage = matchesPath("/tools/market");

  const isRankingPage = matchesPath("/rank/ranking");
  const isTierPage = matchesPath("/rank/tier");
  const isWinratePage = matchesPath("/rank/winrate");
  const isClassWinPage = matchesPath("/rank/class-win");
  const isHistoryPage = matchesPath("/rank/history");

  const isInfoPage =
    matchesPath("/about") || matchesPath("/guide") || matchesPath("/privacy");

  const isSimpleGroupActive = isLevelPage || isRaidLevelPage;
  const isPrecisionGroupActive = isSerkaPage || isCathedralPage || isBelgardinPage || isGuardianPage || isExtremePage;
  const isClassGroupActive = isSynergyPage || isArcGridPage || isArkPassivePage;
  const isToolsGroupActive = isAuctionPage || isMarketPage;

  const isRankGroupActive =
    isRank || isRankingPage || isTierPage || isWinratePage || isClassWinPage || isHistoryPage || isRankDir;

  const homeHref = isLocalhost ? `${siteRoot}index.html` : `${siteRoot}`;
  const rankHref = `${siteRoot}rank${ext}`;
  const levelHref = `${siteRoot}dps/level${ext}`;
  const raidHref = `${siteRoot}dps/raid${ext}`;
  const serkaHref = `${siteRoot}dps/serka${ext}`;
  const cathedralHref = `${siteRoot}dps/cathedral${ext}`;
  const belgardinHref = `${siteRoot}dps/belgardin${ext}`;
  const extremeHref = `${siteRoot}dps/extreme${ext}`;
  




// ===== 가디언 토벌 이번주 로테이션 계산 (Asia/Seoul 기준) =====
const HG_BOSSES = [
  "루멘칼리고","가르가디스","스콜라키아","크라티오스","아게오로스",
  "드렉탈라스","소나벨","베스칼","쿤겔라니움","하누마탄",
  "데스칼루다","이그렉시온","벨가누스","아카테스","엘버하스틱"
];
// 앵커: 2026-07-29 10:00 KST
const HG_ANCHOR_MS = Date.parse("2026-07-29T10:00:00+09:00");
const HG_ANCHOR_IDX = 13;
function getHgWeekBoss(atMs) {
  const nowMs = atMs != null ? atMs : Date.now();
  const weeks = Math.floor((nowMs - HG_ANCHOR_MS) / (7 * 24 * 60 * 60 * 1000));
  const idx = ((HG_ANCHOR_IDX + weeks) % HG_BOSSES.length + HG_BOSSES.length) % HG_BOSSES.length;
  return HG_BOSSES[idx];
}
const hgWeekBoss = getHgWeekBoss();
window.getHgWeekBoss = getHgWeekBoss;
window.HG_BOSSES = HG_BOSSES;
const guardianHref = `${siteRoot}dps/guardian${ext}`;






  const auctionHref = `${siteRoot}tools/auction${ext}`;
  const marketHref = `${siteRoot}tools/market${ext}`;
  const synergyHref = `${siteRoot}class/synergy${ext}`;
  const arcGridHref = `${siteRoot}class/arc-grid${ext}`;
  const arkPassiveHref = `${siteRoot}class/arkPassive${ext}`;
  const rankingHref = `${siteRoot}rank/ranking${ext}`;
  const tierHref = `${siteRoot}rank/tier${ext}`;
  const winrateHref = `${siteRoot}rank/winrate${ext}`;
  const classWinHref = `${siteRoot}rank/class-win${ext}`;
  const historyHref = `${siteRoot}rank/history${ext}`;
  const aboutHref = `${siteRoot}about${ext}`;
  const guideHref = `${siteRoot}guide${ext}`;
  const privacyHref = `${siteRoot}privacy${ext}`;

  const showHero = isHome && !isStandaloneDpsPage;

  // ===== 공용 상수 =====
  const SUPABASE_URL = "https://khszfukekudyripouifm.supabase.co";
  const SUPABASE_KEY = "sb_publishable_XjCVKOZRq1aERqzOGj_tHw_eC4uCXEb";
  const GRADE_DIST_START_DATE = "2026-04-07";

  const GRADE_ORDER = [
    "SS+", "SS", "SS-",
    "S+", "S", "S-",
    "A+", "A", "A-",
    "B+", "B", "B-",
    "C+", "C", "C-",
    "D+", "D", "D-",
    "F+", "F", "F-"
  ];

  const PERSISTENT_GRADES = new Set([
    "SS+", "SS", "SS-",
    "S+", "S", "S-"
  ]);

  const GRADE_DESC = {
    "SS+": "메타를 완전히 꿰뚫은 선택",
    "SS":  "우승권 흐름을 정확히 읽은 선택",
    "SS-": "최상위권 바로 아래의 고수픽",
    "S+":  "대세를 아주 잘 짚은 선택",
    "S":   "강한 직업을 잘 골라낸 선택",
    "S-":  "상위권 감각이 살아있는 선택",
    "A+":  "정석에 가까운 안정픽",
    "A":   "무난하면서도 꽤 좋은 선택",
    "A-":  "괜찮지만 임팩트는 살짝 부족",
    "B+":  "감은 있었지만 폭발력은 약함",
    "B":   "평균 이상 정도의 무난한 선택",
    "B-":  "나쁘진 않지만 살짝 아쉬운 선택",
    "C+":  "조금 비껴간 선택",
    "C":   "평범하거나 애매한 선택",
    "C-":  "의도는 있었지만 결과는 아쉬움",
    "D+":  "의외성은 있었지만 효율은 낮음",
    "D":   "메타와 거리가 있는 선택",
    "D-":  "이번 흐름과는 잘 안 맞는 선택",
    "F+":  "낭만은 있었던 선택",
    "F":   "취향이 메타를 앞선 선택",
    "F-":  "로망에 모든 걸 건 선택"
  };

  function getVisitorKey() {
    return localStorage.getItem("loa_tournament_visitor_key");
  }

  function getDateKey() {
    const n = new Date();
    return `${n.getFullYear()}-${String(n.getMonth() + 1).padStart(2, "0")}-${String(n.getDate()).padStart(2, "0")}`;
  }

  function formatStampDate(dk) {
    if (!dk) return "";
    const [y, m, d] = dk.split("-");
    return `${y.slice(2)}.${m}.${d}`;
  }

  function normalizeFullGrade(grade) {
    return String(grade || "").trim().toUpperCase().replace(/\s+/g, "").replace(/등급/g, "");
  }

  function getGradeRank(grade) {
    return GRADE_ORDER.indexOf(normalizeFullGrade(grade));
  }

  function isPersistentGrade(grade) {
    return PERSISTENT_GRADES.has(normalizeFullGrade(grade));
  }

  function getGradeBarClass(grade) {
    const g = normalizeFullGrade(grade);
    if (g.startsWith("SS")) return "ss";
    if (g.startsWith("S")) return "s";
    if (g.startsWith("A")) return "a";
    if (g.startsWith("B")) return "b";
    if (g.startsWith("C")) return "c";
    if (g.startsWith("D")) return "d";
    return "f";
  }

  function getGradeRowClass(grade) {
    const g = normalizeFullGrade(grade);
    if (g.startsWith("SS")) return "gr-ss";
    if (g.startsWith("S")) return "gr-s";
    if (g.startsWith("A")) return "gr-a";
    if (g.startsWith("B")) return "gr-b";
    if (g.startsWith("C")) return "gr-c";
    if (g.startsWith("D")) return "gr-d";
    return "gr-f";
  }

  function paintOpCardByGrade(card, grade) {
    const g = normalizeFullGrade(grade);
    if (g.startsWith("SS")) {
      card.style.background = "linear-gradient(180deg, rgba(140,110,255,.16), rgba(255,255,255,.02))";
      card.style.borderColor = "rgba(160,130,255,.42)";
      card.style.boxShadow = "0 0 0 1px rgba(160,130,255,.10) inset, 0 0 18px rgba(140,110,255,.14)";
      return;
    }
    if (g.startsWith("S")) {
      card.style.background = "linear-gradient(180deg, rgba(255,215,0,.12), rgba(255,255,255,.02))";
      card.style.borderColor = "rgba(255,215,0,.38)";
      card.style.boxShadow = "0 0 0 1px rgba(255,215,0,.10) inset, 0 0 18px rgba(255,215,0,.10)";
      return;
    }
    if (g.startsWith("A")) {
      card.style.background = "linear-gradient(180deg, rgba(77,171,247,.12), rgba(255,255,255,.02))";
      card.style.borderColor = "rgba(77,171,247,.34)";
      card.style.boxShadow = "0 0 0 1px rgba(77,171,247,.08) inset, 0 0 18px rgba(77,171,247,.10)";
      return;
    }
    if (g.startsWith("B")) {
      card.style.background = "linear-gradient(180deg, rgba(81,207,102,.12), rgba(255,255,255,.02))";
      card.style.borderColor = "rgba(81,207,102,.32)";
      card.style.boxShadow = "0 0 0 1px rgba(81,207,102,.08) inset, 0 0 18px rgba(81,207,102,.10)";
      return;
    }
    if (g.startsWith("C")) {
      card.style.background = "linear-gradient(180deg, rgba(134,142,150,.12), rgba(255,255,255,.02))";
      card.style.borderColor = "rgba(134,142,150,.30)";
      card.style.boxShadow = "0 0 0 1px rgba(134,142,150,.08) inset, 0 0 18px rgba(134,142,150,.10)";
      return;
    }
    if (g.startsWith("D")) {
      card.style.background = "linear-gradient(180deg, rgba(255,146,43,.12), rgba(255,255,255,.02))";
      card.style.borderColor = "rgba(255,146,43,.30)";
      card.style.boxShadow = "0 0 0 1px rgba(255,146,43,.08) inset, 0 0 18px rgba(255,146,43,.10)";
      return;
    }
    card.style.background = "linear-gradient(180deg, rgba(255,107,107,.12), rgba(255,255,255,.02))";
    card.style.borderColor = "rgba(255,107,107,.30)";
    card.style.boxShadow = "0 0 0 1px rgba(255,107,107,.08) inset, 0 0 18px rgba(255,107,107,.10)";
  }

  // ===== GNB =====
  const gnbHtml = `
    <header class="gnb">
      <div class="gnb-shell">
        <div class="gnb-bar">
          <button class="gnb-hamburger" id="gnbHamburgerBtn" type="button" aria-label="메뉴 열기" aria-expanded="false">
            <span></span><span></span><span></span>
          </button>
          <div class="gnb-brand">
            <a href="${homeHref}" class="gnb-brand-name"><img src="https://loaviewer.github.io/favicon.ico" alt="" class="gnb-favicon"> 로아뷰<span class="gnb-brand-sub"> · LOA VIEWER</span></a>
          </div>
          <nav class="gnb-nav">
            <ul class="gnb-nav-list">
              <li class="gnb-nav-item">
                <a href="${homeHref}" class="gnb-link ${(isHome || isInfoPage) ? "active" : ""}">홈</a>
              </li>
              <li class="gnb-nav-item has-submenu">
                <button class="gnb-trigger ${isSimpleGroupActive ? "active" : ""}" type="button">잔혈컷 간편보기<span class="gnb-caret">▼</span></button>
                <div class="gnb-dropdown">
                  <a href="${levelHref}" class="gnb-dropdown-link ${isLevelPage ? "active" : ""}">레벨별 보기</a>
                  <a href="${raidHref}" class="gnb-dropdown-link ${isRaidLevelPage ? "active" : ""}">레이드별 보기</a>
                </div>
              </li>
              <li class="gnb-nav-item has-submenu">
                <button class="gnb-trigger ${isPrecisionGroupActive ? "active" : ""}" type="button">잔혈컷 정밀계산<span class="gnb-caret">▼</span></button>
                <div class="gnb-dropdown">
                  <a href="${serkaHref}" class="gnb-dropdown-link ${isSerkaPage ? "active" : ""}">세르카</a>
                  <a href="${cathedralHref}" class="gnb-dropdown-link ${isCathedralPage ? "active" : ""}">지평의 성당</a>
                  <a href="${belgardinHref}" class="gnb-dropdown-link ${isBelgardinPage ? "active" : ""}">벨가르딘</a>
                  <a href="${guardianHref}" class="gnb-dropdown-link ${isGuardianPage ? "active" : ""}">가디언 토벌</a>
                  <a href="${extremeHref}" class="gnb-dropdown-link is-dim ${isExtremePage ? "active" : ""}">익스트림</a>
                </div>
              </li>
             
              <li class="gnb-nav-item has-submenu">
                <button class="gnb-trigger ${isRankGroupActive ? "active" : ""}" type="button">직각 토너먼트 <span class="gnb-caret">▼</span></button>
                <div class="gnb-dropdown">
                  <a href="${rankHref}" class="gnb-dropdown-link ${isRank ? "active" : ""}">토너먼트 시작</a>
                  <a href="${tierHref}" class="gnb-dropdown-link ${isTierPage ? "active" : ""}">티어표 (최근)</a>
                  <a href="${rankingHref}" class="gnb-dropdown-link ${isRankingPage ? "active" : ""}">직각 랭킹보드</a>
                  <a href="${winrateHref}" class="gnb-dropdown-link ${isWinratePage ? "active" : ""}">직각 OP승률표</a>
                  <a href="${classWinHref}" class="gnb-dropdown-link ${isClassWinPage ? "active" : ""}">우승자 분석</a>
                  <a href="${historyHref}" class="gnb-dropdown-link ${isHistoryPage ? "active" : ""}">승률 변화표</a>
                </div>
              </li>
              <li class="gnb-nav-item has-submenu">
                <button class="gnb-trigger ${isClassGroupActive ? "active" : ""}" type="button">클래스 정보 <span class="gnb-caret">▼</span></button>
                <div class="gnb-dropdown">
                  <a href="${synergyHref}" class="gnb-dropdown-link ${isSynergyPage ? "active" : ""}">시너지표</a>
                  <a href="${arcGridHref}" class="gnb-dropdown-link ${isArcGridPage ? "active" : ""}">아크그리드</a>
                  <a href="${arkPassiveHref}" class="gnb-dropdown-link ${isArkPassivePage ? "active" : ""}">아크패시브</a>
                </div>
              </li>
              <li class="gnb-nav-item has-submenu">
                <button class="gnb-trigger ${isToolsGroupActive ? "active" : ""}" type="button">편의 도구 <span class="gnb-caret">▼</span></button>
                <div class="gnb-dropdown">
                  <a href="${auctionHref}" class="gnb-dropdown-link ${isAuctionPage ? "active" : ""}">경매 계산기</a>
                  <a href="${marketHref}" class="gnb-dropdown-link ${isMarketPage ? "active" : ""}">시세 정보</a>
                </div>
              </li>
            </ul>
          </nav>
          <div class="gnb-cta-group">
            <a href="${rankHref}" class="gnb-cta op">🏆 토너먼트 참여</a>
          </div>
        </div>
      </div>
    </header>

    <div class="divider common-divider-top"><hr class="divider-line"></div>

    <div class="gnb-drawer-overlay" id="gnbDrawerOverlay"></div>
    <aside class="gnb-drawer" id="gnbDrawer" aria-hidden="true" inert>
      <div class="gnb-drawer-header">
        <a href="${homeHref}" class="gnb-drawer-brand"><img src="https://loaviewer.github.io/favicon.ico" alt="" class="gnb-favicon"> 로아뷰 <span class="gnb-drawer-brand-home ${(isHome || isInfoPage) ? "active" : ""}">· 홈으로</span></a>
        <button class="gnb-drawer-close" id="gnbDrawerClose" type="button" aria-label="메뉴 닫기">✕</button>
      </div>
      <nav class="gnb-drawer-nav">
        <div class="gnb-drawer-group">
          <div class="gnb-drawer-group-title">잔혈컷 간편보기</div>
          <div class="gnb-drawer-links-grid">
            <a href="${levelHref}" class="gnb-drawer-link ${isLevelPage ? "active" : ""}">레벨별 보기</a>
            <a href="${raidHref}" class="gnb-drawer-link ${isRaidLevelPage ? "active" : ""}">레이드별 보기</a>
          </div>
        </div>
        <div class="gnb-drawer-group">
          <div class="gnb-drawer-group-title">잔혈컷 정밀계산</div>
          <div class="gnb-drawer-links-grid">
            <a href="${serkaHref}" class="gnb-drawer-link ${isSerkaPage ? "active" : ""}">세르카</a>
            <a href="${cathedralHref}" class="gnb-drawer-link ${isCathedralPage ? "active" : ""}">지평의 성당</a>
            <a href="${belgardinHref}" class="gnb-drawer-link ${isBelgardinPage ? "active" : ""}">벨가르딘</a>
            <a href="${guardianHref}" class="gnb-drawer-link ${isGuardianPage ? "active" : ""}">가디언 토벌</a>
            <a href="${extremeHref}" class="gnb-drawer-link is-dim ${isExtremePage ? "active" : ""}">익스트림</a>
          </div>
        </div>
       
        <div class="gnb-drawer-group">
          <div class="gnb-drawer-group-title">직각 토너먼트</div>
          <div class="gnb-drawer-links-grid">
            <a href="${rankHref}" class="gnb-drawer-link ${isRank ? "active" : ""}">토너먼트 시작</a>
            <a href="${tierHref}" class="gnb-drawer-link ${isTierPage ? "active" : ""}">티어표 (최근)</a>
            <a href="${rankingHref}" class="gnb-drawer-link ${isRankingPage ? "active" : ""}">직각 랭킹보드</a>
            <a href="${winrateHref}" class="gnb-drawer-link ${isWinratePage ? "active" : ""}">직각 OP승률표</a>
            <a href="${classWinHref}" class="gnb-drawer-link ${isClassWinPage ? "active" : ""}">우승자 분석</a>
            <a href="${historyHref}" class="gnb-drawer-link ${isHistoryPage ? "active" : ""}">승률 변화표</a>
          </div>
        </div>
        <div class="gnb-drawer-group">
          <div class="gnb-drawer-group-title">클래스 정보</div>
          <div class="gnb-drawer-links-grid">
            <a href="${synergyHref}" class="gnb-drawer-link ${isSynergyPage ? "active" : ""}">시너지표</a>
            <a href="${arcGridHref}" class="gnb-drawer-link ${isArcGridPage ? "active" : ""}">아크그리드</a>
            <a href="${arkPassiveHref}" class="gnb-drawer-link ${isArkPassivePage ? "active" : ""}">아크패시브</a>
          </div>
        </div>
        <div class="gnb-drawer-group">
          <div class="gnb-drawer-group-title">편의 도구</div>
          <div class="gnb-drawer-links-grid">
            <a href="${auctionHref}" class="gnb-drawer-link ${isAuctionPage ? "active" : ""}">경매 계산기</a>
            <a href="${marketHref}" class="gnb-drawer-link ${isMarketPage ? "active" : ""}">시세 정보</a>
          </div>
        </div>
        <div class="gnb-drawer-group">
          <div class="gnb-drawer-group-title">도장 정보</div>
          <div class="gnb-drawer-links-grid">
            <button class="gnb-drawer-link" id="btnStampGuideMobile" type="button">🏅 도장 안내</button>
          </div>
        </div>
      </nav>
    </aside>

    <!-- 도장 안내 통합 모달 -->
    <div class="stamp-modal-overlay" id="stampGuideOverlay">
      <div class="stamp-modal-combined" role="dialog" aria-modal="true" aria-labelledby="stampGuideTitle">
        <div class="stamp-modal-header">
          <h3 id="stampGuideTitle">🏅 도장 안내</h3>
          <button class="stamp-modal-close" id="stampGuideClose" type="button" aria-label="닫기">✕</button>
        </div>
        <div class="stamp-modal-body" id="stampGuideBody">
          <div class="stamp-modal-loading">불러오는 중...</div>
        </div>
      </div>
    </div>
  `;

  // ===== 히어로 =====
  const heroExtraHtml = `
    <section class="hero">
      <div class="hero-inner">
        <div class="hero-left">
          <div class="hero-eyebrow">LOA VIEWER</div>
         <div class="hero-title">데이터로 보는<br><span class="hl">로스트아크</span></div>
          <div class="hero-tags">
            <span class="hero-tag blood"><span class="tag-dot"></span>잔혈컷 · DPS</span>
            <span class="hero-tag tier"><span class="tag-dot"></span>직각 티어</span>
            <span class="hero-tag grid"><span class="tag-dot"></span>아크그리드</span>
          </div>
        </div>
        <div class="hero-right">
          <button class="stamp-guide-btn" id="btnStampGuide" type="button">🏅 도장 안내</button>
          <div class="stamp-rack">
            <div class="grade-stamp op">
              <div class="stamp-kicker">TOURNAMENT</div>
              <div class="stamp-title">OP</div>
              <div class="stamp-desc">직각 토너먼트 진입 후<br>시즌 도장 표시</div>
            </div>
            <div class="grade-stamp like-stamp">
              <div class="stamp-kicker">FAVORITE</div>
              <div class="stamp-title">호감</div>
              <div class="stamp-desc">호감 토너먼트 진입 후<br>참여 도장 표시</div>
            </div>
          </div>
        </div>
      </div>
    </section>
    <nav class="quickmenu">
      <div class="qm-row">
        <a href="${levelHref}" class="qm-item"><div class="qm-icon">💠</div><div class="qm-label">레벨별<br>잔혈컷</div></a>
        <a href="${belgardinHref}" class="qm-item"><div class="qm-icon">🧛</div><div class="qm-label">정밀 계산</div></a>
        <a href="${arcGridHref}" class="qm-item"><div class="qm-icon"><img src="https://cdn-lostark.game.onstove.com/efui_iconatlas/use/use_13_96.png" alt=""></div><div class="qm-label">아크그리드</div></a>
        <a href="${rankHref}" class="qm-item"><div class="qm-icon">🏆</div><div class="qm-label">직각<br>토너먼트</div></a>
        <a href="${marketHref}" class="qm-item"><div class="qm-icon">💹</div><div class="qm-label">시세정보</div></a>
        <a href="${auctionHref}" class="qm-item"><div class="qm-icon">🔨</div><div class="qm-label">경매계산기</div></a>
      </div>
    </nav>
    <div class="divider common-divider-bottom" style="margin-top:20px;"><hr class="divider-line"></div>
  `;

 const footerHtml = `
  <div id="lv-footer" style="border-top: 1px solid rgba(255,255,255,0.05); margin-top: 20px; padding-top: 15px; padding-bottom: 25px; font-size: 10px; color: #384967; line-height: 1.7; text-align: center;">
    <div>© 2026 LOA VIEWER · All Rights Reserved.</div>
    <div>Not associated with Smilegate RPG & Smilegate Stove.</div>
    <div>Data based on Google Sheets · Powered by Supabase · cloudtype · GitHub Pages · GoatCounter</div>
    <div style="margin-top: 6px; font-weight: bold;">
      <a href="${aboutHref}" style="color: #384967; text-decoration: none; margin-right: 8px; border-bottom: 1px solid #233044;">사이트 소개</a> |
      <a href="${guideHref}" style="color: #384967; text-decoration: none; margin: 0 8px; border-bottom: 1px solid #233044;">이용 가이드</a> |
      <a href="${privacyHref}" style="color: #384967; text-decoration: none; margin: 0 8px; border-bottom: 1px solid #233044;">개인정보처리방침</a> |
      <a href="#" data-open-inquiry style="color: #384967; text-decoration: none; margin: 0 8px; border-bottom: 1px solid #233044;">간편문의</a> |
<a href="${siteRoot}contact${ext}" style="color: #384967; text-decoration: none; margin: 0 8px; border-bottom: 1px solid #233044;">문의 페이지</a> |
<a href="mailto:dnjswjd10041@gmail.com" style="color: #384967; text-decoration: none; margin-left: 8px; border-bottom: 1px solid #233044;">이메일 문의</a>
    </div>
  </div>
`;

function loadInquiryScript() {
  if (document.querySelector('script[data-inquiry-script="true"]')) return;

  const script = document.createElement("script");
  script.type = "module";
  script.src = `${siteRoot}js/inquiry.js`;
  script.setAttribute("data-inquiry-script", "true");
  document.body.appendChild(script);
}

loadInquiryScript();



  const auroraHtml = `<div class="common-aurora"></div>`;

  if (shell.dataset.chromeCritical === "1" && shell.querySelector(".gnb")) {
    // chrome-critical.js 가 이미 최종 GNB를 넣음 — 덮어쓰지 않음 (깜빡임 방지)
    if (showHero && !document.querySelector(".hero") && !document.querySelector(".lv-hero")) {
      shell.insertAdjacentHTML("beforeend", heroExtraHtml);
    }
  } else {
    shell.innerHTML = auroraHtml + gnbHtml + (showHero && !document.querySelector(".hero") ? heroExtraHtml : "");
  }

  // 메인(홈): 이미 있는 검색창 옆에 "최근 검색" 버튼 추가
  (function mountHomeRecent() {
    if (!isHome) return;
    const f = document.getElementById("lvSearch");
    if (!f || (f.parentNode && f.parentNode.classList.contains("lvs-search-row"))) return;
    const row = document.createElement("div");
    row.className = "lvs-search-row";
    f.parentNode.insertBefore(row, f);
    row.appendChild(f);
    const hin = f.closest(".lv-hero-in");
    if (hin) hin.style.maxWidth = "880px";
    window.loaviewMountRecent(row, (n) => { location.href = siteRoot + "character" + ext + "?name=" + encodeURIComponent(n); });
  })();

  // ===== 공통 상단: 시간대별 배경 + 검색창 (메인 제외 모든 페이지) =====
  // 끄고 싶은 페이지는 <body data-no-subhero> 로 제외 가능
  (function mountSubHero() {
    const path = location.pathname.toLowerCase();
    // 메인은 HTML에 검색/배너가 있음. lvBanner만으로 skip 하면 조기 삽입 뼈대 때문에 이벤트 바인딩이 스킵됨
    const skip =
      isHome ||
      document.body.hasAttribute("data-no-subhero") ||
      document.getElementById("lvSearch"); // 메인 전용 검색폼
    if (skip) return;

    const onCharPage = /\/character(\.html)?\/?$/.test(path);
    const topAdPage = document.body.classList.contains("lvs-topad-page"); // 검색창 영역 없이 헤더 + 상단 대형 광고만 쓰는 페이지
    const CHAR_URL = siteRoot + "character" + ext + "?name=";
    if (topAdPage) { mountTopAdPage(); return; }

    // 배경 배너 (조기 삽입이 있으면 재사용)
    let banner = document.getElementById("lvBanner");
    if (!banner) {
      banner = document.createElement("div");
      banner.className = "lv-banner";
      banner.id = "lvBanner";
      banner.setAttribute("aria-hidden", "true");
      banner.innerHTML = '<div class="lv-banner-layer"></div><div class="lv-banner-layer"></div>';
      document.body.insertBefore(banner, document.body.firstChild);
    }

    // 캐릭터 페이지: body 에 배경이 직접 칠해져 있으면 z-index:-1 배경 이미지가 가려짐 → 배경을 html 로 옮겨서 이미지가 보이게
    if (onCharPage) {
      const isClr = (v) => !v || v === "transparent" || /rgba\(\s*0\s*,\s*0\s*,\s*0\s*,\s*0\s*\)/.test(v);
      const bcs = getComputedStyle(document.body), hcs = getComputedStyle(document.documentElement);
      const root = document.documentElement.style;
      if (!isClr(bcs.backgroundColor) || bcs.backgroundImage !== "none") {
        if (isClr(hcs.backgroundColor) && hcs.backgroundImage === "none") {
          root.backgroundColor = bcs.backgroundColor;
          if (bcs.backgroundImage !== "none") {
            root.backgroundImage = bcs.backgroundImage; root.backgroundSize = bcs.backgroundSize;
            root.backgroundPosition = bcs.backgroundPosition; root.backgroundRepeat = bcs.backgroundRepeat;
            root.backgroundAttachment = bcs.backgroundAttachment;
          }
        }
        document.body.style.background = "transparent";
      }
    }

    // 페이지 배경색이 메인과 달라도 배경 이미지 아래가 끊기지 않고 자연스럽게 이어지도록, 실제 배경색으로 페이드
    (function () {
      const isClear = (v) => !v || v === "transparent" || /rgba\(\s*0\s*,\s*0\s*,\s*0\s*,\s*0\s*\)/.test(v);
      let bg = getComputedStyle(document.body).backgroundColor;
      if (isClear(bg)) bg = getComputedStyle(document.documentElement).backgroundColor;
      if (!isClear(bg)) banner.style.setProperty("--lvs-fade", bg);
    })();

    // 페이지 전용 배경: img/{페이지}-{번호}.webp 중 방문할 때마다 랜덤. 없으면 시간대별 배경 사용
    const PAGE_BANNERS = { serka: 2, cathedral: 2, belgardin: 2, extreme: 2, guardian: 1 };
    const pm = path.match(/\/dps\/([a-z0-9_-]+)(?:\.html)?\/?$/);
    const pageKey = pm && PAGE_BANNERS[pm[1]] ? pm[1] : null;

    const DIR = siteRoot + "img/hero-bg-";
    const pick = (h) => h >= 5 && h < 9 ? 3 : h >= 9 && h < 15 ? 1 : h >= 15 && h < 18 ? 5 : h >= 18 && h < 20 ? 4 : h >= 20 ? 2 : 6;
    const layers = banner.querySelectorAll(".lv-banner-layer");
    let curUrl = "", front = 0;
    function showUrl(url, onFail) {
      if (url === curUrl) return;
      const img = new Image();
      img.onload = function () {
        const next = layers[front ? 0 : 1], prev = layers[front];
        next.style.backgroundImage = 'url("' + url + '")';
        next.classList.add("on");
        if (curUrl) prev.classList.remove("on");
        front = front ? 0 : 1; curUrl = url;
      };
      if (onFail) img.onerror = onFail;
      img.src = url;
    }
    const timeTick = () => showUrl(DIR + pick(new Date().getHours()) + ".webp");
    if (pageKey) {
      const n = 1 + Math.floor(Math.random() * PAGE_BANNERS[pageKey]);
      // 이미지가 아직 없으면 시간대별 배경으로 대체
      showUrl(siteRoot + "img/" + pageKey + "-" + n + ".webp", () => { timeTick(); setInterval(timeTick, 60000); });
    } else {
      timeTick(); setInterval(timeTick, 60000);
    }

    // 검색창: chrome-critical 이 넣은 최종 DOM이 있으면 그대로 사용
    let hero = document.querySelector(".lvs-hero");
    if (!hero) {
      hero = document.createElement("section");
      hero.className = "lvs-hero lvs-hero-char";
      hero.innerHTML =
        '<div class="lvs-tag">↓ 조회 시 인게임 정보 · 다중 치명타 · 각종 스탯 효율 한눈에 확인</div>' +
        '<div class="lvs-search-row">' +
        '<form class="lvs-search" id="lvsSearch" role="search">' +
        '<input id="lvsSearchInput" type="search" placeholder="🔍 캐릭터명을 입력해 조회하세요" autocomplete="off" aria-label="캐릭터 조회">' +
        '<span class="lvs-kbd">Ctrl K</span><button type="submit">조회</button></form>' +
        '<div class="lvs-recent-host" id="lvsRecentHost"></div></div>';
      shell.insertAdjacentElement("afterend", hero);
    }

    // 캐릭터 페이지: 기존 "최근 검색 ▼" 버튼(#recent)을 공통 검색창 오른쪽으로 옮김 (id 그대로라 기존 기능 유지)
    hero.classList.add("lvs-hero-char");
    if (onCharPage) {
      const form = hero.querySelector("#lvsSearch");
      const host = hero.querySelector("#lvsRecentHost");
      const rec = document.getElementById("recent");
      if (form && !form.closest(".lvs-search-row")) {
        const row = document.createElement("div");
        row.className = "lvs-search-row";
        form.parentNode.insertBefore(row, form);
        row.appendChild(form);
        if (rec) row.appendChild(rec);
        else if (host) row.appendChild(host);
      } else if (rec && host && !host.contains(rec)) {
        host.replaceWith(rec);
      }
    } else {
      // 최근 검색: 호스트가 있으면 그 안에 마운트 (레이아웃 재구성 없음)
      const form = hero.querySelector("#lvsSearch");
      let host = hero.querySelector("#lvsRecentHost");
      if (!host && form && !form.closest(".lvs-search-row")) {
        const row = document.createElement("div");
        row.className = "lvs-search-row";
        form.parentNode.insertBefore(row, form);
        row.appendChild(form);
        host = document.createElement("div");
        host.id = "lvsRecentHost";
        host.className = "lvs-recent-host";
        row.appendChild(host);
      }
      if (host && !host.dataset.mounted && window.loaviewMountRecent) {
        host.dataset.mounted = "1";
        window.loaviewMountRecent(host, (n) => { location.href = CHAR_URL + encodeURIComponent(n); });
      }
    }

    const si = hero.querySelector("#lvsSearchInput");
    if (onCharPage) {
      try { const nm = new URLSearchParams(location.search).get("name"); if (nm) si.value = nm; } catch (_) {}
    }
    if (!hero.dataset.lvsBound) {
      hero.dataset.lvsBound = "1";
      hero.querySelector("#lvsSearch").addEventListener("submit", function (e) {
        e.preventDefault();
        const n = si.value.trim();
        if (!n) { si.focus(); return; }
        // 캐릭터 페이지: 페이지 안의 기존 조회 로직(숨겨둔 #q / #btn)을 그대로 실행 → 최근검색 기록도 유지
        const pq = document.getElementById("q"), pb = document.getElementById("btn");
        if (onCharPage && pq && pb) { pq.value = n; pb.click(); return; }
        location.href = CHAR_URL + encodeURIComponent(n);
      });
      if (onCharPage) {
        setInterval(() => {
          const pq = document.getElementById("q");
          if (pq && document.activeElement !== si && pq.value && pq.value !== si.value) si.value = pq.value;
        }, 500);
      }
      document.addEventListener("keydown", function (e) {
        if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); si.focus(); si.select(); }
      });
    }

    // 간편/정밀 페이지: 박스 안의 상단 광고를 검색창 바로 아래(박스 밖)로 옮김
    if (document.body.classList.contains("standalone-dps-page") || onCharPage) {
      const slot = document.createElement("div");
      slot.className = "lvs-adslot";
      slot.id = "lvsAdSlot";
      hero.insertAdjacentElement("afterend", slot);

      // 광고 자리가 HTML에 없는 아크 그리드/아크 패시브: 다른 토너먼트 페이지와 똑같이
      // "빈 #tourney-ad-wrapper"를 먼저 이 자리에 만들어 둠 → 아래 (A) 로직이 동일하게 광고를 채움
      if (!document.querySelector(".main #tourney-ad-wrapper, .main .simple-top-ad-wrap, .main .ad-slot-responsive, .main .lv-top-slot") &&
          (onCharPage || document.querySelector(".hero-arc-grid, .hero-arc-passive, .synergy-hero, .ranking-hero, .tier-hero, .winrate-hero, .history-hero, .classwin-hero, .tournament-hero, .market-hero"))) {
        const w = document.createElement("div");
        w.id = "tourney-ad-wrapper";
        w.className = "tourney-top-ad-wrap";
        w.style.cssText = "width:100%;max-width:970px;margin:0 auto;display:flex;justify-content:center;align-items:center;min-height:50px;";
        slot.appendChild(w);
      }

      let moved = false;
      function moveAd() {
        if (moved) return;
        const wrap = document.querySelector(".main #tourney-ad-wrapper, .main .simple-top-ad-wrap, .main .ad-slot-responsive, .main .lv-top-slot");
        if (!wrap) return;
        moved = true;
        const nx = wrap.nextElementSibling;
        if (nx && nx.classList.contains("divider")) nx.style.display = "none";
        slot.appendChild(wrap);
        // DOM 이동 후에는 최초 display만 맡긴다.
        // display() 직후 refresh()를 다시 호출하면 동일 슬롯이 즉시 이중 요청된다.
        try {
          if (window.loaviewMountCenterTopAd) window.loaviewMountCenterTopAd(wrap);
          else if (window.loaviewDisplayCenterTopAd) window.loaviewDisplayCenterTopAd(wrap);
        } catch (e) {}
      }
      new MutationObserver(moveAd).observe(document.body, { childList: true, subtree: true });
      moveAd();
      setTimeout(moveAd, 800);
      setTimeout(moveAd, 2000);
    }

    // 토너먼트 계열 페이지: 큰 히어로(숨김)의 제목/설명/요약을 읽어 간편·정밀보기와 같은 미니 히어로로 만들어 같은 자리에 넣음
    (function buildPageMini() {
      const b = document.body;
      if (!b.classList.contains("rank-sub-page") && !b.classList.contains("tournament-start-page")) return;
      if (document.querySelector(".lvm")) return;
      const old = document.querySelector('.main > section[class$="-hero"]');
      if (!old) return;

      const txt = (el) => (el ? el.textContent.replace(/\s+/g, " ").trim() : "");
      const titleEl = old.querySelector('[class*="hero-title"]');
      const descEl = old.querySelector('[class*="hero-desc"]');
      if (!titleEl) return;

      const seg = (path.split("/").pop() || "").replace(/\.html$/, "");
      const META = {
        rank: ["토너먼트", "⚔️"], ranking: ["랭킹보드", "🏆"], tier: ["티어표", "📋"],
        winrate: ["승률표", "📊"], history: ["승률 그래프", "📈"], "class-win": ["클래스 분석", "🥧"],
      };
      const meta = META[seg] || (b.classList.contains("tournament-start-page") ? META.rank : ["", "✦"]);

      const mini = document.createElement("section");
      mini.className = "lvm";
      const esc = (s) => s.replace(/[&<>"]/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[m]));

      let html = '<div class="lvm-row"><div class="lvm-left">';
      if (meta[0]) html += '<span class="lvm-kicker">' + esc(meta[0]) + '</span><span class="lvm-div"></span>';
      html += '<span class="lvm-icon">' + meta[1] + '</span><span class="lvm-title">' + esc(txt(titleEl)) + "</span></div>";

      const stats = Array.from(old.querySelectorAll('[class*="stat-card"], .tournament-stat'));
      if (stats.length) {
        html += '<div class="lvm-stats">';
        stats.forEach((s) => {
          const l = txt(s.querySelector('[class*="stat-label"]')), v = txt(s.querySelector('[class*="stat-value"]'));
          if (l || v) html += '<div class="lvm-stat"><span class="lvm-stat-l">' + esc(l) + '</span><span class="lvm-stat-v">' + esc(v) + "</span></div>";
        });
        html += "</div>";
      }
      html += "</div>";

      const d = txt(descEl);
      if (d) html += '<div class="lvm-intro"><span>' + esc(d) + "</span></div>";

      const chips = Array.from(old.querySelectorAll('[class*="-pill"]')).map(txt).filter(Boolean);
      if (chips.length) html += '<div class="lvm-chips">' + chips.map((t) => '<span class="lvm-chip">' + esc(t) + "</span>").join("") + "</div>";

      mini.innerHTML = html;
      old.insertAdjacentElement("beforebegin", mini);
    })();

    // 간편보기 미니 히어로의 영문 라벨을 한글로 (PRECISION · LEVEL → 레벨별 보기 / 그 외 → 레이드별 보기)
    function fixKicker() {
      if (!document.querySelector(".main.simple-quick-mode")) return;
      document.querySelectorAll(".p-mini-hero .p-hero-kicker").forEach((el) => {
        const t = el.textContent.trim();
        if (!/^PRECISION/i.test(t)) return;
        el.textContent = /LEVEL/i.test(t) ? "레벨별 보기" : "레이드별 보기";
      });
    }
    new MutationObserver(fixKicker).observe(document.body, { childList: true, subtree: true });
    fixKicker();

    // 캐릭터/직각 티어 페이지: 시간대별 배경 + 헤더 + 상단 대형 수평 광고(자리 250px 미리 확보). 검색은 페이지 안의 원래 검색줄을 그대로 씀
    function mountTopAdPage() {
      document.body.classList.add("lvs-topad-page");

      // 배경 배너 (이미 있으면 재생성하지 않음 → 탭/조회 시 플리커 방지)
      let banner = document.getElementById("lvBanner");
      if (!banner) {
        banner = document.createElement("div");
        banner.className = "lv-banner";
        banner.id = "lvBanner";
        banner.setAttribute("aria-hidden", "true");
        banner.innerHTML = '<div class="lv-banner-layer"></div><div class="lv-banner-layer"></div>';
        document.body.insertBefore(banner, document.body.firstChild);
      }

      // body 배경 → html (한 번만). 반복 시 transparent 토글로 플리커 남
      if (!document.documentElement.dataset.lvsBgMoved) {
        const isClr = (v) => !v || v === "transparent" || /rgba\(\s*0\s*,\s*0\s*,\s*0\s*,\s*0\s*\)/.test(v);
        const bcs = getComputedStyle(document.body), hcs = getComputedStyle(document.documentElement);
        const root = document.documentElement.style;
        let fade = !isClr(bcs.backgroundColor) ? bcs.backgroundColor : hcs.backgroundColor;
        if (!isClr(bcs.backgroundColor) || bcs.backgroundImage !== "none") {
          if (isClr(hcs.backgroundColor) && hcs.backgroundImage === "none") {
            root.backgroundColor = bcs.backgroundColor;
            if (bcs.backgroundImage !== "none") {
              root.backgroundImage = bcs.backgroundImage; root.backgroundSize = bcs.backgroundSize;
              root.backgroundPosition = bcs.backgroundPosition; root.backgroundRepeat = bcs.backgroundRepeat;
              root.backgroundAttachment = bcs.backgroundAttachment;
            }
          }
          document.body.style.background = "transparent";
        }
        if (!isClr(fade)) banner.style.setProperty("--lvs-fade", fade);
        document.documentElement.dataset.lvsBgMoved = "1";
      }

      const layers = banner.querySelectorAll(".lv-banner-layer");
      if (!banner.dataset.lvsBannerTick) {
        banner.dataset.lvsBannerTick = "1";
        let curUrl = "", front = 0;
        const pick = (h) => h >= 5 && h < 9 ? 3 : h >= 9 && h < 15 ? 1 : h >= 15 && h < 18 ? 5 : h >= 18 && h < 20 ? 4 : h >= 20 ? 2 : 6;
        const tick = () => {
          const url = siteRoot + "img/hero-bg-" + pick(new Date().getHours()) + ".webp";
          if (url === curUrl) return;
          const img = new Image();
          img.onload = function () {
            const next = layers[front ? 0 : 1], prev = layers[front];
            next.style.backgroundImage = 'url("' + url + '")';
            next.classList.add("on");
            if (curUrl) prev.classList.remove("on");
            front = front ? 0 : 1; curUrl = url;
          };
          img.src = url;
        };
        tick(); setInterval(tick, 60000);
      }

      // 상단 대형 광고 자리는 위쪽 이른 단계에서 이미 만들어 둠(PC 250px / 모바일 100px 확보). 혹시 없으면 여기서 만듦
      if (!document.querySelector(".lvs-top")) {
        const slot = document.createElement("div");
        slot.className = "lvs-gptslot";
        slot.innerHTML = '<div class="lvs-gptslot-ad" data-lv-ad="char-top"></div>';
        const top = document.createElement("div");
        top.className = "lvs-top";
        shell.parentNode.insertBefore(top, shell);
        top.appendChild(shell);
        top.appendChild(slot);
      }

      // display:contents는 common.css의 .lvs-top > #common-shell 규칙 사용 (전역 주입 시 탭 전환 플리커)
      if (!document.getElementById("lvs-topad-gnb-z")) {
        const sticky = document.createElement("style");
        sticky.id = "lvs-topad-gnb-z";
        sticky.textContent = "body.lvs-topad-page .gnb{z-index:3000!important}";
        document.head.appendChild(sticky);
      }
    }

    // 큰 히어로(숨김)의 설명 문장을 미니 히어로 아래 소개 줄로 옮겨 보여줌 (미니 히어로가 다시 그려져도 재삽입)
    let introBusy = false;
    function syncIntro() {
      if (introBusy) return;
      const mini = document.querySelector(".p-mini-hero");
      if (!mini || mini.querySelector(".lvs-intro")) return;
      const src = document.querySelector(".simple-hero-desc, .p-hero:not(.p-mini-hero) .p-hero-desc");
      const text = src && src.textContent.trim();
      if (!text) return;
      introBusy = true;
      const d = document.createElement("div");
      d.className = "lvs-intro";
      d.textContent = text;
      mini.appendChild(d);
      introBusy = false;
    }
    new MutationObserver(syncIntro).observe(document.body, { childList: true, subtree: true });
    syncIntro();

    // 헤더(sticky)가 이 묶음 안에서만 따라오도록 헤더 + 검색창 + 광고 자리를 하나로 감쌈
    (function wrapTop() {
      if (document.querySelector(".lvs-top")) return;
      const top = document.createElement("div");
      top.className = "lvs-top";
      shell.parentNode.insertBefore(top, shell);
      top.appendChild(shell);
      top.appendChild(hero);
      const sl = document.getElementById("lvsAdSlot");
      if (sl) top.appendChild(sl);
    })();
    // #common-shell display:contents / gnb z-index → common.css
  })();
  document.body.classList.add("lvs-ready"); // 검색창/광고 자리가 만들어졌으니 미리 비워둔 높이 해제
  setTimeout(() => document.body.classList.add("lvs-show"), 4000); // 안전장치: 본문이 4초 넘게 안 채워져도 숨김 해제

  // 도장 모달/CTA 스타일: common.css

  // ===== 푸터 삽입 =====
const footerTarget =
  document.querySelector(".page") ||
  document.querySelector(".auction-page") ||
  document.querySelector(".tools-page") ||
  document.querySelector(".app") ||
  document.body;

const hasStaticFooter = document.getElementById("static-footer");

if (!hasStaticFooter) {
  footerTarget.insertAdjacentHTML("beforeend", footerHtml);
}

  // ===== 모바일 드로어 =====
  const hamburgerBtn = document.getElementById("gnbHamburgerBtn");
  const drawer = document.getElementById("gnbDrawer");
  const drawerOverlay = document.getElementById("gnbDrawerOverlay");
  const drawerCloseBtn = document.getElementById("gnbDrawerClose");

  function openDrawer() {
    document.body.classList.add("gnb-drawer-open");
    hamburgerBtn?.setAttribute("aria-expanded", "true");
    drawer?.setAttribute("aria-hidden", "false");
    drawer?.removeAttribute("inert"); // ★ 접근성: 열렸을 때만 포커스/상호작용 허용
  }

  function closeDrawer() {
    document.body.classList.remove("gnb-drawer-open");
    hamburgerBtn?.setAttribute("aria-expanded", "false");
    drawer?.setAttribute("aria-hidden", "true");
    drawer?.setAttribute("inert", ""); // ★ 접근성: 닫혔을 때 내부 포커스 가능 요소 완전 차단
  }

  hamburgerBtn?.addEventListener("click", () => {
    document.body.classList.contains("gnb-drawer-open") ? closeDrawer() : openDrawer();
  });

  drawerOverlay?.addEventListener("click", closeDrawer);
  drawerCloseBtn?.addEventListener("click", closeDrawer);

  drawer?.querySelectorAll("a.gnb-drawer-link:not(.disabled)").forEach((link) => {
    link.addEventListener("click", closeDrawer);
  });

  window.addEventListener("resize", () => {
    if (window.innerWidth > 760) closeDrawer();
  });

  // ===== 모달 유틸 =====
  function openModal(id) {
    document.getElementById(id)?.classList.add("active");
  }
  function closeModal(id) {
    document.getElementById(id)?.classList.remove("active");
  }

  // ===== 도장 안내 모달 =====
  function buildCombinedTableHtml(counts, total) {
    let rows = "";

    const maxCount = Math.max(...GRADE_ORDER.map((g) => counts[g] || 0), 1);

    for (const grade of GRADE_ORDER) {
      const cls = getGradeRowClass(grade);
      const desc = GRADE_DESC[grade] || "";
      const count = counts[grade] || 0;
      const realPct = total > 0 ? ((count / total) * 100) : 0;
      const displayPct = realPct.toFixed(1);

      const relativeWidth = maxCount > 0 ? (count / maxCount) * 100 : 0;
      const visualWidth = count > 0 ? Math.max(relativeWidth, 6) : 0;

      const barCls = getGradeBarClass(grade);

      rows += `
        <tr class="${cls}">
          <td class="guide-grade-cell">${grade}</td>
          <td class="guide-desc-cell">${desc}</td>
          <td class="guide-ratio-cell">
            <div class="guide-ratio-wrap">
              <span class="guide-ratio-pct">${displayPct}%</span>
              <div class="guide-mini-bar">
                <div class="guide-mini-fill ${barCls}" style="width:${visualWidth}%"></div>
              </div>
            </div>
          </td>
        </tr>
      `;
    }

    return `
      <table class="grade-guide-table">
        <thead>
          <tr>
            <th>등급</th>
            <th>설명</th>
            <th>비율</th>
          </tr>
        </thead>
        <tbody>${rows}</tbody>
      </table>
      <p class="grade-guide-note">
        OP 토너먼트 누적 기준 · 막대는 최다 등급 대비 상대 비교<br>
        SS+ ~ S- 획득 시 메인 도장에 영구 유지됩니다.
      </p>
    `;
  }

  async function loadStampGuide() {
    const body = document.getElementById("stampGuideBody");
    if (!body) return;

    body.innerHTML = `
      <div class="stamp-guide-intro">
        토너먼트 결과에 따라 도장 등급이 부여됩니다.<br>
        SS ~ S 계열 등급은 메인 도장에 영구 유지됩니다.
      </div>
      <div class="stamp-modal-loading">등급표를 불러오는 중...</div>
    `;

    try {
      const res = await fetch(`${SUPABASE_URL}/rest/v1/rpc/get_grade_distribution`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          apikey: SUPABASE_KEY,
          Authorization: `Bearer ${SUPABASE_KEY}`
        },
        body: JSON.stringify({
          p_type: "op",
          p_start_date: GRADE_DIST_START_DATE
        })
      });

      if (!res.ok) throw new Error(`RPC failed: ${res.status}`);

      const data = await res.json();

      const counts = {};
      GRADE_ORDER.forEach((g) => { counts[g] = 0; });
      let total = 0;

      if (Array.isArray(data)) {
        for (const row of data) {
          const g = normalizeFullGrade(row.grade);
          const c = parseInt(row.grade_count, 10) || 0;
          if (GRADE_ORDER.includes(g)) {
            counts[g] = c;
            total += c;
          }
        }
      }

      body.innerHTML = `
        <div class="stamp-guide-intro">
          토너먼트 결과에 따라 도장 등급이 부여됩니다.<br>
          SS ~ S 계열 등급은 메인 도장에 영구 유지됩니다.
        </div>
        ${buildCombinedTableHtml(counts, total)}
      `;
    } catch (e) {
      console.error("loadStampGuide error:", e);
      body.innerHTML = `
        <div class="stamp-guide-intro">
          토너먼트 결과에 따라 도장 등급이 부여됩니다.<br>
          SS ~ S 계열 등급은 메인 도장에 영구 유지됩니다.
        </div>
        <div class="stamp-modal-loading">도장 정보를 불러오지 못했어요.</div>
      `;
    }
  }

  // ===== 메인 도장 =====
  // 등급 도장이 유효한지(만료되지 않았는지) 확인하는 헬퍼 함수
  function isStampActive(grade, dateKey) {
    if (!grade || !dateKey) return false;
    const g = normalizeFullGrade(grade);
    const [y, m, d] = dateKey.split("-").map(Number);
    const baseDate = new Date(y, m - 1, d, 0, 0, 0, 0);
    const now = new Date();

    if (g.startsWith("SS")) {
      // SS등급: 획득한 달을 포함하여 3달째 되는 날의 말일 23:59:59초까지 유효
      const expireAt = new Date(baseDate.getFullYear(), baseDate.getMonth() + 3, 0, 23, 59, 59, 999);
      return now <= expireAt;
    }
    if (g.startsWith("S")) {
      // S등급: 획득한 달의 말일 23:59:59초까지 유효
      const expireAt = new Date(baseDate.getFullYear(), baseDate.getMonth() + 1, 0, 23, 59, 59, 999);
      return now <= expireAt;
    }
    return false;
  }

  async function applyHomeTournamentStamps() {
    if (!showHero) return;

    const opCard = document.querySelector(".grade-stamp.op");
    const favorCard = document.querySelector(".grade-stamp.like-stamp");
    const opStat = document.getElementById("tourOpStatus");
    const favorStat = document.getElementById("tourFavorStatus");
    if (!opCard && !favorCard && !opStat && !favorStat) return;

    const visitorKey = getVisitorKey();
    if (!visitorKey) { console.info("[stamp] visitor_key 없음 → 참여 기록을 조회할 수 없음"); return; }

    try {
      const url =
        `${SUPABASE_URL}/rest/v1/sessions` +
        `?select=tournament_type,grade,date_key` +
        `&visitor_key=eq.${encodeURIComponent(visitorKey)}` +
        `&order=date_key.desc`;

      const res = await fetch(url, {
        headers: {
          apikey: SUPABASE_KEY,
          Authorization: `Bearer ${SUPABASE_KEY}`
        }
      });

      if (!res.ok) { console.warn("[stamp] sessions 조회 실패:", res.status); return; }

      const data = await res.json();
      if (!Array.isArray(data) || !data.length) { console.info("[stamp] 이 visitor_key의 참여 기록 없음"); return; }

      const todayKey = getDateKey();
      console.info("[stamp] 오늘=" + todayKey + " / 기록=" + JSON.stringify(data.slice(0, 6)));

      const todayOpRow = data.find(
        (r) => r.tournament_type === "op" && r.date_key === todayKey
      );

      const todayFavorRow = data.find(
        (r) => r.tournament_type === "favor" && r.date_key === todayKey
      );

      // S, SS 등급 중 '아직 유효기간이 만료되지 않은' 가장 높은 등급을 찾습니다.
      const bestOpRow = data
        .filter((r) => r.tournament_type === "op" && isPersistentGrade(r.grade) && isStampActive(r.grade, r.date_key))
        .sort((a, b) => {
          const aR = getGradeRank(a.grade);
          const bR = getGradeRank(b.grade);
          if (aR !== bR) return aR - bR;
          return String(b.date_key || "").localeCompare(String(a.date_key || ""));
        })[0];

      // ===== 메인 직각 토너먼트 우측 상태 텍스트 (OP : 등급/미참여, 호감 : 참여완료/미참여) =====
      if (opStat) {
        const shownRow = bestOpRow || todayOpRow;
        if (shownRow) {
          const g = normalizeFullGrade(shownRow.grade) || "참여";
          opStat.textContent = g;
          const k = g.startsWith("SS") ? "ss" : g.charAt(0).toLowerCase();
          opStat.className = "g-" + k;
        } else {
          opStat.textContent = "미참여";
          opStat.className = "none";
        }
      }
      if (favorStat) {
        if (todayFavorRow) {
          favorStat.textContent = "참여완료";
          favorStat.className = "done";
        } else {
          favorStat.textContent = "미참여";
          favorStat.className = "none";
        }
      }

      if (bestOpRow && opCard) {
        const g = normalizeFullGrade(bestOpRow.grade);
        opCard.innerHTML = `
          <div class="stamp-kicker">BEST GRADE</div>
          <div class="stamp-title">${g}</div>
          <div class="stamp-desc">${formatStampDate(bestOpRow.date_key)}<br>${g} 등급 유지중</div>
        `;
        paintOpCardByGrade(opCard, g);
      } else if (todayOpRow && opCard) {
        const g = normalizeFullGrade(todayOpRow.grade) || "완료";
        opCard.innerHTML = `
          <div class="stamp-kicker">TODAY STAMP</div>
          <div class="stamp-title">${g}</div>
          <div class="stamp-desc">${formatStampDate(todayOpRow.date_key)}<br>OP 참여 완료</div>
        `;
        paintOpCardByGrade(opCard, g);
      } else if (opCard) {
        // 만료된 등급도 없고 오늘 참여도 안 했다면 원래 기본 스탬프로 돌려놓습니다.
        opCard.innerHTML = `
          <div class="stamp-kicker">TOURNAMENT</div>
          <div class="stamp-title">OP</div>
          <div class="stamp-desc">직각 토너먼트 진입 후<br>시즌 도장 표시</div>
        `;
        // 카드 스타일도 기본으로 리셋
        opCard.style.background = "";
        opCard.style.borderColor = "";
        opCard.style.boxShadow = "";
      }

      if (todayFavorRow && favorCard) {
        favorCard.innerHTML = `
          <div class="stamp-kicker">TODAY STAMP</div>
          <div class="stamp-title">완료</div>
          <div class="stamp-desc">${formatStampDate(todayFavorRow.date_key)}<br>호감 참여 완료</div>
        `;
        favorCard.style.background = "linear-gradient(180deg, rgba(255,120,170,.12), rgba(255,255,255,.02))";
        favorCard.style.borderColor = "rgba(255,120,170,.32)";
        favorCard.style.boxShadow = "0 0 0 1px rgba(255,120,170,.08) inset, 0 0 18px rgba(255,120,170,.10)";
   
      } else if (favorCard) {
        // 오늘 호감 참여가 없다면 기본 상태로 돌려놓습니다.
        favorCard.innerHTML = `
          <div class="stamp-kicker">FAVORITE</div>
          <div class="stamp-title">호감</div>
          <div class="stamp-desc">호감 토너먼트 진입 후<br>참여 도장 표시</div>
        `;
        favorCard.style.background = "";
        favorCard.style.borderColor = "";
        favorCard.style.boxShadow = "";
      }


    } catch (e) {
      console.error("applyHomeTournamentStamps error:", e);
    }
  }

  applyHomeTournamentStamps();

  // 토너먼트를 하고 홈으로 "뒤로가기/탭 복귀"하면 페이지가 다시 로드되지 않아 상태가 옛날 그대로 남음 → 돌아왔을 때 다시 확인
  (function () {
    let last = Date.now();
    const refresh = () => {
      if (Date.now() - last < 8000) return; // 너무 잦은 요청 방지
      last = Date.now();
      applyHomeTournamentStamps();
    };
    window.addEventListener("pageshow", (e) => { if (e.persisted) { last = 0; refresh(); } });
    document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") refresh(); });
    window.addEventListener("focus", refresh);
  })();



  // ===== 모달 이벤트 =====
  document.getElementById("btnStampGuide")?.addEventListener("click", async () => {
    openModal("stampGuideOverlay");
    await loadStampGuide();
  });

  document.getElementById("btnStampGuideMobile")?.addEventListener("click", async () => {
    closeDrawer();
    openModal("stampGuideOverlay");
    await loadStampGuide();
  });

  document.getElementById("stampGuideClose")?.addEventListener("click", () => {
    closeModal("stampGuideOverlay");
  });

  document.getElementById("stampGuideOverlay")?.addEventListener("click", (e) => {
    if (e.target === e.currentTarget) closeModal("stampGuideOverlay");
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      closeDrawer();
      closeModal("stampGuideOverlay");
    }
  });
}
// defer 스크립트는 파싱 직후 실행 → DOMContentLoaded를 기다리면 첫 페인트에 빈 헤더가 한 프레임 보일 수 있음
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", loaviewInitShellAndChrome);
} else {
  loaviewInitShellAndChrome();
}

// ===== 광고: ads.js 로더 + 상단 광고 "자리" 만들기 =====
//  광고 요청·새로고침·레일·푸터 광고는 전부 js/ads.js 가 담당합니다.
//  여기서는 (1) ads.js 불러오기 (2) 페이지마다 상단 광고 자리(#tourney-ad-wrapper) 만들기 (3) 모바일 문구 스타일만 합니다.

// (1) ads.js 로더 — common.js 와 같은 폴더의 ads.js 를 불러옴
(function () {
  try {
    if (document.querySelector('script[src*="ads.js"]')) return;
    var cs = document.currentScript || document.querySelector('script[src*="/js/common.js"]');
    var base = (cs && cs.src) ? cs.src : (location.origin + "/js/common.js");
    var el = document.createElement("script");
    el.src = new URL("ads.js", base).href + "?v=20261206d";
    el.async = true;
    (document.head || document.documentElement).appendChild(el);
  } catch (e) {}
})();

// (2) 상단 광고 자리 만들기 (광고는 ads.js 가 채움)
document.addEventListener("DOMContentLoaded", () => {
  // 캐릭터/직각 티어 페이지는 전용 상단 대형 자리(.lvs-gptslot)를 쓰므로 제외
  if (document.body.classList.contains("lvs-topad-page")) return;

  function ensureStyle() {
    if (document.getElementById("loaview-center-gpt-css")) return;
    const s = document.createElement("style");
    s.id = "loaview-center-gpt-css";
    s.textContent =
      ".tourney-top-ad-wrap,.lv-top-slot,.simple-top-ad-wrap,.ad-slot-responsive,.loaview-center-ad{" +
      "width:100%;max-width:970px;margin-left:auto;margin-right:auto;" +
      "display:flex!important;justify-content:center!important;align-items:center;" +
      "text-align:center;box-sizing:border-box;}";
    document.head.appendChild(s);
  }
  ensureStyle();

  const tourneyHero = document.querySelector(
    ".tournament-hero, .winrate-hero, .tier-hero, .ranking-hero, .history-hero, .classwin-hero, .synergy-hero, .hero-arc-grid, .hero-arc-passive, .market-hero"
  );

  if (!document.getElementById("tourney-ad-wrapper") && tourneyHero) {
    const adBox = document.createElement("div");
    adBox.id = "tourney-ad-wrapper";
    adBox.className = "tourney-top-ad-wrap";
    adBox.style.cssText =
      "width:100%;max-width:970px;overflow:visible;box-sizing:border-box;display:flex;justify-content:center;align-items:center;margin:14px auto 14px;min-height:50px;";

    const lvsSlot = document.getElementById("lvsAdSlot");
    if (lvsSlot) {
      adBox.style.margin = "0 auto";
      lvsSlot.appendChild(adBox);
    } else {
      tourneyHero.parentNode.insertBefore(adBox, tourneyHero.nextSibling);
      const divider = document.createElement("div");
      divider.className = "divider common-divider-bottom";
      divider.style.cssText = "margin-top:14px;margin-bottom:16px;";
      divider.innerHTML = '<hr class="divider-line">';
      adBox.parentNode.insertBefore(divider, adBox.nextSibling);
    }
  }

  // 메인 홈 / rank / class / tools: 래퍼가 없으면 만들어 둠
  if (!document.getElementById("tourney-ad-wrapper")) {
    const path = (location.pathname || "").replace(/\.html$/, "") || "/";
    const isHomePath = path === "/" || path === "/index";
    if (isHomePath || /\/rank(\/|$)/.test(path) || /\/class\//.test(path) || /\/tools\//.test(path)) {
      const adBox = document.createElement("div");
      adBox.id = "tourney-ad-wrapper";
      adBox.className = "lv-top-slot tourney-top-ad-wrap";
      adBox.style.cssText =
        "width:100%;max-width:970px;overflow:visible;box-sizing:border-box;display:flex;justify-content:center;align-items:center;margin:12px auto 16px;min-height:50px;";

      if (isHomePath) {
        const hero = document.querySelector("section.hero, section.lv-hero, .lv-hero");
        const page = document.querySelector(".page, .home-main-area");
        if (hero && hero.parentNode) {
          const after = hero.nextElementSibling;
          if (after && after.classList && after.classList.contains("divider")) {
            hero.parentNode.insertBefore(adBox, after);
          } else {
            hero.parentNode.insertBefore(adBox, hero.nextSibling);
          }
        } else if (page && page.parentNode) {
          page.parentNode.insertBefore(adBox, page);
        } else {
          document.body.appendChild(adBox);
        }
      } else {
        const main = document.querySelector(".main") || document.querySelector(".app main");
        if (main) {
          const lvsSlot = document.getElementById("lvsAdSlot");
          if (lvsSlot) lvsSlot.appendChild(adBox);
          else {
            const hero = main.querySelector("section, .tournament-hero, .page-hero") || main.firstElementChild;
            if (hero && hero.parentNode) hero.parentNode.insertBefore(adBox, hero.nextSibling);
            else main.insertBefore(adBox, main.firstChild);
          }
        }
      }
    }
  }
});

// (3) 모바일 안내 문구 스타일 (기존 그대로)
(function(){
  if (document.getElementById("loaview-mobile-tag-only")) return;
  var s=document.createElement("style");
  s.id="loaview-mobile-tag-only";
  s.textContent="@media (max-width:760px){.lvs-tag{font-size:14px!important;line-height:1.4!important;height:auto!important;min-height:0!important;max-width:calc(100vw - 24px)!important;margin-left:auto!important;margin-right:auto!important;white-space:normal!important;overflow-wrap:anywhere!important;word-break:keep-all!important;text-align:center!important;}}";
  (document.head||document.documentElement).appendChild(s);
})();
