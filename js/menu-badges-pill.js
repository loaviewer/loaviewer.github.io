
(function () {
  "use strict";

 
  if (window.__loaviewBadgesLoaded) return;
  window.__loaviewBadgesLoaded = true;


  const HOME_ONLY = false;


  const SEEN_KEY = "loaview-menu-badge-seen";

  const MENU_BADGES = [
    // ----------------------------------------------------------
    // 홈
    // ----------------------------------------------------------
    { menu: "홈", type: 1, color: "z" },

    // ----------------------------------------------------------
    // 잔혈컷 간편보기
    // ----------------------------------------------------------
    { menu: "잔혈컷 간편보기", type: 2, color: "p" }, // 
    { menu: "레벨별 보기", type: 2, color: "r" },
    { menu: "레이드별 보기", type: 2, color: "r" }, // 

    // ----------------------------------------------------------
    // 잔혈컷 정밀계산
    // ----------------------------------------------------------
    { menu: "잔혈컷 정밀계산", type: 2, color: "p" },
    { menu: "세르카", type: 2, color: "r" }, // Hot / 레드
    { menu: "지평의 성당", type: 2, color: "r" },
    { menu: "벨가르딘", type: 2, color: "r" }, // Hot / 레드
    { menu: "가디언 토벌", type: 1, color: "z" },
    { menu: "익스트림", type: 1, color: "z" },

    // ----------------------------------------------------------
    // 직각 토너먼트
    // ----------------------------------------------------------
    { menu: "직각 토너먼트", type: 1, color: "z" }, // Update / 오렌지
    { menu: "토너먼트 시작", type: 1, color: "z" },
    { menu: "티어표 (최근)", type: 1, color: "z" },
    { menu: "직각 랭킹보드", type: 1, color: "z" }, // Update / 오렌지
    { menu: "직각 OP승률표", type: 1, color: "z" }, // Update / 오렌지
    { menu: "우승자 분석", type: 1, color: "z" },
    { menu: "승률 변화표", type: 1, color: "z" },

    // ----------------------------------------------------------
    // 클래스 정보
    // ----------------------------------------------------------
    { menu: "클래스 정보", type: 1, color: "z" },
    { menu: "시너지표", type: 1, color: "z" },
    { menu: "아크그리드", type: 1, color: "z" },
    { menu: "아크패시브", type: 1, color: "z" },

    // ----------------------------------------------------------
    // 편의 도구
    // ----------------------------------------------------------
    { menu: "편의 도구", type: 2, color: "p" }, // Update / 오렌지
    { menu: "경매 계산기", type: 1, color: "z" },
    { menu: "시세 정보", type: 2, color: "r" }
  ];

  const TYPE_TEXT = {
    2: "New",
    3: "Hot",
    4: "Update"
  };

  const COLOR_VALUE = {
    b: "#3b82f6", // 블루
    r: "#ef4444", // 레드
    o: "#f59e0b", // 오렌지
    g: "#22c55e", // 그린
    p: "#a855f7", // 퍼플
    z: "#64748b"  // 기본색
  };

  function normalize(text) {
    return String(text || "")
      .replace(/[▼▾]/g, "")
      .replace(/👑/g, "")
      .replace(/\s+/g, " ")
      .trim();
  }

  function getSetting(label) {
    const wanted = normalize(label);
    return MENU_BADGES.find((item) => normalize(item.menu) === wanted) || null;
  }

  function getLabel(element) {
    const clone = element.cloneNode(true);
    clone.querySelectorAll(".loaview-menu-badge,.gnb-caret").forEach((node) => node.remove());
    return normalize(clone.textContent);
  }

  function loadSeen() {
    try { return JSON.parse(localStorage.getItem(SEEN_KEY) || "{}") || {}; } catch (e) { return {}; }
  }
  function saveSeen(seen) {
    try { localStorage.setItem(SEEN_KEY, JSON.stringify(seen)); } catch (e) {}
  }
  function versionOf(label) {
    const setting = getSetting(label);
    return (setting && setting.ver) || 1;
  }
  function isSeen(label, seen) {
    return seen[label] === versionOf(label);
  }

  function addBadge(element, setting) {
    if (!element || !setting || !TYPE_TEXT[setting.type]) return;
    const text = TYPE_TEXT[setting.type];
    const color = COLOR_VALUE[setting.color] || COLOR_VALUE.z;
    const key = text + "|" + color;
    let badge = element.querySelector(":scope > .loaview-menu-badge");
    if (!badge) {
      badge = document.createElement("span");
      badge.className = "loaview-menu-badge";
      element.appendChild(badge);
    }
    /* 값이 바뀐 경우에만 수정 → DOM 변경이 반복되어 무한 루프에 빠지는 것을 방지 */
    if (badge.dataset.badgeKey !== key) {
      badge.dataset.badgeKey = key;
      badge.textContent = text;
      badge.style.backgroundColor = color;
      badge.setAttribute("aria-label", text);
    }
  }

  function removeBadge(element) {
    const badge = element.querySelector(":scope > .loaview-menu-badge");
    if (badge) badge.remove();
  }

  function shouldShow(element, label, seen) {
    /* 하위 메뉴 / 모바일 메뉴 링크: 그 페이지를 방문했으면 숨김 */
    if (element.matches(".gnb-dropdown-link,.gnb-drawer-link")) return !isSeen(label, seen);

    /* 상단 메뉴: 하위 메뉴 상태를 따라감 */
    const item = element.closest(".gnb-nav-item");
    const kids = item ? Array.from(item.querySelectorAll(".gnb-dropdown-link")) : [];
    if (!kids.length) return true;
    const badged = kids.filter((kid) => {
      const setting = getSetting(getLabel(kid));
      return setting && setting.type > 1;
    });
    if (badged.length) return badged.some((kid) => !isSeen(getLabel(kid), seen));
    return !kids.some((kid) => isSeen(getLabel(kid), seen));
  }

  function applyBadges() {
    const selector = ".gnb-link,.gnb-trigger,.gnb-dropdown-link,.gnb-drawer-link";
    const elements = Array.from(document.querySelectorAll(selector));
    const seen = loadSeen();

    /* 1) 지금 보고 있는 페이지를 '방문함'으로 기록 (모든 페이지에서 실행) */
    let changed = false;
    elements.forEach((element) => {
      if (!element.classList.contains("active")) return;
      if (!element.matches(".gnb-dropdown-link,.gnb-drawer-link")) return;
      const label = getLabel(element);
      if (!label) return;
      const ver = versionOf(label);
      if (seen[label] !== ver) { seen[label] = ver; changed = true; }
    });
    if (changed) saveSeen(seen);

    /* 2) 뱃지 표시는 메인(홈)에서만 */
    if (HOME_ONLY && !isHomePage()) return;
    elements.forEach((element) => {
      const label = getLabel(element);
      const setting = getSetting(label);
      if (!setting || setting.type <= 1) return;
      if (shouldShow(element, label, seen)) addBadge(element, setting);
      else removeBadge(element);
    });
  }

  let queued = false;
  function scheduleApply() {
    if (queued) return;
    queued = true;
    requestAnimationFrame(function () {
      queued = false;
      applyBadges();
    });
  }

  function isHomePage() {
    const path = (location.pathname || "/").replace(/\/index(\.html)?$/i, "/");
    return path === "/" || path === "";
  }

  function boot() {
    applyBadges();
    try {
      const observer = new MutationObserver(scheduleApply);
      observer.observe(document.body, { childList: true, subtree: true });
    } catch (e) {}
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot, { once: true });
  } else {
    boot();
  }
})();
