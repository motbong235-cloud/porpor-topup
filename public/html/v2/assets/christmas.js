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
  link.rel = "stylesheet"; link.href = "/v2-assets/christmas.css?v=20261216b";
  document.head.appendChild(link);
  body.classList.add("xm");

  // Santa hat on the header logo mark
  var logo = document.querySelector("header .logo");
  if (logo) {
    var hat = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    hat.setAttribute("class", "xm-hat"); hat.setAttribute("viewBox", "0 0 32 30"); hat.setAttribute("aria-hidden", "true");
    hat.innerHTML = '<path d="M5 24 Q4 8 18 5 Q22 4 24 8 Q28 16 28 24Z" fill="#e11d48"/><path d="M5 24 Q4 8 18 5" fill="none" stroke="#fb3b64" stroke-width="2" stroke-linecap="round" opacity=".6"/><rect x="3" y="21" width="27" height="7" rx="3.5" fill="#fff"/><circle cx="24.5" cy="6.5" r="4" fill="#fff"/>';
    logo.appendChild(hat);
  }
  // Festive bar (countdown) right under the sticky header, in normal flow; garland hangs from its bottom edge
  var header = document.querySelector("header");
  var H7 = 252e5, now0 = Date.now(), Y = new Date(now0 + H7).getUTCFullYear();
  if (now0 >= Date.UTC(Y, 11, 26) - H7) Y++;           // forced preview after the season: count to next year
  var XMAS = Date.UTC(Y, 11, 25) - H7, END = Date.UTC(Y, 11, 26) - H7;   // Cambodia midnight
  var bar = document.createElement("div"); bar.className = "xm-bar"; bar.setAttribute("role", "timer");
  var cols = ["#ef4444", "#facc15", "#38bdf8", "#22c55e", "#f472b6"], bulbs = "";
  for (var i = 0; i < 16; i++) bulbs += '<i style="--c:' + cols[i % cols.length] + ";--d:" + ((i * 0.37) % 2.4).toFixed(2) + 's"></i>';
  bar.innerHTML = '<div class="xm-in"><svg class="xm-tree" viewBox="0 0 32 36" aria-hidden="true"><path d="M16 2l9 12h-5l8 10h-7l6 8H5l6-8H4l8-10H7z" fill="#22a05a"/><rect x="14" y="31" width="4" height="4" fill="#8b5a2b"/><circle cx="16" cy="3" r="2.2" fill="#facc15"/></svg>' +
    '<b class="xm-ttl">Merry Christmas</b><div class="xm-cd" aria-live="off"></div></div><div class="xm-garland" aria-hidden="true"><div class="xm-bulbs">' + bulbs + '</div></div>';
  if (header && header.parentNode) header.parentNode.insertBefore(bar, header.nextSibling);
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
  if (foot) { var h = document.createElement("div"); h.className = "xm-hill"; h.setAttribute("aria-hidden", "true"); foot.appendChild(h); }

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
  function mk(any) { return { x: Math.random() * W, y: any ? Math.random() * H : -8, r: 1 + Math.random() * 2.6, v: 0.5 + Math.random() * 1.1, s: Math.random() * Math.PI * 2, a: 0.45 + Math.random() * 0.45 }; }
  function tick() {
    ctx.clearRect(0, 0, W, H);
    for (var i = 0; i < flakes.length; i++) {
      var f = flakes[i]; f.y += f.v; f.s += 0.012; f.x += Math.sin(f.s) * 0.4;
      if (f.y > H + 8) flakes[i] = f = mk(false);
      ctx.globalAlpha = f.a; ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, 6.2832); ctx.fill();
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
