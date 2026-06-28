/* ===========================================================
   main.js — progressive enhancement for the landing page.
   No frameworks. Degrades gracefully; honours reduced motion.
   =========================================================== */
(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------------------------------------------------------
     1. HEADER — restyle once the user scrolls down
     --------------------------------------------------------- */
  (function header() {
    var el = document.querySelector(".header");
    if (!el) return;
    var ticking = false;
    function update() {
      el.classList.toggle("header--scrolled", window.scrollY > 40);
      ticking = false;
    }
    window.addEventListener("scroll", function () {
      if (!ticking) { window.requestAnimationFrame(update); ticking = true; }
    }, { passive: true });
    update();
  })();

  /* ---------------------------------------------------------
     2. CHOOSE THE SCHOOL — scroll-snap slider + pagination dots
        (dots only visible on mobile via CSS)
     --------------------------------------------------------- */
  document.querySelectorAll("[data-snap-slider]").forEach(function (slider) {
    var track = slider.querySelector("[data-snap-track]");
    var dotsWrap = slider.querySelector("[data-snap-dots]");
    if (!track || !dotsWrap) return;
    var cards = Array.prototype.slice.call(track.children);

    var dots = cards.map(function (card, i) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "choose__dot";
      b.setAttribute("role", "tab");
      b.setAttribute("aria-label", "Go to card " + (i + 1));
      b.setAttribute("aria-selected", i === 0 ? "true" : "false");
      b.addEventListener("click", function () {
        track.scrollTo({ left: card.offsetLeft - track.offsetLeft, behavior: reduceMotion ? "auto" : "smooth" });
      });
      dotsWrap.appendChild(b);
      return b;
    });

    var raf;
    track.addEventListener("scroll", function () {
      window.cancelAnimationFrame(raf);
      raf = window.requestAnimationFrame(function () {
        var center = track.scrollLeft + track.clientWidth / 2;
        var active = 0, best = Infinity;
        cards.forEach(function (card, i) {
          var c = card.offsetLeft - track.offsetLeft + card.clientWidth / 2;
          var d = Math.abs(c - center);
          if (d < best) { best = d; active = i; }
        });
        dots.forEach(function (d, i) { d.setAttribute("aria-selected", i === active ? "true" : "false"); });
      });
    }, { passive: true });
  });

  /* ---------------------------------------------------------
     3. ARROW SLIDERS — must-visit, choose, gallery
        Each arrow scrolls its track by one card/panel width.
     --------------------------------------------------------- */
  function arrowSlider(trackSel, prevSel, nextSel, itemSel) {
    var track = document.querySelector(trackSel);
    if (!track) return;
    var prev = document.querySelector(prevSel);
    var next = document.querySelector(nextSel);
    function step() {
      var item = track.querySelector(itemSel);
      var gap = parseFloat(getComputedStyle(track).columnGap || getComputedStyle(track).gap) || 16;
      return item ? item.getBoundingClientRect().width + gap : track.clientWidth * 0.8;
    }
    next && next.addEventListener("click", function () {
      track.scrollBy({ left: step(), behavior: reduceMotion ? "auto" : "smooth" });
    });
    prev && prev.addEventListener("click", function () {
      track.scrollBy({ left: -step(), behavior: reduceMotion ? "auto" : "smooth" });
    });
  }

  arrowSlider("[data-mv-track]", "[data-mv-prev]", "[data-mv-next]", ".must-visit__card");
  arrowSlider("[data-choose-track]", "[data-choose-prev]", "[data-choose-next]", ".choose__card");
  arrowSlider("[data-gal-track]", "[data-gal-prev]", "[data-gal-next]", ".gallery__item");

  /* ---------------------------------------------------------
     4. ATTRACTIONS — ARIA tabs
     --------------------------------------------------------- */
  (function tabs() {
    var tablist = document.querySelector(".attractions__tabs");
    if (!tablist) return;
    var tabBtns = Array.prototype.slice.call(tablist.querySelectorAll("[role=tab]"));

    function select(tab) {
      tabBtns.forEach(function (t) {
        var on = t === tab;
        t.setAttribute("aria-selected", String(on));
        t.classList.toggle("attractions__tab--active", on);
        var panel = document.getElementById(t.getAttribute("aria-controls"));
        if (panel) panel.hidden = !on;
      });
    }
    tabBtns.forEach(function (tab, i) {
      tab.addEventListener("click", function () { select(tab); });
      tab.addEventListener("keydown", function (e) {
        var n = null;
        if (e.key === "ArrowRight") n = tabBtns[(i + 1) % tabBtns.length];
        if (e.key === "ArrowLeft")  n = tabBtns[(i - 1 + tabBtns.length) % tabBtns.length];
        if (n) { e.preventDefault(); n.focus(); select(n); }
      });
    });
  })();

  /* ---------------------------------------------------------
     5. ENQUIRY FORM — lightweight validation (no backend)
     --------------------------------------------------------- */
  (function enquireForm() {
    var form = document.querySelector("[data-enquire]");
    if (!form) return;
    var status = form.querySelector("[data-enquire-status]");
    var name = form.querySelector("#parent-name");
    var phone = form.querySelector("#phone");

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      [name, phone].forEach(function (f) { f.removeAttribute("aria-invalid"); });

      if (!name.value.trim()) {
        name.setAttribute("aria-invalid", "true");
        status.textContent = "Please enter the parent's name.";
        name.focus();
        return;
      }
      if (!/^[0-9+\-\s]{7,15}$/.test(phone.value.trim())) {
        phone.setAttribute("aria-invalid", "true");
        status.textContent = "Please enter a valid phone number.";
        phone.focus();
        return;
      }
      status.textContent = "Thank you! We'll be in touch about the exhibition soon.";
      form.reset();
    });
  })();

})();
