// Baron Murks: alle Aufgaben (Klasse 5 und 6), ohne Zeichnung und ohne Spielsteuerung.
// Schreibweise in Texten: {3/4} = Bruch, 2{1/4} = gemischte Zahl
"use strict";
const MA = (() => {
  const zi = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const aus = l => l[zi(0, l.length - 1)];
  const misch = l => { l = [...l]; for (let i = l.length - 1; i > 0; i--) { const j = zi(0, i); [l[i], l[j]] = [l[j], l[i]]; } return l; };
  const ggt = (a, b) => b ? ggt(b, a % b) : a;
  const tsd = n => String(n).replace(/\B(?=(\d{3})+$)/g, "\u202f");
  const komma = n => String(Math.round(n * 1000) / 1000).replace(".", ",");
  const bruch = (z, n) => { const g = ggt(z, n); z /= g; n /= g; if (n === 1) return String(z); const w = Math.floor(z / n); return (w || "") + `{${z % n}/${n}}`; };

  // ---------- Level 1: Strecke, Strahl, Gerade ----------
  const LINIE = {
    strecke: "Das ist eine Strecke: Sie hat zwei Endpunkte.",
    strahl: "Das ist ein Strahl: Er hat einen Anfangspunkt, aber keinen Endpunkt.",
    gerade: "Das ist eine Gerade: Sie hat keinen Anfangspunkt und keinen Endpunkt."
  };
  function linien() {
    const w = misch([-22, -14, -7, 0, 8, 15, 23, -18, 12]), b = misch(["AB", "CD", "EF", "GH", "KL", "MN", "PQ", "RS", "TU"]);
    // Auf Strahl und Gerade nie zwei Punkte: Dazwischen läge eine Strecke, die Karte wäre nicht eindeutig
    return misch([["strecke", 2], ["strecke", 2], ["strecke", 2], ["strecke", 2], ["strecke", 2], ["strahl", 1], ["strahl", 1], ["gerade", 0], ["gerade", 1]])
      .map(([typ, punkte], i) => ({ typ, punkte, winkel: w[i], namen: b[i], links: Math.random() < .5, gut: typ === "strecke", hinweis: LINIE[typ] }));
  }
  const teilmengen = l => Array.from({ length: 2 ** l.length }, (_, m) => l.filter((_, i) => m >> i & 1));
  const summe = l => l.reduce((a, b) => a + b, 0);
  function bretter(k) {   // Längen in cm; Schluchtbreite = drei Bretter, höchstens zwei Lösungen
    for (;;) {
      const cm = k === 5 ? misch([200, 300, 400, 500, 600, 700, 800, 900]).slice(0, 5) : misch([50, 75, 125, 150, 175, 225, 250, 275, 325, 350]).slice(0, 5);
      const ziel = summe(cm.slice(0, 3)), l = teilmengen(cm).filter(t => summe(t) === ziel);
      if (l.length > 2 || l.some(t => t.length < 2)) continue;   // ein einzelnes Brett darf nicht reichen
      const form = k === 5 ? [c => c / 100 + " m", c => c / 100 + " m", c => c / 10 + " dm", c => c + " cm", c => c / 100 + " m"]
        : [c => bruch(c, 100) + " m", c => komma(c / 100) + " m", c => bruch(c, 100) + " m", c => c + " cm", c => komma(c / 100) + " m"];
      return { ziel, zielText: k === 5 ? ziel / 100 + " m" : komma(ziel / 100) + " m", bretter: misch(cm.map((c, i) => ({ cm: c, text: form[i](c) }))) };
    }
  }

  // ---------- Level 2: Würfelnetze und Würfelburg ----------
  // Zeilen eines Netzes, x = Quadrat
  const NETZE_JA = [" x  /xxxx/ x  ", "x   /xxxx/x   ", " x  /xxxx/x   ", "  x /xxxx/x   ", "x   /xxxx/   x", " x  /xxxx/  x ", "xxx  /  xxx", "xx  / xxx/ x  ", "xx  / xxx/  x ", "xx  / xxx/   x", "xx  / xx /  xx"];
  const NETZE_NEIN = ["xxx/xxx", "xxxxxx", "xx  /xxxx", " xx /xxxx", "x  x/xxxx", "xxxxx/x    ", "xxxxx/  x  ", "xx / xx/ xx", "x x/xxx/x  "];
  const felder = n => n.split("/").flatMap((z, y) => [...z].flatMap((c, x) => c === "x" ? [[x, y]] : []));
  function istNetz(n) {   // faltet das Netz: Ein Würfel rollt über die Quadrate, jede Seite muss genau einmal unten liegen
    const F = felder(n), da = new Set(F.map(String)), gesehen = new Map(), unten = new Set();
    const roll = { "1,0": ([u, o, w, e, n, s]) => [e, w, u, o, n, s], "-1,0": ([u, o, w, e, n, s]) => [w, e, o, u, n, s], "0,1": ([u, o, w, e, n, s]) => [s, n, w, e, u, o], "0,-1": ([u, o, w, e, n, s]) => [n, s, w, e, o, u] };
    const st = [[F[0], [0, 1, 2, 3, 4, 5]]];
    while (st.length) { const [p, l] = st.pop(); if (gesehen.has(String(p))) continue; gesehen.set(String(p), 1); unten.add(l[0]); for (const r in roll) { const [dx, dy] = r.split(",").map(Number), q = [p[0] + dx, p[1] + dy]; if (da.has(String(q))) st.push([q, roll[r](l)]); } }
    return F.length === 6 && gesehen.size === 6 && unten.size === 6;
  }
  const netze = () => misch([...misch(NETZE_JA).slice(0, 4), ...misch(NETZE_NEIN).slice(0, 4)]).map(n => ({ netz: n, felder: felder(n), gut: istNetz(n), hinweis: istNetz(n) ? "Daraus lässt sich ein Würfel falten." : "Hier landen beim Falten zwei Quadrate auf derselben Stelle. Dafür bleibt eine Seite offen." }));
  // Höhen h[r][c], Reihe 0 = hinten, Reihe 2 = vorne; hinten nie niedriger als vorne, damit alles sichtbar bleibt
  function burg(k) {
    for (;;) {
      const sp = [0, 1, 2].map(() => { const a = zi(1, 3), b = zi(0, a), c = zi(0, b); return [a, b, c]; });
      const h = [0, 1, 2].map(r => sp.map(s => s[r])), n = summe(h.flat()), v = vorn(h), s = rechts(h);
      if (n < 9 || n > 15 || Math.max(...v) < 3 || new Set(v).size < 2 || s[0] === 0) continue;
      const kante = aus([2, 3]);
      return { h, n, vorn: v, rechts: s, kante,
        passt: g => k === 5 ? String(g) === String(h) : String(vorn(g)) === String(v) && String(rechts(g)) === String(s),
        frage: g => { const m = summe(g.flat()); return k === 5
          ? { text: "Aus der Burg soll ein großer Würfel aus 3\u00a0·\u00a03\u00a0·\u00a03 kleinen Würfeln werden. Wie viele kleine Würfel fehlen noch?", einheit: "Würfel", l: 27 - m, tipp: `Der große Würfel braucht 3 · 3 · 3 = 27 kleine Würfel. Zähle, wie viele schon da sind, und ergänze bis 27.` }
          : { text: `Jeder kleine Würfel ist ${kante} dm lang, ${kante} dm breit und ${kante} dm hoch. Wie groß ist das Volumen deiner Burg?`, einheit: "dm³", l: m * kante ** 3, tipp: `Ein kleiner Würfel hat das Volumen ${kante} · ${kante} · ${kante} = ${kante ** 3} dm³. Zähle deine Würfel und multipliziere.` }; } };
    }
  }
  const vorn = h => [0, 1, 2].map(c => Math.max(h[0][c], h[1][c], h[2][c]));
  const rechts = h => [2, 1, 0].map(r => Math.max(...h[r]));   // von rechts gesehen liegt „vorne“ links

  // ---------- Level 3: Zahlenschloss, jeder Hinweis ergibt eine Ziffer ----------
  const HINWEIS5 = [
    () => { const b = zi(3, 9), c = zi(3, 9), l = zi(1, 9); return [`${b * c + l} − ${b} · ${c}`, l, "Punkt vor Strich: Rechne zuerst die Malaufgabe."]; },
    () => { const h = zi(1, 8), n = zi(1, 9) * 1000 + h * 100 + zi(5, 9) * 10 + zi(0, 9); return [`Runde ${tsd(n)} auf Hunderter. Welche Ziffer steht dann an der Hunderterstelle?`, h + 1, "Schau auf die Zehnerstelle: Bei 5, 6, 7, 8, 9 wird aufgerundet."]; },
    () => { const l = zi(3, 9), b = zi(4, 9); return [`▢ · ${b} = ${l * b}`, l, `Rechne umgekehrt: ${l * b} : ${b}.`]; },
    () => { const l = zi(2, 8), a = l + zi(1, 6); return [`Ein Rechteck ist ${a} cm lang. Sein Umfang ist ${2 * (a + l)} cm. Wie viele Zentimeter ist es breit?`, l, `Länge und Breite zusammen sind der halbe Umfang: ${a + l} cm.`]; },
    () => { const l = zi(2, 9), c = zi(3, 8), b = zi(6, 25); return [`(${l * c + b} − ${b}) : ${c}`, l, "Rechne zuerst die Klammer aus."]; },
    () => { const [f, l] = aus([["ein Quadrat", 4], ["ein Rechteck, das kein Quadrat ist,", 2], ["ein gleichseitiges Dreieck", 3], ["ein regelmäßiges Sechseck", 6]]); return [`Wie viele Symmetrieachsen hat ${f}?`.replace(",?", "?"), l, "Stell dir vor, du faltest die Figur. Wie oft liegen beide Hälften genau aufeinander?"]; }];
  const HINWEIS6 = [
    () => { for (;;) { const l = zi(3, 9), a = zi(2, 5), b = zi(2, 7); if (a < b && ggt(a, b) === 1) return [`Wie heißt der größte gemeinsame Teiler von ${a * l} und ${b * l}?`, l, `Suche die größte Zahl, durch die ${a * l} und ${b * l} teilbar sind.`]; } },
    () => { for (;;) { const n = zi(3, 5), z = zi(1, n - 1), f = zi(2, 4); if (z * f < 10 && ggt(z, n) === 1) return [`{${z}/${n}} = {▢/${n * f}}`, z * f, `Der Nenner wurde mit ${f} multipliziert. Mach das auch mit dem Zähler.`]; } },
    () => { for (;;) { const n = zi(3, 9), z = zi(2, n - 1), f = zi(3, 6); if (ggt(z, n) === 1) return [`{${z * f}/${n * f}} = {${z}/▢}`, n, `Der Zähler wurde durch ${f} geteilt. Mach das auch mit dem Nenner.`]; } },
    () => { const l = zi(3, 9), a = zi(11, l * 10 - 11); if (a % 10 === 0) return [`${komma((a + 3) / 10)} + ${komma((l * 10 - a - 3) / 10)}`, l, "Rechne Zehntel zu Zehnteln und Ganze zu Ganzen."]; return [`${komma(a / 10)} + ${komma((l * 10 - a) / 10)}`, l, "Rechne Zehntel zu Zehnteln und Ganze zu Ganzen."]; },
    () => { for (;;) { const a = zi(1, 9), b = zi(1, 9), r = (a + b) % 9; if (r) return [`Welche Ziffer gehört in die Lücke, damit die Zahl ${a} ▢ ${b} durch 9 teilbar ist?`, 9 - r, "Die Quersumme muss durch 9 teilbar sein."]; } },
    () => { for (;;) { const n = zi(3, 6), z = zi(2, n - 1), t = zi(1, 4); if (z * t < 10 && ggt(z, n) === 1) return [`{${z}/${n}} von ${n * t}`, z * t, `Teile ${n * t} zuerst durch ${n}. Nimm das Ergebnis mal ${z}.`]; } }];
  const schloss = k => { for (;;) { const h = misch(k === 5 ? HINWEIS5 : HINWEIS6).slice(0, 4).map(f => f()); if (new Set(h.map(x => x[1])).size === 4) return h.map(([text, l, tipp], i) => ({ name: "ABCD"[i], text, l, tipp })); } };

  // ---------- Level 4: Hexenküche. Mengen in Bechern, intern als ganze Anteile von 1/D (Kl. 5: Achtel, Kl. 6: Zwölftel) ----------
  const BRAU = {
    5: { D: 8, start: [[1, 8], [1, 4], [1, 2]], mengen: [[1, 2], [1, 4], [3, 4], [1, 8], [3, 8]], stuecke: [2, 4, 8] },
    6: { D: 12, start: [[1, 6], [1, 4], [1, 3]], mengen: [[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [1, 6]], stuecke: [2, 3, 4, 6, 12], weg: [[1, 4], [1, 6], [1, 3]] }
  };
  function trank(k) {
    const R = BRAU[k], D = R.D, w = ([z, n]) => z * D / n, br = ([z, n]) => `{${z}/${n}}`;
    for (;;) {
      const namen = ["Butter", ...misch(["Krötenschleim", "Sternenstaub", "Mondmilch", "Kürbismus", "Nesselsaft"]).slice(0, 3)], m = misch(R.mengen).slice(0, 4), start = aus(R.start);
      const schritte = m.map((q, i) => ({ art: 1, name: namen[i], menge: q, wert: w(q), text: `Füge ${br(q)} Becher ${namen[i]} hinzu.` }));
      if (R.weg) { const q = aus(R.weg); schritte.splice(2, 0, { art: -1, menge: q, wert: w(q), text: `Ein Klecks schlürft ${br(q)} Becher weg.` }); }
      let s = w(start), ok = true; for (const q of schritte) { q.vor = s; s += q.art * q.wert; q.l = s; if (s < 1 || s > 2 * D) ok = false; q.tipp = `Schreibe beide Brüche mit dem Nenner ${D}: {${q.vor}/${D}} ${q.art > 0 ? "+" : "−"} {${q.wert}/${D}}. Nur die Zähler werden ${q.art > 0 ? "addiert" : "subtrahiert"}.`; }
      if (!ok) continue;
      const zutaten = m.map((q, i) => {
        const [z, n] = q, f = n * 2 <= D && (k === 6 || Math.random() < .5) ? 2 : 1, gut = [[z * f, n * f]], v = p => p[0] / p[1];
        for (const p of misch([[n - z, n], [z + 1, n], [z - 1, n], [z, n + 1], [z, n * 2]])) if (gut.length < 3 && v(p) > 0 && v(p) < 1 && !gut.some(x => Math.abs(v(x) - v(p)) < 1e-9)) gut.push(p);
        return { name: namen[i], menge: q, l: `${br(q)} Becher`, pakete: misch(gut.map((p, j) => ({ teile: p, text: `${br(q)} Becher`, gut: !j, hinweis: `Auf diesem Paket sind ${p[0]} von ${p[1]} gleichen Teilen gefärbt, also ${br(p)}. Das Rezept braucht ${br(q)}.` }))) };
      });
      return { D, start: w(start), startText: br(start), schritte, zutaten, stuecke: R.stuecke };
    }
  }

  // ---------- Level 5: schnelle Aufgaben mit drei Antworten (die erste ist richtig) ----------
  const DUELL5 = [
    () => { const a = zi(4, 9), b = zi(6, 9); return [`${a} · ${b}`, [a * b, a * b + a, a * b - b], `${a} · ${b} = ${a * b}`]; },
    () => { const a = zi(4, 9), b = zi(4, 9); return [`${a * b} : ${a}`, [b, b + 1, b - 1], `${b} · ${a} = ${a * b}`]; },
    () => { const a = zi(3, 9), b = zi(3, 9), c = zi(3, 9); return [`${a} + ${b} · ${c}`, [a + b * c, (a + b) * c, a + b * c + 10], `Punkt vor Strich: ${b} · ${c} = ${b * c}, dann + ${a}.`]; },
    () => { const x = zi(12, 88) * 10 + zi(1, 9); return [`1000 − ${x}`, [1000 - x, 1100 - x, 1010 - x], `${x} + ${1000 - x} = 1000`]; },
    () => { const a = zi(5, 9), b = zi(2, 4); return [`Rechteck: ${a} cm lang, ${b} cm breit. Flächeninhalt?`, [a * b + " cm²", 2 * (a + b) + " cm²", a + b + " cm²"], `Länge mal Breite: ${a} · ${b} = ${a * b}`]; },
    () => { const a = zi(5, 9), b = zi(2, 4); return [`Rechteck: ${a} cm lang, ${b} cm breit. Umfang?`, [2 * (a + b) + " cm", a * b + " cm", a + b + " cm"], `Alle vier Seiten: ${a} + ${b} + ${a} + ${b} = ${2 * (a + b)}`]; },
    () => { const a = zi(2, 9); return [`${a} km = ▢ m`, [tsd(a * 1000), tsd(a * 100), tsd(a * 10000)], "1 km = 1000 m"]; },
    () => { const z = zi(12, 97), e = zi(5, 9); return [`Runde ${z * 10 + e} auf Zehner.`, [z * 10 + 10, z * 10, z * 10 + 20], `Die Einerziffer ist ${e}: aufrunden.`]; },
    () => { const a = zi(2, 9), b = zi(3, 9); return [`${a * 10} · ${b * 10}`, [tsd(a * b * 100), tsd(a * b * 10), tsd(a * b * 1000)], `${a} · ${b} = ${a * b}, dann zwei Nullen anhängen.`]; }];
  const DUELL6 = [
    () => { const n = aus([5, 7, 9]), a = zi(1, n - 3), b = zi(1, n - 1 - a); return [`{${a}/${n}} + {${b}/${n}}`, [`{${a + b}/${n}}`, `{${a + b}/${2 * n}}`, `{${a + b + 1}/${n}}`], "Zähler plus Zähler, der Nenner bleibt."]; },
    () => { const [a, b, c, d] = aus([[1, 2, 1, 4], [1, 2, 1, 3], [1, 3, 1, 6], [1, 4, 3, 8], [2, 3, 1, 6], [1, 5, 3, 10]]), h = b * d / ggt(b, d), z = a * h / b + c * h / d; return [`{${a}/${b}} + {${c}/${d}}`, [bruch(z, h), `{${a + c}/${b + d}}`, `{${a + c}/${h}}`], `Gemeinsamer Nenner ${h}: {${a * h / b}/${h}} + {${c * h / d}/${h}}`]; },
    () => { const [a, b, c, d] = aus([[1, 2, 3, 4], [2, 3, 1, 5], [3, 4, 1, 5], [2, 5, 2, 3], [1, 3, 2, 5]]); return [`{${a}/${b}} · {${c}/${d}}`, [`{${a * c}/${b * d}}`, `{${a + c}/${b + d}}`, `{${a * d}/${b * c}}`], "Zähler mal Zähler, Nenner mal Nenner."]; },
    () => { const a = zi(2, 4), b = zi(2, 4); return [`0,${a} · 0,${b}`, [komma(a * b / 100), komma(a * b / 10), komma(a * b / 1000)], "Eine Stelle nach dem Komma mal eine Stelle ergibt zwei Stellen nach dem Komma."]; },
    () => { const [b, d, x, y] = aus([["1/2", "0,5", "1,2", "0,2"], ["1/4", "0,25", "0,4", "1,4"], ["3/4", "0,75", "3,4", "0,34"], ["1/5", "0,2", "0,5", "1,5"], ["3/10", "0,3", "3,1", "0,03"]]); return [`{${b}} als Dezimalzahl`, [d, x, y], `{${b}} = ${d}`]; },
    () => { const [b, d, x, y] = aus([["1/2", "50 %", "20 %", "12 %"], ["1/4", "25 %", "40 %", "14 %"], ["3/4", "75 %", "34 %", "70 %"], ["1/5", "20 %", "50 %", "15 %"], ["1/10", "10 %", "1 %", "100 %"]]); return [`{${b}} in Prozent`, [d, x, y], `{${b}} = ${d}`]; },
    () => { const [n, z] = aus([[4, 3], [5, 2], [5, 3], [3, 2], [6, 5]]), t = zi(3, 8); return [`{${z}/${n}} von ${n * t}`, [z * t, t, z * t + n], `${n * t} : ${n} = ${t}, dann mal ${z}.`]; },
    () => { const w = aus([zi(20, 80), zi(100, 170), zi(190, 340)]), a = x => x < 90 ? "spitz" : x < 180 ? "stumpf" : "überstumpf"; return [`Ein Winkel ist ${w}° groß. Er ist …`, [a(w), ...["spitz", "stumpf", "überstumpf"].filter(x => x !== a(w))], "Spitz: kleiner als 90°. Stumpf: zwischen 90° und 180°. Überstumpf: größer als 180°."]; },
    () => { const n = aus([[1, 2, 3, 8], [3, 4, 5, 8], [2, 3, 1, 6], [3, 5, 3, 10]]); return ["Welcher Bruch ist am größten?", [`{${n[0]}/${n[1]}}`, `{${n[2]}/${n[3]}}`, `{1/${n[3] * 2}}`], `{${n[0]}/${n[1]}} = {${n[0] * n[3] / n[1] % 1 ? n[0] * n[3] : n[0] * n[3] / n[1]}/${n[0] * n[3] / n[1] % 1 ? n[1] * n[3] : n[3]}}`]; }];
  function duell(k, letzte) {
    const l = k === 5 ? DUELL5 : DUELL6; let i; do i = zi(0, l.length - 1); while ((letzte || []).includes(i));
    for (;;) { const [frage, o, weg] = l[i](), t = o.map(String); if (new Set(t).size === 3) return { i, frage, richtig: t[0], weg, karten: misch(t.map((text, j) => ({ text, gut: !j, hinweis: weg }))) }; }
  }
  const schwerter = () => misch(["strecke", "strahl", "gerade"].map((typ, i) => ({ typ, punkte: { strecke: 2, strahl: 1, gerade: 0 }[typ], winkel: [-10, 6, 12][i], namen: ["AB", "CD", "EF"][i], links: true, gut: typ === "strahl", hinweis: LINIE[typ] })));
  return { linien, bretter, netze, istNetz, NETZE_JA, NETZE_NEIN, burg, vorn, rechts, schloss, trank, bruch, duell, schwerter, DUELL5, DUELL6, teilmengen, summe, misch, zi };
})();
