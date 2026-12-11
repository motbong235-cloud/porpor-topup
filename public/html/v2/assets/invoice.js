/* v2 invoice: /invoice/:orderId or /invoice?code=… ; data from /api/orders/track?q= */
(function () {
  var $ = function (id) { return document.getElementById(id); };
  var E = window.V2.esc, M = window.V2.money;
  var code = ((location.pathname.match(/\/invoice\/([^/?#]+)/) || [])[1] || new URLSearchParams(location.search).get("code") || "").trim();
  try { code = decodeURIComponent(code); } catch (e) {}

  var METHOD = { khqr: "ABA KHQR", wallet: "PorPor Wallet", wallet_topup: "ABA KHQR (Wallet top-up)", aba: "ABA", bakong: "Bakong KHQR" };
  var STATUS = { delivered: ["Delivered", "ok"], completed: ["Completed", "ok"], paid: ["Paid", "ok"], processing: ["Processing", "wait"], pending: ["Awaiting payment", "wait"], failed: ["Failed", "bad"], refunded: ["Refunded", "bad"], expired: ["Expired", "bad"], cancelled: ["Cancelled", "bad"] };
  var fmt = function (t) { return t ? new Date(t).toLocaleString("en-GB", { timeZone: "Asia/Phnom_Penh", hour12: false, day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }) + " (UTC+7)" : "—"; };

  function show(o) {
    var st = STATUS[String(o.status || "").toLowerCase()] || [String(o.status || "—"), "wait"];
    var qty = Number(o.qty) || 1, total = Number(o.total) || 0, disc = Number(o.discount) || 0, sub = total + disc, unit = sub / qty;
    var player = [o.userId, o.zoneId ? "(" + o.zoneId + ")" : "", o.server ? "· " + o.server : ""].filter(Boolean).join(" ");
    var meta = function (k, v) { return v ? "<div><small>" + k + "</small><b>" + E(v) + "</b></div>" : ""; };
    $("iv-paper").innerHTML =
      '<div class="iv-top"><div class="iv-brand"><img src="/html/img/porpor-logo.webp?v=2" alt=""><div><b>PORPOR TOPUP</b><small>Premium game top-up · Cambodia</small></div></div>' +
      '<div class="iv-no"><small>Invoice</small><b>' + E(o.id) + '</b><span class="iv-st ' + st[1] + '">' + E(st[0]) + "</span></div></div>" +
      '<div class="iv-meta">' + meta("Date", fmt(o.createdAt)) + meta("Paid at", o.paidAt ? fmt(o.paidAt) : "") + meta("Payment method", METHOD[String(o.method || "").toLowerCase()] || o.method) +
      meta("Player ID", player) + meta("Account name", o.nickname) + "</div>" +
      '<table class="iv-table"><thead><tr><th>Item</th><th>Qty</th><th>Price</th></tr></thead><tbody><tr><td><b>' + E(o.packName || "Top-up") + "</b><small>" + E(o.gameName || "") + "</small></td><td>" + qty + "</td><td>" + M(unit) + "</td></tr></tbody></table>" +
      '<div class="iv-sum"><div><span>Subtotal</span><b>' + M(sub) + "</b></div>" + (disc > 0 ? '<div class="dis"><span>Discount</span><b>−' + M(disc) + "</b></div>" : "") + '<div class="tot"><span>Total</span><b>' + M(total) + "</b></div></div>" +
      (o.note ? '<div class="iv-note">' + E(o.note) + "</div>" : "") +
      '<div class="iv-foot">Thank you for your order. Keep this invoice and your Order ID for support.<br>This invoice was generated automatically and is valid without a signature.</div>';
    $("iv-wrap").hidden = false; $("iv-find").hidden = true; $("iv-msg").hidden = true;
    document.title = "Invoice " + o.id + " · PORPOR TOPUP";
    $("iv-track").href = "/html/v2/orders.html?order=" + encodeURIComponent(o.id);
  }
  function fail(t) { $("iv-msg").textContent = t; $("iv-msg").hidden = false; $("iv-find").hidden = false; $("iv-wrap").hidden = true; }

  function load(c) {
    $("iv-msg").hidden = true;
    fetch("/api/orders/track?q=" + encodeURIComponent(c), { credentials: "same-origin", cache: "no-store" }).then(function (r) { return r.json(); }).then(function (a) {
      var o = Array.isArray(a) ? a[0] : null;
      if (!o) return fail("រកមិនឃើញបញ្ជាទិញ · No order found for “" + c + "”.");
      show(o);
    }).catch(function () { fail("Could not load. Please try again."); });
  }

  $("iv-print").onclick = function () { window.print(); };
  $("iv-copy").onclick = function () {
    var b = this, url = location.href, done = function () { b.textContent = "Copied ✓"; setTimeout(function () { b.textContent = "Copy link"; }, 1800); };
    try { navigator.clipboard.writeText(url).then(done, function () { b.textContent = "Copy failed"; }); } catch (e) { b.textContent = "Copy failed"; }
  };
  $("iv-find").addEventListener("submit", function (e) { e.preventDefault(); var v = $("iv-in").value.trim(); if (!v) return; history.replaceState(null, "", "/invoice/" + encodeURIComponent(v)); load(v); });
  if (code) load(code); else $("iv-find").hidden = false;
})();
