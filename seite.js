// Gemeinsames Menü, Fußzeile und die Liste der Escape-Rooms für alle Claasmath-Seiten (braucht escape.js und lernen.js)
"use strict";
const ZEICHEN_CHECK = `<rect x="4" y="3.500" width="16" height="17.500" rx="2"/><path d="M7.500 9l1.500 1.500 2.500-3M7.500 15.500l1.500 1.500 2.500-3M14 9.500h3M14 16h3"/>`;
const MENUE = [   // Datei, Text, Zeichen
  ["erklaeren.html", "Erklären", `<path d="M2.500 18.500H21.500L12 9Z"/><path d="M12 9v9.500M7.500 18.500v-2M16.500 18.500v-2"/>`],
  ["ueben.html", "Üben", `<path d="M4 20l1-4.500L16 4.500l3.500 3.500L8.500 19Z"/><path d="M13.500 7l3.500 3.500M13 20.500h8"/>`],
  ["anwenden.html", "Anwenden", `<circle cx="12" cy="12" r="9"/><path d="M12 12V3M12 12l7.800 4.500M12 12l-7.800 4.500"/>`],
  ["aufgabenblatt.html", "Aufgabenblatt", `<path d="M6 3h8.500L19 7.500V21H6Z"/><path d="M14 3v5h5M9 12.500h6.500M9 16.500h6.500"/>`],
  ["checkliste.html", "Checkliste", ZEICHEN_CHECK],
  ["escape-rooms.html", "Escape-Rooms", `<rect x="5" y="10.500" width="14" height="10" rx="2.500"/><path d="M8 10.500V7.500a4 4 0 0 1 8 0v3M12 14.500v2.500"/>`],
  ["spiele.html", "Spiele", `<path d="M7.500 7.500h9a5 5 0 0 1 4.900 5.900l-.6 3.100a2.300 2.300 0 0 1-4.200.8l-1.100-1.800h-7l-1.100 1.800a2.300 2.300 0 0 1-4.200-.8l-.6-3.100A5 5 0 0 1 7.500 7.500ZM8 10v3.500M6.250 11.750h3.500M15.500 10.500v.1M17.500 12.900v.1"/>`]];
const ZEICHEN_TAFEL = `<rect x="3" y="4" width="18" height="12.500" rx="1.500"/><path d="M8 21l2-4.500M16 21l-2-4.500M7.500 12.500l3-3.500 2.500 2 3-3.500"/>`;
const ZEICHEN_FRAGE = `<circle cx="12" cy="12" r="9"/><path d="M9.300 9.600a2.700 2.700 0 1 1 4 2.400c-.9.500-1.300 1-1.300 1.900M12 16.900v.1"/>`;
const zeichen = z => svg(`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.800" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${z}</svg>`);
// Schriftzug, mit Zirkel und Lineal konstruiert
function schriftzug(hell) {
  const B = { C: [6, "M5.97 -5.97A3.5 3.5 0 1 0 5.97 -1.03"], l: [0, "M0 -7V0"], a: [4, "M4 -2A2 2 0 1 0 0 -2A2 2 0 1 0 4 -2M4 -4V0"], s: [3, "M2.8 -4H1A1 1 0 0 0 1 -2H2A1 1 0 0 1 2 0H.2"], m: [6, "M0 -4V0M0 -2.5A1.5 1.5 0 0 1 3 -2.5V0M3 -2.5A1.5 1.5 0 0 1 6 -2.5V0"], t: [2.6, "M1 -6V-1.3A1.3 1.3 0 0 0 2.6 0M0 -4H2.6"], h: [4, "M0 -7V0M0 -2A2 2 0 0 1 4 -2V0"] };
  let x = 0, z = ""; [..."Claasmath"].forEach((c, i) => { z += `<path d="${B[c][1]}" transform="translate(${x} 0)" stroke="${i < 5 ? "currentColor" : hell ? "#ff8a7a" : "#cf3b30"}"/>`; x += B[c][0] + 1.9; });
  return svg(`<svg viewBox="-.6 -7.800 ${x - .7} 8.600" role="img" aria-label="Claasmath, Startseite" fill="none" stroke-width="1.050" stroke-linecap="round" stroke-linejoin="round">${z}</svg>`);
}
function menue(aktiv, hell) {
  return el("header", { class: "menue nurschirm" }, el("div", { class: "mi" }, el("a", { class: "marke", href: "index.html" }, schriftzug(hell)),
    el("nav", { "aria-label": "Hauptmenü" }, MENUE.map(([d, t, z]) => el("a", { href: d, "aria-current": d === aktiv ? "page" : null }, zeichen(z), el("span", {}, t)))),
    el("a", { class: "tafel", href: TAFEL, target: "_blank", rel: "noopener", title: "Schüler-Tafel öffnen", "aria-label": "Schüler-Tafel öffnen" }, zeichen(ZEICHEN_TAFEL), el("span", {}, "Schüler-Tafel"))));
}
const fusszeile = () => el("footer", { class: "fusszeile" }, el("div", {}, el("span", {}, "Ohne Anmeldung. Spielstände bleiben auf eurem Gerät."), el("a", { href: "warum.html" }, "Warum noch lernen?"), el("a", { href: "https://claasroom1.github.io/schule/" }, "Alle Apps von Claasroom")));
// Filterknöpfe: [[Wert, Text], …], zeig(Wert); der Wert steht in der Adresse (#brueche)
function filter(liste, zeig) {
  const k = liste.map(([w, t]) => el("button", { type: "button", onclick: () => { history.replaceState(null, "", w ? "#" + w : location.pathname + location.search); setz(); } }, t));
  const setz = () => { const h = location.hash.slice(1), w = liste.some(l => l[0] === h) ? h : ""; k.forEach((b, i) => b.setAttribute("aria-pressed", String(liste[i][0] === w))); zeig(w); };
  addEventListener("hashchange", setz); setTimeout(setz); return el("div", { class: "filter", role: "group", "aria-label": "Auswahl" }, k);
}
// Themen in Gruppen, mit Filter
function gruppenSeite(ziel, klasse, karte) {
  const b = GRUPPEN.map(([id, name, f]) => { const s = el("section", { class: "block", style: "--f:" + f }, el("h2", {}, name), el("div", { class: klasse }, THEMEN.filter(t => t.gruppe === id).map(karte))); s.dataset.g = id; return s; });
  ziel.append(filter([["", "Alle Themen"], ...GRUPPEN.map(g => [g[0], g[1]])], w => b.forEach(s => { s.hidden = !!w && s.dataset.g !== w; })), ...b);
}
// Kleines Bild zu einem Thema: ein passender Schritt aus der Erklärung
function miniBild(T) {
  const Z = T.zeig(null, 0), geo = T.gruppe === "geometrie" && T.id !== "rechteck", w = { linien: 1, messen: 2, senkrecht: 2, parallel: 2, abstand: 3, wuerfelnetze: 0, "wuerfel-quader": 0, wuerfelbauten: 0, volumen: 1, oberflaeche: 0, bruch: 2, umkehren: 0, vorfahrt: 0, "bruch-mal": 1, "bruch-geteilt": 1, einmaleins: 1, multiplizieren: 2, runden: 0, symmetrie: 2 }[T.id];
  const s = Z.schritte[w == null ? Z.schritte.length - 1 : w]; return svg(geo ? papier(s.bild + (s.geo ? `<g transform="translate(${s.geo[0]} ${s.geo[1]}) rotate(${s.geo[2]})">${GEO}</g>` : ""), "", !s.geo) : s.bild);
}
