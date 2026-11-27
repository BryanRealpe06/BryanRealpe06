/* Baires Esthetic Studio — main.js (IIFE, sin dependencias) */
(function () {
  "use strict";

  var data = window.__BRAND__ || {};
  var $  = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var fineHover = matchMedia("(hover: hover) and (pointer: fine)").matches;
  var escHTML = function (s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  };
  function safe(fn, name) { try { fn(); } catch (e) { console.warn("[" + name + "]", e); } }

  /* ---------------- SPLASH ---------------- */
  function initSplash() {
    var splash = $("[data-splash]");
    if (!splash) return;
    var hide = function () { splash.classList.add("is-out"); };
    if (document.readyState === "complete") setTimeout(hide, 500);
    else window.addEventListener("load", function () { setTimeout(hide, 350); });
    setTimeout(hide, 2600);
  }

  /* ---------------- NAV ---------------- */
  function initNav() {
    var nav = $("[data-nav]");
    var burger = $("[data-burger]");
    var menu = $("[data-mobile-menu]");
    var onScroll = function () {
      if (nav) nav.classList.toggle("is-stuck", window.scrollY > 40);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    if (burger && menu) {
      burger.addEventListener("click", function () {
        var open = burger.getAttribute("aria-expanded") === "true";
        burger.setAttribute("aria-expanded", String(!open));
        menu.hidden = open;
      });
      $$("a", menu).forEach(function (a) {
        a.addEventListener("click", function () {
          burger.setAttribute("aria-expanded", "false");
          menu.hidden = true;
        });
      });
    }
  }

  /* ---------------- SMOOTH SCROLL ---------------- */
  function goTo(el, extra) {
    if (!el) return;
    var offset = window.innerWidth >= 960 ? 90 : 72;
    window.scrollTo({
      top: el.getBoundingClientRect().top + window.scrollY - offset + (extra || 0),
      behavior: reduced ? "auto" : "smooth"
    });
  }
  function initAnchors() {
    document.addEventListener("click", function (e) {
      var a = e.target.closest ? e.target.closest('a[href^="#"]') : null;
      if (!a) return;
      var id = a.getAttribute("href");
      if (!id || id === "#") return;
      var el = document.querySelector(id);
      if (!el) return;
      e.preventDefault();
      goTo(el);
    });
  }

  /* ---------------- REVEALS ---------------- */
  function initReveals() {
    var items = $$(".reveal");
    if (!items.length) return;
    if (!("IntersectionObserver" in window)) {
      items.forEach(function (el) { el.classList.add("is-visible"); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("is-visible"); io.unobserve(en.target); }
      });
    }, { threshold: 0.01, rootMargin: "0px 0px -4% 0px" });
    items.forEach(function (el) { io.observe(el); });

    // red de seguridad
    setTimeout(function () {
      $$(".reveal:not(.is-visible)").forEach(function (el) {
        if (el.getBoundingClientRect().top < window.innerHeight * 1.2) el.classList.add("is-visible");
      });
    }, 6000);
  }

  /* ---------------- PARALLAX SUAVE ---------------- */
  function initParallax() {
    var els = $$("[data-parallax]");
    if (!els.length || reduced) return;
    var ticking = false;
    var apply = function () {
      var vh = window.innerHeight;
      els.forEach(function (el) {
        var r = el.getBoundingClientRect();
        var amount = parseFloat(el.getAttribute("data-parallax")) || 30;
        var p = (r.top + r.height / 2 - vh / 2) / vh;
        el.style.setProperty("--py", (-p * amount).toFixed(2) + "px");
        el.style.transform = "translateY(calc(-50% + var(--py)))";
      });
      ticking = false;
    };
    apply();
    window.addEventListener("scroll", function () {
      if (!ticking) { ticking = true; requestAnimationFrame(apply); }
    }, { passive: true });
  }

  /* ---------------- CURSOR ---------------- */
  var HOT = "a, button, summary, .chip, input, textarea";
  function initCursor() {
    if (!fineHover) return;
    var cur = $("[data-cursor]");
    if (!cur) return;
    var x = 0, y = 0, rx = 0, ry = 0, first = false, raf = null;
    var loop = function () {
      rx += (x - rx) * 0.18; ry += (y - ry) * 0.18;
      cur.style.transform = "translate3d(" + rx.toFixed(2) + "px," + ry.toFixed(2) + "px,0)";
      raf = requestAnimationFrame(loop);
    };
    window.addEventListener("mousemove", function (e) {
      x = e.clientX; y = e.clientY;
      if (!first) {
        first = true; rx = x; ry = y;
        cur.style.transform = "translate3d(" + rx + "px," + ry + "px,0)";
        cur.classList.add("is-ready");
        if (!raf) raf = requestAnimationFrame(loop);
      }
    }, { passive: true });
    document.addEventListener("mouseover", function (e) {
      if (e.target.closest && e.target.closest(HOT)) cur.classList.add("is-hot");
    });
    document.addEventListener("mouseout", function (e) {
      var t = e.target.closest ? e.target.closest(HOT) : null;
      if (t && !t.contains(e.relatedTarget)) cur.classList.remove("is-hot");
    });
  }

  /* ---------------- MAGNÉTICO ---------------- */
  function initMagnetic() {
    if (!fineHover) return;
    $$("[data-magnetic]").forEach(function (el) {
      if (el.dataset.magBound) return;
      el.dataset.magBound = "1";
      el.addEventListener("mousemove", function (e) {
        var r = el.getBoundingClientRect();
        var dx = (e.clientX - (r.left + r.width / 2)) * 0.22;
        var dy = (e.clientY - (r.top + r.height / 2)) * 0.3;
        el.style.transform = "translate(" + dx.toFixed(1) + "px," + dy.toFixed(1) + "px)";
      });
      el.addEventListener("mouseout", function (e) {
        if (!el.contains(e.relatedTarget)) el.style.transform = "";
      });
    });
  }

  /* ---------------- TILT PRODUCTOS ---------------- */
  function initTilt() {
    if (!fineHover) return;
    $$("[data-tilt]").forEach(function (el) {
      if (el.dataset.tiltBound) return;
      el.dataset.tiltBound = "1";
      el.addEventListener("mousemove", function (e) {
        var r = el.getBoundingClientRect();
        var px = (e.clientX - r.left) / r.width - 0.5;
        var py = (e.clientY - r.top) / r.height - 0.5;
        el.style.transform = "perspective(900px) rotateX(" + (-py * 5).toFixed(2) + "deg) rotateY(" + (px * 5).toFixed(2) + "deg) translateY(-6px)";
      });
      el.addEventListener("mouseout", function (e) {
        if (!el.contains(e.relatedTarget)) el.style.transform = "";
      });
    });
  }

  /* ---------------- DOCK MÓVIL ---------------- */
  function initDock() {
    var dock = $("[data-dock]");
    var hero = $(".hero");
    if (!dock || !hero) return;
    var onScroll = function () {
      var past = window.scrollY > hero.offsetHeight * 0.75;
      var atBook = false;
      var book = $("#turnos");
      if (book) {
        var r = book.getBoundingClientRect();
        atBook = r.top < window.innerHeight && r.bottom > 0;
      }
      dock.classList.toggle("is-on", past && !atBook);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  /* ---------------- RESERVA DE TURNOS ---------------- */
  var state = { service: "", day: null, dayLabel: "", time: "", nombre: "", tel: "", nota: "" };
  var step = 1;

  function fmtDay(d) {
    var s = d.toLocaleDateString("es-AR", { weekday: "long", day: "numeric", month: "long" });
    return s.charAt(0).toUpperCase() + s.slice(1);
  }

  function buildChips() {
    var sv = $("[data-chips-service]");
    if (sv && !sv.children.length) {
      sv.innerHTML = (data.services || []).map(function (s) {
        return '<button type="button" class="chip" data-val="' + escHTML(s) + '">' + escHTML(s) + "</button>";
      }).join("");
    }

    var dy = $("[data-chips-day]");
    if (dy && !dy.children.length) {
      var out = [], d = new Date(), added = 0, guard = 0;
      var closed = data.closedWeekdays || [];
      d.setHours(0, 0, 0, 0);
      d.setDate(d.getDate() + 1);
      while (added < (data.daysAhead || 14) && guard < 40) {
        guard++;
        if (closed.indexOf(d.getDay()) === -1) {
          var wd = d.toLocaleDateString("es-AR", { weekday: "short" }).replace(".", "");
          var mo = d.toLocaleDateString("es-AR", { month: "short" }).replace(".", "");
          out.push('<button type="button" class="chip" data-iso="' + d.toISOString().slice(0, 10) +
            '" data-label="' + escHTML(fmtDay(d)) + '"><i>' + escHTML(wd) + "</i><b>" + d.getDate() + "</b><i>" + escHTML(mo) + "</i></button>");
          added++;
        }
        d.setDate(d.getDate() + 1);
      }
      dy.innerHTML = out.join("");
    }

    var tm = $("[data-chips-time]");
    if (tm && !tm.children.length) {
      tm.innerHTML = (data.times || []).map(function (t) {
        return '<button type="button" class="chip" data-val="' + escHTML(t) + '">' + escHTML(t) + "</button>";
      }).join("");
    }
  }

  function valid(s) {
    if (s === 1) return !!state.service;
    if (s === 2) return !!state.day && !!state.time;
    if (s === 3) return state.nombre.trim().length > 1 && state.tel.trim().length > 5;
    return false;
  }

  function summary() {
    var el = $("[data-summary]");
    if (!el) return;
    if (!state.service) { el.innerHTML = "Empezá eligiendo un tratamiento."; return; }
    var bits = ["<b>" + escHTML(state.service) + "</b>"];
    if (state.dayLabel) bits.push(escHTML(state.dayLabel));
    if (state.time) bits.push(escHTML(state.time) + " h");
    if (state.nombre) bits.push(escHTML(state.nombre));
    el.innerHTML = bits.join(" &nbsp;·&nbsp; ");
  }

  function waLink() {
    var lines = [
      "¡Hola Baires Esthetic! Quiero reservar un turno 🙌",
      "",
      "• Tratamiento: " + state.service,
      "• Día: " + state.dayLabel,
      "• Horario: " + state.time + " h",
      "• Nombre: " + state.nombre,
      "• Teléfono: " + state.tel
    ];
    if (state.nota.trim()) lines.push("• Nota: " + state.nota.trim());
    lines.push("", "(Enviado desde la web)");
    return "https://wa.me/" + (data.wa || "5491157710124") + "?text=" + encodeURIComponent(lines.join("\n"));
  }

  function render() {
    $$("[data-step]").forEach(function (p) {
      p.classList.toggle("is-active", Number(p.getAttribute("data-step")) === step);
    });
    $$("[data-step-dot]").forEach(function (li) {
      var n = Number(li.getAttribute("data-step-dot"));
      li.classList.toggle("is-on", n === step);
      li.classList.toggle("is-done", n < step);
    });
    var prev = $("[data-prev]"), next = $("[data-next]"), send = $("[data-send]");
    if (prev) prev.hidden = step === 1;
    if (next) { next.hidden = step === 3; next.disabled = !valid(step); }
    if (send) {
      send.hidden = step !== 3;
      var ok = valid(3);
      send.setAttribute("aria-disabled", ok ? "false" : "true");
      send.setAttribute("href", ok ? waLink() : "#turnos");
    }
    summary();
  }

  function initBooker() {
    var booker = $("[data-booker]");
    if (!booker) return;
    buildChips();

    booker.addEventListener("click", function (e) {
      var chip = e.target.closest ? e.target.closest(".chip") : null;
      if (chip) {
        var group = chip.parentNode;
        $$(".chip", group).forEach(function (c) { c.classList.remove("is-sel"); });
        chip.classList.add("is-sel");
        if (group.hasAttribute("data-chips-service")) state.service = chip.getAttribute("data-val");
        if (group.hasAttribute("data-chips-day")) {
          state.day = chip.getAttribute("data-iso");
          state.dayLabel = chip.getAttribute("data-label");
        }
        if (group.hasAttribute("data-chips-time")) state.time = chip.getAttribute("data-val");
        render();
        return;
      }
      if (e.target.closest("[data-next]")) { if (valid(step) && step < 3) { step++; render(); } }
      if (e.target.closest("[data-prev]")) { if (step > 1) { step--; render(); } }
      var send = e.target.closest("[data-send]");
      if (send && send.getAttribute("aria-disabled") === "true") e.preventDefault();
    });

    booker.addEventListener("input", function (e) {
      var f = e.target.getAttribute && e.target.getAttribute("data-field");
      if (!f) return;
      state[f] = e.target.value;
      render();
    });

    render();
  }

  /* botones "Reservar" repartidos por la página */
  function initBookShortcuts() {
    $$("[data-book]").forEach(function (btn) {
      if (btn.dataset.bookBound) return;
      btn.dataset.bookBound = "1";
      btn.addEventListener("click", function () {
        var wanted = btn.getAttribute("data-book");
        var chips = $$("[data-chips-service] .chip");
        var match = null;
        chips.forEach(function (c) { if (c.getAttribute("data-val") === wanted) match = c; });
        if (match) {
          chips.forEach(function (c) { c.classList.remove("is-sel"); });
          match.classList.add("is-sel");
          state.service = wanted;
          step = 2;
        } else {
          state.service = wanted;
          state.nota = wanted;
          var nota = $('[data-field="nota"]');
          if (nota) nota.value = wanted;
          var otro = null;
          chips.forEach(function (c) { if (/Otro/i.test(c.getAttribute("data-val"))) otro = c; });
          if (otro) { chips.forEach(function (c) { c.classList.remove("is-sel"); }); otro.classList.add("is-sel"); }
          step = 2;
        }
        render();
        goTo($("#turnos"));
      });
    });
  }

  /* ---------------- MISC ---------------- */
  function initYear() {
    var y = $("[data-year]");
    if (y) y.textContent = String(new Date().getFullYear());
  }

  function boot() {
    safe(initSplash, "splash");
    safe(initNav, "nav");
    safe(initAnchors, "anchors");
    safe(initReveals, "reveals");
    safe(initParallax, "parallax");
    safe(initCursor, "cursor");
    safe(initMagnetic, "magnetic");
    safe(initTilt, "tilt");
    safe(initDock, "dock");
    safe(initBooker, "booker");
    safe(initBookShortcuts, "bookShortcuts");
    safe(initYear, "year");
    document.documentElement.classList.add("is-ready");
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
