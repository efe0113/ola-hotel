/* OLA Hotel: sabah havuz, kahvalti, aksam cephe, kapidan iceri, gece havuz, kaydirdikca ilerleyen gun */
(function () {
  "use strict";
  var kok = document.documentElement.getAttribute("data-kok") || "";
  var yol = document.querySelector(".gun"), tuval = document.getElementById("sahne");
  var ctx = tuval.getContext("2d", { alpha: false });
  var az = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var dar = matchMedia("(max-width: 760px)").matches;
  var KARE = 120, kareler = new Array(KARE), W = 0, H = 0, ar = 1;
  var hedef = 0, simdi = 0, calisiyor = false, son = 0, sonH = 0, kutuG = 1, kutuY = 1;
  var SON = .82; /* kaydirmanin yuzde 82'si film, kalani dev ad */
  var R = {};

  function yukle(ad) {
    return new Promise(function (tamam) {
      var im = new Image();
      im.onload = function () {
        (im.decode ? im.decode().catch(function () {}) : Promise.resolve()).then(function () { R[ad] = im; tamam(); iste(true); });
      };
      im.onerror = function () { tamam(); };
      im.src = kok + "gorsel/" + ad + ".webp";
    });
  }

  function kisitla(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ara(t, a, b) { return kisitla((t - a) / (b - a), 0, 1); }
  function yum(x) { return x * x * (3 - 2 * x); }

  /* Gorselin icinden, ekranin oranina uyan pencere: merkez + yukseklik */
  function pencere(im, cx, cy, h) {
    var iw = im.width, ih = im.height, w;
    if (h > ih) h = ih;
    w = h * ar;
    if (w > iw) { w = iw; h = w / ar; }
    return [kisitla(cx - w / 2, 0, iw - w), kisitla(cy - h / 2, 0, ih - h), w, h];
  }
  /* Bir dikdortgeni ekrani tam kaplayacak sekilde ortala */
  function kapla(x, y, w, h) {
    var nw = w, nh = w / ar;
    if (nh > h) { nh = h; nw = h * ar; }
    return [x + (w - nw) / 2, y + (h - nh) / 2, nw, nh];
  }
  function gec(a, b, k) {
    var w = a[2] * Math.pow(b[2] / a[2], k), h = a[3] * Math.pow(b[3] / a[3], k);
    var o = Math.abs(a[2] - b[2]) < 0.5 ? k : (a[2] - w) / (a[2] - b[2]);
    return [a[0] + (b[0] - a[0]) * o, a[1] + (b[1] - a[1]) * o, w, h];
  }
  function ciz(im, p, alfa) {
    if (!im) return false;
    ctx.globalAlpha = alfa === undefined ? 1 : alfa;
    ctx.drawImage(im, p[0], p[1], p[2], p[3], 0, 0, W, H);
    ctx.globalAlpha = 1;
    return true;
  }

  /* Gece cephesi: once butun bina, sonra kamera kapiya yurur */
  var KAPI = [604, 572, 560, 315];
  function kapiPencere() { return kapla(KAPI[0], KAPI[1], KAPI[2], KAPI[3]); }
  function cepheGenis(k) {
    var im = R["y-gece-acik"] || R["y-gece-kapali"];
    return ar > 1 ? gec(pencere(im, 960, 512, 1201), pencere(im, 960, 520, 930), k) : gec(pencere(im, 960, 560, 1201), pencere(im, 950, 560, 1080), k);
  }
  /* Isiklar sirayla yanar: x1, y1, x2, y2, yanma ani */
  var ISIK = [[923, 100, 1139, 606, .425], [815, 100, 923, 606, .437], [1139, 100, 1249, 606, .447], [693, 100, 815, 606, .457], [1249, 100, 1372, 606, .467], [400, 100, 693, 606, .477], [1372, 100, 1530, 606, .477]];
  function cephe(p, t) {
    if (t >= .5 || !R["y-gece-kapali"]) return ciz(R["y-gece-acik"], p);
    ciz(R["y-gece-kapali"], p); if (!R["y-gece-acik"]) return;
    ISIK.forEach(function (q) {
      var k = ara(t, q[4], q[4] + .013), x1 = Math.max(q[0], p[0]), y1 = Math.max(q[1], p[1]), x2 = Math.min(q[2], p[0] + p[2]), y2 = Math.min(q[3], p[1] + p[3]);
      if (k <= 0 || x2 <= x1 || y2 <= y1) return;
      ctx.globalAlpha = k < .35 ? k * 2 : k < .55 ? .3 : k; /* floresan gibi bir kez titrer */
      ctx.drawImage(R["y-gece-acik"], x1, y1, x2 - x1, y2 - y1, (x1 - p[0]) / p[2] * W, (y1 - p[1]) / p[3] * H, (x2 - x1) / p[2] * W, (y2 - y1) / p[3] * H);
    });
    ctx.globalAlpha = 1; if (t > .485) ciz(R["y-gece-acik"], p, ara(t, .485, .5));
  }
  function cephePencere(t) { var k = ara(t, 0.52, 0.63); return gec(cepheGenis(yum(ara(t, 0.41, 0.54))), kapiPencere(), k * k * (3 - 2 * k)); }
  function havuzGun(k) {
    var im = R["y-havuz-gun"];
    return gec(pencere(im, dar ? 860 : 900, 660, 1201), pencere(im, 830, 760, 930), k);
  }
  function kahvalti(k) {
    var im = R["y-kahvalti"];
    return ar > 1 ? gec(pencere(im, 900, 640, 1201), pencere(im, 800, 690, 900), k) : gec(pencere(im, 700, 600, 1201), pencere(im, 720, 700, 1000), k);
  }
  /* Logonun dairesi gibi acilan gecis */
  function daire(cx, cy, k, f) {
    var r = Math.hypot(Math.max(cx, W - cx), Math.max(cy, H - cy)) * k;
    ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.clip(); f(); ctx.restore();
  }
  function kareBul(i) {
    var d;
    for (d = 0; d < KARE; d++) {
      if (i - d >= 0 && kareler[i - d]) return kareler[i - d];
      if (i + d < KARE && kareler[i + d]) return kareler[i + d];
    }
    return null;
  }

  function sahne(t) {
    var a, k, p, i, n, x, gw, im;
    if (az) { /* hareket azaltilmis: yalniz duragan goruntuler arasinda gecis */
      t = t < 0.17 ? 0 : t < 0.37 ? 0.28 : t < 0.6 ? 0.51 : t < 0.9 ? 0.85 : 1;
    }
    ctx.fillStyle = "#0c1430";
    if (t < 0.225) {
      if (!ciz(R["y-havuz-gun"], R["y-havuz-gun"] ? havuzGun(yum(ara(t, 0, 0.225))) : null)) return;
      a = ara(t, 0.14, 0.225);
      if (a > 0 && R["y-kahvalti"]) daire(W * .5, H * (dar ? .62 : .72), a * a * (2 - a), function () { ciz(R["y-kahvalti"], kahvalti(0)); });
      return;
    }
    if (t < 0.415) {
      if (!R["y-kahvalti"]) { ciz(R["y-havuz-gun"], havuzGun(1)); return; }
      ciz(R["y-kahvalti"], kahvalti(yum(ara(t, 0.21, 0.4))));
      a = ara(t, 0.335, 0.41);
      if (a > 0 && (R["y-gece-kapali"] || R["y-gece-acik"])) { p = cepheGenis(0); daire((949 - p[0]) / p[2] * W, (496 - p[1]) / p[3] * H, a * a * (2 - a), function () { cephe(p, t); }); }
      return;
    }
    if (t < 0.63) {
      if (!R["y-gece-acik"] && !R["y-gece-kapali"]) return;
      k = ara(t, 0.52, 0.63); k = k * k * (3 - 2 * k);
      p = cephePencere(t); cephe(p, t);
      im = kareBul(0);
      if (im && k > .3) { /* kapinin net karesi, yaklasirken yerine oturur */
        gw = im.width / im.height > 1.2 ? KAPI : [KAPI[0] + 140, KAPI[1], 280, 315];
        ctx.globalAlpha = ara(k, .3, .62);
        ctx.drawImage(im, 0, 0, im.width, im.height, (gw[0] - p[0]) / p[2] * W, (gw[1] - p[1]) / p[3] * H, gw[2] / p[2] * W, gw[3] / p[3] * H); ctx.globalAlpha = 1;
      }
      return;
    }
    if (t < 0.83) {
      im = kareBul(Math.round(ara(t, 0.63, 0.83) * (KARE - 1)));
      if (im) { ciz(im, kapla(0, 0, im.width, im.height)); return; }
      if (R["y-gece-acik"]) ciz(R["y-gece-acik"], kapiPencere());
      if (R["y-salon"]) ciz(R["y-salon"], kapla(0, 0, 1600, 900), yum(ara(t, 0.7, 0.78)));
      return;
    }
    if (t < 0.93) {
      im = R["y-salon"]; if (!im) return;
      k = ara(t, 0.885, 0.93); k = k * k;
      ciz(im, gec(kapla(0, 0, 1600, 900), pencere(im, 285, 330, 90), k));
      if (k > 0.45) { ctx.globalAlpha = ara(k, 0.45, 0.95); ctx.fillStyle = "#e61fc4"; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }
      return;
    }
    im = R["y-havuz-gece"]; if (!im) return;
    k = 1 - Math.pow(1 - ara(t, 0.93, 0.988), 2.4);
    ciz(im, gec(pencere(im, 1740, 470, 90), pencere(im, 900, 700, 1201), k));
    if (k < 0.6) { ctx.globalAlpha = 1 - ara(k, 0.05, 0.6); ctx.fillStyle = "#e61fc4"; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }
  }

  /* Yazilar ve saat */
  var metinler = [].slice.call(document.querySelectorAll("[data-ara]")).map(function (e) {
    var a = e.getAttribute("data-ara").split(",").map(Number);
    return { e: e, a: a[0], b: a[1], son: -1 };
  });
  var rakam = document.querySelector(".rakam"), ay = document.querySelector(".ay"), iz = document.querySelector(".cizelge"), git = [].slice.call(iz.querySelectorAll("button"));
  git.forEach(function (b) {
    b.style.setProperty("--t", b.dataset.git);
    b.addEventListener("click", function () { scrollTo({ top: yol.getBoundingClientRect().top + scrollY + (yol.offsetHeight - innerHeight) * SON * b.dataset.git, behavior: az ? "auto" : "smooth" }); });
  });
  /* fotografin ustundeki kucuk bilgi kutulari: goruntu kaydikca yerinde kalir */
  var nk = [].slice.call(document.querySelectorAll(".nk")).map(function (e) { var a = e.dataset.n.split(","); return { e: e, s: a[0], x: +a[1], y: +a[2], a: +a[3], b: +a[4], v: 0 }; });
  function nokta(t) {
    nk.forEach(function (n) {
      var v = t >= n.a && t <= n.b && son < .04, p, x, y;
      if (v) {
        p = n.s === "k" ? R["y-kahvalti"] && kahvalti(yum(ara(t, .21, .4))) : n.s === "c" ? R["y-gece-acik"] && cephePencere(t) : n.s === "s" ? kapla(0, 0, 1600, 900) : R["y-havuz-gece"] && pencere(R["y-havuz-gece"], 900, 700, 1201);
        if (!p) v = false; else {
          x = (n.x - p[0]) / p[2]; y = (n.y - p[1]) / p[3];
          v = x > .04 && x < (dar ? .94 : .84) && y > .13 && y > (dar ? .2 : 0) && y < (dar ? .62 : .9) && !(!dar && x > .5 && y > .66);
          if (v) n.e.classList.toggle("sol", dar && x > .42);
          if (v) n.e.style.transform = "translate(" + (x * kutuG).toFixed(1) + "px," + (y * kutuY).toFixed(1) + "px)";
        }
      }
      if (v !== n.v) { n.v = v; n.e.classList.toggle("var", v); }
    });
  }
  /* son: gece havuzu kuculup otelin dev adinin icinde bir pencereye doner */
  var dev = document.querySelector(".dev"), devf = document.querySelector(".dev-f"), devy = [].slice.call(document.querySelectorAll(".dev-y")), golge = document.querySelector(".golge"), sd = -1;
  function devCiz(d) {
    if (d === sd) return; sd = d;
    dev.style.visibility = d > 0 ? "visible" : "hidden";
    rakam.style.opacity = iz.style.opacity = golge.style.opacity = 1 - ara(d, 0, .12); iz.style.visibility = d > .12 ? "hidden" : "visible";
    var k = yum(ara(d, .06, .72)), x = (dar ? 14 : 31) * k, y = (dar ? 27 : 19) * k;
    devf.style.clipPath = "inset(" + y.toFixed(2) + "% " + x.toFixed(2) + "% round " + (24 * k).toFixed(1) + "px)";
    var kay = "translate3d(" + (108 * (1 - yum(ara(d, .1, .86)))).toFixed(2) + "vw,0,0)";
    devy.forEach(function (e) { e.style.transform = kay; });
    var ac = d > .3; if (yol.classList.contains("beyaz") !== ac) { yol.classList.toggle("beyaz", ac); if (window.__serit) window.__serit(); }
  }
  var duraklar = [[0, 480], [0.14, 510], [0.225, 540], [0.335, 600], [0.41, 1150], [0.52, 1185], [0.63, 1200], [0.83, 1215], [0.93, 1290], [1, 1320]];
  var ondalik = document.documentElement.lang === "tr" ? "." : ":";
  function dakika(t) {
    for (var i = 1; i < duraklar.length; i++) if (t <= duraklar[i][0]) {
      return duraklar[i - 1][1] + (duraklar[i][1] - duraklar[i - 1][1]) * ara(t, duraklar[i - 1][0], duraklar[i][0]);
    }
    return 1320;
  }
  function yazilar(t) {
    metinler.forEach(function (m) {
      var g = 0.018, o = Math.min(m.a <= 0 ? 1 : ara(t, m.a, m.a + g), m.b >= 1 ? 1 - ara(son, 0, .1) : 1 - ara(t, m.b - g, m.b));
      o = Math.round(o * 100) / 100;
      if (o === m.son) return;
      m.son = o; m.e.style.opacity = o; m.e.style.visibility = o < 0.02 ? "hidden" : "visible";
    });
    var d = Math.round(dakika(t) / 5) * 5, s = Math.floor(d / 60), dk = d % 60;
    var y = (s < 10 ? "0" : "") + s + ondalik + (dk < 10 ? "0" : "") + dk;
    if (rakam.textContent !== y) rakam.textContent = y;
    rakam.classList.toggle("var", t > .17);
    /* logonun dairesi: gunduz dolu, gece hilal */
    ay.style.transform = "translateX(" + (100 - 72 * yum(ara(t, 0.34, 0.42))).toFixed(1) + "%)";
    iz.style.setProperty("--i", t.toFixed(4));
    var en = 0; git.forEach(function (b, i) { if (t >= b.dataset.git - .07) en = i; }); git.forEach(function (b, i) { b.classList.toggle("su", i === en); });
    nokta(t);
  }

  function olcu() {
    var c = tuval.getBoundingClientRect(), o = Math.min(window.devicePixelRatio || 1, 1.5), g = Math.min(c.width * o, dar ? 900 : 1600);
    if (!c.width) return;
    kutuG = c.width; kutuY = c.height; sd = -1;
    W = tuval.width = Math.round(g); H = tuval.height = Math.round(g * c.height / c.width); ar = W / H;
    ctx.imageSmoothingQuality = "medium"; iste(true);
  }
  function oku() {
    var r = yol.getBoundingClientRect(), b = r.height - innerHeight;
    b = b > 0 ? -r.top / b : 0; hedef = kisitla(b / SON, 0, 1); sonH = kisitla((b - SON) / (1 - SON), 0, 1);
  }
  var zorla = false;
  function dongu() {
    var f = hedef - simdi, g = sonH - son, once = simdi;
    son = az || Math.abs(g) < .0006 ? sonH : son + g * .2; if (simdi < .97 && son > 0 && sonH === 0) son = 0;
    if (Math.abs(f) < 0.0004) { simdi = hedef; } else { simdi += az ? f : f * 0.16; }
    if (son <= 0 || once !== simdi || zorla) sahne(simdi);
    yazilar(simdi); devCiz(simdi > .97 ? son : 0); zorla = false;
    if (simdi !== hedef || son !== sonH) requestAnimationFrame(dongu); else calisiyor = false;
  }
  function iste(z) {
    if (z) zorla = true;
    if (calisiyor) return;
    if (!zorla && Math.abs(hedef - simdi) < 0.0004 && son === sonH) return;
    calisiyor = true; requestAnimationFrame(dongu);
  }
  addEventListener("scroll", function () { oku(); iste(false); }, { passive: true });
  addEventListener("resize", function () { dar = matchMedia("(max-width: 760px)").matches; olcu(); oku(); iste(true); });
  window.__gun = function (t, d) { hedef = simdi = t; son = sonH = d || 0; sahne(t); yazilar(t); devCiz(son); };

  /* Kapi kareleri: sirayla, kabadan inceye */
  function coz(v) {
    var s = atob(v), b = new Uint8Array(s.length), i;
    for (i = 0; i < s.length; i++) b[i] = s.charCodeAt(i);
    return createImageBitmap(new Blob([b], { type: "image/webp" }));
  }
  function paket(g) {
    if (g > 2) { window.__ok = 1; return; }
    var s = document.createElement("script");
    s.src = kok + "kare/" + (dar ? "t" : "m") + g + ".js";
    s.onload = function () {
      var d = window.OLAK.shift(), l = Object.keys(d), i = 0;
      (function sonraki() {
        if (i >= l.length) { iste(true); return paket(g + 1); }
        var n = +l[i++];
        coz(d[n]).then(function (b) { kareler[n] = b; d[n] = null; }, function () {}).then(function () { (i % 4 ? sonraki : function () { setTimeout(sonraki, 0); })(); });
      })();
    };
    s.onerror = function () { window.__ok = 1; };
    document.body.appendChild(s);
  }

  oku(); simdi = hedef; olcu(); yazilar(simdi);
  yukle("y-havuz-gun").then(function () { return yukle("y-kahvalti"); }).then(function () { return Promise.all([yukle("y-gece-kapali"), yukle("y-gece-acik"), yukle("y-salon"), yukle("y-havuz-gece")]); })
    .then(function () { if (az) window.__ok = 1; else paket(0); });
})();
