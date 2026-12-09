/* PORPOR v2 shared shell: header, footer, trust band, support button, theme, auth state. */
(function () {
  "use strict";
  var page = document.body.getAttribute("data-page") || "home";
  var SUPPORT = "https://t.me/porportopupii";
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  window.V2 = { esc: esc, money: function (n) { return "$" + (Number(n) || 0).toFixed(2); } };

  var icons = {
    home: '<svg viewBox="0 0 24 24"><path d="M3 11l9-8 9 8v10H3z"/></svg>',
    orders: '<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="M21 21l-5-5"/></svg>',
    reseller: '<svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 10h18M9 10v10"/></svg>',
    chat: '<svg viewBox="0 0 24 24"><path d="M21 12a8 8 0 01-11.6 7.1L4 20l1-4.6A8 8 0 1121 12z"/></svg>'
  };
  var tg = '<svg viewBox="0 0 24 24"><path d="M21.9 4.6c.3-1.3-.9-2.3-2.1-1.8L2.6 9.5c-1.3.5-1.2 2.3.1 2.7l4.4 1.4 1.7 5.3c.3 1 1.6 1.3 2.4.6l2.5-2.3 4.8 3.5c1 .7 2.4.2 2.7-1l2.7-15.1zM9.2 13.1l8.6-5.4-6.9 6.6-.3 3.4-1.4-4.6z"/></svg>';

  var header = document.getElementById("v2-header");
  if (header) {
    var on = function (p) { return page === p ? " on" : ""; };
    header.outerHTML =
      '<header><div class="wrap nav">' +
      '<a class="logo" href="/"><img class="mark" src="/html/img/porpor-logo.svg" alt="PORPOR TOPUP"><span class="wm">PORPOR <b>TOPUP</b></span></a>' +
      '<nav class="links" aria-label="Main">' +
      '<a href="/" class="' + on("home").trim() + (page === "game" ? " on" : "") + '">' + icons.home + 'Home</a>' +
      '<a href="/html/v2/orders.html" class="' + on("orders").trim() + '">' + icons.orders + 'Track Order</a>' +
      '<a href="/html/v2/reseller.html" class="' + on("reseller").trim() + '">' + icons.reseller + 'Reseller</a>' +
      '<a href="' + SUPPORT + '" target="_blank" rel="noopener">' + icons.chat + 'Live Chat</a></nav>' +
      '<input class="search" id="q" placeholder="Search games or products…" aria-label="Search games or products">' +
      '<button class="pill" id="theme" type="button" aria-label="Toggle theme">☾</button>' +
      '<a class="tg-login-btn" id="authBtn" href="/login">' + tg + '<span>ចូលគណនីតាម Telegram</span></a>' +
      '</div></header>';
  }

  var foot = document.getElementById("v2-footer");
  if (foot) {
    foot.outerHTML =
      '<div class="band"><div class="wrap">' +
      '<div>🛡<b>សុវត្ថិភាព និងទុកចិត្តបាន</b>Secure &amp; Trusted</div>' +
      '<div>⚡<b>បញ្ចូលលឿនភ្លាមៗ</b>Instant Delivery</div>' +
      '<div>🎧<b>ជំនួយ ២៤/៧</b>24/7 Support</div>' +
      '<div>💳<b>ទូទាត់ប្រាក់</b>KHQR | ABA</div></div></div>' +
      '<footer id="contact"><div class="wrap"><div class="cols">' +
      '<div><a class="logo" href="/"><img class="mark" src="/html/img/porpor-logo.svg" alt="PORPOR TOPUP"><span class="wm">PORPOR <b>TOPUP</b></span></a>' +
      '<p style="margin-top:12px;color:rgba(255,255,255,.7)">លឿន · សុវត្ថិភាព · ទុកចិត្តបាន</p></div>' +
      '<div><h4>Quick Links</h4><ul><li><a href="/">Home</a></li><li><a href="/html/v2/orders.html">Orders</a></li><li><a href="/html/v2/reseller.html">Reseller</a></li><li><a href="#contact">Contact</a></li></ul></div>' +
      '<div><h4>Legal</h4><a href="/legal/terms">Terms and Conditions</a><a href="/legal/privacy">Privacy Policy</a></div>' +
      '<div><h4>ទាក់ទងមកកាន់យើង · Contact Us</h4><a href="' + SUPPORT + '" target="_blank" rel="noopener">Telegram: @porportopupii</a></div>' +
      '</div><div class="accept">WE ACCEPT<br><span style="background:#005e7b">ABA</span><span style="background:#e1232e">KHQR</span></div></div>' +
      '<div class="copy">© ' + new Date().getFullYear() + ' PORPOR TOPUP. All rights reserved.</div></footer>' +
      '<a class="chat" href="' + SUPPORT + '" target="_blank" rel="noopener" aria-label="Contact support on Telegram">LIVE<br>CHAT</a>';
  }

  // theme toggle (remembered per browser)
  var root = document.documentElement;
  try { var t = localStorage.getItem("v2theme"); if (t) root.dataset.theme = t; } catch (e) {}
  var tb = document.getElementById("theme");
  if (tb) tb.onclick = function () {
    root.dataset.theme = root.dataset.theme === "light" ? "dark" : "light";
    try { localStorage.setItem("v2theme", root.dataset.theme); } catch (e) {}
  };

  // login state — full Telegram account chip (avatar + name + balance)
  fetch("/api/auth/me", { credentials: "same-origin", cache: "no-store" }).then(function (r) { return r.json(); }).then(function (d) {
    var b = document.getElementById("authBtn");
    if (!b || !d || !d.ok || !d.user) return;
    var u = d.user;
    var name = u.first_name || u.username || u.name || "Account";
    var bal = d.wallet && d.wallet.balance != null ? " · " + window.V2.money(d.wallet.balance) : "";
    var photo = u.photo_url || u.photoUrl || "";
    b.href = "/wallet";
    b.classList.add("in");
    b.setAttribute("title", name + (u.username ? " @" + u.username : ""));
    if (photo) {
      b.innerHTML = '<img class="tg-avatar" src="' + window.V2.esc(photo) + '" alt="">' +
        '<span>' + window.V2.esc(name) + bal + '</span>';
    } else {
      var sp = b.querySelector("span");
      if (sp) sp.textContent = name + bal;
    }
  }).catch(function () {});

  // search: filter on home, otherwise jump to home with ?q=
  var q = document.getElementById("q");
  if (q) {
    var pre = new URLSearchParams(location.search).get("q");
    if (pre && page === "home") q.value = pre;
    if (page !== "home") q.addEventListener("keydown", function (e) { if (e.key === "Enter") location.href = "/?q=" + encodeURIComponent(q.value); });
  }
})();
