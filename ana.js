/* Ana sayfa ve odalar: ust uste binen oda kartlari, fotografli liste, kavisli fotograf seridi */
(function () {
  "use strict";
  var hep = function (s, k) { return [].slice.call((k || document).querySelectorAll(s)); }, az = matchMedia("(prefers-reduced-motion: reduce)").matches, genis = matchMedia("(min-width:761px)");
  hep(".oda-kart").forEach(function (c) {
    var b = c.querySelector(".ok-f>img");
    hep(".kk button", c).forEach(function (d) { d.addEventListener("click", function () {
      hep(".kk button", c).forEach(function (x) { x.setAttribute("aria-pressed", x === d); });
      b.src = d.dataset.buyuk; b.alt = d.getAttribute("aria-label"); if (!az && b.animate) b.animate([{ opacity: .2, transform: "scale(1.05)" }, { opacity: 1, transform: "none" }], { duration: 480, easing: "cubic-bezier(.22,.8,.2,1)" });
    }); });
  });
  /* liste: fotograf fareyi izler */
  var ne = document.querySelector(".neler");
  if (ne) {
    var im = hep("li img", ne), hx = 0, hy = 0, x = 0, y = 0, don = 0, etkin = null;
    var adim = function () { x += (hx - x) * .16; y += (hy - y) * .16; etkin.style.transform = "translate(" + x.toFixed(1) + "px," + y.toFixed(1) + "px) rotate(" + Math.max(-7, Math.min(7, (hx - x) * .05)).toFixed(2) + "deg)"; don = Math.abs(hx - x) + Math.abs(hy - y) > .4 ? requestAnimationFrame(adim) : 0; };
    hep("li a", ne).forEach(function (a, i) {
      a.addEventListener("pointerenter", function (e) { if (e.pointerType !== "mouse" || !genis.matches) return; var r = ne.getBoundingClientRect(); etkin = im[i]; hx = e.clientX - r.left; hy = e.clientY - r.top; if (!ne.classList.contains("acik")) { x = hx; y = hy; } ne.classList.add("acik"); if (!don) don = requestAnimationFrame(adim); });
    });
    ne.addEventListener("pointermove", function (e) { if (!etkin) return; var r = ne.getBoundingClientRect(); hx = e.clientX - r.left; hy = e.clientY - r.top; if (!don) don = requestAnimationFrame(adim); });
    ne.addEventListener("pointerleave", function () { ne.classList.remove("acik"); });
  }
  /* kaydirmaya bagli: kart destesi kuculur, serit kavis cizer */
  var kart = hep(".deste .oda-kart"), yay = document.querySelector(".yay"), ys = yay && yay.querySelector(".yay-s"), fg = yay ? hep("figure", yay) : [], tnf = hep(".tn-f img"), bekle = 0;
  function ciz() {
    bekle = 0; var H = innerHeight, G = innerWidth;
    if (!az) kart.forEach(function (c, i) {
      var s = kart[i + 1]; if (!s) return;
      var u = c.offsetHeight, k = 1 - Math.min(1, Math.max(0, (s.getBoundingClientRect().top - c.getBoundingClientRect().top) / u)); k = k > .96 ? 1 : k;
      c.style.setProperty("--kc", (1 - .05 * k).toFixed(4));
    });
    if (yay && !az) {
      var r = yay.getBoundingClientRect();
      if (r.top < H && r.bottom > 0) {
        var p = (H - r.top) / (H + r.height), fazla = ys.scrollWidth - G, kay = genis.matches ? -(fazla + 0) * p : 0;
        if (genis.matches) fg.forEach(function (f) { var m = (f.offsetLeft + f.offsetWidth / 2 + kay - G / 2) / G; f.style.transform = "translate3d(" + kay.toFixed(1) + "px," + (m * m * 190).toFixed(1) + "px,0) rotate(" + (m * 13).toFixed(2) + "deg)"; });
        else fg.forEach(function (f) { f.style.transform = ""; });
      }
    }
    if (tnf.length && !az) { var q = tnf[0].parentNode.getBoundingClientRect(); if (q.top < H && q.bottom > 0) tnf[1].style.transform = "translate3d(0," + ((q.top + q.height / 2 - H / 2) * -.12).toFixed(1) + "px,0)"; }
  }
  function iste() { if (!bekle) bekle = requestAnimationFrame(ciz); }
  addEventListener("scroll", iste, { passive: true }); addEventListener("resize", iste); ciz();
})();
