/* Bütün sayfalar: üst şerit, dil kutusu, telefon menüsü, tarih formu, havuz gündüz/gece, galeri */
(function () {
  "use strict";
  var $ = function (s, k) { return (k || document).querySelector(s); }, hep = function (s, k) { return [].slice.call((k || document).querySelectorAll(s)); };
  var ust = $(".ust"), alt = $(".alt-serit"), film = $(".gun"), foto = !ust.classList.contains("duz");
  function serit() {
    if (foto) ust.classList.toggle("dolu", film ? film.classList.contains("beyaz") || film.getBoundingClientRect().bottom < 90 : scrollY > 60);
    else ust.classList.toggle("dolu", scrollY > 30);
    alt.classList.toggle("var", scrollY > innerHeight * 0.6);
  }
  window.__serit = serit; addEventListener("scroll", serit, { passive: true }); serit();

  /* dil kutusu: dışarı dokununca ya da Esc ile kapanır */
  var dil = $("details.dil");
  document.addEventListener("click", function (e) { if (dil.open && !dil.contains(e.target)) dil.open = false; });
  document.addEventListener("keydown", function (e) {
    if (e.key !== "Escape") return;
    if (dil.open) { dil.open = false; $("summary", dil).focus(); }
    if (!menu.hidden) { ac(false); burger.focus(); }
  });
  var burger = $(".burger"), menu = $("#menu");
  function ac(v) { menu.hidden = !v; burger.setAttribute("aria-expanded", v); ust.classList.toggle("dolu", v); document.documentElement.style.overflow = v ? "hidden" : ""; if (!v) serit(); }
  burger.addEventListener("click", function () { ac(menu.hidden); });
  matchMedia("(min-width:1181px)").addEventListener("change", function () { if (!menu.hidden) ac(false); });

  /* tarih seçimi otelin kendi HotelRunner sayfasına taşınır */
  function gunEkle(d, n) { return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n); }
  function yaz(d) { return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); }
  function gunden(s) { var a = s.split("-"); return new Date(+a[0], a[1] - 1, +a[2]); }
  function hr(g, c, k) {
    var u = new URL("https://ola-hotel.hotelrunner.com/bv3/search");
    u.searchParams.set("locale", document.documentElement.lang === "tr" ? "tr-TR" : "en-US");
    u.searchParams.set("search", JSON.stringify({ checkin_date: g, checkout_date: c, room_count: 1, total_adult: k, total_child: 0, rooms: [{ adult_count: k, guest_count: k, child_count: 0, child_ages: [] }] }));
    return u.href;
  }
  var b = new Date();
  hep(".rez").forEach(function (f) {
    var g = f.elements.giris, c = f.elements.cikis;
    g.min = yaz(b); g.value = yaz(gunEkle(b, 1)); c.min = c.value = yaz(gunEkle(b, 2));
    g.addEventListener("change", function () { if (!g.value) return; var en = yaz(gunEkle(gunden(g.value), 1)); c.min = en; if (c.value < en) c.value = en; });
    f.addEventListener("submit", function (o) { o.preventDefault(); window.open(hr(g.value, c.value, +f.elements.kisi.value), "_blank", "noopener"); });
  });
  hep("[data-hr]").forEach(function (a) { a.href = hr(yaz(gunEkle(b, 1)), yaz(gunEkle(b, 2)), 2); });

  /* havuz: gündüz, gece */
  var havuz = $(".havuz");
  if (havuz) hep(".vakit button").forEach(function (d) {
    d.addEventListener("click", function () { havuz.dataset.vakit = d.dataset.v; hep(".vakit button").forEach(function (x) { x.setAttribute("aria-pressed", x === d); }); });
  });

  /* galeri: süzgeç ve büyük görünüm */
  hep("[data-suz]").forEach(function (d) {
    d.addEventListener("click", function () {
      hep("[data-suz]").forEach(function (x) { x.setAttribute("aria-pressed", x === d); });
      hep(".foto").forEach(function (f) { f.hidden = d.dataset.suz !== "hepsi" && f.dataset.kat !== d.dataset.suz; });
    });
  });
  var L = hep(".foto"); if (!L.length) return;
  var ing = { tr: ["Kapat", "Önceki fotoğraf", "Sonraki fotoğraf"], en: ["Close", "Previous photo", "Next photo"], de: ["Schließen", "Vorheriges Foto", "Nächstes Foto"], ru: ["Закрыть", "Предыдущее фото", "Следующее фото"] }[document.documentElement.lang];
  var ik = function (d) { return '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + d + '"/></svg>'; };
  var D = document.createElement("dialog"), sira = [], n = 0; D.className = "isik";
  D.innerHTML = '<img alt=""><p aria-live="polite"></p><button type="button" class="kap" aria-label="' + ing[0] + '">' + ik("M6 6l12 12M18 6L6 18") + '</button><button type="button" class="on" aria-label="' + ing[1] + '">' + ik("M15 5l-7 7 7 7") + '</button><button type="button" class="so" aria-label="' + ing[2] + '">' + ik("M9 5l7 7-7 7") + "</button>";
  document.body.appendChild(D);
  function goster(i) { n = (i + sira.length) % sira.length; var im = $("img", sira[n]); $("img", D).src = im.currentSrc || im.src; $("img", D).alt = im.alt; $("p", D).textContent = im.alt; }
  L.forEach(function (f) { f.addEventListener("click", function () { sira = L.filter(function (x) { return !x.hidden; }); goster(sira.indexOf(f)); D.showModal(); }); });
  $(".kap", D).onclick = function () { D.close(); }; $(".on", D).onclick = function () { goster(n - 1); }; $(".so", D).onclick = function () { goster(n + 1); };
  D.addEventListener("keydown", function (e) { if (e.key === "ArrowLeft") goster(n - 1); if (e.key === "ArrowRight") goster(n + 1); });
  D.addEventListener("click", function (e) { if (e.target === D) D.close(); });
  var x0 = null; D.addEventListener("touchstart", function (e) { x0 = e.touches[0].clientX; }, { passive: true });
  D.addEventListener("touchend", function (e) { var d = e.changedTouches[0].clientX - x0; if (Math.abs(d) > 50) goster(n + (d < 0 ? 1 : -1)); });
})();
