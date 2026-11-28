/* InSAR for Surveyors and Engineers — companion apps.
   InSAR helpers: radar bands, line-of-sight vectors, phase wrapping, key-result boxes.
   Copyright (c) 2026 Yam Khoon Tor. All rights reserved. For readers' personal study. */
(function (G) {
  "use strict";
  const AD = G.AD || (G.AD = {});
  const IN = AD.insar = {};
  IN.C = 299792458;
  IN.D2R = Math.PI / 180;
  // radar bands: wavelength in mm
  IN.bands = { X: 31.1, C: 55.5, S: 93.7, L: 238.4 };
  IN.bandOptions = [
    { value: "X", label: "X-band, 31.1 mm (TerraSAR-X)" },
    { value: "C", label: "C-band, 55.5 mm (Sentinel-1)" },
    { value: "S", label: "S-band, 93.7 mm (NISAR)" },
    { value: "L", label: "L-band, 238.4 mm (NISAR, ALOS)" }];
  // unit vector from ground to satellite (east, north, up), right-looking radar
  IN.los = (thetaDeg, headingDeg) => { const t = thetaDeg * IN.D2R, a = headingDeg * IN.D2R;
    return [-Math.sin(t) * Math.cos(a), Math.sin(t) * Math.sin(a), Math.cos(t)]; };
  IN.dot = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0);
  IN.wrap = (p) => Math.atan2(Math.sin(p), Math.cos(p));
  IN.linspace = (a, b, n) => Array.from({ length: n }, (_, i) => a + (b - a) * i / (n - 1));
  // key-result boxes: rows = [[label, value, unit], ...]
  IN.kpis = (sel, rows) => { const box = typeof sel === "string" ? document.querySelector(sel) : sel; box.innerHTML = "";
    rows.forEach(([k, v, u]) => box.append(AD.el("div", { class: "kpi" }, AD.el("div", { class: "k" }, k), AD.el("div", { class: "v" }, v), AD.el("div", { class: "u" }, u || "")))); };
  IN.verdict = (ok, good, bad) => `<span class="stage ${ok ? "s0" : "s4"}">${ok ? good : bad}</span>`;
})(typeof window !== "undefined" ? window : globalThis);
