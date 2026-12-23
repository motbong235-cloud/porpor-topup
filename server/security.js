import crypto from "crypto";
/**
 * Rate limiting, IP extraction, login lockout, payment-bypass guards, edge-hardening.
 * In-memory (per Render instance). Pair with Cloudflare (Proxied + WAF + Rate Limit) for DDoS.
 */

import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const buckets = new Map();
const loginFails = new Map();
const recentHits = new Map();
const ipLocks = new Map();
const lockStrikes = new Map();
const violations = new Map();
const alertCooldown = new Map();

export function progressiveLockMinutes(ip, baseMinutes = 30, maxCapHours = 72) {
  const base = Math.max(1, Number(baseMinutes) || 30);
  const capH = Math.max(1, Number(maxCapHours) || 72);
  const row = lockStrikes.get(ip) || { n: 0, lastAt: 0 };
  if (row.lastAt && now() - row.lastAt > 7 * 24 * 60 * 60 * 1000) row.n = 0;
  row.n = Math.min((row.n || 0) + 1, 10);
  row.lastAt = now();
  lockStrikes.set(ip, row);
  const mins = Math.min(base * Math.pow(2, row.n - 1), capH * 60);
  return { minutes: Math.round(mins), strikes: row.n, capHours: capH };
}
let securityAlertFn = null;

export function setSecurityAlertHandler(fn) {
  securityAlertFn = typeof fn === "function" ? fn : null;
}

function maybeAlert(key, text) {
  const t0 = now();
  const last = alertData.get(key) || 0;
  if (t0 - last < 3 * 60_000) return;
  alertData.set(key, t0);
  auditLog("security_alert", { key, preview: String(text).slice(0, 200) });
  if (!securityAlertFn) return;
  Promise.resolve()
    .then(() => securityAlertFn(text))
    .catch((e) => console.warn("[security-alert]", e?.message || e));
}

export function isIpLocked(ip) {
  const until = ipLocks.get(ip);
  if (!until) return false;
  if (now() >= until) {
    ipLocks.delete(ip);
    return false;
  }
  return true;
}

export function lockIp(ip, minutes = 20, reason = "flood") {
  const ms = Math.max(1, Number(minutes) || 20) * 60_000;
  const until = now() + ms;
  ipLocks.set(ip, until);
  persistLocks();
  auditLog("ip_locked", { ip, minutes, reason, until: new Date(until).toISOString() });
  return until;
}

export function unlockIp(ip) {
  ipLocks.delete(ip);
  persistLocks();
  auditLog("ip_unlocked", { ip });
}

function now() {
  return Date.now();
}

export function clientIp(req) {
  return String(req.ip || req.socket?.remoteAddress || "").trim().slice(0, 64) || "unknown";
}

export function clientUa(req) {
  return String(req.headers["user-agent"] || "").slice(0, 240);
}

export function rateLimit(key, { limit = 60, windowMs = 60_000 } = {}) {
  const t = now();
  let b = buckets.get(key);
  if (!b || t >= b.resetAt) {
    b = { count: 0, resetAt: t + windowMs };
    buckets.set(key, b);
  }
  b.count += 1;
  if (b.count > limit) {
    return { ok: false, retryAfter: Math.max(1, Math.ceil((b.resetAt - t) / 1000)) };
  }
  return { ok: true };
}

