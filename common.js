/* InSAR companion apps — shared functions. (c) 2026 Yam Khoon Tor. */
"use strict";
const $ = (id) => document.getElementById(id);
const num = (id) => { const v = parseFloat($(id).value); return isFinite(v) ? v : NaN; };
const D2R = Math.PI / 180, R2D = 180 / Math.PI;
const C_LIGHT = 299792458;
const BLUE = "#2F5D8A", NAVY = "#1F3864", LIGHT = "#DCE3EC", GREY = "#7F7F7F";

function fmt(x, d = 2) {
  if (x === null || x === undefined || !isFinite(x)) return "–";
  return Number(x).toFixed(d);
}
function fmtSig(x, s = 3) {
  if (!isFinite(x)) return "–";
  if (x === 0) return "0";
  const a = Math.abs(x);
  if (a >= 1e5 || a < 1e-3) return x.toExponential(s - 1);
  return Number(x.toPrecision(s)).toString();
}

/* Results panel: rows = [[label, value], ...] */
function showResults(id, rows) {
  $(id).innerHTML = rows.map(r => `<div class="row"><span class="k">${r[0]}</span><span class="v">${r[1]}</span></div>`).join("");
}
function flag(cls, text) { return `<span class="flag ${cls}">${text}</span>`; }

/* Tabs */
function initTabs() {
  const btns = document.querySelectorAll(".tabs button");
  btns.forEach(b => b.addEventListener("click", () => {
    btns.forEach(x => x.classList.remove("active"));
    document.querySelectorAll(".panel").forEach(p => p.classList.remove("active"));
    b.classList.add("active");
    $(b.dataset.tab).classList.add("active");
  }));
}

/* Parse numeric table from text (comma, tab, semicolon or spaces). Skips header/blank lines. */
function parseTable(text, minCols = 1) {
  const rows = [];
  text.split(/\r?\n/).forEach(line => {
    const t = line.trim();
    if (!t || t.startsWith("#")) return;
    const parts = t.split(/[\s,;\t]+/).map(Number);
    if (parts.length >= minCols && parts.slice(0, minCols).every(isFinite)) rows.push(parts);
  });
  return rows;
}

/* Simple seeded random numbers (for reproducible simulations) */
function rng(seed) {
  let s = seed >>> 0 || 1;
  const u = () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return (s >>> 0) / 4294967296; };
  return { u, n: () => { let a = u() || 1e-12, b = u(); return Math.sqrt(-2 * Math.log(a)) * Math.cos(2 * Math.PI * b); } };
}

/* Linear algebra */
function solve(M, v) { // Gaussian elimination with partial pivoting; returns null if singular
  const n = v.length; const A = M.map((r, i) => [...r, v[i]]);
  for (let c = 0; c < n; c++) {
    let p = c; for (let r = c + 1; r < n; r++) if (Math.abs(A[r][c]) > Math.abs(A[p][c])) p = r;
    if (Math.abs(A[p][c]) < 1e-12) return null;
    [A[c], A[p]] = [A[p], A[c]];
    for (let r = 0; r < n; r++) if (r !== c) { const f = A[r][c] / A[c][c]; for (let k = c; k <= n; k++) A[r][k] -= f * A[c][k]; }
  }
  return A.map((r, i) => r[n] / r[i]);
}
function inverse(M) {
  const n = M.length; const cols = [];
  for (let j = 0; j < n; j++) { const e = Array(n).fill(0); e[j] = 1; const c = solve(M, e); if (!c) return null; cols.push(c); }
  return M.map((_, i) => cols.map(c => c[i]));
}
/* Least squares: A (m x n), b (m), optional weights w (m). Returns {x, v (residuals), s0, cov, sx} */
function lsq(A, b, w) {
  const m = A.length, n = A[0].length; w = w || Array(m).fill(1);
  const N = Array.from({ length: n }, () => Array(n).fill(0)), u = Array(n).fill(0);
  for (let i = 0; i < m; i++) for (let j = 0; j < n; j++) { u[j] += A[i][j] * w[i] * b[i]; for (let k = 0; k < n; k++) N[j][k] += A[i][j] * w[i] * A[i][k]; }
  const Ninv = inverse(N); if (!Ninv) return null;
  const x = Ninv.map(r => r.reduce((s, a, k) => s + a * u[k], 0));
  const v = A.map((r, i) => b[i] - r.reduce((s, a, k) => s + a * x[k], 0));
  const dof = m - n;
  const s0 = dof > 0 ? Math.sqrt(v.reduce((s, r, i) => s + w[i] * r * r, 0) / dof) : NaN;
  const cov = Ninv.map(r => r.map(c => c * (isFinite(s0) ? s0 * s0 : NaN)));
  return { x, v, s0, cov, sx: cov.map((r, i) => Math.sqrt(r[i])), dof };
}
function mean(a) { return a.reduce((s, x) => s + x, 0) / a.length; }
function sd(a) { const m = mean(a); return Math.sqrt(a.reduce((s, x) => s + (x - m) ** 2, 0) / (a.length - 1)); }
function rms(a) { return Math.sqrt(a.reduce((s, x) => s + x * x, 0) / a.length); }

