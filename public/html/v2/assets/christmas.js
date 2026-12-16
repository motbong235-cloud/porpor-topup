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
  link.rel = "stylesheet"; link.href = "/v2-assets/christmas.css?v=20261216p";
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
  var forced = /[?&]xmas=1/.test(location.search);   // only an explicit ?xmas=1 preview survives the end date
  function destroy() {
    clearInterval(timer); cancelAnimationFrame(raf);
    [bar, cv, tg, link].forEach(function (e) { if (e && e.parentNode) e.parentNode.removeChild(e); });
    [".xm-hat", ".xm-hill", ".xm-scene", ".xm-side", ".xm-shoot", ".xm-toast", ".xm-gift", ".xm-santa", ".xm-tog", ".xm-hang", "#xmas-style"].forEach(function (q) {
      Array.prototype.forEach.call(document.querySelectorAll(q), function (e) { if (e.parentNode) e.parentNode.removeChild(e); });
    });
    body.classList.remove("xm"); window.__xmas = false;
    try { localStorage.removeItem("xmas_force"); localStorage.removeItem("xmas_snow"); localStorage.removeItem("xmas_sound"); localStorage.removeItem("xmas_greet"); } catch (e) {}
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
  /* snow toggle button removed on request (kept in code, not shown) */
  var tg = t;
  cdTick(); timer = setInterval(cdTick, 1000);


  // ---- Extra touches: hanging ornaments on the bar + a once-a-day greeting toast ----
  ["l", "r"].forEach(function (side) {
    var o = document.createElement("i"); o.className = "xm-hang " + side; o.setAttribute("aria-hidden", "true"); bar.appendChild(o);
  });
  var today = new Date(Date.now() + 252e5).toISOString().slice(0, 10), seen = "";
  try { seen = localStorage.getItem("xmas_greet") || ""; } catch (e) {}
  if (seen !== today) {
    var tt = document.createElement("div"); tt.className = "xm-toast"; tt.setAttribute("role", "status");
    tt.innerHTML = '<svg viewBox="0 0 32 38" aria-hidden="true"><path d="M16 3l8 10h-4l7 9h-6l7 9H4l7-9H5l7-9H8z" fill="#16a34a"/><rect x="14" y="31" width="4" height="5" rx="1" fill="#92400e"/><circle cx="16" cy="3" r="2.6" fill="#fde047"/></svg><div><b>រីករាយបុណ្យណូអែល</b><span>Merry Christmas from PORPOR TOPUP</span></div>';
    var hideT = function () { tt.classList.remove("show"); setTimeout(function () { if (tt.parentNode) tt.parentNode.removeChild(tt); }, 400); };
    tt.addEventListener("click", hideT);
    setTimeout(function () { body.appendChild(tt); requestAnimationFrame(function () { tt.classList.add("show"); }); try { localStorage.setItem("xmas_greet", today); } catch (e) {} setTimeout(hideT, 7000); }, 1500);
  }


  // ---- More design: side light strands (wide screens), shooting star ----
  ["l", "r"].forEach(function (side) {
    var st = document.createElement("div"); st.className = "xm-side " + side; st.setAttribute("aria-hidden", "true");
    var h = "";
    for (var i = 0; i < 22; i++) h += '<i style="--c:' + cols[(i + (side === "r" ? 2 : 0)) % cols.length] + ";--d:" + ((i * 0.31) % 2.4).toFixed(2) + 's"></i>';
    st.innerHTML = h; body.appendChild(st);
  });
  var ss = document.createElement("div"); ss.className = "xm-shoot"; ss.setAttribute("aria-hidden", "true"); body.appendChild(ss);

  // ---- Santa sleigh flying across (deer legs gallop) + optional synthesized sleigh-bell sound ----
  if (!reduce) {
    var legs = [[14, 46, -6, 16, "a"], [20, 46, -2, 16, "b"], [40, 46, 4, 16, "a"], [52, 46, 8, 14, "b"]];
    var deer = function (tx, ty, nose, dl) {
      var lg = legs.map(function (l, i) { return '<path class="xm-lg ' + l[4] + '" style="animation-delay:' + dl + 's" d="M' + l[0] + " " + l[1] + "l" + l[2] + " " + l[3] + '" stroke="#78350f" stroke-width="3.5" stroke-linecap="round" fill="none"/>'; }).join("");
      return '<g transform="translate(' + (tx + 40) + " " + (ty + 40) + ')"><path d="M2 40q8-10 20-8l24 2q6 0 6 6v4q0 6-6 6H12q-12 0-10-10z" fill="#92400e"/><path d="M6 36q10-6 22-4" stroke="#b45309" stroke-width="3" fill="none"/>' + lg +
        '<path d="M48 34l12-14q4-3 8 0l2 4q2 6-4 8l-14 8z" fill="#92400e"/><circle cx="66" cy="24" r="1.7" fill="#111"/><path d="M58 18l-4-12m4 12l-8-6m12 3l6-12m-6 12l8-4" stroke="#78350f" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M2 36l-6-4" stroke="#fff" stroke-width="3" stroke-linecap="round"/>' +
        (nose ? '<circle cx="71" cy="25" r="4" fill="#ef4444" class="xm-nose"/>' : "") + "</g>";
    };
    var sleigh = '<g transform="translate(150 62) scale(-1 1)"><path d="M-4 52q-10 6 4 8h110q22 0 26-18" fill="none" stroke="#fbbf24" stroke-width="4" stroke-linecap="round"/><path d="M8 52v-10M44 52v-10M84 52v-10" stroke="#fbbf24" stroke-width="3"/><path d="M0 8q2 32 18 34h96q16 0 20-26-18 10-40 6H26Q8 20 0 8z" fill="url(#xmSl)"/><path d="M4 16q2 22 16 24h96" stroke="#fde68a" stroke-width="2" fill="none"/>' +
      '<g transform="translate(140 0) scale(-1 1)"><path d="M96 14q-6-16 10-22q18 2 18 22z" fill="#a16207"/><path d="M100 -6l8 6 8-6" fill="#fbbf24"/><rect x="104" y="-14" width="10" height="9" fill="#2563eb"/><rect x="108" y="-14" width="2" height="9" fill="#fde047"/>' +
      '<path d="M30 20q0-24 18-26 18 2 18 26z" fill="#dc2626"/><circle cx="48" cy="-14" r="10" fill="#fcd9b6"/><path d="M38 -12q10 20 20 0q-2 14-10 18q-8-4-10-18z" fill="#fff"/><circle cx="44" cy="-14" r="1.4" fill="#111"/><circle cx="52" cy="-14" r="1.4" fill="#111"/><path d="M36 -18q12-22 26-4l-2 4q-10-8-22 0z" fill="#dc2626"/><rect x="36" y="-20" width="26" height="5" rx="2.5" fill="#fff"/><circle cx="64" cy="-12" r="4" fill="#fff"/><path d="M62 4q14 4 20 12" stroke="#dc2626" stroke-width="7" stroke-linecap="round" fill="none"/><circle cx="84" cy="18" r="4" fill="#fff"/></g></g>';
    var fly = document.createElement("div"); fly.className = "xm-santa"; fly.setAttribute("aria-hidden", "true");
    fly.innerHTML = '<div class="xm-bob"><svg viewBox="0 0 460 150" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="xmSl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ef4444"/><stop offset="1" stop-color="#991b1b"/></linearGradient></defs>' +
      '<path d="M140 104L330 96M140 114L330 104" stroke="#fbbf24" stroke-width="1.5" fill="none"/>' + deer(170, 30, false, 0) + deer(235, 18, false, -.17) + deer(300, 6, true, -.08) + sleigh + "</svg></div>";
    body.appendChild(fly);
    // Fly in a smooth loop around the screen; eased turning/tilt; drops parachute gifts as it goes.
    var pos = { x: -400, y: 0, dir: 1, sx: 1, tilt: 0 }, ang = Math.PI * 1.1, last = 0, sraf = 0, nextDrop = 2.5, clock = 0, gifts = [];
    var GC = [["#dc2626", "#fde047"], ["#2563eb", "#f8fafc"], ["#16a34a", "#fde047"], ["#9333ea", "#fde047"], ["#f59e0b", "#dc2626"]];
    var dropGift = function () {
      if (gifts.length >= 4) return;
      var c = GC[Math.floor(Math.random() * GC.length)], el = document.createElement("div");
      el.className = "xm-gift"; el.setAttribute("aria-hidden", "true");
      el.innerHTML = '<svg viewBox="0 0 36 50" aria-hidden="true"><path d="M2 18Q18-8 34 18z" fill="' + c[0] + '" opacity=".92"/><path d="M18 18V4M10 18L8 8M26 18l2-10" stroke="#fff" stroke-width="1" opacity=".8" fill="none"/><path d="M2 18l14 20M34 18L20 38M18 18v20" stroke="#e5e7eb" stroke-width=".9" fill="none"/><rect x="10" y="36" width="16" height="13" rx="2" fill="' + c[0] + '"/><rect x="17" y="36" width="2.6" height="13" fill="' + c[1] + '"/><rect x="10" y="41" width="16" height="2.6" fill="' + c[1] + '"/></svg>';
      body.appendChild(el);
      var sw = fly.offsetWidth;
      gifts.push({ el: el, x: pos.x + sw * (pos.dir > 0 ? 0.32 : 0.68) - 16, y: pos.y + sw * 0.2, vx: -pos.dir * 26, vy: 20, ph: Math.random() * 6, age: 0 });
    };
    var flyStep = function (ts) {
      sraf = requestAnimationFrame(flyStep);
      if (document.hidden) { last = 0; return; }
      var dt = last ? Math.min(0.04, (ts - last) / 1000) : 0; last = ts; clock += dt;
      var w = innerWidth, h = innerHeight, sw = fly.offsetWidth, sh = sw * 0.33;
      var rx = Math.max(40, (w - sw) / 2 - 8), ry = Math.max(40, (h - sh) / 2 - 90);
      ang += (w < 600 ? 0.34 : 0.25) * dt;                     // ~25 s per lap
      var x = (w - sw) / 2 + rx * Math.cos(ang), y = 110 + ry + ry * Math.sin(ang) + Math.sin(ang * 3) * 10;
      var dx = x - pos.x, dy = y - pos.y; pos.x = x; pos.y = y;
      if (Math.abs(dx) > 0.02) pos.dir = dx >= 0 ? 1 : -1;
      var k = Math.min(1, dt * 5);
      pos.sx += (pos.dir - pos.sx) * k;                         // eased turn-around
      var tt = Math.max(-12, Math.min(12, Math.atan2(dy, Math.abs(dx) + 0.4) * 57.3 * pos.dir));
      pos.tilt += (tt - pos.tilt) * k;
      fly.style.transform = "translate3d(" + x.toFixed(1) + "px," + y.toFixed(1) + "px,0) scaleX(" + pos.sx.toFixed(3) + ") rotate(" + (pos.sx < 0 ? -pos.tilt : pos.tilt).toFixed(2) + "deg)";
      if (clock > nextDrop && x > 0 && x < w - sw) { dropGift(); nextDrop = clock + 2.8 + Math.random() * 2.2; }
      for (var i = gifts.length - 1; i >= 0; i--) {
        var g = gifts[i]; g.age += dt; g.vy = Math.min(95, g.vy + 60 * dt); g.vx *= (1 - 0.8 * dt);
        g.x += (g.vx + Math.sin(g.age * 2.2 + g.ph) * 22) * dt; g.y += g.vy * dt;
        var fade = Math.max(0, Math.min(1, (h - 8 - g.y) / 70));
        g.el.style.transform = "translate3d(" + g.x.toFixed(1) + "px," + g.y.toFixed(1) + "px,0) rotate(" + (Math.sin(g.age * 2.2 + g.ph) * 9).toFixed(1) + "deg)";
        g.el.style.opacity = fade;
        if (g.y > h - 10) { if (g.el.parentNode) g.el.parentNode.removeChild(g.el); gifts.splice(i, 1); }
      }
    };
    fly.style.animation = "none"; fly.style.top = "0"; fly.style.transform = "translate(-300px,0)";
    sraf = requestAnimationFrame(flyStep);

    // Sound: synthesized sleigh bells (Web Audio, no audio files). Off by default; browsers need a tap to allow sound.
    var SK = "xmas_sound", ac = null, wantSound = false, bellTimer = 0, pass0 = 0;
    try { wantSound = localStorage.getItem(SK) === "1"; } catch (e) {}
    var ensureAC = function () {
      try { if (!ac) { var C = window.AudioContext || window.webkitAudioContext; if (C) ac = new C(); } if (ac && ac.state === "suspended") ac.resume(); } catch (e) {}
      return ac;
    };
    var bell = function (f, pan, vol) {
      if (!ac || ac.state !== "running") return;
      var t = ac.currentTime, g = ac.createGain(), out = g;
      if (ac.createStereoPanner) { var pn = ac.createStereoPanner(); pn.pan.value = pan; g.connect(pn); pn.connect(ac.destination); } else g.connect(ac.destination);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.9);
      [1, 2.76, 5.4].forEach(function (m, i) {
        var o = ac.createOscillator(), og = ac.createGain(); o.type = "sine"; o.frequency.value = f * m; og.gain.value = [1, .45, .2][i];
        o.connect(og); og.connect(g); o.start(t); o.stop(t + 0.95);
      });
    };
    var NOTES = [1568, 1760, 1976, 2349, 2637, 3136];
    bellTimer = setInterval(function () {
      if (!wantSound || document.hidden) return;
      var pan = Math.max(-1, Math.min(1, (pos.x + fly.offsetWidth / 2) / innerWidth * 2 - 1)), n = 1 + (Math.random() < .35 ? 1 : 0);
      for (var i = 0; i < n; i++) setTimeout(function () { bell(NOTES[Math.floor(Math.random() * NOTES.length)], pan, .045); }, i * 70);
    }, 210);
    var sb = document.createElement("button"); sb.type = "button"; sb.className = "xm-tog xm-snd"; sb.setAttribute("aria-label", "Sleigh bell sound on or off");
    sb.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 17h12l-1.5-2V10a4.5 4.5 0 00-9 0v5zM10 20a2 2 0 004 0M12 3v2"/><path class="xm-x" d="M3 3l18 18"/></svg>';
    var syncSb = function () { sb.setAttribute("aria-pressed", String(wantSound)); };
    syncSb();
    sb.addEventListener("click", function () {
      wantSound = !wantSound; try { localStorage.setItem(SK, wantSound ? "1" : "0"); } catch (e) {}
      syncSb(); if (wantSound) { ensureAC(); bell(2349, 0, .06); setTimeout(function () { bell(3136, 0, .05); }, 120); }
    });
    // A saved "on" choice still needs one tap/click on the page before the browser lets audio start.
    var unlock = function () { if (wantSound) ensureAC(); };
    document.addEventListener("pointerdown", unlock, { passive: true });
    /* sound toggle button removed on request (sound stays off) */
    var oldDestroy = destroy;
    destroy = function () { clearInterval(bellTimer); cancelAnimationFrame(sraf); gifts.forEach(function (g) { if (g.el.parentNode) g.el.parentNode.removeChild(g.el); }); [fly, sb].forEach(function (e) { if (e.parentNode) e.parentNode.removeChild(e); }); oldDestroy(); };
  }
})();