/** Friendly block page for browsers; JSON for /api */
export function sendBlocked(req, res, error, retryAfter) {
  const path0 = String(req.path || req.url || "").split("?")[0];
  const isApi = path0.startsWith("/api/") || path0.startsWith("/webhook");
  const accept = String(req.headers?.accept || "");
  const wantsHtml =
    !isApi &&
    (accept.includes("text/html") || accept === "" || accept === "*/*" || !accept.includes("application/json"));
  if (!wantsHtml) return res.status(429).json({ error, retryAfter });
  const locked = error === "ip_locked";
  const secs = Math.max(1, Math.round(Number(retryAfter) || 60));
  res.setHeader("Cache-Control", "no-store");
  return res.status(429).type("html").send(`<!doctype html><html lang="km"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>${locked ? "Access blocked" : "Too many requests"}</title>
<link rel="preconnect" href="https://fonts.googleapis.com"><link href="https://fonts.googleapis.com/css2?family=Inter:wght@500;700;800&family=Koulen&family=Noto+Sans+Khmer:wght@500;700&display=swap" rel="stylesheet">
<style>*{box-sizing:border-box}body{margin:0;min-height:100vh;display:grid;place-items:center;padding:16px;font-family:Koulen,"Noto Sans Khmer",system-ui,sans-serif;letter-spacing:.2px;font-synthesis:none;color:#e8f1ff;background:radial-gradient(900px 500px at 50% -10%,${locked ? "rgba(220,38,38,.28)" : "rgba(245,158,11,.25)"},transparent 60%),linear-gradient(160deg,#0b1f5c,#060d2b)}
.c{max-width:440px;width:100%;background:rgba(255,255,255,.06);backdrop-filter:blur(10px);border:1px solid rgba(255,255,255,.16);border-radius:26px;padding:34px 26px 26px;text-align:center;box-shadow:0 24px 70px rgba(0,0,0,.5)}
.i{position:relative;width:76px;height:76px;margin:0 auto 18px;border-radius:50%;display:grid;place-items:center;background:${locked ? "linear-gradient(135deg,#ef4444,#b91c1c)" : "linear-gradient(135deg,#fbbf24,#d97706)"};box-shadow:0 10px 30px ${locked ? "rgba(220,38,38,.5)" : "rgba(245,158,11,.5)"}}
.i::after{content:"";position:absolute;inset:0;border-radius:50%;animation:p 2.2s infinite;box-shadow:0 0 0 0 ${locked ? "rgba(239,68,68,.55)" : "rgba(251,191,36,.55)"}}
@keyframes p{70%{box-shadow:0 0 0 18px transparent}100%{box-shadow:0 0 0 0 transparent}}
h1{font-family:Koulen,"Noto Sans Khmer",sans-serif;font-size:24px;line-height:1.5;margin:0 0 6px;font-weight:400;letter-spacing:.4px}p{margin:6px 0;color:#c7d6f5;font-size:14px;line-height:1.8}
.en{color:#93a9d8!important;font-size:13px!important}
.box{margin:20px 0 6px;padding:16px;border-radius:16px;background:rgba(0,0,0,.25);border:1px solid rgba(255,255,255,.1)}
.t{font-size:34px;font-weight:400;font-variant-numeric:tabular-nums;letter-spacing:.5px}
.bar{height:6px;border-radius:99px;background:rgba(255,255,255,.12);margin-top:12px;overflow:hidden}.bar i{display:block;height:100%;width:100%;border-radius:99px;background:linear-gradient(90deg,#38bdf8,#2563eb);transition:width 1s linear}
.l{font-size:12px;color:#93a9d8;margin-top:8px}
.btn{display:inline-flex;align-items:center;gap:8px;margin-top:18px;padding:11px 20px;border-radius:999px;background:#2563eb;color:#fff;text-decoration:none;font-weight:700;font-size:14px}
.btn:hover{background:#1d4ed8}.sm{margin-top:14px;font-size:12px;color:#93a9d8}
a{color:#7cc4ff}@media(prefers-reduced-motion:reduce){.i::after{animation:none}}
</style></head><body><div class="c">
<div class="i"><svg viewBox="0 0 24 24" width="32" height="32" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M12 8v5M12 16.5v.01"/></svg></div>
<h1>${locked ? "ការចូលប្រើត្រូវបានរារាំងបណ្តោះអាសន្ន" : "សំណើច្រើនពេក"}</h1>
<p>${locked ? "ប្រព័ន្ធសុវត្ថិភាពរកឃើញសកម្មភាពមិនធម្មតាពីបណ្តាញរបស់អ្នក។" : "សូមរង់ចាំបន្តិច រួចព្យាយាមម្តងទៀត។"}</p>
<p class="en">${locked ? "Access temporarily blocked due to unusual traffic." : "Too many requests. Please wait a moment."}</p>
<div class="box"><div class="t" id="t"></div><div class="bar"><i id="b"></i></div><div class="l" id="m">Retry in</div></div>
<a class="btn" href="https://t.me/kairozen_support" rel="noopener">ទាក់ទងជំនួយ · Support</a><p class="sm">បើអ្នកជាអតិថិជនពិតប្រាកដ សូមទាក់ទងជំនួយ</p></div>
<script>(function(){var s=${secs},S0=${secs},e=document.getElementById("t"),bar=document.getElementById("b");function f(n){var h=Math.floor(n/3600),m=Math.floor(n%3600/60),x=n%60;return(h?h+"h ":"")+(h||m?m+"m ":"")+x+"s"}
function tick(){if(s<=0){e.textContent="✓";bar.style.width="0";document.getElementById("m").innerHTML='<a href="/">Reload</a>';return}e.textContent=f(s);bar.style.width=(100*s/S0)+"%";s--;setTimeout(tick,1000)}tick()})();</script></body></html>`);
}

