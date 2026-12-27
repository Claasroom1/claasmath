// Baron Murks: Spielsteuerung, Level und Rätseltafeln (braucht murks-aufgaben.js und murks-bilder.js)
"use strict";
const MURKS = (() => {
  const $ = i => document.getElementById(i), G = 440, RUHIG = matchMedia("(prefers-reduced-motion:reduce)").matches;
  const el = (t, a = {}, ...k) => { const e = document.createElement(t); for (const n in a) if (a[n] != null && a[n] !== false) n.startsWith("on") ? e[n] = a[n] : e.setAttribute(n, a[n]); e.append(...k.flat(9).filter(x => x != null)); return e; };
  const m = t => { const s = document.createDocumentFragment(); String(t).split(/(\{[^}]+\})/).forEach(q => s.append(q[0] === "{" ? el("span", { class: "br" }, ...q.slice(1, -1).split("/").map(z => el("i", {}, z))) : q)); return s; };
  const svg = s => { const d = document.createElement("div"); d.innerHTML = s; return d.firstElementChild; };

  // ---------- Spielstand ----------
  const SP = "claasmath-murks"; let stand = { k: 5, sterne: {} }; try { Object.assign(stand, JSON.parse(localStorage.getItem(SP) || "{}")); } catch (e) { }
  const sichern = () => { try { localStorage.setItem(SP, JSON.stringify(stand)); } catch (e) { } };

  // ---------- Ton (am Anfang aus) ----------
  let ton = false, ac; const T = { sprung: [[330, 520, .12]], gut: [[523, 523, .09], [784, 784, .16]], falsch: [[220, 140, .25]], muenze: [[880, 1175, .07]], strahl: [[300, 1400, .4]], ziel: [[523, 523, .12], [659, 659, .12], [784, 784, .12], [1047, 1047, .3]] };
  const klang = n => { if (!ton) return; ac = ac || new AudioContext(); let z = ac.currentTime; for (const [a, b, d] of T[n]) { const o = ac.createOscillator(), g = ac.createGain(); o.type = "triangle"; o.frequency.setValueAtTime(a, z); o.frequency.linearRampToValueAtTime(b, z + d); g.gain.setValueAtTime(.14, z); g.gain.linearRampToValueAtTime(0, z + d); o.connect(g).connect(ac.destination); o.start(z); o.stop(z + d); z += d; } };

  // ---------- Level ----------
  const NAMEN = ["Die Streckenschlucht", "Die Würfelburg", "Das Zahlenschloss", "Die Hexenküche", "Baron Murks"], THEMEN = ["schlucht", "burg", "turm", "kueche", "baron"];
  const INFO = ["Strecke, Strahl, Gerade und Längen", ["Würfelnetze und Baupläne", "Würfelnetze, Ansichten und Volumen"], ["Rechenregeln, Runden, Umfang", "Brüche, Teiler, Dezimalzahlen"], ["Brüche als Teile und am Zahlenstrahl", "Brüche addieren und subtrahieren"], ["Alles aus Klasse 5", "Alles aus Klasse 6"]];
  const PLAN = [   // slots: [Mitte x, Fläche y]; Karten hängen 125 darüber
    { lang: 3520, boden: [[0, 840], [920, 1620], [1730, 2560], [2960, 3520]], platt: [[330, 350, 210], [560, 265, 140], [1130, 350, 190], [1330, 265, 140], [1940, 350, 190], [2140, 265, 150]], slots: [[405, 350], [630, 265], [1060, G], [1195, 350], [1400, 265], [1858, G], [2005, 350], [2215, 265], [2468, G]], feinde: [[1130, 1470], [2000, 2280]], station: 2510, ziel: 3320 },
    { lang: 3080, boden: [[0, 650], [730, 1370], [1650, 3080]], platt: [[170, 350, 190], [370, 265, 140], [930, 350, 190], [1130, 265, 120], [1760, 350, 180], [1950, 265, 140]], weg: [[1382, 425, 150, 108]], slots: [[232, 350], [440, 265], [860, G], [992, 350], [1190, 265], [1822, 350], [2020, 265], [2270, G]], feinde: [[960, 1220], [1760, 2100]], station: 2370, ziel: 2920 },
    { lang: 2900, boden: [[0, 700], [800, 1700], [1800, 2900]], platt: [[290, 350, 120], [570, 215, 150], [960, 350, 130], [1110, 265, 140], [1850, 350, 130], [1990, 265, 140]], federn: [525], slots: [[645, 215], [1180, 265], [1500, G], [2060, 265]], feinde: [[1130, 1430], [1960, 2300]], station: 2440, ziel: 2760 },
    { lang: 3900, boden: [[0, 845], [910, 1665], [1730, 2485], [2550, 3900]], platt: [0, 1, 2, 3].flatMap(i => [[390 + i * 820, 350, 210], [650 + i * 820, 265, 150]]), slots: [0, 1, 2, 3].flatMap(i => [[310 + i * 820, G], [452 + i * 820, 350], [730 + i * 820, 265]]), feinde: [0, 1, 2, 3].map(i => [560 + i * 820, 770 + i * 820]), station: 3390, ziel: 3680 },
    { lang: 960, boden: [[0, 960]], platt: [[40, 345, 160], [260, 345, 160], [480, 345, 160]], slots: [[120, 345], [340, 345], [560, 345]], feinde: [] }];
  const karte = (d, [x, f]) => ({ x, y: f - 125, w: 120, h: 72, erscheint: 1, bereit: 0, ...d });

  let S = null, zeit = 0, cam = 0, offen = null, W = 960, H = 540, mass = 1, dpr = 1;
  function neu(nr, k = stand.k) {
    const P = PLAN[nr]; S = { nr, k, P, thema: THEMEN[nr], p: { x: 60, y: G - 46, w: 28, h: 46, vx: 0, vy: 0, dir: 1, boden: true, luft: 0, puffer: 0, unv: 0, durch: 0 }, sicher: 60, herz: 5, fehler: 0, punkte: 0, karten: [], teile: [], kugeln: [], bretter: [], geloest: false, tor: 0, fertig: false };
    S.boden = P.boden.map(b => [...b]); S.platt = P.platt.map(([x, y, w]) => ({ x, y, w })); (P.weg || []).forEach(([x, y, w, hub]) => S.platt.push({ x, y, w, x0: x, weg: hub }));
    S.federn = (P.federn || []).map(x => ({ x, druck: 0 })); S.feinde = P.feinde.map(([a, b]) => ({ a, b, x: (a + b) / 2, y: G - 28, w: 36, h: 28, dir: -1, v: k === 5 ? 45 : 60 }));
    S.muenzen = [...S.platt.filter(p => !p.weg).flatMap(p => [[p.x + 22, p.y - 26], [p.x + p.w - 22, p.y - 26]]), ...P.boden.slice(0, -1).map((b, i) => [(b[1] + P.boden[i + 1][0]) / 2, G - 95])].map(([x, y]) => ({ x, y })); if (nr === 4) S.muenzen = [];
    if (nr === 0) { const l = MA.linien(); S.karten = P.slots.map((s, i) => karte({ art: "linie", ...l[i] }, s)); S.auf = MA.bretter(k); }
    if (nr === 1) { const l = MA.netze(); S.karten = P.slots.map((s, i) => karte({ art: "netz", ...l[i] }, s)); S.auf = MA.burg(k); }
    if (nr === 2) { S.auf = MA.schloss(k); S.karten = P.slots.map((s, i) => karte({ art: "hinweis", ...S.auf[i], name: "ABCD"[i], gut: true, w: 84 }, s)); S.wartezeit = 5; S.gesperrt = 0; }
    if (nr === 3) { S.auf = MA.trank(k); S.karten = P.slots.map((s, i) => { const z = S.auf.zutaten[i / 3 | 0]; return karte({ art: "paket", name: z.name, ...z.pakete[i % 3] }, s); }); }
    if (nr === 4) { S.baron = { x: 840, y: G, wackel: 0, kaputt: 0 }; S.treffer = 0; S.letzte = []; S.phase = "schwert"; S.wurf = 4; S.karten = MA.schwerter().map((d, i) => karte({ art: "linie", ...d }, P.slots[i])); }
    S.noetig = S.karten.filter(q => q.gut).length; cam = 0; zeit = 0; $("meldung").hidden = true; $("start").hidden = true; $("leiste").hidden = false; tastenZeigen(); frageSetzen(); anzeige(); groesse(); auftrag(true); return S;
  }
  const da = () => S.karten.filter(q => q.gut && q.fertig).length;
  function anzeige() {
    $("herzen").textContent = "♥".repeat(S.herz) + "♡".repeat(5 - S.herz); $("herzen").setAttribute("aria-label", S.herz + " von 5 Herzen");
    $("stand").textContent = S.nr === 4 ? (S.phase === "schwert" ? "Finde das Schwert" : `Treffer: ${S.treffer} von 6`) : (["Strecken", "Würfelnetze", "Hinweise", "Zutaten"][S.nr] + `: ${da()} von ${S.noetig}`) + ` · ◆ ${S.punkte}`;
  }
  function frageSetzen() { const f = $("frage"); if (S.nr === 3) { const z = S.auf.zutaten[S.zone || 0], da = S.karten.some(q => q.name === z.name && q.gut && q.fertig); f.hidden = false; f.replaceChildren(m(S.karten.filter(q => q.gut && q.fertig).length === 4 ? "Alle Zutaten gefunden. Ab zum Kessel!" : da ? `Rezept: ${z.l} ${z.name} ✓` : `Rezept: Finde ${z.l} ${z.name}!`)); return; } if (S.nr !== 4) { f.hidden = true; return; } f.hidden = false; f.replaceChildren(m(S.phase === "schwert" ? "Welche Zeichnung zeigt einen Strahl?" : S.phase === "ende" ? "Geschafft!" : S.duell.frage)); }
  let mt; function meldung(t, s = 2600) { $("meldung").replaceChildren(m(t)); $("meldung").hidden = false; clearTimeout(mt); mt = setTimeout(() => $("meldung").hidden = true, s); }

  // ---------- Tafeln ----------
  let seit = 0, tastenHoerer = null;
  function tafel(titel, inhalt, klein) {
    halt(); offen = true; seit = performance.now(); tastenHoerer = null; const d = el("div", { class: "tafel" + (klein ? " klein" : ""), role: "dialog", "aria-modal": "true", "aria-label": titel, tabindex: "-1" }, el("h2", {}, titel), inhalt); $("schleier").replaceChildren(d); $("schleier").hidden = false; d.focus({ preventScroll: true }); return d;
  }
  const zu = () => { offen = null; tastenHoerer = null; $("schleier").hidden = true; $("schleier").replaceChildren(); if (document.activeElement) document.activeElement.blur(); };
  // Kurzer Schutz, damit ein noch gedrückter Sprung die Tafel nicht wegklickt
  const knopf = (t, f, haupt, a = {}) => el("button", { type: "button", class: "knopf" + (haupt ? " haupt" : ""), ...a, onclick: e => { if (performance.now() - seit > 350) f(e); } }, m(t));
  const absatz = (t, c) => el("p", c ? { class: c } : {}, m(t));
  const wo = [["left", "tl"], ["right", "tr"]];
  function auftrag(erst) {
    const w = erst ? "Los geht’s" : "Weiter", k = S.k; let i;
    if (S.nr === 0) i = [absatz("Über die Schlucht führt keine Brücke mehr. Bretter kannst du nur aus Strecken bauen."), absatz("Sammle alle fünf Strecken. Strahlen und Geraden lässt du hängen.", "gross"), absatz("Strich mit Buchstabe = Punkt. Läuft die Linie bis zum Kartenrand, geht sie dort immer weiter.")];
    if (S.nr === 1) i = [absatz("Für deine Burg brauchst du Würfel. Die gibt es nur als Netz zum Falten."), absatz("Sammle die vier Netze, aus denen ein Würfel wird. Danach baust du die Burg.", "gross")];
    if (S.nr === 2) i = [absatz("Das Tor hat ein Schloss mit vier Ziffern. Vier Hinweise hängen in der Burg."), absatz(erst ? "Finde die Hinweise A, B, C und D. Jeder ergibt eine Ziffer." : "Deine Hinweise:", "gross"), erst ? null : hinweise()];
    if (S.nr === 3) i = [rezept()];
    if (S.nr === 4) i = [absatz("Baron Murks bringt alle Rechnungen durcheinander."), absatz("Hol dir zuerst das Strahlenschwert. Stell dich dann unter die richtige Antwort, bis sie gelb leuchtet, und spring hinein. Sechs Treffer, und der Baron gibt auf.", "gross"), absatz("Auf den Plattformen erwischen dich die rollenden Kugeln nicht. Dort kannst du in Ruhe rechnen.")];
    const zeigen = S.nr === 0 && !erst ? knopf("Erklärung ansehen", () => linienErklaeren(0)) : null;
    tafel(NAMEN[S.nr], [i, erst ? absatz(steuerung()) : null, el("div", { class: "reihe" }, S.nr === 0 && erst ? knopf("Weiter", () => linienErklaeren(0), true) : knopf(w, zu, true), zeigen)]);
  }
  // Erklärung in vier Bildern: Linie wächst, Pfeile zeigen, wo sie weiterläuft; gelb = Strecke zwischen zwei Punkten
  function linienErklaeren(n) {
    const linie = (y, a, b) => `<path class="wachs" pathLength="1" d="M${a} ${y}H${b}" stroke="#16324a" stroke-width="5" fill="none"/>`, punkt = (x, y, t) => `<path d="M${x} ${y - 13}v26" stroke="#cf3b30" stroke-width="5"/><text x="${x}" y="${y - 22}" text-anchor="middle">${t}</text>`;
    const pfeil = (x, y, r) => `<g class="spaet"><path d="M${x} ${y + 26}h${r * 54}m${-r * 13} -9l${r * 13} 9l${-r * 13} 9" stroke="#1c5f8d" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/><text x="${x + r * 27}" y="${y + 58}" text-anchor="middle" class="kl">läuft weiter</text></g>`;
    const stueck = (a, b, y) => `<g class="spaet"><path d="M${a} ${y}H${b}" stroke="#ffd35c" stroke-width="17"/><path d="M${a} ${y}H${b}" stroke="#16324a" stroke-width="5"/><text x="${(a + b) / 2}" y="${y + 38}" text-anchor="middle" class="kl">Strecke AB</text></g>`;
    const B = [
      ["Strecke", "Eine Strecke hat zwei Endpunkte. Du kannst ihre Länge messen.", 130, linie(60, 180, 460) + punkt(180, 60, "A") + punkt(460, 60, "B")],
      ["Strahl", "Ein Strahl hat einen Anfangspunkt, aber keinen Endpunkt.", 130, linie(60, 180, 640) + punkt(180, 60, "A") + pfeil(560, 60, 1)],
      ["Gerade", "Eine Gerade hat keinen Anfangspunkt und keinen Endpunkt.", 130, linie(60, 0, 640) + pfeil(80, 60, -1) + pfeil(560, 60, 1)],
      ["Zwei Punkte auf der Linie", "Das Stück zwischen A und B ist eine Strecke. Die ganze Linie läuft aber weiter.", 260, linie(60, 180, 640) + stueck(180, 400, 60) + punkt(180, 60, "A") + punkt(400, 60, "B") + pfeil(560, 60, 1) + linie(185, 0, 640) + stueck(180, 400, 185) + punkt(180, 185, "A") + punkt(400, 185, "B") + pfeil(80, 185, -1) + pfeil(560, 185, 1)]];
    const [t, s, h, b] = B[n], ende = n === B.length - 1;
    tafel(t, [absatz(s, "gross"), svg(`<svg class="erklaer" viewBox="0 0 640 ${h}" role="img" aria-label="${t}. ${s}">${b}</svg>`), ende ? absatz("Im Spiel sammelst du nur Karten, auf denen die ganze Linie eine Strecke ist.") : null,
      el("div", { class: "reihe" }, knopf(ende ? "Los geht’s" : "Weiter", () => ende ? zu() : linienErklaeren(n + 1), true), n ? knopf("Zurück", () => linienErklaeren(n - 1)) : null, ende ? null : knopf("Überspringen", zu), el("span", {}, `${n + 1} von ${B.length}`))]);
  }
  const steuerung = () => beruehrt ? "Steuern: Pfeile zum Laufen, großer Knopf zum Springen." : "Steuern: Pfeiltasten zum Laufen, Leertaste zum Springen.";
  const hinweise = () => { const l = S.karten.filter(q => q.fertig); return l.length ? el("ul", { class: "hinweise" }, l.map(q => el("li", {}, el("b", {}, q.name), el("span", {}, m(q.text))))) : absatz("Noch keine gefunden."); };
  const rezept = () => el("div", {}, absatz("Hexe Bruchhilde braut einen Trank gegen Murks. Hilf ihr!"), absatz("Suche von jeder Zutat das Paket mit der richtigen Menge. Das orange Stück zeigt, wie viel darin ist.", "gross"), el("table", { class: "rezept" }, S.auf.zutaten.map(z => el("tr", {}, el("td", {}, m(z.l)), el("td", {}, z.name), el("td", {}, S.karten.some(q => q.name === z.name && q.gut && q.fertig) ? "✓ gefunden" : "")))), absatz("Das Rezept steht beim Laufen immer oben. Am Kessel rechnest du dann alles zusammen."));

  function fehler(titel, text, danach) { S.fehler++; klang("falsch"); herzWeg(); tafel(titel, [absatz(text, "gross"), el("div", { class: "reihe" }, knopf("Weiter", () => { zu(); danach && danach(); pruefHerz(); }, true))], true); }
  const herzWeg = () => { S.herz = Math.max(0, S.herz - 1); anzeige(); };
  const pruefHerz = () => { if (S.herz > 0 || S.fertig) return; tafel("Kurz durchatmen", [absatz("Deine Herzen sind leer. Du bekommst fünf neue und behältst alles, was du schon geschafft hast."), el("div", { class: "reihe" }, knopf("Weiter", () => { S.herz = 5; S.kugeln = []; S.p.x = S.sicher; S.p.y = G - 46; S.p.vx = S.p.vy = 0; S.p.unv = 2; anzeige(); zu(); }, true))], true); };

  // Zahl eintippen: Bildschirmtasten und Tastatur
  function zahlfrage(auf, gut) {
    let w = "", n = 0; const f = el("output", { class: "feld", "aria-label": "Deine Antwort" }), r = el("p", { class: "rueck", role: "status" }), zeig = () => f.textContent = w || "\u00a0";
    const tipp = z => { if (z === "⌫") w = w.slice(0, -1); else if (z === "OK") { if (!w) return; if (+w === auf.l) return gut(); n++; S.fehler++; klang("falsch"); r.className = "rueck falsch"; r.replaceChildren(m((n > 1 ? "Noch nicht richtig. " : "Das stimmt noch nicht. ") + auf.tipp)); w = ""; } else if (w.length < 5) w = w === "0" ? z : w + z; zeig(); };
    zeig(); setTimeout(() => tastenHoerer = e => { if (/^\d$/.test(e.key)) tipp(e.key); else if (e.key === "Backspace") tipp("⌫"); else if (e.key === "Enter" && !(e.target.closest && e.target.closest(".knopf"))) { e.preventDefault(); tipp("OK"); } });
    return el("div", {}, absatz(auf.text, "gross"), el("div", { class: "reihe" }, f, el("b", {}, auf.einheit)), el("div", { class: "ziffern" }, [..."123456", ..."7890", "⌫", "OK"].map(z => el("button", { type: "button", "aria-label": z === "⌫" ? "löschen" : z, onclick: () => tipp(z) }, z))), r);
  }
  const spaeter = () => knopf("Später", () => { S.p.x = S.P.station - 70; zu(); });

  function station() {
    if (S.nr === 0) brueckeBauen(); if (S.nr === 1) burgBauen(); if (S.nr === 2) schlossOeffnen();
    if (S.nr === 3) trankBrauen();
  }
  const geloest = t => { S.geloest = true; klang("gut"); zu(); meldung(t); S.jubel = 1.2; };

  // Am Kessel: Bruchstücke auf den Zahlenstrahl legen, dann das Ergebnis als Bruch eintippen
  function trankBrauen() {
    const A = S.auf, D = A.D, X = v => 24 + v / D * 296, kasten = el("div"); let nr = 0, teile = [], f = ["", ""], an = 0, fehl = 0, text = "", gut = false;
    const bt = (z, n, x, y, g = 19) => `<g font-size="${g}" font-weight="700" fill="#16324a" text-anchor="middle"><text x="${x}" y="${y - 3}">${z}</text><path d="M${x - g * .5} ${y + 1.500}h${g}" stroke="#16324a" stroke-width="2"/><text x="${x}" y="${y + g}">${n}</text></g>`;
    const wertText = v => MA.bruch(v, D), summe = () => teile.reduce((s, n) => s + D / n, 0);
    function strahl(q) {
      let s = `<rect x="${X(0)}" y="14" width="${X(q.vor) - X(0)}" height="50" fill="#8fd07a" stroke="#16324a" stroke-width="3"/><text x="${(X(0) + X(q.vor)) / 2}" y="45" text-anchor="middle" font-size="17" font-weight="700" fill="#16324a">${q.vor / D >= .25 ? "im Kessel" : ""}</text>`, p = q.vor;
      for (const n of teile) { const b = D / n, a = q.art > 0 ? p : p - b; s += `<rect x="${X(a)}" y="14" width="${X(b) - X(0)}" height="50" fill="${q.art > 0 ? "#ffb868" : "#fff"}" stroke="${q.art > 0 ? "#16324a" : "#cf3b30"}" stroke-width="3" ${q.art > 0 ? "" : 'stroke-dasharray="7 5"'}/>` + bt(1, n, (X(a) + X(a + b)) / 2, 36, 16); p += q.art * b; }
      if (teile.length) s += `<path d="M${X(q.vor)} 8H${X(p)}m${-q.art * 9} -6l${q.art * 9} 6l${-q.art * 9} 6" stroke="#1c5f8d" stroke-width="3.500" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
      s += `<path d="M${X(0)} 84H632m-10 -6l10 6l-10 6" stroke="#16324a" stroke-width="3" fill="none"/>`;
      for (let i = 0; i <= 2 * D; i++) { const l = i % D === 0 ? 13 : i % (D / 2) === 0 ? 10 : 6; s += `<path d="M${X(i)} ${84 - l}v${2 * l}" stroke="#16324a" stroke-width="${i % D ? 2 : 3.500}"/>`; }
      [0, 1, 2].forEach(i => s += `<text x="${X(i * D)}" y="120" text-anchor="middle" font-size="22" font-weight="700" fill="#16324a">${i}</text>`); s += bt(1, 2, X(D / 2), 112, 16) + `<text x="${X(D * 1.5) - 13}" y="120" text-anchor="middle" font-size="20" font-weight="700" fill="#16324a">1</text>` + bt(1, 2, X(D * 1.5) + 4, 112, 16);
      return svg(`<svg viewBox="0 -2 640 136" style="display:block;width:100%" role="img" aria-label="Zahlenstrahl von 0 bis 2 mit dem Inhalt des Kessels">${s}</svg>`);
    }
    const tipp = z => { if (gut) return; if (z === "⌫") { if (!f[an] && an) an = 0; f[an] = f[an].slice(0, -1); } else if (z === "/") an = 1 - an; else if (f[an].length < 2) f[an] += z; text = ""; mal(); };
    function pruefen() {
      const q = A.schritte[nr], s = summe();
      if (gut) { nr++; teile = []; f = ["", ""]; an = 0; fehl = 0; gut = false; text = ""; return nr < A.schritte.length ? mal() : geloest("Der Trank ist fertig!"); }
      if (s !== q.wert) { text = !s ? `Lege zuerst Bruchstücke für {${q.menge.join("/")}}.` : `Deine Bruchstücke sind zusammen ${s < q.wert ? "kleiner" : "größer"} als {${q.menge.join("/")}}.`; return mal(); }
      if (!f[0]) { text = "Die Bruchstücke passen. Tippe jetzt das Ergebnis ein."; an = 0; return mal(); }
      const n = f[1] === "" ? 1 : +f[1]; if (n && +f[0] * D === q.l * n) { gut = true; klang("gut"); text = "Richtig!"; } else { S.fehler++; fehl++; klang("falsch"); text = fehl > 1 ? q.tipp : "Das Ergebnis stimmt noch nicht. Zähle am Zahlenstrahl nach."; f = ["", ""]; an = 0; } mal();
    }
    function mal() {
      const q = A.schritte[nr], b = (i, n) => el("button", { type: "button", class: "bfeld", "aria-label": n + ": " + (f[i] || "leer"), "aria-pressed": String(an === i), onclick: () => { an = i; mal(); } }, f[i] || "\u00a0");
      kasten.replaceChildren(el("div", { class: "brau" },
        el("ol", { class: "zettel" }, el("li", {}, m(`Im Kessel sind ${A.startText} Becher Wasser.`)), A.schritte.map((x, i) => el("li", { class: i < nr ? "weg" : i === nr ? "jetzt" : "" }, m((i < nr ? "✓ " : "") + x.text)))),
        el("div", {}, absatz(q.text, "gross"), strahl(q),
          el("div", { class: "reihe eng" }, el("b", {}, q.art > 0 ? "Dazulegen:" : "Wegnehmen:"), A.stuecke.map(n => knopf(`{1/${n}}`, () => { if (gut) return; const s = summe() + D / n; if (q.art > 0 ? q.vor + s > 2 * D : s > q.vor) text = "Dieses Stück passt nicht mehr."; else { teile.push(n); text = ""; } mal(); }, false, { "aria-label": `Bruchstück 1/${n}` })), knopf("Zurück", () => { if (gut) return; teile.pop(); text = ""; mal(); }, false, teile.length ? {} : { disabled: "" })),
          el("div", { class: "reihe eng" }, el("span", { class: "gross" }, m(`${wertText(q.vor)} ${q.art > 0 ? "+" : "−"} {${q.menge.join("/")}} =`)), el("span", { class: "eingabe" }, b(0, "Zähler"), el("i"), b(1, "Nenner")), el("div", { class: "ziffern zehn" }, [..."1234567890", "⌫"].map(z => el("button", { type: "button", "aria-label": z === "⌫" ? "löschen" : z, onclick: () => tipp(z) }, z)))),
          el("p", { class: "rueck " + (gut ? "gut" : "falsch"), role: "status" }, m(text)),
          el("div", { class: "reihe eng" }, knopf(gut ? (nr + 1 < A.schritte.length ? "Nächster Schritt" : "Trank fertig!") : "Umrühren und prüfen", pruefen, true), spaeter()))));
    }
    mal(); tafel("Der Zaubertrank", kasten).classList.add("weit"); tastenHoerer = e => { if (/^\d$/.test(e.key)) tipp(e.key); else if (e.key === "Backspace") tipp("⌫"); else if (e.key === "/") { e.preventDefault(); tipp("/"); } else if (e.key === "Enter" && !(e.target.closest && e.target.closest("button"))) pruefen(); };
  }

  function brueckeBauen() {
    const A = S.auf, an = new Set(), r = el("p", { class: "rueck", role: "status" }), bild = el("div"), mal = () => {
      const l = A.bretter.filter((_, i) => an.has(i)), u = 460 / A.ziel; let x = 70;
      bild.innerHTML = `<svg viewBox="0 0 640 120" role="img" aria-label="Schlucht mit Brettern" style="display:block;width:100%"><path d="M0 40H70V120H0ZM530 40H640V120H530Z" fill="#d6a873" stroke="#16324a" stroke-width="3"/><path d="M72 100H528M72 92v16M528 92v16" stroke="#16324a" stroke-width="2.500"/><rect x="240" y="84" width="120" height="32" fill="#fbfaf5"/><text x="300" y="108" text-anchor="middle" font-size="22" font-weight="700" fill="#16324a">${A.zielText}</text>` + (S.gelegt ? l.map(b => { const w = b.cm * u, s = `<rect x="${x}" y="24" width="${w}" height="16" rx="3" fill="#ffd35c" stroke="#16324a" stroke-width="3"/>`; x += w; return s; }).join("") : "") + "</svg>";
    };
    const k = A.bretter.map((b, i) => knopf(b.text, e => { an.has(i) ? an.delete(i) : an.add(i); S.gelegt = false; e.currentTarget.setAttribute("aria-pressed", an.has(i)); r.textContent = ""; mal(); }, false, { "aria-pressed": "false" }));
    S.gelegt = false; mal();
    tafel("Baue die Brücke", [absatz(`Die Schlucht ist ${A.zielText} breit. Welche Strecken sind zusammen genau so lang?`, "gross"), bild, el("div", { class: "reihe" }, k), r, el("div", { class: "reihe" }, knopf("Brücke legen", () => {
      if (!an.size) { r.textContent = "Wähle zuerst Strecken aus."; return; } const s = MA.summe([...an].map(i => A.bretter[i].cm)); S.gelegt = true; mal();
      if (s !== A.ziel) { S.fehler++; klang("falsch"); r.className = "rueck falsch"; r.textContent = s < A.ziel ? "Die Brücke ist zu kurz." : "Die Brücke ist zu lang."; return; }
      S.bretter = [...an].map(i => A.bretter[i]); S.boden = [S.P.boden[0], S.P.boden[1], [1730, 3520]]; S.bruecke = 0; geloest("Die Brücke passt genau!");
    }, true), spaeter())]);
  }

  function burgBauen() {
    const A = S.auf, h = [[0, 0, 0], [0, 0, 0], [0, 0, 0]]; let weg = false, akt = null; const r = el("p", { class: "rueck", role: "status" }), sicht = el("div", { class: "dreh" });
    let winkel = 30, ziel = 30; const drehe = d => { const lief = ziel !== winkel; ziel += d; if (RUHIG) { winkel = ziel; return mal(); } if (lief) return; const f = () => { const q = ziel - winkel; winkel = Math.abs(q) < 1 ? ziel : winkel + q * .25; mal(); if (winkel !== ziel) requestAnimationFrame(f); }; f(); };
    const bild = el("div", {}, sicht, el("div", { class: "reihe eng mitte" }, knopf("◀ Drehen", () => drehe(30), false, { "aria-label": "Burg nach links drehen" }), knopf("Drehen ▶", () => drehe(-30), false, { "aria-label": "Burg nach rechts drehen" })));
    let zieh = null; sicht.onpointerdown = e => { zieh = [e.clientX, winkel]; try { sicht.setPointerCapture(e.pointerId); } catch (x) { } }; sicht.onpointermove = e => { if (zieh) { winkel = ziel = zieh[1] - (e.clientX - zieh[0]) * .6; mal(); } }; sicht.onpointerup = sicht.onpointercancel = () => zieh = null;
    // Ansicht als 3x3-Raster; im Spiel steht das Ziel neben der Ansicht der eigenen Burg, die sich mitverändert
    const raster = (l, t) => svg(`<svg viewBox="-2 -2 124 124" role="img" aria-label="${t}: Höhen ${l.join(", ")}">${l.map((n, x) => Array.from({ length: 3 }, (_, y) => `<rect x="${x * 40}" y="${80 - y * 40}" width="40" height="40" fill="${y < n ? "#ffd35c" : "#fff"}" stroke="${y < n ? "#16324a" : "#d5e0e8"}" stroke-width="2.500"/>`).join("")).join("")}</svg>`);
    const live = { vorn: el("div"), rechts: el("div") }, liveMal = () => { for (const q in live) live[q].replaceChildren(raster(MA[q](h), "Deine Burg")); };
    const mal = () => { liveMal(); const B = MB.burgDrehen(h, winkel), schrift = `<text x="${B.vorne[0]}" y="${B.vorne[1] + 6}" text-anchor="middle" font-size="17" font-weight="700" fill="#16324a">vorne</text>`;
      sicht.replaceChildren(svg(`<svg viewBox="-158 -240 316 348" role="img" aria-label="Deine Burg">${B.hinten ? schrift : ""}${B.F.map(f => `<polygon points="${f.p.map(q => q.map(z => z.toFixed(1)).join()).join(" ")}" fill="${f.f}" stroke="${akt && akt[0] === f.r && akt[1] === f.c ? "#cf3b30" : "#16324a"}" stroke-width="2.500" stroke-linejoin="round"/>`).join("")}${B.hinten ? "" : schrift}</svg>`)); };
    // Baufeld von oben: ein Tipp = ein Würfel. Ein zweiter Tipp auf dasselbe Feld zählt erst nach 0,22 s (Doppeltipp, prellende Tafel)
    const zuletzt = {}, feld = (z, c) => { const b = el("button", { type: "button" }), schreib = () => { b.textContent = h[z][c] || ""; b.setAttribute("aria-label", `Reihe ${z + 1} von hinten, Feld ${c + 1} von links: ${h[z][c]} Würfel`); };
      b.onclick = () => { const t = performance.now(); if (t - (zuletzt[z + "," + c] || -1e9) < 220) return; zuletzt[z + "," + c] = t; h[z][c] = Math.max(0, Math.min(3, h[z][c] + (weg ? -1 : 1))); akt = [z, c]; r.textContent = ""; schreib(); mal(); }; schreib(); return b; };
    const baufeld = el("div", { class: "baufeld" }, el("b", {}, "Dein Baufeld (hinten)"), el("div", {}, [0, 1, 2].flatMap(z => [0, 1, 2].map(c => feld(z, c)))), el("b", {}, "vorne"), S.k === 6 ? el("span", { class: "blick" }, "▲ Blick von vorne") : null, S.k === 6 ? el("span", { class: "blick seite" }, "◀ Blick von rechts") : null); mal();
    const ansicht = (q, t, li, re) => el("div", { class: "ansicht" }, el("b", {}, t), el("div", { class: "paar" }, ["Ziel", "deine Burg"].map((n, i) => el("div", {}, el("span", {}, n), i ? live[q] : raster(A[q], "Ziel " + t), el("div", { class: "seiten" }, el("span", {}, li), el("span", {}, re))))));
    const vorlage = S.k === 5 ? el("div", {}, el("table", { class: "plan" }, el("caption", {}, "Bauplan (hinten)"), A.h.map(z => el("tr", {}, z.map(n => el("td", {}, String(n)))))), el("p", { style: "text-align:center;font-weight:650" }, "vorne")) : el("div", { class: "ansichten" }, ansicht("vorn", "Blick von vorne", "links", "rechts"), ansicht("rechts", "Blick von rechts", "vorne", "hinten"));
    const modus = knopf("Abbauen", e => { weg = !weg; e.currentTarget.setAttribute("aria-pressed", weg); }, false, { "aria-pressed": "false" });
    tafel("Baue die Würfelburg", [absatz(S.k === 5 ? "Baue nach dem Bauplan. Die Zahl sagt, wie viele Würfel übereinander stehen." : "Baue eine Burg, die von vorne und von rechts so aussieht wie das Ziel. Du siehst immer nur den höchsten Turm einer Reihe."), absatz("Tippe auf ein Feld im Baufeld: Jeder Tipp setzt einen Würfel darauf, höchstens drei übereinander."), el("div", { class: "bau" }, vorlage, baufeld, bild), r, el("div", { class: "reihe" }, knopf("Burg prüfen", () => {
      if (!A.passt(h)) { S.fehler++; klang("falsch"); r.className = "rueck falsch"; if (S.k === 5) { const n = [0, 1, 2].flatMap(a => [0, 1, 2].filter(b => h[a][b] !== A.h[a][b])).length; r.textContent = n === 1 ? "Ein Feld stimmt noch nicht." : `${n} Felder stimmen noch nicht.`; } else r.textContent = String(MA.vorn(h)) !== String(A.vorn) ? "Von vorne sieht die Burg noch anders aus." : "Von vorne stimmt es. Von rechts sieht sie noch anders aus."; return; }
      klang("gut"); const g = h.map(z => [...z]); akt = null; mal(); tafel("Die Burg steht!", [el("div", { class: "zwei", style: "grid-template-columns:minmax(0,260px) minmax(0,1fr)" }, bild, zahlfrage(A.frage(g), () => { S.burg = g; geloest("Deine Burg ist fertig. Weiter zur Fahne!"); })), el("div", { class: "reihe" }, spaeter())]);
    }, true), modus, spaeter())]);
  }

  function schlossOeffnen() {
    const z = [0, 0, 0, 0], r = el("p", { class: "rueck", role: "status" }), aus = z.map(() => el("output", {}, "0"));
    const rad = i => { const d = n => () => { z[i] = (z[i] + n + 10) % 10; aus[i].textContent = z[i]; r.textContent = ""; }; return el("div", { class: "rad" }, "ABCD"[i], el("button", { type: "button", "aria-label": `${"ABCD"[i]} höher`, onclick: d(1) }, "▲"), aus[i], el("button", { type: "button", "aria-label": `${"ABCD"[i]} niedriger`, onclick: d(-1) }, "▼")); };
    let n = 0; tafel("Das Zahlenschloss", [el("div", { class: "zwei", style: "grid-template-columns:minmax(0,1fr) auto" }, hinweise(), el("div", { class: "schloss" }, z.map((_, i) => rad(i)))), r, el("div", { class: "reihe" }, knopf("Öffnen", () => {
      const rest = Math.ceil((S.gesperrt - performance.now()) / 1000); if (rest > 0) { r.className = "rueck falsch"; r.textContent = `Das Schloss klemmt noch ${rest} Sekunden.`; return; }
      const f = S.auf.filter((h, i) => h.l !== z[i]); if (!f.length) return geloest("Klick! Das Tor geht auf.");
      S.fehler++; n++; klang("falsch"); S.gesperrt = performance.now() + S.wartezeit * 1000; const s = S.wartezeit; S.wartezeit = Math.min(40, S.wartezeit * 2); r.className = "rueck falsch"; r.replaceChildren(m(`Der Code stimmt nicht. Das Schloss klemmt ${s} Sekunden. Rechne alles noch einmal nach.` + (n > 1 ? ` Tipp zu ${f[0].name}: ${f[0].tipp}` : "")));
    }, true), spaeter())]);
  }

  function ziel() {
    S.fertig = true; klang("ziel"); const n = S.fehler <= 1 ? 3 : S.fehler <= 4 ? 2 : 1, key = S.k + "-" + S.nr; stand.sterne[key] = Math.max(n, stand.sterne[key] || 0); sichern(); const letzte = S.nr === 4;
    tafel(letzte ? "Baron Murks gibt auf!" : "Geschafft!", [el("p", { style: "font-size:2.6rem;letter-spacing:8px;line-height:1.2", role: "img", "aria-label": n + " von 3 Sternen" }, "★".repeat(n) + "☆".repeat(3 - n)), absatz(letzte ? "Alle Zahlen stehen wieder an ihrem Platz. Der Baron rechnet ab jetzt nach." : S.fehler ? `Fehler unterwegs: ${S.fehler}. Drei Sterne gibt es bei höchstens einem Fehler.` : "Alles beim ersten Mal richtig."), el("div", { class: "reihe" }, letzte ? knopf("Zur Übersicht", startseite, true) : knopf("Nächstes Level", () => { const x = S.nr + 1; zu(); neu(x); }, true), knopf("Noch einmal", () => { const x = S.nr; zu(); neu(x); }), letzte ? null : knopf("Zur Übersicht", startseite))], true);
  }

  // ---------- Karte berührt ----------
  function beruehrt_(q) {
    const p = S.p;
    if (S.nr === 2) { q.fertig = true; klang("gut"); anzeige(); tafel("Hinweis " + q.name, [absatz(q.text, "gross"), absatz("Rechne auf einem Zettel oder im Kopf und merk dir die Ziffer. Den Hinweis siehst du später am Tor wieder."), el("div", { class: "reihe" }, knopf("Weiter", zu, true))], true); return; }
    if (S.nr === 4) return duellAntwort(q);
    q.fertig = true; q.weg = true; p.vx *= .3;
    if (q.gut) { klang("gut"); funken(q.x, q.y); anzeige(); meldung(S.nr === 0 ? `Strecke ${q.namen[0]}${q.namen[1]} gefunden.` : S.nr === 1 ? "Das Netz wird ein Würfel." : `${q.name}: ${q.text}. Das passt.`); if (S.nr === 3) { S.karten.forEach(o => { if (o.name === q.name) o.weg = true; }); frageSetzen(); } }
    else fehler(S.nr === 0 ? "Keine Strecke" : S.nr === 1 ? "Kein Würfelnetz" : "Falsche Menge", q.hinweis);
  }
  function duellAntwort(q) {
    if (S.phase === "strahl" || S.phase === "ende") return;
    if (!q.gut) { q.weg = true; fehler("Das war Murks", S.phase === "schwert" ? q.hinweis : "Richtig ist: " + S.duell.richtig + ". " + q.hinweis, () => { if (S.phase !== "schwert") neueFrage(); }); return; }
    S.karten = []; funken(q.x, q.y); S.p.unv = Math.max(S.p.unv, 1.2);
    if (S.phase === "schwert") { S.p.schwert = true; klang("gut"); meldung("Das Strahlenschwert! Ein Strahl hat einen Anfangspunkt und kein Ende."); S.phase = "warten"; S.warten = 1.6; $("frage").hidden = true; anzeige(); return; }
    S.phase = "strahl"; S.strahl = .8; klang("strahl"); S.treffer++; S.baron.wackel = .8; anzeige();
  }
  function neueFrage() { S.duell = MA.duell(S.k, S.letzte); S.letzte = [S.duell.i, ...S.letzte].slice(0, 4); S.karten = S.duell.karten.map((d, i) => karte({ art: "text", ...d, erscheint: 0, bereit: .9 }, S.P.slots[i])); S.phase = "frage"; frageSetzen(); }
  const funken = (x, y, n = 14) => { if (RUHIG) n = 4; for (let i = 0; i < n; i++) S.teile.push({ x, y, vx: (Math.random() - .5) * 380, vy: -Math.random() * 340, l: .8, z: Math.random() * 10 | 0 }); };

  // ---------- Bewegung ----------
  const ein = { l: 0, r: 0, u: 0, d: 0 }; const halt = () => { ein.l = ein.r = ein.u = ein.d = 0; document.querySelectorAll(".taste").forEach(b => b.classList.remove("an")); };
  function getroffen(vonX) { const p = S.p; if (p.unv > 0) return; p.unv = 1.8; p.vy = -330; p.vx = p.x < vonX ? -220 : 220; klang("falsch"); herzWeg(); pruefHerz(); }
  const trifft = (p, x, y, w, h) => p.x < x + w && p.x + p.w > x && p.y < y + h && p.y + p.h > y;
  function schritt(dt) {
    zeit += dt; const p = S.p; p.unv = Math.max(0, p.unv - dt); p.durch = Math.max(0, p.durch - dt); if (S.jubel > 0) { S.jubel -= dt; }
    if (S.geloest) S.tor = Math.min(1, S.tor + dt * 1.2); if (S.bruecke != null) S.bruecke = Math.min(1, S.bruecke + dt * 1.1);
    for (const f of S.platt) if (f.weg) { const x = f.x0 + f.weg * (.5 - .5 * Math.cos(zeit * 1.1)), d = x - f.x; f.x = x; if (p.auf === f) p.x += d; }
    const soll = (ein.r - ein.l) * 235, a = p.boden ? 2000 : 1300; p.vx += Math.max(-a * dt, Math.min(a * dt, soll - p.vx)); if (ein.r !== ein.l) p.dir = ein.r ? 1 : -1;
    p.puffer = Math.max(0, p.puffer - dt); p.luft = p.boden ? .1 : Math.max(0, p.luft - dt);
    if (p.puffer > 0 && p.luft > 0) { p.vy = -690; p.boden = false; p.auf = null; p.luft = p.puffer = 0; klang("sprung"); }
    if (!ein.u && p.vy < -260 && !p.feder) p.vy += 2600 * dt; if (p.vy > 0) p.feder = false;
    p.vy = Math.min(820, p.vy + 1900 * dt);
    let nx = p.x + p.vx * dt; nx = Math.max(0, Math.min(S.P.lang - p.w, nx)); if (S.nr === 4) nx = Math.min(nx, 700);
    if (p.y + p.h > G + 2) { const frei = S.boden.every(([l, r]) => nx + p.w <= l || nx >= r); if (!frei) { nx = p.x; p.vx = 0; } }
    if (S.P.station && !S.geloest && nx > S.P.station - p.w) { nx = S.P.station - p.w; p.vx = 0; const f = S.noetig - da(); if (p.boden) { p.x = nx; if (f) { if (!S.gemahnt || zeit - S.gemahnt > 3) { S.gemahnt = zeit; meldung(`Dir ${f === 1 ? "fehlt" : "fehlen"} noch ${f} von ${S.noetig}. Geh zurück und such weiter.`); } } else { p.y = G - p.h; return station(); } } }
    p.x = nx; const u0 = p.y + p.h, u1 = u0 + p.vy * dt; p.boden = false; p.auf = null; p.y += p.vy * dt;
    if (p.vy >= 0) {
      for (const [l, r] of S.boden) if (p.x + p.w > l && p.x < r && u0 <= G + 2 && u1 >= G) { p.y = G - p.h; p.vy = 0; p.boden = true; if (p.x > l + 30 && p.x + p.w < r - 30) S.sicher = p.x; }
      if (!p.boden && p.durch <= 0) for (const f of S.platt) if (p.x + p.w > f.x + 3 && p.x < f.x + f.w - 3 && u0 <= f.y + 2 && u1 >= f.y) { p.y = f.y - p.h; p.vy = 0; p.boden = true; p.auf = f; }
    }
    for (const f of S.federn) { f.druck = Math.max(0, f.druck - dt); if (p.boden && !p.auf && Math.abs(p.x + p.w / 2 - f.x) < 24) { p.vy = -1010; p.boden = false; p.luft = 0; p.feder = true; f.druck = .25; klang("sprung"); } }
    if (p.y > G + 160) { p.x = S.sicher; p.y = G - p.h; p.vx = p.vy = 0; p.unv = 2; klang("falsch"); herzWeg(); pruefHerz(); return; }
    for (const f of S.feinde) { if (f.platt) { f.platt -= dt; if (f.platt <= 0) f.tot = true; continue; } f.x += f.dir * f.v * dt; if (f.x < f.a) f.dir = 1; if (f.x + f.w > f.b) f.dir = -1; if (trifft(p, f.x + 4, f.y + 4, f.w - 8, f.h - 4)) { if (p.vy > 60 && p.y + p.h < f.y + 20) { f.platt = .5; p.vy = -380; S.punkte += 3; klang("muenze"); anzeige(); } else getroffen(f.x + f.w / 2); } } S.feinde = S.feinde.filter(f => !f.tot);
    S.muenzen = S.muenzen.filter(q => { if (!trifft(p, q.x - 12, q.y - 14, 24, 28)) return true; S.punkte++; klang("muenze"); anzeige(); return false; });
    S.teile = S.teile.filter(q => { q.l -= dt; q.vy += 900 * dt; q.x += q.vx * dt; q.y += q.vy * dt; return q.l > 0; });
    // Endkampf: Eine Antwort zählt nur beim Sprung von ihrer eigenen Plattform; sie leuchtet, sobald man dort steht
    if (p.boden) p.stand = p.auf; if (S.nr === 4) for (const q of S.karten) q.aktiv = !!p.stand && q.x > p.stand.x && q.x < p.stand.x + p.stand.w;
    for (const q of S.karten) { q.erscheint = Math.min(1, q.erscheint + dt * 4); const drin = trifft(p, q.x - q.w / 2 + 4, q.y - q.h / 2 + 4, q.w - 8, q.h - 8); if (q.bereit > 0) { if (!drin || q.bereit > .1) q.bereit -= dt; continue; } if (!q.fertig && !q.weg && drin && (S.nr !== 4 || q.aktiv)) { beruehrt_(q); if (offen) return; break; } }
    if (S.nr === 3) zoneSetzen(); if (S.nr === 4) baronSchritt(dt); else if (S.geloest && !S.fertig && p.x + p.w / 2 > S.P.ziel) ziel();
  }
  // Hexenküche: oben steht immer die Zutat, in deren Abschnitt man gerade ist
  function zoneSetzen() { const z = Math.max(0, Math.min(3, Math.floor((S.p.x - 100) / 820))); if (z !== S.zone) { S.zone = z; frageSetzen(); } }
  function baronSchritt(dt) {
    const p = S.p, b = S.baron; b.wackel = Math.max(0, b.wackel - dt);
    if (S.phase === "warten") { S.warten -= dt; if (S.warten <= 0) neueFrage(); }
    if (S.phase === "strahl") { p.dir = 1; S.strahl -= dt; S.kugeln = []; if (S.strahl <= 0) { if (S.treffer >= 6) { S.phase = "ende"; S.ende = 2.6; frageSetzen(); funken(b.x, b.y - 90, 40); } else { S.phase = "warten"; S.warten = .5; } } }
    if (S.phase === "ende") { b.kaputt += dt; S.ende -= dt; if (S.ende <= 0 && !S.fertig) ziel(); return; }
    if (S.phase !== "frage") return;
    S.wurf -= dt; if (S.wurf <= 0) { const hoch = S.treffer >= 3 && Math.random() < .4, z = Math.random() * 10 | 0; if (hoch) { const T = 1.5, x0 = 780, y0 = G - 130, zx = p.x + p.w / 2; S.kugeln.push({ x: x0, y: y0, r: 15, vx: (zx - x0) / T, vy: (G - 15 - y0 - .5 * 700 * T * T) / T, g: 700, zx, z }); } else S.kugeln.push({ x: 770, y: G - 17, r: 17, vx: -(190 + S.treffer * 12), vy: 0, g: 0, z }); S.wurf = (S.k === 5 ? 4.2 : 3.8) - S.treffer * .2; }
    S.kugeln = S.kugeln.filter(k => { k.vy += k.g * dt; k.x += k.vx * dt; k.y += k.vy * dt; if (k.g && k.y > G - k.r) { funken(k.x, G - 10, 6); return false; } if (trifft(p, k.x - k.r + 4, k.y - k.r + 4, 2 * k.r - 8, 2 * k.r - 8)) { getroffen(k.x); return false; } return k.x > -30; });
  }

  // ---------- Zeichnen ----------
  const C = $("welt"), c = C.getContext("2d");
  function groesse() { dpr = Math.min(2, devicePixelRatio || 1); C.width = innerWidth * dpr; C.height = innerHeight * dpr; mass = Math.min(innerHeight / (beruehrt ? 610 : 540), innerWidth / (S && S.nr === 4 ? 960 : 640)); W = innerWidth / mass; H = innerHeight / mass; }
  function bild(dt) {
    const p = S.p, oben = H - (beruehrt ? 610 : 540), zielCam = Math.max(0, Math.min(S.P.lang - W, p.x - W * .4)); cam += (zielCam - cam) * Math.min(1, dt * 7); if (S.P.lang < W) cam = (S.P.lang - W) / 2;
    c.setTransform(mass * dpr, 0, 0, mass * dpr, 0, 0); MB.hintergrund(c, S.thema, cam, W, H, G + oben, RUHIG ? 0 : zeit); c.translate(-cam, oben);
    if (S.nr === 0) { const x0 = 2560, u = 400 / S.auf.ziel; if (S.bruecke != null) { let x = x0; S.bretter.forEach((b, i) => { const q = Math.max(0, Math.min(1, S.bruecke * S.bretter.length - i)), w = b.cm * u; if (q > 0) { MB.kasten(c, x, G - (1 - q) * 160, w, 18, 4, MB.GELB); MB.text(c, b.text, x + w / 2, G - (1 - q) * 160 + 34, 15, MB.T, w - 6); } x += w; }); } }
    S.P.boden.forEach(([a, b]) => MB.boden(c, S.thema, a === 0 ? a - (W > S.P.lang ? W : 5) : a, b === S.P.lang ? b + (W > S.P.lang ? W : 5) : b, G, 640));
    if (S.nr === 0 && !S.geloest) MB.schild(c, 2520, G, S.auf.zielText); if (S.nr === 1) { if (S.burg) MB.burg(c, S.burg, 2490, G, .95); else MB.schild(c, 2430, G, "Baustelle"); } if (S.nr === 3) { S.auf.zutaten.forEach((z, i) => MB.schild(c, 200 + i * 820, G, z.name)); MB.kessel(c, 3470, G, RUHIG ? 0 : zeit, S.geloest); }
    if (S.nr === 2) MB.tor(c, 2470, G, S.tor); if (S.P.ziel) MB.flagge(c, S.P.ziel, G);
    S.platt.forEach(f => MB.platte(c, f, S.thema)); S.federn.forEach(f => MB.feder(c, f)); S.muenzen.forEach(q => MB.muenze(c, q, RUHIG ? 0 : zeit)); if (S.baron) MB.baron(c, S.baron, zeit);
    S.karten.forEach(q => q.weg || MB.karte(c, q, RUHIG ? 0 : zeit)); S.feinde.forEach(f => MB.klecks(c, f, zeit));
    S.kugeln.forEach(k => { if (k.g) { c.globalAlpha = .4; c.beginPath(); c.ellipse(k.zx, G, 22, 6, 0, 0, 7); c.fillStyle = MB.ROT; c.fill(); c.globalAlpha = 1; } MB.kugel(c, k, zeit); });
    if (S.phase === "strahl") { const x = p.x + p.w / 2 + 15, y = p.y + 12, w = Math.atan2(G - 95 - y, S.baron.x - x), l = 2000 * Math.min(1, (.8 - S.strahl) * 3); MB.zug(c, [[x, y], [x + Math.cos(w) * l, y + Math.sin(w) * l]], MB.GELB, 16); MB.zug(c, [[x, y], [x + Math.cos(w) * l, y + Math.sin(w) * l]], MB.T, 5); MB.kreis(c, x, y, 7, MB.ROT); }
    if (!(p.unv > 0 && !RUHIG && Math.floor(zeit * 12) % 2)) { p.zielt = S.phase === "strahl"; MB.mika(c, p, zeit); }
    S.teile.forEach(q => { c.globalAlpha = Math.min(1, q.l * 2); MB.text(c, q.z, q.x, q.y, 20, MB.ROT); }); c.globalAlpha = 1;
  }
  let vor = 0, rest = 0; function takt(t) { const dt = Math.min(.05, (t - vor) / 1000 || 0); vor = t; if (S && $("start").hidden) { if (!offen) { rest += dt; while (rest >= 1 / 120 && !offen) { schritt(1 / 120); rest -= 1 / 120; } if (offen) rest = 0; } bild(dt); } requestAnimationFrame(takt); }

  // ---------- Eingabe ----------
  let beruehrt = matchMedia("(pointer:coarse)").matches; const tastenZeigen = () => $("tasten").hidden = !(beruehrt && S && $("start").hidden);
  const TASTE = { ArrowLeft: "l", a: "l", A: "l", ArrowRight: "r", d: "r", D: "r", ArrowUp: "u", w: "u", W: "u", " ": "u", ArrowDown: "d", s: "d", S: "d" };
  const druck = k => { ein[k] = 1; if (k === "u" && S) S.p.puffer = .12; if (k === "d" && S && S.p.auf) S.p.durch = .22; };
  addEventListener("keydown", e => { if (offen) { if (tastenHoerer) tastenHoerer(e); if (e.key === " " && performance.now() - seit < 600) e.preventDefault(); return; } if (!S || !$("start").hidden) return; if (e.key === "Escape" || e.key === "p") return pause(); const k = TASTE[e.key]; if (!k) return; e.preventDefault(); if (!e.repeat) druck(k); });
  addEventListener("keyup", e => { const k = TASTE[e.key]; if (k) ein[k] = 0; }); addEventListener("blur", halt);
  document.addEventListener("visibilitychange", () => { if (document.hidden) halt(); });
  [["tl", "l"], ["tr", "r"], ["ts", "u"]].forEach(([id, k]) => { const b = $(id); b.addEventListener("pointerdown", e => { e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch (x) { } b.classList.add("an"); druck(k); }); ["pointerup", "pointercancel", "lostpointercapture"].forEach(n => b.addEventListener(n, () => { b.classList.remove("an"); ein[k] = 0; })); });
  addEventListener("pointerdown", e => { if (e.pointerType !== "mouse" && !beruehrt) { beruehrt = true; tastenZeigen(); groesse(); } }, true); addEventListener("contextmenu", e => { if (beruehrt) e.preventDefault(); }); addEventListener("resize", groesse);
  $("auftrag").onclick = () => { if (!offen) auftrag(false); }; $("pause").onclick = () => { if (!offen) pause(); };
  $("ton").onclick = e => { ton = !ton; e.currentTarget.textContent = "Ton: " + (ton ? "an" : "aus"); e.currentTarget.setAttribute("aria-pressed", ton); e.currentTarget.blur(); klang("gut"); };
  const pause = () => tafel("Pause", [absatz(steuerung()), el("div", { class: "reihe" }, knopf("Weiterspielen", zu, true), knopf("Level neu starten", () => { const x = S.nr; zu(); neu(x); }), knopf("Zur Übersicht", startseite))], true);

  // ---------- Übersicht ----------
  function vorschau(i) {
    const v = el("canvas", { width: 480, height: 270, "aria-hidden": "true" }), q = v.getContext("2d"); q.scale(.72, .72); MB.hintergrund(q, THEMEN[i], 260, 667, 375, 300, 1); MB.boden(q, THEMEN[i], -5, i ? 680 : 380, 300, 400); q.translate(0, -140);
    if (i === 0) { MB.kasten(q, 380, G, 200, 18, 4, MB.GELB); MB.karte(q, { ...karte({ art: "linie", typ: "strecke", punkte: 2, winkel: -12, namen: "AB", links: true }, [330, 400]) }, 0); } if (i === 1) MB.burg(q, [[3, 1, 3], [2, 1, 2], [1, 0, 1]], 270, G, .85); if (i === 2) MB.tor(q, 400, G, 0); if (i === 3) MB.kessel(q, 400, G, 1, false); if (i === 4) MB.baron(q, { x: 470, y: G }, 1.4);
    MB.mika(q, { x: 130, y: G - 46, w: 28, h: 46, dir: 1, boden: true, vx: 0, schwert: i === 4 }, 0); return v;
  }
  function startseite() {
    zu(); S = null; $("leiste").hidden = $("frage").hidden = $("tasten").hidden = $("meldung").hidden = true; const o = $("start"); o.hidden = false;
    const k = [5, 6].map(n => el("button", { type: "button", class: "knopf", "aria-pressed": stand.k === n, onclick: () => { stand.k = n; sichern(); startseite(); } }, "Klasse " + n));
    o.replaceChildren(el("div", { class: "in" }, el("a", { class: "heim", href: "spiele.html" }, "‹ Spiele"), el("h1", {}, "Baron Murks"), absatz("Eine verrückte Rechenmaschine bringt alle Zahlen durcheinander. Lauf, spring und rechne dich bis zu ihr durch."), el("div", { class: "stufen", role: "group", "aria-label": "Klasse wählen" }, k),
      el("ol", { class: "level" }, NAMEN.map((n, i) => { const s = stand.sterne[stand.k + "-" + i] || 0; return el("li", {}, el("button", { type: "button", onclick: () => neu(i) }, vorschau(i), el("span", {}, el("b", {}, `${i + 1}. ${n}`), Array.isArray(INFO[i]) ? INFO[i][stand.k - 5] : INFO[i], el("em", { role: "img", "aria-label": s + " von 3 Sternen" }, "★".repeat(s) + "☆".repeat(3 - s))))); })), el("p", { class: "steuer" }, "Tastatur: Pfeiltasten und Leertaste. Tablet und Tafel: Knöpfe auf dem Bildschirm.")));
  }
  startseite(); requestAnimationFrame(takt);
  return { neu, schritt, bild, zu, ein, druck, station, PLAN, G, get S() { return S; }, get offen() { return offen; } };
})();
