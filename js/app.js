/* ============================================================
   Mega Pizza Tamanghasset — app.js
   Language packs (window.MENU_PACKS.<code>) are loaded by the
   data.*.js files. This file renders the current language,
   handles the splash, search, scroll-spy rail and the
   call-to-order sheet.
   ============================================================ */
(function () {
  "use strict";

  var PACKS = window.MENU_PACKS || {};
  var CODES = ["en", "fr", "es", "ar"];
  var LANG_LABELS = { en: "English", fr: "Français", ar: "العربية", es: "Español" };
  var LANG_SHORT = { en: "EN", fr: "FR", ar: "AR", es: "ES" };
  var LANG_KEY = "mpizza:lang";
  var SEEN_KEY = "mpizza:seen";
  var SECTION_EMOJI = { pizza: "🍕", fast: "🌮", mains: "🍖", chicken: "🍗", sides: "🥗" };

  var pack = null;
  var searchQuery = "";
  var activeChip = null;
  var spySuspended = 0;      // timestamp until which scroll-spy stays quiet
  var spyTimer = null;
  var chromeHidden = false;  // top chrome (header + rail) currently slid away
  var jumpActive = false;    // a programmatic smooth scroll owns the chrome
  var jumpTimer = null;
  var jumpLastY = -1;
  var lastScrollY = 0;

  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  /* ---------------------------------------------------------- language */
  function detectLang() {
    var qs = new URLSearchParams(location.search).get("lang");
    if (qs && PACKS[qs]) return qs;
    try {
      var saved = localStorage.getItem(LANG_KEY);
      if (saved && PACKS[saved]) return saved;
    } catch (e) { /* private mode */ }
    var nav = (navigator.languages || [navigator.language || ""]).map(function (l) {
      return String(l).toLowerCase().split("-")[0];
    });
    for (var i = 0; i < nav.length; i++) {
      if (PACKS[nav[i]]) return nav[i];
    }
    return PACKS.en ? "en" : CODES.filter(function (c) { return PACKS[c]; })[0];
  }

  function setLang(code) {
    if (!PACKS[code]) return;
    pack = PACKS[code];
    try { localStorage.setItem(LANG_KEY, code); } catch (e) {}
    document.documentElement.lang = code;
    document.documentElement.dir = pack.meta.dir;
    document.title = pack.meta.title;
    var md = document.querySelector('meta[name="description"]');
    if (md) md.setAttribute("content", pack.meta.description);

    applyUiStrings();
    renderRail();
    renderSections();
    renderHours();
    renderContact();
    updateSplash();
    buildLangMenu();
    $("#langCurrent").textContent = LANG_SHORT[code];
    $("#searchInput").placeholder = ui("searchPlaceholder");
    $("#searchInput").setAttribute("aria-label", ui("navSearch"));
    if (searchQuery) runSearch();
    setActiveChip(null);
  }

  function ui(key) { return pack.ui[key]; }

  function applyUiStrings() {
    $$("[data-ui]").forEach(function (el) {
      var v = ui(el.getAttribute("data-ui"));
      if (v != null) el.textContent = v;
    });
    $$("[data-ui-ph]").forEach(function (el) {
      var v = ui(el.getAttribute("data-ui-ph"));
      if (v != null) el.setAttribute("placeholder", v);
    });
    $$("[data-ui-html]").forEach(function (el) {
      var v = ui(el.getAttribute("data-ui-html"));
      if (v != null) el.innerHTML = v;
    });
    // map + reservation from the restaurant block
    $("#mapLink").href = pack.restaurant.mapLink;
    $("#mapFrame").src = pack.restaurant.mapEmbed;
    $("#resCall").href = "tel:" + pack.restaurant.phones[0];
    $("#footRights").textContent = "© 2026 Mega Pizza Tamanghasset. " + ui("footRights");
    $("#toTop").setAttribute("aria-label", ui("backTop"));
    $("#callSheetClose").setAttribute("aria-label", ui("close"));

    // the single splash entry
    $("#splashMenuText").textContent = ui("splashMenu");
    $("#splashMenuSub").textContent = ui("splashMenuSub");
    renderCallSheet();
  }

  /* ---------------------------------------------------------- splash */
  function updateSplash() {
    var txt = escapeHtml(ui("splashWelcome"));
    txt = txt.replace(/Mega Pizza Tamanghasset/g, "<em>Mega Pizza Tamanghasset</em>")
             .replace(/ميغا بيتزا تمنغست/g, "<em>ميغا بيتزا تمنغست</em>");
    $("#splashWelcome").innerHTML = txt;
    $("#splashSub").textContent = ui("splashSub");
    $("#splashLangs").setAttribute("aria-label", ui("splashLangLabel"));
    $$("#splashLangs .lang-btn").forEach(function (b) {
      b.setAttribute("aria-pressed", String(b.dataset.lang === (document.documentElement.lang)));
    });
  }

  function hideSplash() {
    var sp = $("#splash");
    if (!sp || sp.hidden) return;
    sp.classList.add("is-leaving");
    try { sessionStorage.setItem(SEEN_KEY, "1"); } catch (e) {}
    setTimeout(function () { sp.hidden = true; document.body.style.overflow = ""; }, 480);
  }

  function initSplash() {
    var sp = $("#splash");
    var seen = false;
    try { seen = sessionStorage.getItem(SEEN_KEY) === "1"; } catch (e) {}
    var qs = new URLSearchParams(location.search);
    if (seen || qs.get("splash") === "0") {
      sp.hidden = true;
      return;
    }
    document.body.style.overflow = "hidden";
    // the single entry point: the menu
    $("#splashMenu").addEventListener("click", function () { hideSplash(); });
    $$("#splashLangs .lang-btn").forEach(function (b) {
      b.addEventListener("click", function () { setLang(b.dataset.lang); });
    });
    document.addEventListener("keydown", function esc(e) {
      if (e.key === "Escape" && !sp.hidden) { hideSplash(); document.removeEventListener("keydown", esc); }
    });
  }

  /* ---------------------------------------------------------- rail */
  function renderRail() {
    var root = $("#railScroller");
    root.innerHTML = "";
    pack.categories.forEach(function (c) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "chip";
      b.dataset.cat = c.id;
      b.innerHTML = '<span class="chip__dot" aria-hidden="true"></span>' + escapeHtml(c.name);
      b.addEventListener("click", function () {
        var target = document.getElementById("cat-" + c.id);
        if (!target) return;
        searchClear(false);
        setCatOpen(target, true);                   // open before we measure
        spySuspended = Date.now() + 900;          // let the click's smooth scroll win
        showChrome();                            // reveal the bars the chip sits in
        setActiveChip(c.id);
        var top = target.getBoundingClientRect().top + window.pageYOffset -
                  headerOffset() + 2;
        window.scrollTo({ top: top, behavior: "smooth" });
      });
      root.appendChild(b);
    });
  }

  function headerOffset() {
    var h = $(".site-header").offsetHeight;
    var r = $("#rail").offsetHeight;
    return h + r + 8;
  }

  /* -------- top chrome auto-hide ---------------------------------
     The header and the category rail leave together: the rail sticks
     under the header, so hiding only the header would strand it over a
     64px gap. Anything that jumps the page reveals them first and then
     owns the chrome until the smooth scroll settles, otherwise its own
     deltas would hide the bars again halfway there.              */
  function closeMoreMenu() {
    var m = $("#moreMenu");
    if (!m || m.hidden) return;
    m.hidden = true;
    var b = $("#moreToggle");
    if (b) b.setAttribute("aria-expanded", "false");
  }

  function setChromeHidden(hide) {
    if (chromeHidden === hide) return;
    chromeHidden = hide;
    $(".site-header").classList.toggle("is-hidden", hide);
    $("#rail").classList.toggle("is-hidden", hide);
    if (hide) closeMoreMenu();
  }

  /* A jump keeps the bars up until the page has actually stopped moving.
     A fixed timeout is not enough: it can expire while a long smooth
     scroll is still in flight (or while its scroll events are still
     queued), which re-hides the bars and strands the section under a
     132px hole. The position is re-checked instead of the clock, so
     this is immune to late event delivery.                       */
  function noteJump() {
    jumpActive = true;
    jumpLastY = window.pageYOffset;
    clearTimeout(jumpTimer);
    jumpTimer = setTimeout(watchJumpSettle, 350);
  }

  function watchJumpSettle() {
    var y = window.pageYOffset;
    if (y !== jumpLastY) {
      jumpLastY = y;
      jumpTimer = setTimeout(watchJumpSettle, 350);
      return;
    }
    jumpActive = false;
    lastScrollY = y;
  }

  function showChrome() {
    noteJump();
    setChromeHidden(false);
    lastScrollY = window.pageYOffset;
  }

  function jumpTo(hash) {
    var t = document.querySelector(hash);
    if (!t) return;
    showChrome();
    t.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function setActiveChip(catId) {
    activeChip = catId;
    $$(".chip", $("#railScroller")).forEach(function (c) {
      c.classList.toggle("is-active", c.dataset.cat === catId);
    });
    if (catId) centerChip(catId);
  }

  /* center the chip INSIDE the rail only — never scroll the page */
  function centerChip(catId) {
    var scroller = $("#railScroller");
    var chip = scroller.querySelector('.chip[data-cat="' + cssEscape(catId) + '"]');
    if (!chip) return;
    var left = chip.offsetLeft - (scroller.clientWidth - chip.offsetWidth) / 2;
    var max = scroller.scrollWidth - scroller.clientWidth;
    scroller.scrollTo({ left: Math.max(0, Math.min(left, max)), behavior: "smooth" });
  }

  function initSpy() {
    var blocks = function () { return $$(".cat-block"); };
    window.addEventListener("scroll", function () {
      if (Date.now() < spySuspended) return;
      clearTimeout(spyTimer);
      spyTimer = setTimeout(function () {
        if (Date.now() < spySuspended) return;
        var y = window.pageYOffset + headerOffset() + 30;
        var list = blocks();
        var current = null;
        for (var i = 0; i < list.length; i++) {
          if (list[i].offsetTop <= y) current = list[i].dataset.cat;
        }
        if (current && current !== activeChip) setActiveChip(current);
      }, 90);
    }, { passive: true });
  }

  /* ---------------------------------------------------------- menu */
  /* page section order comes straight from the pack */
  function sectionIds() {
    return (pack.sections || []).map(function (s) { return s.id; });
  }

  function sectionTitle(id) {
    return { pizza: ui("secPizza"), fast: ui("secFast"), mains: ui("secMains"),
             chicken: ui("secChicken"), sides: ui("secSides") }[id] || id;
  }

  /* -------- collapsible categories ---------------------------------
     The whole category header is one <button>. Categories are collapsed
     below 1024px (the menu is 30k px tall on a phone otherwise) and
     expanded on desktop, which keeps the original look.              */
  var WIDE_MIN = 1024;

  function isWide() { return window.innerWidth >= WIDE_MIN; }

  function setCatOpen(block, open) {
    if (!block) return;
    block.dataset.open = open ? "true" : "false";
    var btn = block.querySelector(".cat-toggle");
    if (btn) btn.setAttribute("aria-expanded", open ? "true" : "false");
  }

  /* mode: "open" (search results must all be visible) or "default" */
  function syncCatOpen(mode) {
    $$(".cat-block").forEach(function (b) {
      setCatOpen(b, mode === "open" ? true : isWide());
    });
  }

  function iconChevron() {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" ' +
           'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
           '<path d="M6 9l6 6 6-6"/></svg>';
  }

  function renderSections() {
    var root = $("#sectionsRoot");
    root.innerHTML = "";
    sectionIds().forEach(function (secId) {
      var cats = pack.categories.filter(function (c) { return c.section === secId; });
      if (!cats.length) return;
      var items = pack.items.filter(function (i) { return i.section === secId; });
      if (!items.length) return;

      var sec = document.createElement("section");
      sec.className = "section-block";
      sec.id = "section-" + secId;

      var head = document.createElement("div");
      head.className = "section-head";
      head.id = "sec-" + secId;
      head.innerHTML =
        '<span class="section-emoji" aria-hidden="true">' + SECTION_EMOJI[secId] + '</span>' +
        '<h2>' + escapeHtml(sectionTitle(secId)) + '</h2>' +
        '<span class="count">' + items.length + "</span>";
      sec.appendChild(head);

      cats.forEach(function (c) {
        var catItems = items.filter(function (i) { return i.cat === c.id; });
        if (!catItems.length) return;
        var block = document.createElement("div");
        block.className = "cat-block";
        block.id = "cat-" + c.id;
        block.dataset.cat = c.id;

        var gridId = "grid-" + c.id;
        var h3 = document.createElement("h3");
        var toggle = document.createElement("button");
        toggle.type = "button";
        toggle.className = "cat-toggle";
        toggle.setAttribute("aria-expanded", "false");
        toggle.setAttribute("aria-controls", gridId);
        toggle.innerHTML =
          '<span class="cat-name">' + escapeHtml(c.name) + "</span>" +
          '<span class="cat-count">' + catItems.length + "</span>" +
          '<span class="cat-line" aria-hidden="true"></span>' +
          '<span class="cat-chev" aria-hidden="true">' + iconChevron() + "</span>";
        toggle.addEventListener("click", function () {
          setCatOpen(block, block.dataset.open !== "true");
        });
        h3.appendChild(toggle);
        block.appendChild(h3);

        var grid = document.createElement("div");
        grid.className = "grid";
        grid.id = gridId;
        catItems.forEach(function (it) { grid.appendChild(renderCard(it)); });
        block.appendChild(grid);

        setCatOpen(block, isWide());
        sec.appendChild(block);
      });
      root.appendChild(sec);
    });
  }

  /* -------- the single presentation --------------------------------
     One list, one card type: name, badges, description and the price
     (or the full size table for pizzas).                            */

  function renderCard(item) {
    var card = document.createElement("article");
    card.className = "card";
    card.id = "item-" + item.id;
    // name + description + note + category + section, so typing "tacos"
    // or "pizza" finds the whole group even when items are named
    // "Chicken", "Merguez" …
    var cat = pack.categories.filter(function (c) { return c.id === item.cat; })[0];
    card.dataset.search = (item.name + " " + (item.desc || "") + " " + (item.note || "") + " " +
      (cat ? cat.name + " " + sectionTitle(item.section) : "")).toLowerCase();
    card.dataset.itemId = item.id;

    var top = document.createElement("div");
    top.className = "card__top";
    var name = document.createElement("h4");
    name.className = "card__name";
    name.textContent = item.name;
    top.appendChild(name);
    card.appendChild(top);

    if (item.badges && item.badges.length) {
      var bl = document.createElement("div");
      bl.className = "badges";
      item.badges.forEach(function (b) {
        var s = document.createElement("span");
        s.className = "badge badge--" + b;
        s.textContent = ui("badge" + b.charAt(0).toUpperCase() + b.slice(1)) || b;
        bl.appendChild(s);
      });
      card.appendChild(bl);
    }

    if (item.desc) {
      var d = document.createElement("p");
      d.className = "card__desc";
      d.textContent = item.desc;
      card.appendChild(d);
    }
    if (item.note) {
      var n = document.createElement("p");
      n.className = "card__note";
      n.textContent = item.note;
      card.appendChild(n);
    }

    var foot = document.createElement("div");
    foot.className = "card__foot";

    var prices = item.prices || {};
    var sizeKeys = ["L", "XL", "XXL", "XXXL"];
    var hasSizes = sizeKeys.some(function (k) { return prices[k] != null; });

    if (hasSizes) {
      // every size with its own price, read-only — ordering is by phone
      var sizes = document.createElement("div");
      sizes.className = "sizes";
      sizeKeys.forEach(function (k) {
        if (prices[k] == null) return;
        var p = document.createElement("span");
        p.className = "size-pill";
        p.innerHTML = "<b>" + k + "</b><span>" + fmt(prices[k]) + "</span>";
        sizes.appendChild(p);
      });
      foot.appendChild(sizes);
    } else {
      var price = document.createElement("span");
      price.className = "price";
      price.innerHTML = fmt(prices.single) + " <small>" + escapeHtml(ui("priceSuffix")) + "</small>";
      foot.appendChild(price);
    }

    card.appendChild(foot);
    return card;
  }

  /* ---------------------------------------------------------- search */
  function runSearch() {
    var q = searchQuery.trim().toLowerCase();
    var visible = 0;
    $$(".card").forEach(function (card) {
      var hit = !q || card.dataset.search.indexOf(q) !== -1;
      card.classList.toggle("is-hidden", !hit);
      if (hit) visible++;
    });
    $$(".cat-block").forEach(function (b) {
      var any = $$(".card", b).some(function (c) { return !c.classList.contains("is-hidden"); });
      b.style.display = any ? "" : "none";
    });
    $$(".section-block").forEach(function (s) {
      var any = $$(".card", s).some(function (c) { return !c.classList.contains("is-hidden"); });
      s.style.display = any ? "" : "none";
    });
    $("#noResults").hidden = visible > 0;
    $("#noResultsText").textContent = ui("noResults");
    // hits must be readable straight away: open every category while
    // searching, restore the responsive default when the query is cleared
    syncCatOpen(q ? "open" : "default");
    if (q) {
      $$(".chip").forEach(function (c) { c.classList.remove("is-active"); });
      activeChip = null;
    }
  }

  function searchClear(rerender) {
    searchQuery = "";
    $("#searchInput").value = "";
    if (rerender !== false) runSearch();
  }

  /* ---------------------------------------------------------- hours */
  function renderHours() {
    var root = $("#hoursList");
    root.innerHTML = "";
    // JS getDay(): 0=Sunday … 6=Saturday  →  pack hours use 0=Monday … 6=Sunday
    var today = (new Date().getDay() + 6) % 7;
    pack.restaurant.hours.forEach(function (h) {
      var row = document.createElement("div");
      row.className = "hours__row" + (h.d === today ? " is-today" : "");
      var day = ui("hoursDays")[h.d];
      row.innerHTML = "<b>" +
        (h.d === today ? '<span class="today-tag">' + escapeHtml(ui("hoursToday")) + "</span>" : "") +
        escapeHtml(day) + '</b><span class="t">' + h.open + " – " + h.close + "</span>";
      root.appendChild(row);
    });
  }

  /* ---------------------------------------------------------- contact */
  function renderContact() {
    var grid = $("#contactGrid");
    grid.innerHTML = "";
    var r = pack.restaurant;

    function card(iconCls, svg, lbl, val, href) {
      var a = document.createElement(href ? "a" : "div");
      a.className = "contact-card";
      if (href) { a.href = href; if (href.startsWith("http")) { a.target = "_blank"; a.rel = "noopener"; } }
      a.innerHTML =
        '<span class="ico ' + iconCls + '" aria-hidden="true">' + svg + "</span>" +
        '<span class="txt"><span class="lbl">' + escapeHtml(lbl) + '</span><span class="val">' +
        escapeHtml(val) + "</span></span>";
      grid.appendChild(a);
    }

    var phoneSvg = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z"/></svg>';
    var mailSvg = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m2 7 10 6 10-6"/></svg>';
    var pinSvg = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0z"/><circle cx="12" cy="10" r="3"/></svg>';

    r.phones.forEach(function (p, i) {
      card(i === 0 ? "" : (i === 1 ? "ico--black" : "ico--yellow"), phoneSvg,
           ui("contactPhones"), p, "tel:" + p.replace(/\s/g, ""));
    });
    card("ico--yellow", mailSvg, ui("contactEmail"), r.email, "mailto:" + r.email);
    card("ico--black", pinSvg, ui("contactAddress"), ui("contactAddressValue"), r.mapLink);

    // social row
    var soc = $("#socialRow");
    soc.innerHTML = "";
    var fb = document.createElement("a");
    fb.className = "btn btn--black";
    fb.href = r.facebook; fb.target = "_blank"; fb.rel = "noopener";
    fb.innerHTML = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M13.5 21v-8h2.7l.4-3.1h-3.1V7.9c0-.9.3-1.5 1.6-1.5h1.7V3.6c-.3 0-1.3-.1-2.5-.1-2.5 0-4.2 1.5-4.2 4.3v2.1H7.3V13h2.6v8h3.6z"/></svg>Facebook';
    soc.appendChild(fb);
    var ig = document.createElement("a");
    ig.className = "btn btn--red";
    ig.href = r.instagram; ig.target = "_blank"; ig.rel = "noopener";
    ig.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.2" cy="6.8" r="1.2" fill="currentColor" stroke="none"/></svg>Instagram';
    soc.appendChild(ig);

    // footer lists
    var fc = $("#footCats");
    fc.innerHTML = "";
    pack.categories.slice(0, 8).forEach(function (c) {
      var li = document.createElement("li");
      li.innerHTML = '<a href="#cat-' + c.id + '">' + escapeHtml(c.name) + "</a>";
      li.querySelector("a").addEventListener("click", function (e) {
        e.preventDefault();
        searchClear(false);
        var t = document.getElementById("cat-" + c.id);
        if (t) { spySuspended = Date.now() + 900; setActiveChip(c.id);
                 window.scrollTo({ top: t.getBoundingClientRect().top + window.pageYOffset - headerOffset() + 2, behavior: "smooth" }); }
      });
      fc.appendChild(li);
    });
    var fct = $("#footContact");
    fct.innerHTML = "";
    r.phones.forEach(function (p) {
      var li = document.createElement("li");
      li.innerHTML = '<a href="tel:' + p.replace(/\s/g, "") + '">' + escapeHtml(p) + "</a>";
      fct.appendChild(li);
    });
    var li2 = document.createElement("li");
    li2.innerHTML = '<a href="mailto:' + r.email + '">' + escapeHtml(r.email) + "</a>";
    fct.appendChild(li2);
  }

  /* ---------------------------------------------------------- call to order
     The single ordering control: a floating button opens a sheet with
     the restaurant's three numbers, each a tel: link. No cart, no
     checkout, no WhatsApp — ordering is a plain phone call.         */
  var ICON_PHONE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z"/></svg>';
  var ICON_ARROW = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>';

  /* "+213657580460" -> "+213 657 580 460" */
  function fmtPhone(p) {
    var s = String(p).replace(/[^\d+]/g, "");
    if (s.charAt(0) !== "+") return p;
    var d = s.slice(1);
    if (d.length === 12 && d.slice(0, 3) === "213") {
      var r = d.slice(3);
      return "+213 " + r.slice(0, 3) + " " + r.slice(3, 6) + " " + r.slice(6);
    }
    return p;
  }

  function renderCallSheet() {
    var list = $("#callSheetList");
    if (!list) return;
    list.innerHTML = "";
    pack.restaurant.phones.forEach(function (p, i) {
      var a = document.createElement("a");
      a.className = "call-sheet__num call-sheet__num--" + (i % 2 ? "b" : "a");
      a.href = "tel:" + p.replace(/\s/g, "");
      a.innerHTML =
        '<span class="call-sheet__ico" aria-hidden="true">' + ICON_PHONE + "</span>" +
        '<span class="call-sheet__txt"><b dir="ltr">' + escapeHtml(fmtPhone(p)) + "</b>" +
        "<small>" + escapeHtml(ui("contactPhones")) + "</small></span>" +
        '<span class="call-sheet__go" aria-hidden="true">' + ICON_ARROW + "</span>";
      list.appendChild(a);
    });
  }

  function openCallSheet(open) {
    var sheet = $("#callSheet");
    if (!sheet) return;
    sheet.classList.toggle("is-open", open);
    sheet.setAttribute("aria-hidden", String(!open));
    $("#callFab").setAttribute("aria-expanded", String(open));
    $("#overlay").classList.toggle("is-open", open);
    document.body.style.overflow = open ? "hidden" : "";
    if (open) $("#callSheetClose").focus();
    else $("#callFab").focus();
  }

  /* ---------------------------------------------------------- misc */
  function fmt(n) {
    return Number(n).toLocaleString("en-US");
  }

  function escapeHtml(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function cssEscape(s) { return String(s).replace(/["\\]/g, "\\$&"); }

  function buildLangMenu() {
    var menu = $("#langMenu");
    menu.innerHTML = "";
    CODES.filter(function (c) { return PACKS[c]; }).forEach(function (c) {
      var b = document.createElement("button");
      b.type = "button";
      b.setAttribute("role", "menuitem");
      b.setAttribute("aria-current", String(c === document.documentElement.lang));
      b.innerHTML = "<span>" + LANG_LABELS[c] + '</span><span class="code">' + LANG_SHORT[c] + "</span>";
      b.addEventListener("click", function () {
        setLang(c);
        menu.hidden = true;
        $("#langToggle").setAttribute("aria-expanded", "false");
      });
      menu.appendChild(b);
    });
  }

  /* ---------------------------------------------------------- jump bar */
  function initJumpBar() {
    var bar = $("#jumpBar");
    if (!bar) return;
    // every anchor on the page is handled by the delegated jumpTo()
    // listener in initChrome() — this bar only needs its stacking + reveal
    setTimeout(function () { bar.classList.add("is-visible"); }, 260);
  }

  function initChrome() {
    // search text bar now lives in the hero — typing is enough, no toggle
    var deb;
    $("#searchInput").addEventListener("input", function () {
      searchQuery = this.value;
      clearTimeout(deb);
      deb = setTimeout(runSearch, 140);
    });

    // three-dot menu: Search · Location · Contact · Opening hours
    var mBtn = $("#moreToggle"), mMenu = $("#moreMenu");
    mBtn.addEventListener("click", function (e) {
      e.stopPropagation();
      var open = mMenu.hidden;
      mMenu.hidden = !open;
      mBtn.setAttribute("aria-expanded", String(open));
      if (open) {
        var first = mMenu.querySelector("button, a");
        if (first) first.focus();
      }
    });
    document.addEventListener("click", function (e) {
      if (!mMenu.hidden && !mMenu.contains(e.target)) closeMoreMenu();
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && !mMenu.hidden) { closeMoreMenu(); mBtn.focus(); }
    });
    $("#moreSearch").addEventListener("click", function () {
      closeMoreMenu();
      showChrome();
      var input = $("#searchInput");
      input.scrollIntoView({ behavior: "smooth", block: "center" });
      input.focus({ preventScroll: true });
    });

    // call to order: FAB -> sheet of the three numbers -> tel: link
    $("#callFab").addEventListener("click", function () { openCallSheet(true); });
    $("#callSheetClose").addEventListener("click", function () { openCallSheet(false); });
    $("#overlay").addEventListener("click", function () { openCallSheet(false); });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && $("#callSheet").classList.contains("is-open")) openCallSheet(false);
    });
    $("#callSheetList").addEventListener("click", function (e) {
      if (e.target.closest && e.target.closest('a[href^="tel:"]')) openCallSheet(false);
    });

    // lang menu
    $("#langToggle").addEventListener("click", function (e) {
      e.stopPropagation();
      var menu = $("#langMenu");
      menu.hidden = !menu.hidden;
      this.setAttribute("aria-expanded", String(!menu.hidden));
    });
    document.addEventListener("click", function (e) {
      var menu = $("#langMenu");
      if (!menu.hidden && !menu.contains(e.target)) {
        menu.hidden = true;
        $("#langToggle").setAttribute("aria-expanded", "false");
      }
    });

    // Auto-hide the top chrome: gone on the way down, back on the way up.
    // The position is sampled on a timer rather than read from scroll
    // events — scroll events can arrive long after the page has already
    // moved, and comparing against a stale last position decides the
    // wrong direction (bars stuck hidden after an upward scroll).
    // A dead zone keeps a stationary page (or rubber-banding) from flickering.
    lastScrollY = window.pageYOffset;
    setInterval(function () {
      var y = window.pageYOffset;
      var dy = y - lastScrollY;
      lastScrollY = y;
      if (jumpActive) { setChromeHidden(false); return; }
      if (y < 140) { setChromeHidden(false); return; }
      if (dy > 8) setChromeHidden(true);
      else if (dy < -8) setChromeHidden(false);
    }, 150);

    // every in-page link routes through jumpTo() so the bars are revealed
    // and the target clears the sticky header before the scroll starts
    document.addEventListener("click", function (e) {
      var a = e.target.closest && e.target.closest('a[href^="#"]');
      if (!a || a.target === "_blank") return;
      var hash = a.getAttribute("href");
      if (!hash || hash === "#" || hash.length < 2) return;
      if (!document.querySelector(hash)) return;
      e.preventDefault();
      jumpTo(hash);
    });

    // to-top
    var top = $("#toTop");
    window.addEventListener("scroll", function () {
      top.classList.toggle("is-visible", window.pageYOffset > 600);
    }, { passive: true });
    top.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });

    // breakpoint crossings flip the accordion default (collapsed on
    // phone, open on desktop)
    var wasWide = isWide();
    window.addEventListener("resize", function () {
      if (isWide() === wasWide) return;
      wasWide = isWide();
      syncCatOpen(searchQuery.trim() ? "open" : "default");
    });
  }

  /* ---------------------------------------------------------- boot */
  function boot() {
    if (!Object.keys(PACKS).length) {
      document.body.innerHTML = "<p style='padding:40px;font-family:sans-serif'>Language data failed to load.</p>";
      return;
    }
    initChrome();
    initJumpBar();
    setLang(detectLang());
    initSplash();
    initSpy();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
