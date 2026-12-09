/* v2 home: promo, banners from Admin settings + game grid */
(function () {
  "use strict";
  var E = window.V2.esc, M = window.V2.money;

  function bindPromoCopy() {
    document.querySelectorAll(".promo-copy").forEach(function (btn) {
      btn.onclick = function () {
        var code = btn.dataset.code, old = btn.textContent;
        function done() {
          btn.textContent = "បានចម្លង";
          btn.classList.add("copied");
          setTimeout(function () {
            btn.textContent = old;
            btn.classList.remove("copied");
          }, 1800);
        }
        if (navigator.clipboard && navigator.clipboard.writeText)
          navigator.clipboard.writeText(code).then(done, function () {});
        else {
          var t = document.createElement("textarea");
          t.value = code;
          document.body.appendChild(t);
          t.select();
          try { document.execCommand("copy"); done(); } catch (e) {}
          t.remove();
        }
      };
    });
  }

  // Banners + promo from /api/settings
  fetch("/api/settings", { credentials: "same-origin", cache: "no-store" })
    .then(function (r) { return r.json(); })
    .then(function (s) {
      if (!s) return;
      var banners = Array.isArray(s.bannerUrls) ? s.bannerUrls.filter(Boolean) : [];
      var bannerEl = document.querySelector(".banner");
      if (bannerEl && banners.length) {
        // rotate first banner; if multiple, simple slideshow
        var i = 0;
        function show(n) {
          var url = banners[n % banners.length];
          bannerEl.innerHTML =
            '<img src="' + E(url) + '" alt="Banner" onerror="this.parentNode.style.display=\'none\'">';
          bannerEl.style.display = "";
        }
        show(0);
        if (banners.length > 1) {
          setInterval(function () {
            i = (i + 1) % banners.length;
            show(i);
          }, 5000);
        }
      }
      // Promo cards: only when coupons enabled (do not advertise dead codes)
      var promo = document.querySelector(".promo-grid");
      if (promo) {
        if (!s.couponsEnabled) {
          promo.style.display = "none";
        } else {
          promo.style.display = "";
          bindPromoCopy();
        }
      }
    })
    .catch(function () {
      bindPromoCopy();
    });

  var grid = document.getElementById("grid"),
    count = document.getElementById("count"),
    games = [];
  function minPrice(g) {
    var ps = (g.packs || [])
      .filter(function (p) { return p.inStock !== false; })
      .map(function (p) { return Number(p.price); })
      .filter(function (n) { return n > 0; });
    return ps.length ? Math.min.apply(null, ps) : null;
  }
  function draw(f) {
    f = (f || "").toLowerCase();
    var list = games.filter(function (g) {
      return String(g.name || "").toLowerCase().indexOf(f) >= 0;
    });
    if (count) count.textContent = list.length + " games";
    if (!grid) return;
    grid.innerHTML =
      list
        .map(function (g) {
          var from = minPrice(g),
            mark = E(String(g.name || "?").trim().charAt(0).toUpperCase());
          return (
            '<a class="game" href="/game/' +
            encodeURIComponent(g.id) +
            '"><div class="img">' +
            (g.image
              ? '<img src="' +
                E(g.image) +
                '" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.remove()">'
              : "") +
            mark +
            "</div><p>" +
            E(g.name) +
            "</p>" +
            (from != null ? "<small>From " + M(from) + "</small>" : "") +
            '<span class="buy">ទិញឥឡូវ</span></a>'
          );
        })
        .join("") || '<p class="empty-msg">No games found.</p>';
  }
  var q = document.getElementById("q");
  if (q) q.addEventListener("input", function () { draw(q.value); });
  fetch("/api/catalog", { credentials: "same-origin" })
    .then(function (r) { return r.json(); })
    .then(function (d) {
      games = (d && d.games) || [];
      draw(q ? q.value : "");
    })
    .catch(function () {
      if (grid)
        grid.innerHTML =
          '<p class="empty-msg">Cannot load games. Please try again.</p>';
    });
})();
