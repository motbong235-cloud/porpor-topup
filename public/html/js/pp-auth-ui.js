/**
 * Show Telegram account in header after login (cookie porpor_tg is httpOnly → /api/auth/me).
 */
(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));

  function nameOf(u) {
    if (!u) return "";
    if (u.username) return "@" + String(u.username).replace(/^@/, "");
    const n = [u.first_name, u.last_name].filter(Boolean).join(" ").trim();
    return n || "Account";
  }

  function paint(user) {
    const actions = $$(".customer-login-action, a[data-customer-login-open], a.customer-login-action");
    if (!actions.length) return;

    if (!user) {
      actions.forEach((a) => {
        a.classList.remove("is-signed-in");
        const label = a.querySelector(".customer-login-action__label");
        if (label) label.textContent = "Login";
        a.setAttribute("href", a.getAttribute("data-login-href") || "/login");
        a.onclick = null;
      });
      return;
    }

    actions.forEach((a) => {
      if (!a.getAttribute("data-login-href")) {
        a.setAttribute("data-login-href", a.getAttribute("href") || "/login");
      }
      a.classList.add("is-signed-in");
      a.setAttribute("href", "#account");
      a.setAttribute("title", nameOf(user));
      const label = a.querySelector(".customer-login-action__label");
      if (label) {
        label.textContent = nameOf(user);
      } else {
        // rebuild core if structure differs
        const core = a.querySelector(".customer-login-action__core");
        if (core && !core.querySelector(".customer-login-action__label")) {
          const span = document.createElement("span");
          span.className = "customer-login-action__label";
          span.textContent = nameOf(user);
          core.appendChild(span);
        }
      }
      // photo
      let icon = a.querySelector(".customer-login-action__icon");
      if (icon && user.photo_url) {
        icon.innerHTML = "";
        icon.style.cssText =
          "display:inline-grid;place-items:center;width:1.35rem;height:1.35rem;border-radius:999px;overflow:hidden;background:#242121";
        const img = document.createElement("img");
        img.src = user.photo_url;
        img.alt = "";
        img.width = 22;
        img.height = 22;
        img.style.cssText = "width:100%;height:100%;object-fit:cover;border-radius:999px";
        img.referrerPolicy = "no-referrer";
        icon.appendChild(img);
      }
      a.onclick = (e) => {
        e.preventDefault();
        openMenu(user, a);
      };
    });
  }

  function openWalletModal(user) {
    let m = document.getElementById("pp-wallet-modal");
    if (m) m.remove();
    m = document.createElement("div");
    m.id = "pp-wallet-modal";
    const key = "pp_wallet_" + (user.id || user.username || "u");
    let saved = "";
    try { saved = localStorage.getItem(key) || ""; } catch {}
    m.innerHTML = `<div class="pp-wal-back"><div class="pp-wal-card">
      <h3>Add wallet</h3>
      <p>ភ្ជាប់លេខទូរស័ព្ទ / ABA account សម្រាប់ទទួលប្រាក់</p>
      <input id="pp-wal-input" type="text" placeholder="ABA / Phone number" value="${saved.replace(/"/g, "&quot;")}">
      <div class="pp-wal-actions">
        <button type="button" id="pp-wal-save">Save</button>
        <button type="button" id="pp-wal-close">Close</button>
      </div>
    </div></div>`;
    const st = document.createElement("style");
    st.textContent = `#pp-wallet-modal{position:fixed;inset:0;z-index:100001;background:rgba(0,0,0,.45);display:grid;place-items:center;padding:16px}
      .pp-wal-card{background:#121820;border:1px solid rgba(29,106,223,.4);border-radius:16px;padding:18px;width:min(360px,92vw)}
      .pp-wal-card h3{margin:0 0 6px;color:#e8f1ff}
      .pp-wal-card p{margin:0 0 12px;color:#8ba3c4;font-size:13px}
      #pp-wal-input{width:100%;box-sizing:border-box;padding:11px 12px;border-radius:10px;border:1px solid rgba(255,255,255,.12);background:#0b1220;color:#e8f1ff;margin-bottom:12px}
      .pp-wal-actions{display:flex;gap:8px}
      #pp-wal-save{flex:1;border:0;border-radius:10px;padding:11px;font-weight:800;background:#1d6adf;color:#fff;cursor:pointer}
      #pp-wal-close{flex:1;border:0;border-radius:10px;padding:11px;font-weight:700;background:#2d2a29;color:#e8f1ff;cursor:pointer}`;
    m.appendChild(st);
    document.body.appendChild(m);
    const card = m.querySelector(".pp-wal-card");
    if (card) card.onclick = (e) => e.stopPropagation();
    m.querySelector("#pp-wal-close").onclick = (e) => { e.preventDefault(); m.remove(); };
    m.onclick = (e) => { if (e.target === m || e.target.classList.contains("pp-wal-back")) m.remove(); };
    m.querySelector("#pp-wal-save").onclick = () => {
      const v = m.querySelector("#pp-wal-input").value.trim();
      try { localStorage.setItem(key, v); } catch {}
      m.remove();
    };
  }

  function openMenu(user, anchor) {
    let menu = document.getElementById("pp-account-menu");
    if (menu) menu.remove();
    menu = document.createElement("div");
    menu.id = "pp-account-menu";
    menu.innerHTML = `
      <div class="pp-acc-card">
        <div class="pp-acc-row">
          ${user.photo_url ? `<img class="pp-acc-av" src="${user.photo_url}" alt="" referrerpolicy="no-referrer">` : `<span class="pp-acc-av pp-acc-ph"></span>`}
          <div>
            <strong>${nameOf(user)}</strong>
            <p>${user.first_name || ""} ${user.last_name || ""}</p>
          </div>
        </div>
        <div class="pp-acc-wallet">
          <div class="pp-acc-wallet-row">
            <span>Wallet</span>
            <strong id="pp-wallet-bal">$0.00</strong>
          </div>
          <button type="button" id="pp-acc-wallet">Add wallet</button>
        </div>
        <button type="button" id="pp-acc-logout">Logout</button>
      </div>`;
    const st = document.createElement("style");
    st.textContent = `
      #pp-account-menu{position:fixed;inset:0;z-index:100000;background:rgba(0,0,0,.35);display:flex;align-items:flex-start;justify-content:flex-end;padding:64px 12px 12px}
      .pp-acc-card{background:#1a1614;border:1px solid rgba(29, 106, 223,.35);border-radius:14px;padding:14px;min-width:220px;max-width:92vw;box-shadow:0 16px 40px rgba(0,0,0,.45)}
      .pp-acc-row{display:flex;gap:10px;align-items:center;margin-bottom:12px}
      .pp-acc-av{width:40px;height:40px;border-radius:999px;object-fit:cover}
      .pp-acc-ph{background:linear-gradient(145deg,#5eb0ff,#1d6adf);display:inline-block}
      .pp-acc-card strong{color:#5eb0ff;font-size:14px}
      .pp-acc-card p{margin:2px 0 0;color:#b8d4f5;font-size:12px}
      #pp-acc-logout{width:100%;border:0;border-radius:10px;padding:10px;font-weight:800;cursor:pointer;background:#2d2a29;color:#e8f1ff;border:1px solid rgba(255,255,255,.1)}
      .pp-acc-wallet{margin:0 0 10px;padding:10px;border-radius:10px;background:rgba(29,106,223,.12);border:1px solid rgba(29,106,223,.28)}
      .pp-acc-wallet-row{display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;color:#b8d4f5;font-size:12px}
      .pp-acc-wallet-row strong{color:#e8f1ff;font-size:15px}
      #pp-acc-wallet{width:100%;border:0;border-radius:10px;padding:9px;font-weight:800;cursor:pointer;background:linear-gradient(90deg,#1d6adf,#5eb0ff);color:#041428}
    `;
    menu.appendChild(st);
    document.body.appendChild(menu);
    menu.addEventListener("click", (e) => {
      if (e.target === menu) menu.remove();
    });
    const walBtn = menu.querySelector("#pp-acc-wallet");
    if (walBtn) {
      walBtn.onclick = (e) => {
        e.preventDefault();
        e.stopPropagation();
        menu.remove();
        openWalletModal(user);
      };
    }
    menu.querySelector("#pp-acc-logout").onclick = async () => {
      try {
        await fetch("/api/auth/logout", { method: "POST", credentials: "same-origin" });
      } catch (_) {}
      menu.remove();
      paint(null);
      location.reload();
    };
  }

  async function refresh() {
    try {
      const r = await fetch("/api/auth/me", { credentials: "same-origin", cache: "no-store" });
      const d = await r.json();
      paint(d && d.ok && d.user ? d.user : null);
      if (d && d.ok && d.user) {
        document.documentElement.dataset.tgUser = String(d.user.id || "");
      }
    } catch (_) {
      paint(null);
    }
  }

  // After redirect ?tg_login=ok
  try {
    const q = new URLSearchParams(location.search);
    if (q.get("tg_login") === "ok") {
      q.delete("tg_login");
      const clean = location.pathname + (q.toString() ? "?" + q : "") + location.hash;
      history.replaceState(null, "", clean);
    }
  } catch (_) {}

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", refresh);
  } else {
    refresh();
  }
  window.ppRefreshAuth = refresh;
})();
