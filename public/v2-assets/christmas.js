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
  link.rel = "stylesheet"; link.href = "/v2-assets/christmas.css?v=20261216c";
  document.head.appendChild(link);
  body.classList.add("xm");

  var logo = document.querySelector("header .logo");
  if (logo) {
    var hat = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    hat.setAttribute("class", "xm-hat"); hat.setAttribute("viewBox", "0 0 32 30"); hat.setAttribute("aria-hidden", "true");
    hat.innerHTML = '<path d="M5 24 Q4 8 18 5 Q22 4 24 8 Q28 16 28 24Z" fill="#e11d48"/><path d="M5 24 Q4 8 18 5" fill="none" stroke="#fb3b64" stroke-width="2" stroke-linecap="round" opacity=".6"/><rect x="3" y="21" width="27" height="7" rx="3.5" fill="#fff"/><circle cx="24.5" cy="6.5" r="4" fill="#fff"/>';
    logo.appendChild(hat);
  }
  var header = document.querySelector("header");
  var H7 = 252e5, now0 = Date.now(), Y = new Date(now0 + H7).getUTCFullYear();
  if (now0 >= Date.UTC(Y, 11, 26) - H7) Y++;
  var XMAS = Date.UTC(Y, 11, 25) - H7, END = Date.UTC(Y, 11, 26) - H7;
  var bar = document.createElement("div"); bar.className = "xm-bar"; bar.setAttribute("role", "timer");
  var cols = ["#ef4444", "#facc15", "#38bdf8", "#22c55e", "#f472b6"], bulbs = "";
  for (var i = 0; i < 16; i++) bulbs += '<i' + (i % 4 === 2 ? ' class="b"' : "") + ' style="--c:' + cols[i % cols.length] + ";--d:" + ((i * 0.37) % 2.4).toFixed(2) + 's"></i>';
  bar.innerHTML = '<div class="xm-in"><svg class="xm-tree" viewBox="0 0 32 38" aria-hidden="true"><path d="M16 3l8 10h-4l7 9h-6l7 9H4l7-9H5l7-9H8z" fill="#16a34a"/><path d="M16 3l8 10h-4l7 9h-6l7 9H16z" fill="#15803d"/><rect x="14" y="31" width="4" height="5" rx="1" fill="#92400e"/><path d="M16 0l1.3 2.6 2.9.4-2.1 2 .5 2.9L16 6.5l-2.6 1.4.5-2.9-2.1-2 2.9-.4z" fill="#fde047"/><circle cx="12" cy="17" r="1.4" fill="#ef4444" class="xm-l"/><circle cx="19" cy="22" r="1.4" fill="#38bdf8" class="xm-l"/><circle cx="11" cy="27" r="1.4" fill="#fde047" class="xm-l"/><circle cx="21" cy="29" r="1.4" fill="#f472b6" class="xm-l"/></svg>' +
    '<span class="xm-star" aria-hidden="true"></span><b class="xm-ttl">Merry Christmas</b><span class="xm-star" aria-hidden="true"></span><div class="xm-cd" aria-live="off"></div></div><div class="xm-garland" aria-hidden="true"><div class="xm-bulbs">' + bulbs + '</div></div>';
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
  var foot = document.querySelector("footer.foot");
  if (foot) { var h = document.createElement("div"); h.className = "xm-hill"; h.setAttribute("aria-hidden", "true"); foot.appendChild(h); }
  var cv = document.createElement("canvas"); cv.className = "xm-snow"; cv.setAttribute("aria-hidden", "true"); body.appendChild(cv);
  var ctx = cv.getContext("2d"), flakes = [], raf = 0, W = 0, H = 0;
  function resize() { W = cv.width = window.innerWidth; H = cv.height = window.innerHeight; }
  function spawn(n) {
    for (var i = 0; i < n; i++) flakes.push({ x: Math.random() * W, y: Math.random() * H, r: 1 + Math.random() * 2.5, s: 0.4 + Math.random() * 1.2, a: Math.random() * 6.28, w: 0.01 + Math.random() * 0.02 });
  }
  function draw() {
    if (!load() || reduce) { ctx.clearRect(0, 0, W, H); raf = requestAnimationFrame(draw); return; }
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = "rgba(255,255,255,0.85)";
    for (var i = 0; i < flakes.length; i++) {
      var f = flakes[i]; f.y += f.s; f.x += Math.sin(f.a); f.a += f.w;
      if (f.y > H) { f.y = -5; f.x = Math.random() * W; }
      ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, 6.28); ctx.fill();
    }
    raf = requestAnimationFrame(draw);
  }
  resize(); spawn(reduce ? 20 : (W < 600 ? 40 : 70));
  window.addEventListener("resize", function () { resize(); });
  if (load() && !reduce) raf = requestAnimationFrame(draw);
  var tg = document.createElement("button"); tg.type = "button"; tg.className = "xm-tog"; tg.setAttribute("aria-label", "Toggle snow"); tg.setAttribute("aria-pressed", load() ? "true" : "false");
  tg.innerHTML = '<svg viewBox="0 0 24 24"><path d="M12 2v20M2 12h20M5 5l14 14M19 5L5 19"/></svg>';
  tg.onclick = function () { var on = !(tg.getAttribute("aria-pressed") === "true"); tg.setAttribute("aria-pressed", on ? "true" : "false"); save(on); if (on && !reduce && !raf) raf = requestAnimationFrame(draw); };
  body.appendChild(tg);
  cdTick(); timer = setInterval(cdTick, 1000);
})();