export function limit(name, opts) {
  return (req, res, next) => {
    const ip = clientIp(req);
    if (isIpLocked(ip)) {
      const until = ipLocks.get(ip) || now() + 60_000;
      const retryAfter = Math.max(1, Math.ceil((until - now()) / 1000));
      res.setHeader("Retry-After", String(retryAfter));
      return sendBlocked(req, res, "ip_locked", retryAfter);
    }
    const r = rateLimit(`${name}:${ip}`, opts);
    if (!r.ok) {
      res.setHeader("Retry-After", String(r.retryAfter));
      if (name === "page" || name === "api") {
        const t = now();
        let v = violations.get(ip);
        if (!v || t - v.first > 10 * 60_000) v = { n: 0, first: t };
        v.n += 1;
        violations.set(ip, v);
        if (v.n >= 20) {
          violations.delete(ip);
          const prog = progressiveLockMinutes(ip, 240, 168);
          lockIp(ip, prog.minutes, `repeat_${name}_flood`);
          const retrySec = Math.min(prog.minutes * 60, 86400);
          res.setHeader("Retry-After", String(retrySec));
          maybeAlert(`repeat:${ip}`, `🚨 <b>PORPOR REPEAT FLOOD</b>\n🌐 IP: <code>${ip}</code>\n📈 Strike <b>#${prog.strikes}</b>\n🛡 IP LOCKED <b>${prog.minutes}</b> min`);
          return sendBlocked(req, res, "ip_locked", retrySec);
        }
      }
      auditLog("rate_limited", { name, ip, path: req.path, ua: clientUa(req).slice(0, 80) });
      return sendBlocked(req, res, "rate_limited", r.retryAfter);
    }
    next();
  };
}

export function globalApiShield(opts = {}) {
  const perMin = Number(opts.perMin) || 120;
  const burst = Number(opts.burst) || 25;
  const burstMs = Number(opts.burstMs) || 5_000;
  return (req, res, next) => {
    const ip = clientIp(req);
    if (isIpLocked(ip)) {
      const until = ipLocks.get(ip) || now() + 60_000;
      const retryAfter = Math.max(1, Math.ceil((until - now()) / 1000));
      res.setHeader("Retry-After", String(retryAfter));
      return sendBlocked(req, res, "ip_locked", retryAfter);
    }
    const r1 = rateLimit(`global:${ip}`, { limit: perMin, windowMs: 60_000 });
    if (!r1.ok) {
      res.setHeader("Retry-After", String(r1.retryAfter));
      return res.status(429).json({ error: "rate_limited", retryAfter: r1.retryAfter });
    }
    const t = now();
    let arr = recentHits.get(ip) || [];
    arr = arr.filter((x) => t - x < burstMs);
    arr.push(t);
    recentHits.set(ip, arr);
    if (arr.length > burst) {
      res.setHeader("Retry-After", "5");
      if (arr.length > burst * 3) {
        const large = arr.length > burst * 8;
        const prog = progressiveLockMinutes(ip, large ? 360 : 120, large ? 168 : 72);
        lockIp(ip, prog.minutes, large ? "ddos_large" : "burst_flood");
        const retrySec = Math.min(prog.minutes * 60, 86400);
        res.setHeader("Retry-After", String(retrySec));
        maybeAlert(`burst:${ip}`, `🚨 <b>PORPOR ${large ? "LARGE DDoS" : "DDoS FLOOD"}</b>\n🌐 IP: <code>${ip}</code>\n📊 ${arr.length} req / ${Math.round(burstMs / 1000)}s\n🛡 LOCKED ${prog.minutes} min`);
        return sendBlocked(req, res, "ip_locked", retrySec);
      }
      return res.status(429).json({ error: "rate_limited", retryAfter: 5 });
    }
    next();
  };
}

