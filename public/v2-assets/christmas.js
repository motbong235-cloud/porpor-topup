/* PORPOR Christmas decorations — inject once, no layout change */
(function () {
  "use strict";
  if (window.__PORPOR_XMAS__) return;
  window.__PORPOR_XMAS__ = true;

  // Seasonal window: Nov 20 – Jan 10 (local)
  var now = new Date();
  var m = now.getMonth();
  var d = now.getDate();
  var inSeason = m === 11 || (m === 10 && d >= 20) || (m === 0 && d <= 10);
  if (!inSeason && !/(\?|&)xmas=1\b/.test(location.search)) return;

  function injectCss() {
    if (document.getElementById("xmas-css")) return;
    var l = document.createElement("link");
    l.id = "xmas-css";
    l.rel = "stylesheet";
    l.href = "/v2-assets/christmas.css?v=20261216";
    document.head.appendChild(l);
  }

  var HAT_SVG =
    '<svg viewBox="0 0 24 20" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
    '<path fill="#c62828" d="M4 14c0-5 3.5-10 8-11 2.5 3 5 6 6 11H4z"/>' +
    '<ellipse cx="12" cy="14.5" rx="9" ry="3.2" fill="#f5f7fa"/>' +
    '<circle cx="19.5" cy="4.5" r="2.4" fill="#f5f7fa"/>' +
    '<circle cx="19.5" cy="4.5" r="1.2" fill="#d4a84b"/>' +
    "</svg>";

  var CORNER_SVG =
    '<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
    '<path d="M0 120 Q20 80 45 95 T90 70 T120 40" fill="none" stroke="#1e4a3a" stroke-width="4" stroke-linecap="round"/>' +
    '<path d="M0 120 Q30 95 55 105 T100 85" fill="none" stroke="#2d6a4f" stroke-width="3" stroke-linecap="round"/>' +
    '<circle cx="28" cy="98" r="6" fill="#d4a84b"/><circle cx="28" cy="98" r="2.5" fill="#f5e6b8"/>' +
    '<circle cx="58" cy="88" r="5" fill="#1d6adf"/><circle cx="58" cy="88" r="2" fill="#e8f1ff"/>' +
    '<circle cx="88" cy="72" r="5.5" fill="#d4a84b"/><circle cx="88" cy="72" r="2" fill="#fff8e7"/>' +
    '<path d="M12 110 Q30 100 48 112" fill="none" stroke="#d4a84b" stroke-width="1.5" opacity="0.7"/>' +
    "</svg>";

  function decorateHeader() {
    var header = document.querySelector("header");
    if (!header || header.querySelector(".xmas-garland")) return;
    header.style.position = header.style.position || "relative";
    var g = document.createElement("div");
    g.className = "xmas-garland";
    g.setAttribute("aria-hidden", "true");
    header.insertBefore(g, header.firstChild);

    var logo = header.querySelector(".logo");
    if (logo && !logo.querySelector(".xmas-hat")) {
      var hat = document.createElement("span");
      hat.className = "xmas-hat";
      hat.setAttribute("aria-hidden", "true");
      hat.innerHTML = HAT_SVG;
      logo.appendChild(hat);
    }
  }

  function decorateCorners() {
    if (document.querySelector(".xmas-corner")) return;
    ["bl", "br"].forEach(function (side) {
      var el = document.createElement("div");
      el.className = "xmas-corner " + side;
      el.setAttribute("aria-hidden", "true");
      el.innerHTML = CORNER_SVG;
      document.body.appendChild(el);
    });
  }

  function decorateFooter() {
    var foot = document.querySelector("footer.foot");
    if (!foot || foot.querySelector(".xmas-ribbon")) return;
    var r = document.createElement("div");
    r.className = "xmas-ribbon";
    r.setAttribute("aria-hidden", "true");
    foot.insertBefore(r, foot.firstChild);
  }

  function decorateBanner() {
    var ban = document.querySelector(".banner");
    if (!ban || ban.querySelector(".xmas-banner-badge")) return;
    var b = document.createElement("span");
    b.className = "xmas-banner-badge";
    b.setAttribute("aria-hidden", "true");
    b.textContent = "\uD83C\uDF84 Merry Christmas";
    ban.appendChild(b);
  }

  function snow() {
    if (document.getElementById("xmas-snow")) return;
    var layer = document.createElement("div");
    layer.id = "xmas-snow";
    layer.setAttribute("aria-hidden", "true");
    var n = window.innerWidth < 720 ? 18 : 32;
    var glyphs = ["\u2744", "\u2745", "\u2746", "\u00B7"];
    for (var i = 0; i < n; i++) {
      var f = document.createElement("span");
      f.className = "flake";
      f.textContent = glyphs[i % glyphs.length];
      f.style.left = Math.random() * 100 + "%";
      f.style.fontSize = 8 + Math.random() * 10 + "px";
      f.style.animationDuration = 8 + Math.random() * 12 + "s";
      f.style.animationDelay = -Math.random() * 14 + "s";
      layer.appendChild(f);
    }
    document.body.appendChild(layer);
  }

  function run() {
    injectCss();
    decorateHeader();
    decorateCorners();
    decorateFooter();
    decorateBanner();
    snow();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function () {
      setTimeout(run, 50);
    });
  } else {
    setTimeout(run, 50);
  }
  setTimeout(run, 400);
})();
