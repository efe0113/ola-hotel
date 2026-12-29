/* Çevre haritası: görsel + yol çizgisi + iğneler. Sürükle, büyüt, listeden yer seç. */
(function () {
  "use strict";
  var V = window.CEVRE, kutu = document.querySelector(".hrt"); if (!V || !kutu) return;
  var NS = "http://www.w3.org/2000/svg", ic = kutu.querySelector(".hrt-ic"), ig = kutu.querySelector(".hrt-ig"), bilgi = kutu.querySelector(".hrt-bilgi"), su = kutu.querySelector(".hrt-su");
  var ana = kutu.hasAttribute("data-ana"), sakin = matchMedia("(prefers-reduced-motion:reduce)").matches;
  var YAKIN = ["rusya", "belediye", "almanya", "migros", "falez", "terracity"], secili = "", d = { x: 0, y: 0, z: 1 }, kare = 0;
  ic.style.width = V.W + "px"; ic.style.height = V.H + "px";
  var s = document.createElementNS(NS, "svg"); s.setAttribute("viewBox", "0 0 " + V.W + " " + V.H); s.setAttribute("aria-hidden", "true");
  s.innerHTML = '<path class="yk"/><path class="yp" pathLength="1"/>'; ic.appendChild(s);
  var yk = s.firstChild, yp = s.lastChild;
  var I = [["otel", V.otel, "OLA Hotel"]].concat(Object.keys(V.yer).map(function (n) { return [n, V.yer[n], V.ad[n]]; })).map(function (a) {
    var e = document.createElement(a[0] === "otel" || ana ? "span" : "button"); if (e.type) { e.type = "button"; e.tabIndex = -1; e.setAttribute("aria-hidden", "true"); e.onclick = function () { sec(a[0]); }; }
    e.className = "in in-" + a[0] + (a[0] === "otel" || YAKIN.indexOf(a[0]) >= 0 ? " acik" : ""); e.innerHTML = "<i></i><b></b>"; e.lastChild.textContent = a[2]; ig.appendChild(e); return { n: a[0], p: a[1], e: e, b: e.lastChild, y: { otel: "u", terracity: "u", almanya: "u", duden: "u", belediye: "l", migros: "l", plaj: "l", eczane: "l" }[a[0]] || "r" };
  });
  function sinir(q) {
    var w = kutu.clientWidth, h = kutu.clientHeight; q.z = Math.min(1.6, Math.max(w / V.W, h / V.H, q.z));
    q.x = Math.min(0, Math.max(w - V.W * q.z, q.x)); q.y = Math.min(0, Math.max(h - V.H * q.z, q.y)); return q;
  }
  function ciz() {
    ic.style.transform = "translate(" + d.x + "px," + d.y + "px) scale(" + d.z + ")";
    var W = kutu.clientWidth;
    I.forEach(function (i) {
      var x = i.p[0] * d.z + d.x, y = i.p[1] * d.z + d.y, g = i.g || (i.g = i.b.offsetWidth), h = i.n === "otel" ? 50 : 42, l = i.y === "u" ? (i.n === "otel" && W < 560 && !secili ? 14 - g : -g / 2) : i.y === "l" ? -g - 14 : 14, u = i.y === "u" ? -h : i.n === "rusya" || i.n === "migros" ? 2 : i.n === "durak" || i.n === "eczane" ? -38 : -14;
      if (x > -20 && x < W + 20) { var k = Math.max(8 - x, Math.min(W - 8 - g - x, l)); if (k !== l && i.y !== "u") u = 13; l = k; }
      i.e.style.transform = "translate(" + x + "px," + y + "px)"; i.b.style.transform = "translate(" + l + "px," + u + "px)";
    });
    su.style.transform = "translate(" + (V.otel[0] * d.z + d.x) + "px," + ((V.yer.falez[1] + 330) * d.z + d.y) + "px) translate(-50%,-50%)";
    yk.style.strokeWidth = 13 / d.z; yp.style.strokeWidth = 7 / d.z;
  }
  function git(q, hemen) {
    q = sinir(q); cancelAnimationFrame(kare); if (hemen || sakin) { d = q; return ciz(); }
    var a = d, t0 = performance.now(); (function f(t) { var u = Math.min(1, Math.max(0, (t - t0) / 750)), k = 1 - Math.pow(1 - u, 4); d = { x: a.x + (q.x - a.x) * k, y: a.y + (q.y - a.y) * k, z: a.z + (q.z - a.z) * k }; ciz(); if (u < 1) kare = requestAnimationFrame(f); })(t0);
  }
  function sigdir(P, hemen) {
    var X = P.map(function (p) { return p[0]; }), Y = P.map(function (p) { return p[1]; }), a = Math.min.apply(0, X), b = Math.max.apply(0, X), c = Math.min.apply(0, Y), e = Math.max.apply(0, Y);
    var w = kutu.clientWidth, h = kutu.clientHeight, dar = w < 600, px = dar ? 62 : 130, us = 74, al = dar || ana ? 74 : 110, z = Math.min((w - 2 * px) / Math.max(1, b - a), (h - us - al) / Math.max(1, e - c), 1.15);
    z = Math.max(w / V.W, h / V.H, z); git({ x: w / 2 - (a + b) / 2 * z, y: us + (h - us - al) / 2 - (c + e) / 2 * z, z: z }, hemen);
  }
  function genel(hemen) { sigdir([V.otel].concat(YAKIN.map(function (n) { return V.yer[n]; })), hemen); }
  function sec(n) {
    secili = n; I.forEach(function (i) { i.e.classList.toggle("sec", i.n === n); }); kutu.classList.add("secili");
    document.querySelectorAll("[data-yer]").forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.yer === n); });
    var y = "M" + V.yol[n].map(function (p) { return p.join(" "); }).join("L"); yk.setAttribute("d", y); yp.setAttribute("d", y); s.classList.remove("ciz"); void s.getBoundingClientRect(); s.classList.add("ciz");
    var u = V.uz[n]; bilgi.hidden = false; bilgi.innerHTML = "<b></b><span></span><a target=_blank rel=noopener></a>"; bilgi.children[0].textContent = u[0]; bilgi.children[1].textContent = u[1] + ", " + u[2]; bilgi.children[2].textContent = V.yol_; bilgi.children[2].href = u[3];
    sigdir(V.yol[n]);
  }
  document.querySelectorAll("[data-yer]").forEach(function (b) { b.addEventListener("click", function () { sec(b.dataset.yer); }); });
  kutu.querySelectorAll("[data-z]").forEach(function (b) { b.addEventListener("click", function () { var k = +b.dataset.z, w = kutu.clientWidth / 2, h = kutu.clientHeight / 2, z = Math.min(1.6, Math.max(kutu.clientWidth / V.W, kutu.clientHeight / V.H, d.z * k)); k = z / d.z; git({ x: w - (w - d.x) * k, y: h - (h - d.y) * k, z: z }); }); });
  if (!ana) {
    var tut = null;
    kutu.addEventListener("pointerdown", function (e) { if (e.target.closest("button,a")) return; tut = [e.clientX - d.x, e.clientY - d.y]; cancelAnimationFrame(kare); kutu.setPointerCapture(e.pointerId); kutu.classList.add("tut"); });
    kutu.addEventListener("pointermove", function (e) { if (!tut) return; d = sinir({ x: e.clientX - tut[0], y: e.clientY - tut[1], z: d.z }); ciz(); });
    ["pointerup", "pointercancel"].forEach(function (o) { kutu.addEventListener(o, function () { tut = null; kutu.classList.remove("tut"); }); });
  }
  var ilk = 0; new ResizeObserver(function () { var w = kutu.clientWidth; if (w === ilk) return ciz(sinir(d)); ilk = w; I.forEach(function (i) { i.g = 0; }); if (secili) sigdir(V.yol[secili], true); else genel(true); }).observe(kutu);
  document.querySelectorAll("[data-kopya]").forEach(function (b) { var y = b.textContent; b.addEventListener("click", function () { navigator.clipboard.writeText(b.dataset.kopya).then(function () { b.textContent = b.dataset.tamam; setTimeout(function () { b.textContent = y; }, 1800); }).catch(function () { getSelection().selectAllChildren(document.querySelector(".kord")); }); }); });
  if (document.fonts) document.fonts.ready.then(function () { I.forEach(function (i) { i.g = 0; }); ciz(); });
})();