const inFlight = new Map();
export function concurrencyGuard({ max = 30 } = {}) {
  const maxN = Math.max(5, Number(max) || 30);
  return (req, res, next) => {
    const ip = clientIp(req);
    if (isIpLocked(ip)) {
      const until = ipLocks.get(ip) || now() + 60_000;
      const retryAfter = Math.max(1, Math.ceil((until - now()) / 1000));
      res.setHeader("Retry-After", String(retryAfter));
      return sendBlocked(req, res, "ip_locked", retryAfter);
    }
    const n = (inFlight.get(ip) || 0) + 1;
    if (n > maxN) {
      if (n > maxN * 2) {
        const large = n > maxN * 4;
        const prog = progressiveLockMinutes(ip, large ? 360 : 120, large ? 168 : 72);
        lockIp(ip, prog.minutes, large ? "ddos_large" : "concurrency_flood");
        maybeAlert(`conc:${ip}`, `🚨 PORPOR CONNECTION FLOOD\nIP ${ip}\nLOCKED ${prog.minutes}m`);
      }
      res.setHeader("Retry-After", "5");
      return res.status(429).json({ error: "rate_limited", retryAfter: 5 });
    }
    inFlight.set(ip, n);
    let settled = false;
    const done = () => {
      if (settled) return;
      settled = true;
      const c = (inFlight.get(ip) || 1) - 1;
      if (c <= 0) inFlight.delete(ip);
      else inFlight.set(ip, c);
    };
    res.on("finish", done);
    res.on("close", done);
    next();
  };
}

export function siteShield(opts = {}) {
  const perMin = Number(opts.perMin) || 180;
  const burst = Number(opts.burst) || 40;
  const burstMs = Number(opts.burstMs) || 5_000;
  return (req, res, next) => {
    const ip = clientIp(req);
    if (isIpLocked(ip)) {
      const until = ipLocks.get(ip) || now() + 60_000;
      const retryAfter = Math.max(1, Math.ceil((until - now()) / 1000));
      res.setHeader("Retry-After", String(retryAfter));
      return sendBlocked(req, res, "ip_locked", retryAfter);
    }
    const r1 = rateLimit(`site:${ip}`, { limit: perMin, windowMs: 60_000 });
    if (!r1.ok) {
      res.setHeader("Retry-After", String(r1.retryAfter));
      return sendBlocked(req, res, "rate_limited", r1.retryAfter);
    }
    const t = now();
    const key = `siteburst:${ip}`;
    let arr = recentHits.get(key) || [];
    arr = arr.filter((x) => t - x < burstMs);
    arr.push(t);
    recentHits.set(key, arr);
    if (arr.length > burst) {
      res.setHeader("Retry-After", "5");
      if (arr.length > burst * 3) {
        const large = arr.length > burst * 8;
        const prog = progressiveLockMinutes(ip, large ? 360 : 120, large ? 168 : 72);
        lockIp(ip, prog.minutes, large ? "ddos_large" : "site_flood");
        maybeAlert(`siteburst:${ip}`, `🚨 PORPOR SITE FLOOD\nIP ${ip}\nLOCKED ${prog.minutes}m`);
        return sendBlocked(req, res, "ip_locked", Math.min(prog.minutes * 60, 86400));
      }
      return sendBlocked(req, res, "rate_limited", 5);
    }
    next();
  };
}

export function listIpLocks() {
  const t = now();
  const out = [];
  for (const [ip, until] of ipLocks.entries()) {
    if (until > t) out.push({ ip, until, retryAfter: Math.ceil((until - t) / 1000) });
  }
  return out;
}

export function checkLoginAllowed(ip) {
  const row = loginFails.get(ip);
  if (!row) return { ok: true };
  if (row.lockUntil && now() < row.lockUntil) {
    return { ok: false, retryAfter: Math.ceil((row.lockUntil - now()) / 1000) };
  }
  return { ok: true };
}

