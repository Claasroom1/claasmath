// Spielrahmen für Escape-Rooms: Start, Übersicht, vier Schlösser, letztes Rätsel, Hilfen, Uhr, Weiterspielen.
// raumStarten({merk,titel,intro:[…],ort,bild(o),stationen:[[Name,Auftrag]…5],sprueche:[5],ziel:[4 Prüfzahlen] oder je Stufe {1:[…],2:[…],3:[…]} (besser: Codes lassen sich nicht aus einer anderen Stufe abschreiben),raeume:[5 Funktionen],tipps:{1:[[..],..],2:..,3:..},zeitText,ende:{titel,text}})
"use strict";
let S = null, sicht = "start", R = null;
const feld = document.getElementById("feld"), STERNE = n => "★".repeat(n);
const uhr = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
const neuS = (stufe, zeit) => ({ stufe, zeit, stock: 0, codes: [], beginn: 0, tipps: [0, 0, 0, 0, 0], ende: 0 });
const sichern = () => { try { localStorage.setItem(R.merk, JSON.stringify(S)); } catch (e) { } };
const nachOben = () => scrollTo(0, 0);

function raumStarten(raum) {
  R = raum; S = neuS(2, 45);
  document.body.prepend(el("div", { id: "kopf", hidden: true }, el("a", { class: "heim", href: "escape-rooms.html" }, "‹ Alle Räume"), el("h1", {}, R.titel + " ", el("span", { id: "sterne" })), el("div", { id: "codes", "aria-label": "Gefundene Codes" }), el("span", { id: "zeit" }),
    el("button", { id: "bHilfe", onclick: () => { const l = R.tipps[S.stufe][S.stock]; if (S.tipps[S.stock] < l.length) S.tipps[S.stock]++; sichern(); hilfe(); $("hilfe").scrollIntoView({ block: "nearest" }); } }, "Hilfe"),
    el("button", { id: "bTurm", onclick: () => uebersicht() }, "Übersicht"),
    document.documentElement.requestFullscreen ? el("button", { onclick: () => document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen().catch(() => { }) }, "Vollbild") : null));
  setInterval(zeitZeigen, 1000); start();
}
function kopf() {
  $("kopf").hidden = sicht === "start"; $("sterne").textContent = STERNE(S.stufe);
  $("codes").replaceChildren(...[0, 1, 2, 3].map(i => el("span", { class: S.codes[i] ? "da" : "" }, S.codes[i] || "– –")));
  $("bHilfe").hidden = sicht !== "raum"; $("bTurm").hidden = sicht === "uebersicht" || sicht === "ende"; zeitZeigen();
}
function zeitZeigen() {
  if (sicht === "start") return; const s = ((S.ende || Date.now()) - S.beginn) / 1000;
  $("zeit").textContent = !S.zeit ? "" : S.zeit * 60 - s > 0 ? uhr(S.zeit * 60 - s) : R.zeitText;
}
function hilfe() {
  const l = R.tipps[S.stufe][S.stock], n = S.tipps[S.stock], h = $("hilfe"); if (!h) return;
  h.hidden = !n; h.replaceChildren(...l.slice(0, n).map((t, i) => el("p", {}, el("b", {}, `Hilfe ${i + 1}: `), ...text(t)))); $("bHilfe").disabled = n >= l.length;
}
function start() {
  sicht = "start"; let alt = null; try { alt = JSON.parse(localStorage.getItem(R.merk)); } catch (e) { }
  const wahl = (titel, liste, k) => {
    const d = el("div");
    for (const [w, l, z] of liste) d.append(el("button", { "aria-pressed": String(S[k] === w), onclick: e => { S[k] = w; for (const b of d.children) b.setAttribute("aria-pressed", "false"); e.currentTarget.setAttribute("aria-pressed", "true"); } }, l, z ? el("small", {}, z) : null));
    return el("fieldset", { class: "wahl" }, el("legend", {}, titel), d);
  };
  feld.replaceChildren(el("div", { class: "zwei" }, svg(R.bild({ offen: 0 })), el("div", { class: "erz" }, el("a", { class: "heim", href: "escape-rooms.html" }, "‹ Alle Räume"), el("h2", {}, R.titel), ...R.intro.map(t => el("p", {}, t)),
    wahl("Wie schwer?", [[1, "★", "leichter"], [2, "★★", "mittel"], [3, "★★★", "knifflig"]], "stufe"), wahl("Wie viel Zeit?", [[30, "30 Minuten"], [45, "45 Minuten"], [0, "ohne Uhr"]], "zeit"),
    el("div", { class: "fuss" }, el("button", { class: "haupt", onclick: () => { S = neuS(S.stufe, S.zeit); S.beginn = Date.now(); sichern(); uebersicht(); } }, "Los geht’s"),
      alt && alt.beginn && !alt.ende ? el("button", { onclick: () => { S = alt; uebersicht(); } }, `Weiterspielen (${STERNE(alt.stufe)}, ${R.ort} ${alt.stock + 1})`) : null))));
  kopf();
}
function uebersicht() {
  sicht = "uebersicht"; const l = el("ol", { class: "stock", style: "flex-direction:column" });
  R.stationen.forEach(([t], i) => l.append(el("li", {}, el("button", { class: i < S.stock ? "auf" : i === S.stock ? "jetzt" : "", disabled: i !== S.stock, onclick: () => raum() },
    el("span", {}, `${R.ort} ${i + 1}: ${t}`), el("span", {}, i < S.stock ? `offen, Code ${S.codes[i]}` : i === S.stock ? "hier geht es weiter" : "verschlossen")))));
  feld.replaceChildren(el("div", { class: "zwei" }, svg(R.bild({ offen: S.stock })), el("div", { class: "erz" }, el("h2", {}, R.titel), el("p", {}, R.sprueche[S.stock]), l, el("button", { class: "haupt", onclick: raum }, "Weiter zu: " + R.stationen[S.stock][0]))));
  kopf(); nachOben();
}
function raum() {
  sicht = "raum"; const i = S.stock;
  feld.replaceChildren(el("div", { class: "raumkopf" }, el("h2", {}, R.stationen[i][0]), el("p", {}, R.stationen[i][1])), R.raeume[i](), el("div", { id: "hilfe", hidden: true })); hilfe(); kopf(); nachOben();
}
function ende() {
  S.ende = Date.now(); sichern(); sicht = "ende"; const s = (S.ende - S.beginn) / 1000, t = S.tipps.reduce((a, b) => a + b, 0);
  feld.replaceChildren(el("div", { class: "zwei" }, svg(R.bild({ offen: 5, fertig: true })), el("div", { class: "erz" }, el("h2", {}, R.ende.titel), el("p", {}, R.ende.text),
    el("p", {}, el("b", {}, `Eure Zeit: ${uhr(s)} Minuten. `), t ? `Benutzte Hilfen: ${t}.` : "Ihr habt keine Hilfe gebraucht."),
    el("div", { class: "fuss" }, S.stufe < 3 ? el("button", { class: "haupt", onclick: () => { S.stufe++; start(); } }, "Schwerer spielen: " + STERNE(S.stufe + 1)) : null, el("button", { onclick: start }, "Zum Anfang"), el("a", { href: "escape-rooms.html" }, "Alle Escape-Rooms")))));
  kopf(); nachOben();
}
// Bausteine für Rätsel
const seite = (i, ...k) => el("section", { class: "seite " + "ab"[i] }, el("h3", {}, "Seite " + "AB"[i]), ...k);
const zu = () => schloss((Array.isArray(R.ziel) ? R.ziel : R.ziel[S.stufe])[S.stock], c => { S.codes[S.stock] = c; S.stock++; sichern(); uebersicht(); });
const doppelt = f => el("div", { class: "raetsel" }, f(0), f(1), zu());
const mischen = (l, r) => { l = [...l]; for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; };
function tippbar(e, name, f) {
  e.classList.add("tippbar"); e.setAttribute("role", "button"); e.setAttribute("tabindex", "0"); e.setAttribute("aria-label", name);
  e.onclick = f; e.onkeydown = v => { if (v.key === "Enter" || v.key === " ") { v.preventDefault(); f(); } };
}
// Letztes Rätsel: Ergebnisse auf einer Tafel suchen, jedes gehört zu einem Buchstaben. felder [[Text mit {Bruch}, Buchstabe]…]
function codewort(o) {
  let akt = 0, falsch = 0; const ges = o.plan.map(() => null), t = el("div", { class: "tafel" }), sp = el("div", { class: "spur" }), melde = el("p", { role: "status" });
  const zeig = () => { sp.replaceChildren(...o.plan.map((x, k) => el("button", { "aria-pressed": String(k === akt), onclick: () => { akt = k; zeig(); } }, el("span", {}, `${k + 1}. `, ...text(x)), el("i", {}, ges[k] || "?")))); for (const b of t.children) b.classList.toggle("gewaehlt", ges.includes(b.dataset.b)); };
  for (const [x, b] of o.felder) t.append(el("button", { "data-b": b, onclick: () => { ges[akt] = b; const f = ges.indexOf(null); if (f >= 0) akt = f; melde.textContent = ""; zeig(); } }, el("span", {}, ...text(x)), el("b", {}, b))); zeig();
  const los = el("button", { class: "haupt", onclick: () => {
    if (ges.includes(null)) { melde.textContent = "Es fehlen noch Buchstaben."; return; } if (pruef(ges.join("")) === o.wort) { ende(); return; }
    los.disabled = true; let n = Math.min(40, 5 * 2 ** falsch++); const tick = () => { if (!los.isConnected) return; if (n) { melde.textContent = `${o.nein} ${n--} s.`; setTimeout(tick, 1000); } else { los.disabled = false; melde.textContent = "Rechnet noch einmal nach."; } }; tick();
  } }, o.knopf);
  return el("div", { class: "fahrt" }, t, el("div", {}, sp, melde, el("div", { class: "fuss" }, los)));
}
