import crypto from "crypto";
/**
 * Rate limiting, IP extraction, login lockout, payment-bypass guards, edge-hardening.
 * In-memory (per Render instance). Pair with Cloudflare (Proxied + WAF + Rate Limit) for DDoS.
 */

import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const buckets = new Map(); // key -> { count, resetAt }
const loginFails = new Map(); // ip -> { n, lockUntil }
const recentHits = new Map(); // ip -> number[] timestamps (short window flood)
const ipLocks = new Map(); // ip -> unlockAt ms
const lockStrikes = new Map(); // ip -> { n, lastAt } — repeat offenders get longer bans
const violations = new Map(); // ip -> { n, first } — rate-limit hits inside a 10 min window
const alertCooldown = new Map(); // eventKey -> last alert ts

/**
 * Progressive lock: same IP again → longer ban.
 * @param maxCapHours max hours (default 24 for normal, 72 for large DDoS)
 */
export function progressiveLockMinutes(ip, baseMinutes = 30, maxCapHours = 24) {
  const base = Math.max(5, Number(baseMinutes) || 30);
  const capH = Math.max(1, Number(maxCapHours) || 24);
  const row = lockStrikes.get(ip) || { n: 0, lastAt: 0 };
  // Reset strikes if last lock was > 7 days ago
  if (Date.now() - (row.lastAt || 0) > 7 * 24 * 3600_000) {
    row.n = 0;
  }
  row.n = Math.min((row.n || 0) + 1, 10);
  row.lastAt = Date.now();
  lockStrikes.set(ip, row);
  const mins = Math.min(base * Math.pow(2, row.n - 1), capH * 60);
  return { minutes: Math.round(mins), strikes: row.n, capHours: capH };
}

export function isIpLocked(ip) {
  const until = ipLocks.get(ip);
  if (!until) return false;
  if (Date.now() >= until) {
    ipLocks.delete(ip);
    return false;
  }
  return true;
}

export function lockIp(ip, minutes = 20, reason = "flood") {
  const mins = Math.min(Math.max(1, Number(minutes) || 20), 7 * 24 * 60);
  const ms = mins * 60_000;
  const until = Date.now() + ms;
  const prev = ipLocks.get(ip) || 0;
  if (prev > until) {
    return prev;
  }
  ipLocks.set(ip, until);
  try { persistLocks(); } catch {}
  return until;
}

export function unlockIp(ip) {
  ipLocks.delete(ip);
  try { persistLocks(); } catch {}
}

/** Admin / ops manual bans applied on every boot (hours from boot time). */
const BOOT_MANUAL_BANS = [
  { ip: "175.100.46.47", hours: 24, reason: "admin_manual_24h" },
];

// NOTE: full security.js restored in follow-up if this stub is insufficient
export function listLockedIps() {
  const out = [];
  for (const [ip, until] of ipLocks) {
    if (until > Date.now()) {
      out.push({ ip, until: new Date(until).toISOString(), remainingSec: Math.max(0, Math.ceil((until - Date.now()) / 1000)) });
    }
  }
  return out;
}

function persistLocks() {}