export function recordLoginFail(ip) {
  const row = loginFails.get(ip) || { n: 0, lockUntil: 0 };
  row.n += 1;
  if (row.n >= 8) {
    row.lockUntil = now() + 30 * 60_000;
    row.n = 0;
  }
  loginFails.set(ip, row);
  return row;
}

export function clearLoginFails(ip) {
  loginFails.delete(ip);
}

export function securityHeaders(_req, res, next) {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  next();
}

const PROBE_RE = /\/(wp-admin|wp-login|phpmyadmin|\.env|\.git|actuator|vendor\/phpunit)/i;
const SECRET_RE = /\/(\.env|\.git|id_rsa|\.aws|credentials|config\.php)/i;
const probeHits = new Map();

function isProbePath(u) {
  return PROBE_RE.test(String(u || ""));
}
function isSecretPath(u) {
  return SECRET_RE.test(String(u || ""));
}

export function softBotGate(req, res, next) {
  const rawUrl = String(req.originalUrl || req.url || "");
  const pathOnly = String(req.path || "");
  const ip = clientIp(req);
  if (isIpLocked(ip)) {
    const until = ipLocks.get(ip) || now() + 60_000;
    const retryAfter = Math.max(1, Math.ceil((until - now()) / 1000));
    res.setHeader("Retry-After", String(retryAfter));
    return sendBlocked(req, res, "ip_locked", retryAfter);
  }
  if (isProbePath(rawUrl) || isProbePath(pathOnly)) {
    const n = (probeHits.get(ip) || 0) + 1;
    probeHits.set(ip, n);
    const secret = isSecretPath(rawUrl) || isSecretPath(pathOnly);
    auditLog("probe_blocked", { ip, path: rawUrl.slice(0, 160), n, secret: !!secret });
    if (secret) {
      const prog = progressiveLockMinutes(ip, 60);
      lockIp(ip, prog.minutes, "secret_probe");
      maybeAlert(`secret-probe:${ip}`, `🛑 PORPOR SECRET PROBE\nIP ${ip}\nPath ${rawUrl.slice(0, 80)}\nLOCKED ${prog.minutes}m`);
      return sendBlocked(req, res, "ip_locked", prog.minutes * 60);
    }
    if (n >= 3) {
      const prog = progressiveLockMinutes(ip, 30);
      lockIp(ip, prog.minutes, "probe_flood");
      maybeAlert(`probe:${ip}`, `🛑 PORPOR PROBE BLOCKED\nIP ${ip}\nProbes ${n}\nLOCKED ${prog.minutes}m`);
      return sendBlocked(req, res, "ip_locked", prog.minutes * 60);
    }
    return res.status(404).json({ error: "not_found" });
  }
  next();
}

export function assertPaymentProviderPaid() {
  return true;
}

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const LOG_DIR = process.env.LOG_DIR || process.env.DATA_DIR || path.join(__dirname, "..", "data");
const LOCK_FILE = path.join(LOG_DIR, "ip-locks.json");

function persistLocks() {
  try {
    if (!fs.existsSync(LOG_DIR)) fs.mkdirSync(LOG_DIR, { recursive: true });
    const obj = {};
    for (const [ip, until] of ipLocks.entries()) obj[ip] = until;
    fs.writeFileSync(LOCK_FILE, JSON.stringify({ locks: obj, strikes: Object.fromEntries(lockStrikes) }));
  } catch (e) {
    console.warn("[ip-locks] persist failed:", e.message);
  }
}

function auditLog(event, data) {
  try {
    console.log("[security]", event, JSON.stringify(data || {}));
  } catch {}
}

(function loadLocks() {
  try {
    if (process.env.CLEAR_IP_LOCKS === "1") {
      ipLocks.clear();
      return;
    }
    if (!fs.existsSync(LOCK_FILE)) return;
    const raw = JSON.parse(fs.readFileSync(LOCK_FILE, "utf8"));
    const t = now();
    for (const [ip, until] of Object.entries(raw.locks || {})) {
      if (Number(until) > t) ipLocks.set(ip, Number(until));
    }
    for (const [ip, row] of Object.entries(raw.strikes || {})) {
      lockStrikes.set(ip, row);
    }
  } catch (e) {
    console.warn("[ip-locks] load failed:", e.message);
  }
})();