/* LOS unit vector (east, north, up), ground to satellite, right-looking */
function losVector(thetaDeg, headingDeg) {
  const t = thetaDeg * D2R, a = headingDeg * D2R;
  return [-Math.sin(t) * Math.cos(a), Math.sin(t) * Math.sin(a), Math.cos(t)];
}

/* Plotting on canvas. series: [{x:[], y:[], type:"line"|"points"|"bars", color, label, dash, size, marker}] */
function plot(canvasId, opt) {
  const cv = $(canvasId), dpr = window.devicePixelRatio || 1;
  const W = cv.clientWidth || 800, H = Math.round(W * (opt.aspect || 0.45));
  cv.width = W * dpr; cv.height = H * dpr; cv.style.height = H + "px";
  const g = cv.getContext("2d"); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
  const m = { l: 62, r: 16, t: opt.title ? 28 : 14, b: 46 };
  const pw = W - m.l - m.r, ph = H - m.t - m.b;
  let xs = [], ys = [];
  opt.series.forEach(s => { s.x.forEach(v => isFinite(v) && xs.push(v)); s.y.forEach(v => isFinite(v) && ys.push(v)); });
  (opt.hlines || []).forEach(h => ys.push(h.y));
  let [x0, x1] = opt.xlim || [Math.min(...xs), Math.max(...xs)];
  let [y0, y1] = opt.ylim || [Math.min(...ys), Math.max(...ys)];
  if (x0 === x1) { x0 -= 1; x1 += 1; } if (y0 === y1) { y0 -= 1; y1 += 1; }
  if (!opt.xlim) { const p = (x1 - x0) * 0.03; x0 -= p; x1 += p; }
  if (!opt.ylim) { const p = (y1 - y0) * 0.08; y0 -= p; y1 += p; }
  if (opt.equal) { const lo = Math.min(x0, y0), hi = Math.max(x1, y1); x0 = y0 = lo; x1 = y1 = hi; }
  const X = v => m.l + (v - x0) / (x1 - x0) * pw, Y = v => m.t + ph - (v - y0) / (y1 - y0) * ph;
  const ticks = (a, b, n) => { const st = Math.pow(10, Math.floor(Math.log10((b - a) / n))); const c = [1, 2, 2.5, 5, 10].map(k => k * st).find(k => (b - a) / k <= n) || st * 10; const out = []; for (let v = Math.ceil(a / c) * c; v <= b + 1e-9; v += c) out.push(+v.toFixed(10)); return out; };
  g.font = "12px Calibri, Arial, sans-serif"; g.fillStyle = "#333"; g.strokeStyle = "#E3E8EF"; g.lineWidth = 1;
  ticks(x0, x1, 8).forEach(v => { g.beginPath(); g.moveTo(X(v), m.t); g.lineTo(X(v), m.t + ph); g.stroke(); g.textAlign = "center"; g.fillText(fmtSig(v, 4), X(v), m.t + ph + 16); });
  ticks(y0, y1, 6).forEach(v => { g.beginPath(); g.moveTo(m.l, Y(v)); g.lineTo(m.l + pw, Y(v)); g.stroke(); g.textAlign = "right"; g.fillText(fmtSig(v, 4), m.l - 6, Y(v) + 4); });
  g.strokeStyle = "#555"; g.strokeRect(m.l, m.t, pw, ph);
  g.textAlign = "center"; g.font = "13px Calibri, Arial, sans-serif"; g.fillText(opt.xlabel || "", m.l + pw / 2, H - 8);
  g.save(); g.translate(14, m.t + ph / 2); g.rotate(-Math.PI / 2); g.fillText(opt.ylabel || "", 0, 0); g.restore();
  if (opt.title) { g.font = "bold 13px Calibri, Arial, sans-serif"; g.fillStyle = NAVY; g.fillText(opt.title, m.l + pw / 2, 18); }
  g.save(); g.beginPath(); g.rect(m.l, m.t, pw, ph); g.clip();
  (opt.hlines || []).forEach(h => { g.strokeStyle = h.color || GREY; g.setLineDash(h.dash || [5, 4]); g.beginPath(); g.moveTo(m.l, Y(h.y)); g.lineTo(m.l + pw, Y(h.y)); g.stroke(); g.setLineDash([]); });
  (opt.vlines || []).forEach(h => { g.strokeStyle = h.color || GREY; g.setLineDash(h.dash || [5, 4]); g.beginPath(); g.moveTo(X(h.x), m.t); g.lineTo(X(h.x), m.t + ph); g.stroke(); g.setLineDash([]); });
  opt.series.forEach(s => {
    g.strokeStyle = g.fillStyle = s.color || BLUE; g.lineWidth = s.width || 2; g.setLineDash(s.dash || []);
    if (s.type === "line") { g.beginPath(); let st = false; s.x.forEach((v, i) => { if (!isFinite(v) || !isFinite(s.y[i])) { st = false; return; } st ? g.lineTo(X(v), Y(s.y[i])) : g.moveTo(X(v), Y(s.y[i])); st = true; }); g.stroke(); }
    else if (s.type === "bars") { const bw = s.bw || pw / s.x.length * 0.35; s.x.forEach((v, i) => { const y = s.y[i]; g.fillRect(X(v) - bw / 2, Math.min(Y(0), Y(y)), bw, Math.abs(Y(y) - Y(0))); }); }
    else { const r = s.size || 3; s.x.forEach((v, i) => { if (!isFinite(v) || !isFinite(s.y[i])) return; g.beginPath();
      if (s.marker === "tri") { g.moveTo(X(v), Y(s.y[i]) - r * 1.3); g.lineTo(X(v) - r * 1.2, Y(s.y[i]) + r); g.lineTo(X(v) + r * 1.2, Y(s.y[i]) + r); g.closePath(); }
      else g.arc(X(v), Y(s.y[i]), r, 0, 2 * Math.PI); g.fill(); }); }
    g.setLineDash([]);
  });
  g.restore();
  const labelled = opt.series.filter(s => s.label);
  if (labelled.length) {
    g.font = "12px Calibri, Arial, sans-serif"; let y = m.t + 14; const lx = opt.legendLeft ? m.l + 10 : m.l + pw - 10;
    const wmax = Math.max(...labelled.map(s => g.measureText(s.label).width)) + 34;
    g.fillStyle = "rgba(255,255,255,0.85)"; g.fillRect(opt.legendLeft ? lx - 4 : lx - wmax, m.t + 4, wmax + 4, labelled.length * 16 + 6);
    labelled.forEach(s => { const x = opt.legendLeft ? lx : lx - wmax + 4; g.strokeStyle = g.fillStyle = s.color || BLUE; g.setLineDash(s.dash || []);
      if (s.type === "line") { g.beginPath(); g.moveTo(x, y - 4); g.lineTo(x + 22, y - 4); g.stroke(); } else { g.beginPath(); g.arc(x + 11, y - 4, 3.5, 0, 2 * Math.PI); g.fill(); }
      g.setLineDash([]); g.fillStyle = "#222"; g.textAlign = "left"; g.fillText(s.label, x + 28, y); y += 16; });
  }
  return { X, Y, g, m, pw, ph };
}
function linspace(a, b, n) { return Array.from({ length: n }, (_, i) => a + (b - a) * i / (n - 1)); }
window.addEventListener("load", () => { if (document.querySelector(".tabs")) initTabs(); });
