/* Home page game list: shows the services that are open in Admin (from /api/catalog).
   Trending = games marked featured/hot in Admin. All Games = every open game. */
(function () {
  "use strict";
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const money = (n) => "$" + (Number(n) || 0).toFixed(2);

  const style = document.createElement("style");
  style.textContent =
    ".pp-game-card{display:block;text-decoration:none;color:#e8f1ff;background:#2d2a29;border:1px solid rgba(29, 106, 223,.22);border-radius:14px;overflow:hidden;min-width:0}" +
    ".pp-game-card:hover{border-color:#5eb0ff}" +
    ".pp-game-art{position:relative;aspect-ratio:1/1;background:#242121;display:flex;align-items:center;justify-content:center;overflow:hidden}" +
    ".pp-game-art img{width:100%;height:100%;object-fit:cover;display:block}" +
    ".pp-game-mark{font-size:44px;font-weight:800;color:#5eb0ff;width:100%;height:100%;display:flex;align-items:center;justify-content:center;background:radial-gradient(circle at 30% 20%,rgba(94,176,255,.28),transparent 60%),#242121}" +
    ".pp-game-body{padding:8px 10px 10px;min-width:0}" +
    ".pp-game-name{font-weight:700;font-size:13px;line-height:1.3;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}" +
    ".pp-game-from{font-size:11px;color:#b8d4f5;opacity:.85;margin-top:2px}" +
    ".pp-game-cta{display:block;text-align:center;margin-top:8px;padding:7px 0;border-radius:999px;font-weight:800;font-size:12px;color:#1a1412;background:linear-gradient(90deg,#1d6adf,#5eb0ff)}" +
    ".pp-game-badge{position:absolute;top:0;left:0;background:#1d6adf;color:#1a1412;font-size:10px;font-weight:800;font-style:italic;padding:2px 8px;border-bottom-right-radius:8px}" +
    ".pp-game-empty{grid-column:1/-1;color:#b8d4f5;text-align:center;padding:16px 0;opacity:.8}"+
    ".pp-games-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}"+
    "@media(min-width:560px){.pp-games-grid{grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}}"+
    "@media(min-width:900px){.pp-games-grid{grid-template-columns:repeat(4,minmax(0,1fr));gap:14px}}";
  document.head.appendChild(style);

  function minPrice(g) {
    const ps = (g.packs || []).filter((p) => p.inStock !== false).map((p) => Number(p.price)).filter((n) => n > 0);
    return ps.length ? Math.min(...ps) : null;
  }

  function card(g, hot) {
    const from = minPrice(g);
    const mark = esc(String(g.name || "?").trim().charAt(0).toUpperCase());
    // no-referrer: some image hosts block hot-linking by Referer; onerror → letter mark instead of an empty box
    const art = g.image
      ? `<img src="${esc(g.image)}" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer" data-mark="${mark}" onerror="this.onerror=null;var m=document.createElement('span');m.className='pp-game-mark';m.textContent=this.dataset.mark;this.replaceWith(m)">`
      : `<span class="pp-game-mark">${mark}</span>`;
    return `<a class="pp-game-card" href="/game/${encodeURIComponent(g.id)}">
      <div class="pp-game-art">${hot ? '<span class="pp-game-badge">TOP</span>' : ""}${art}</div>
      <div class="pp-game-body">
        <div class="pp-game-name" title="${esc(g.name)}">${esc(g.name)}</div>
        ${from != null ? `<div class="pp-game-from">From ${money(from)}</div>` : ""}
        <span class="pp-game-cta">TOP UP</span>
      </div></a>`;
  }

  function fill(section, games, hot, countLabel) {
    const grid = section && section.querySelector("[data-catalog-grid]");
    if (!grid) return;
    grid.innerHTML = games.length
      ? games.map((g) => card(g, hot)).join("")
      : `<div class="pp-game-empty">No games available</div>`;
    // The count badge sits in the header block just before this section.
    let el = section.previousElementSibling;
    let label = null;
    while (el && !label) {
      label = el.matches("span.font-semibold") ? el : el.querySelector("span.font-semibold");
      el = el.previousElementSibling;
    }
    if (!label && section.parentElement) {
      let up = section.parentElement.previousElementSibling;
      while (up && !label) {
        label = up.matches("span.font-semibold") ? up : up.querySelector("span.font-semibold");
        up = up.previousElementSibling;
      }
    }
    if (label) label.textContent = games.length + " " + countLabel;
  }

  function showError() {
    ["trending", "all"].forEach(function (k) {
      var sec = document.querySelector('[data-catalog-section="' + k + '"]');
      var grid = sec && sec.querySelector("[data-catalog-grid]");
      if (grid) {
        grid.innerHTML =
          '<div class="pp-game-empty">មិនអាចផ្ទុកបាន ' +
          '<button type="button" onclick="location.reload()" style="margin-left:8px;padding:6px 14px;border-radius:999px;border:0;font-weight:800;background:#1d6adf;color:#fff;cursor:pointer">ព្យាយាមម្តងទៀត</button></div>';
      }
    });
  }

  function load(n) {
    fetch("/api/catalog", { credentials: "same-origin" })
      .then(function (r) {
        if (r.ok) return r.json();
        if (n < 4 && (r.status === 429 || r.status >= 500)) {
          var w = Math.min((Number(r.headers.get("Retry-After")) || 2 * (n + 1)) * 1000, 15000);
          setTimeout(function () { load(n + 1); }, w);
          return null;
        }
        showError();
        return null;
      })
      .then(function (d) {
        if (!d || !Array.isArray(d.games)) return;
        const open = d.games.filter((g) => g.open !== false);
        const trending = open.filter((g) => g.hot || g.famous || g.featured);
        fill(document.querySelector('[data-catalog-section="trending"]'), trending, true, "items");
        fill(document.querySelector('[data-catalog-section="all"]'), open, false, "games");
      })
      .catch(function () {
        if (n < 4) setTimeout(function () { load(n + 1); }, 2000 * (n + 1));
        else showError();
      });
  }

  load(0);
})();
