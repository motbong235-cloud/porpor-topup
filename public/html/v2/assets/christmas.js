/* PORPOR Christmas: snowfall canvas, Santa hat, garland, footer snow, snow toggle. Loaded by the loader at the end of v2.js. */
(function () {
  "use strict";
  var root = document.documentElement, body = document.body;
  if (!body || window.__xmas) return;
  window.__xmas = true;
  var KEY = "xmas_snow";
  var load = function () { try { return localStorage.getItem(KEY) !== "0"; } catch (e) { return true; } };
  var save = function (v) { try { localStorage.setItem(KEY, v ? "1" : "0"); } catch (e) {} };
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var link = document.createElement("link");
  link.rel = "stylesheet"; link.href = "/v2-assets/christmas.css?v=20261216h";
  document.head.appendChild(link);
  body.classList.add("xm");

  // Santa hat on the header logo mark
  var logo = document.querySelector("header .logo");
  if (logo) {
    var hat = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    hat.setAttribute("class", "xm-hat"); hat.setAttribute("viewBox", "0 0 32 30"); hat.setAttribute("aria-hidden", "true");
    hat.innerHTML = '<path d="M5 24 Q4 8 18 5 Q22 4 24 8 Q28 16 28 24Z" fill="#e11d48"/><path d="M5 24 Q4 8 18 5" fill="none" stroke="#fb3b64" stroke-width="2" stroke-linecap="round" opacity=".6"/><rect x="3" y="21" width="27" height="7" rx="3.5" fill="#fff"/><circle cx="24.5" cy="6.5" r="4" fill="#fff"/>';
    logo.appendChild(hat);
    // Put the hat on the character's head (head sits right of centre, near the top of the logo image).
    var mark = logo.querySelector(".mark");
    var place = function () {
      if (!mark || !mark.offsetWidth) return;
      var w = Math.round(mark.offsetWidth * 0.46), h = Math.round(w * 0.94);
      hat.style.cssText = "width:" + w + "px;height:" + h + "px;left:" + Math.round(mark.offsetLeft + mark.offsetWidth * 0.60 - w / 2) + "px;top:" + Math.round(mark.offsetTop + mark.offsetHeight * 0.20 - h * 0.92) + "px";
    };
    place(); if (mark) { mark.addEventListener("load", place); } addEventListener("resize", place); addEventListener("load", place);
  }
  // Festive bar (countdown) right under the sticky header, in normal flow; garland hangs from its bottom edge
  var header = document.querySelector("header");
  var H7 = 252e5, now0 = Date.now(), Y = new Date(now0 + H7).getUTCFullYear();
  if (now0 >= Date.UTC(Y, 11, 26) - H7) Y++;           // forced preview after the season: count to next year
  var XMAS = Date.UTC(Y, 11, 25) - H7, END = Date.UTC(Y, 11, 26) - H7;   // Cambodia midnight
  var bar = document.createElement("div"); bar.className = "xm-bar"; bar.setAttribute("role", "timer");
  var cols = ["#ef4444", "#facc15", "#38bdf8", "#22c55e", "#f472b6"], bulbs = "";
  for (var i = 0; i < 16; i++) bulbs += '<i' + (i % 4 === 2 ? ' class="b"' : "") + ' style="--c:' + cols[i % cols.length] + ";--d:" + ((i * 0.37) % 2.4).toFixed(2) + 's"></i>';
  bar.innerHTML = '<div class="xm-in"><svg class="xm-tree" viewBox="0 0 32 38" aria-hidden="true"><path d="M16 3l8 10h-4l7 9h-6l7 9H4l7-9H5l7-9H8z" fill="#16a34a"/><path d="M16 3l8 10h-4l7 9h-6l7 9H16z" fill="#15803d"/><rect x="14" y="31" width="4" height="5" rx="1" fill="#92400e"/><path d="M16 0l1.3 2.6 2.9.4-2.1 2 .5 2.9L16 6.5l-2.6 1.4.5-2.9-2.1-2 2.9-.4z" fill="#fde047"/><circle cx="12" cy="17" r="1.4" fill="#ef4444" class="xm-l"/><circle cx="19" cy="22" r="1.4" fill="#38bdf8" class="xm-l"/><circle cx="11" cy="27" r="1.4" fill="#fde047" class="xm-l"/><circle cx="21" cy="29" r="1.4" fill="#f472b6" class="xm-l"/></svg>' +
    '<span class="xm-star" aria-hidden="true"></span><b class="xm-ttl">Merry Christmas</b><span class="xm-star" aria-hidden="true"></span><div class="xm-cd" aria-live="off"></div></div><div class="xm-garland" aria-hidden="true"></div>';
  if (header && header.parentNode) header.parentNode.insertBefore(bar, header.nextSibling);
  var gl = bar.querySelector(".xm-garland");
  function drawGarland() {
    var W = bar.clientWidth || innerWidth, n = Math.max(4, Math.round(W / 120)), seg = W / n, sag = 13, d = "M0 2", h = "";
    for (var a = 0; a < n; a++) {
      var x0 = a * seg; d += " Q" + (x0 + seg / 2).toFixed(1) + " " + (2 + 2 * sag) + " " + (x0 + seg).toFixed(1) + " 2";
      [0.22, 0.5, 0.78].forEach(function (t, k) {
        var x = x0 + seg * t, y = 2 + 4 * sag * t * (1 - t), bau = k === 1 && a % 2 === 0, c = cols[(a * 3 + k) % cols.length];
        h += '<i class="' + (bau ? "b" : "") + '" style="left:' + x.toFixed(1) + "px;top:" + (y - (bau ? 1 : 0)).toFixed(1) + "px;--c:" + c + ";--d:" + (((a * 3 + k) * 0.37) % 2.4).toFixed(2) + 's"></i>';
      });
    }
    gl.innerHTML = '<svg width="' + W + '" height="34" viewBox="0 0 ' + W + ' 34" aria-hidden="true"><path d="' + d + '" fill="none" stroke="#14532d" stroke-width="3.2" stroke-linecap="round"/><path d="' + d + '" fill="none" stroke="#4ade80" stroke-width="1.2" stroke-dasharray="1.5 4" stroke-linecap="round"/></svg>' + h;
  }
  drawGarland(); addEventListener("resize", drawGarland);
  var cd = bar.querySelector(".xm-cd"), ttl = bar.querySelector(".xm-ttl");
  function two(n) { return n < 10 ? "0" + n : "" + n; }
  var timer = 0;
  function cdTick() {
    var t = Date.now();
    if (t >= END && !forced) { destroy(); return; }
    var d = XMAS - t;
    if (d <= 0) { cd.innerHTML = '<span class="xm-done">Today is Christmas!</span>'; ttl.textContent = "Merry Christmas"; return; }
    var s = Math.floor(d / 1000), dd = Math.floor(s / 86400), hh = Math.floor(s % 86400 / 3600), mm = Math.floor(s % 3600 / 60), ss = s % 60;
    cd.innerHTML = [[dd, "Days"], [hh, "Hours"], [mm, "Min"], [ss, "Sec"]].map(function (x) { return '<span class="xm-u"><b>' + two(x[0]) + "</b><small>" + x[1] + "</small></span>"; }).join("");
  }
  var forced = false; try { forced = localStorage.getItem("xmas_force") === "1"; } catch (e) {}
  function destroy() {
    clearInterval(timer); cancelAnimationFrame(raf);
    [bar, cv, tg, document.querySelector(".xm-hat"), document.querySelector(".xm-hill"), link].forEach(function (e) { if (e && e.parentNode) e.parentNode.removeChild(e); });
    body.classList.remove("xm");
  }
  var cv0 = 0;
  // Snow drift on top of the footer
  var foot = document.querySelector("footer.foot");
  if (foot) { var h = document.createElement("div"); h.className = "xm-hill"; h.setAttribute("aria-hidden", "true"); foot.appendChild(h);
    var sc = document.createElement("div"); sc.className = "xm-scene"; sc.setAttribute("aria-hidden", "true");
    var tree = function (x, k, sz) { return '<g transform="translate(' + x + ' ' + (60 - sz) + ') scale(' + k + ')"><path d="M20 0l12 16h-6l10 13h-8l11 15H1l11-15H4l10-13H8z" fill="#15803d"/><path d="M20 0l12 16h-6l10 13h-8l11 15H20z" fill="#166534"/><rect x="17" y="43" width="6" height="8" fill="#78350f"/><circle cx="14" cy="22" r="2" fill="#ef4444"/><circle cx="26" cy="30" r="2" fill="#fde047"/><circle cx="13" cy="37" r="2" fill="#38bdf8"/><path d="M20-4l1.5 3 3.3.5-2.4 2.3.6 3.3L20 3.5 17 5.1l.6-3.3-2.4-2.3 3.3-.5z" fill="#fde047"/></g>'; };
    var gift = function (x, w, c1, c2) { return '<g transform="translate(' + x + ' 0)"><rect x="0" y="' + (60 - w) + '" width="' + w + '" height="' + w + '" rx="3" fill="' + c1 + '"/><rect x="' + (w / 2 - 2) + '" y="' + (60 - w) + '" width="4" height="' + w + '" fill="' + c2 + '"/><rect x="0" y="' + (60 - w / 2 - 2) + '" width="' + w + '" height="4" fill="' + c2 + '"/><path d="M' + (w / 2) + " " + (60 - w) + " q-9 -9 -10 -2 q4 4 10 2 q6 2 10 -2 q-1 -7 -10 2z" + '" fill="' + c2 + '"/></g>'; };
    sc.innerHTML = '<svg viewBox="0 0 150 60" preserveAspectRatio="xMinYMax meet">' + tree(2, 1, 52) + gift(46, 18, "#dc2626", "#fde047") + tree(70, 0.75, 38) + gift(112, 22, "#2563eb", "#f8fafc") + gift(130, 14, "#9333ea", "#fde047") + "</svg>";
    foot.appendChild(sc);
    var sl = document.createElement("div"); sl.className = "xm-scene l"; sl.setAttribute("aria-hidden", "true");
    sl.innerHTML = '<svg viewBox="0 0 150 60" preserveAspectRatio="xMinYMax meet">' + tree(4, 0.8, 41) + tree(44, 1.1, 56) + gift(92, 16, "#f59e0b", "#dc2626") + tree(112, 0.7, 36) + "</svg>";
    foot.appendChild(sl); }

  // Snowfall (one canvas; paused when hidden, off when reduced-motion or toggled off)
  var cv = document.createElement("canvas"); cv.className = "xm-snow"; cv.setAttribute("aria-hidden", "true");
  var ctx = cv.getContext && cv.getContext("2d"), flakes = [], raf = 0, W = 0, H = 0, on = load() && !reduce;
  function size() {
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = innerWidth; H = innerHeight; cv.width = W * dpr; cv.height = H * dpr;
    if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var n = Math.min(W < 600 ? 26 : 60, Math.round(W / 22));
    while (flakes.length < n) flakes.push(mk(true));
    flakes.length = n;
  }
  function mk(any) { return { x: Math.random() * W, y: any ? Math.random() * H : -8, r: 1 + Math.random() * 2.6, v: 0.5 + Math.random() * 1.1, s: Math.random() * Math.PI * 2, a: 0.45 + Math.random() * 0.45, rot: Math.random() * 3, w: (Math.random() - .5) * .03 }; }
  function tick() {
    ctx.clearRect(0, 0, W, H);
    for (var i = 0; i < flakes.length; i++) {
      var f = flakes[i]; f.y += f.v; f.s += 0.012; f.x += Math.sin(f.s) * 0.4;
      if (f.y > H + 8) flakes[i] = f = mk(false);
      ctx.globalAlpha = f.a;
      if (f.r > 2.3) { ctx.strokeStyle = "#fff"; ctx.lineWidth = 1; ctx.beginPath(); f.rot += f.w;
        for (var k = 0; k < 3; k++) { var an = f.rot + k * 1.0472, dx = Math.cos(an) * f.r * 1.7, dy = Math.sin(an) * f.r * 1.7; ctx.moveTo(f.x - dx, f.y - dy); ctx.lineTo(f.x + dx, f.y + dy); }
        ctx.stroke(); }
      else { ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, 6.2832); ctx.fill(); }
    }
    raf = requestAnimationFrame(tick);
  }
  function run(v) {
    cancelAnimationFrame(raf); raf = 0;
    if (ctx) ctx.clearRect(0, 0, W, H);
    if (v && ctx && !document.hidden) raf = requestAnimationFrame(tick);
  }
  if (ctx) {
    body.appendChild(cv); size(); run(on);
    addEventListener("resize", size);
    document.addEventListener("visibilitychange", function () { run(on); });
  }
  // Toggle button
  var t = document.createElement("button"); t.type = "button"; t.className = "xm-tog"; t.setAttribute("aria-label", "Snow on or off");
  t.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2v20M3.5 7l17 10M20.5 7l-17 10M9 4l3 2 3-2M9 20l3-2 3 2"/></svg>';
  t.setAttribute("aria-pressed", String(on));
  t.addEventListener("click", function () { on = !on; save(on); t.setAttribute("aria-pressed", String(on)); run(on); });
  if (ctx) body.appendChild(t);
  var tg = t;
  cdTick(); timer = setInterval(cdTick, 1000);
})();
