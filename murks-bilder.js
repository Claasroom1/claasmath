// Baron Murks: alle Zeichnungen (Canvas). Eigene Figuren, keine fremden Bilder.
"use strict";
const MB = (() => {
  const T = "#16324a", GELB = "#ffd35c", ROT = "#cf3b30", PAPIER = "#fbfaf5";
  const SCHRIFT = '"Segoe UI",system-ui,sans-serif';
  const form = (c, p, f, s = T, w = 3) => { c.beginPath(); p.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); if (f) { c.fillStyle = f; c.fill(); } if (s) { c.strokeStyle = s; c.lineWidth = w; c.lineJoin = "round"; c.stroke(); } };
  const kasten = (c, x, y, b, h, r, f, s = T, w = 3) => { c.beginPath(); c.roundRect(x, y, b, h, r); if (f) { c.fillStyle = f; c.fill(); } if (s) { c.strokeStyle = s; c.lineWidth = w; c.stroke(); } };
  const kreis = (c, x, y, r, f, s = T, w = 3) => { c.beginPath(); c.arc(x, y, r, 0, 7); if (f) { c.fillStyle = f; c.fill(); } if (s) { c.strokeStyle = s; c.lineWidth = w; c.stroke(); } };
  const zug = (c, p, s = T, w = 3) => { c.beginPath(); p.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.strokeStyle = s; c.lineWidth = w; c.lineCap = c.lineJoin = "round"; c.stroke(); };

  // Text mit Brüchen {3/4}, mittig um x; wird bei Bedarf kleiner, bis er in "breit" passt
  function text(c, t, x, y, g = 22, farbe = T, breit = 1e9) {
    const teile = String(t).split(/(\{[^}]+\})/).filter(Boolean).map(s => s[0] === "{" ? s.slice(1, -1).split("/") : s);
    const setz = (g, k = 1) => c.font = `700 ${g * k}px ${SCHRIFT}`, mass = g => teile.map(s => { if (Array.isArray(s)) { setz(g, .8); return Math.max(...s.map(q => c.measureText(q).width)) + 8; } setz(g); return c.measureText(s).width; });
    let b = mass(g), ges = b.reduce((a, q) => a + q, 0); if (ges > breit) { g *= breit / ges; b = mass(g); ges = b.reduce((a, q) => a + q, 0); }
    c.fillStyle = farbe; c.textAlign = "center"; c.textBaseline = "middle"; let p = x - ges / 2;
    teile.forEach((s, i) => { const m = p + b[i] / 2; if (Array.isArray(s)) { setz(g, .8); c.fillText(s[0], m, y - g * .47); c.fillText(s[1], m, y + g * .53); c.fillRect(p + 2, y - 1, b[i] - 4, 2.4); } else { setz(g); c.fillText(s, m, y + 1); } p += b[i]; });
  }

  // Linie auf einer Karte (Mitte 0|0): die Linie läuft dort aus dem Blatt, wo sie nicht endet
  function linie(c, d, w = 120, h = 72) {
    c.save(); c.beginPath(); c.rect(-w / 2, -h / 2, w, h); c.clip();
    c.strokeStyle = "#c6dbe8"; c.lineWidth = 1; c.beginPath(); for (let x = -w / 2; x <= w / 2; x += 12) { c.moveTo(x, -h / 2); c.lineTo(x, h / 2); } for (let y = -h / 2; y <= h / 2; y += 12) { c.moveTo(-w / 2, y); c.lineTo(w / 2, y); } c.stroke();
    const a = d.winkel * Math.PI / 180, r = 33, cx = Math.cos(a), sy = Math.sin(a), P = s => [s * cx, s * sy], weit = 200, li = d.links ? 1 : -1;
    const von = d.typ === "gerade" ? -weit : -r * li, bis = d.typ === "strecke" ? r * li : weit * li;
    zug(c, [P(von), P(bis)], T, 3.5);
    const punkt = (s, n) => { const [x, y] = P(s); zug(c, [[x - sy * 7, y + cx * 7], [x + sy * 7, y - cx * 7]], ROT, 3.5); c.font = `700 15px ${SCHRIFT}`; c.fillStyle = T; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(n, x + sy * 17, y - cx * 17); };
    if (d.punkte > 0) punkt(-r * li, d.namen[0]); if (d.punkte > 1) punkt((d.typ === "strecke" ? r : r * .45) * li, d.namen[1]);
    c.restore();
  }
  function netz(c, f) { const X = f.map(q => q[0]), Y = f.map(q => q[1]), x0 = Math.min(...X), y0 = Math.min(...Y), b = Math.max(...X) - x0 + 1, h = Math.max(...Y) - y0 + 1, q = Math.min(19, 62 / h, 108 / b); f.forEach(([x, y]) => kasten(c, (x - x0 - b / 2) * q, (y - y0 - h / 2) * q, q, q, 0, "#ffe7a3", T, 2)); }

  function karte(c, k, t) {
    const s = k.erscheint < 1 ? Math.max(.01, k.erscheint) : 1; c.save(); c.translate(k.x, k.y + Math.sin(t * 2 + k.x) * 3); c.scale(s, s); if (k.bereit > 0) c.globalAlpha = .55;
    kasten(c, -k.w / 2 + 3, -k.h / 2 + 5, k.w, k.h, 10, "#16324a30", null); kasten(c, -k.w / 2, -k.h / 2, k.w, k.h, 10, k.fertig ? "#d9efdf" : k.aktiv ? "#fff3c4" : "#fff"); if (k.aktiv) { kasten(c, -k.w / 2 - 5, -k.h / 2 - 5, k.w + 10, k.h + 10, 14, null, GELB, 6); }
    if (k.art === "linie") linie(c, k, k.w - 6, k.h - 6); else if (k.art === "netz") netz(c, k.felder);
    else if (k.art === "hinweis") { if (k.fertig) { zug(c, [[-14, 0], [-4, 11], [16, -12]], "#2c7a4b", 6); } else { kasten(c, -15, -4, 30, 24, 5, GELB); c.beginPath(); c.arc(0, -5, 10, Math.PI, 0); c.strokeStyle = T; c.lineWidth = 4; c.stroke(); text(c, "?", 0, 8, 18); } text(c, k.name, -k.w / 2 + 15, -k.h / 2 + 15, 17); }
    else if (k.art === "paket") { text(c, k.name, 0, -19, 15, "#48637a", k.w - 12); const [z, n] = k.teile, b = 100 / n; for (let i = 0; i < n; i++) kasten(c, -50 + i * b, -5, b, 28, 0, i < z ? "#e08a3c" : "#fff", T, 2); }
    else text(c, k.text, 0, 0, 27, T, k.w - 16);
    c.restore();
  }

  // Hauptfigur Mika (Mitte unten = 0|0)
  function mika(c, p, t) {
    c.save(); c.translate(p.x + p.w / 2, p.y + p.h); c.scale(p.dir, 1); const luft = !p.boden, lauf = Math.abs(p.vx) > 20 && !luft, g = lauf ? Math.sin(t * 17) : 0, hub = lauf ? Math.abs(Math.cos(t * 17)) * 2 : 0;
    const bein = (x, a) => { c.save(); c.translate(x, -15); c.rotate(a); zug(c, [[0, 0], [0, 11]], T, 7); zug(c, [[0, 12], [4, 12]], ROT, 7); c.restore(); };
    bein(-4, luft ? .7 : g * .8); bein(5, luft ? -.5 : -g * .8); c.translate(0, -hub);
    kasten(c, -17, -34, 10, 17, 4, "#5aa06f", T, 2.5);                                   // Rucksack
    kasten(c, -10, -35, 21, 22, 7, GELB, T, 2.5);                                        // Pulli
    c.save(); c.translate(1, -29); c.rotate(p.schwert ? -1.25 : luft ? -2 : g * .9); zug(c, [[0, 0], [0, 12]], T, 8); zug(c, [[0, 0], [0, 11]], GELB, 4.5); kreis(c, 0, 13, 3.4, "#e9b48c", T, 2); c.restore();
    zug(c, [[-9, -34], [-19, -33 + g * 3], [-25, -29 - g * 3]], ROT, 5);                  // Tuch
    kreis(c, 1, -43, 11, "#e9b48c", T, 2.5); form(c, [[-11, -43], [-11, -52], [-4, -58], [6, -57], [13, -50], [6, -49], [-3, -50], [-7, -43]], "#5b3a24", T, 2.5);
    kreis(c, 6, -43, 1.8, T, null); zug(c, [[3, -38.5], [6, -36.8], [9, -39]], T, 1.8); c.restore();
    if (p.schwert) schwert(c, p);
  }
  // Strahlenschwert: ein Geodreieck-Griff mit Anfangspunkt, daraus läuft eine Linie
  function schwert(c, p) {
    const x = p.x + p.w / 2 + p.dir * 15, y = p.y + p.h - 34; c.save(); c.translate(x, y);
    const s = p.dir; if (!p.zielt) { zug(c, [[0, 0], [s * 34, -19]], GELB, 9); zug(c, [[0, 0], [s * 34, -19]], T, 3.5); [40, 48, 56].forEach(q => zug(c, [[s * q, -q * .56], [s * (q + 3), -(q + 3) * .56]], T, 3.5)); } zug(c, [[-4 * s, -8], [4 * s, 8]], T, 3.5);
    form(c, [[-9, 6], [9, 6], [0, -5]], "#bfe3ee", T, 2); kreis(c, 0, 0, 3.4, ROT, T, 1.5); c.restore();
  }
  function klecks(c, f, t) {
    c.save(); c.translate(f.x + f.w / 2, f.y + f.h); if (f.platt) c.scale(1.3, .25); const w = Math.sin(t * 8 + f.x) * 2;
    c.beginPath(); c.moveTo(-19, 0); c.bezierCurveTo(-25, -14 - w, -15, -30 + w, -4, -27); c.bezierCurveTo(3, -36 - w, 20, -27, 18, -13); c.bezierCurveTo(26, -8, 22, 0, 18, 0); c.closePath(); c.fillStyle = "#5a4a86"; c.fill(); c.strokeStyle = T; c.lineWidth = 3; c.stroke();
    kreis(c, -6, -17, 4.5, "#fff", T, 2); kreis(c, 8, -17, 4.5, "#fff", T, 2); kreis(c, -6 + f.dir, -16, 1.8, T, null); kreis(c, 8 + f.dir, -16, 1.8, T, null); text(c, "≠", 1, -7, 15, "#fff"); c.restore();
  }
  const zahnrad = (c, x, y, r, w, f) => { const p = []; for (let i = 0; i < 32; i++) { const a = w + i * Math.PI / 16, q = i % 4 < 2 ? r : r * .8; p.push([x + Math.cos(a) * q, y + Math.sin(a) * q]); } form(c, p, f, T, 2.5); kreis(c, x, y, r * .3, PAPIER, T, 2.5); };
  // Baron Murks: eine alte Rechenmaschine mit Kurbel und Papierstreifen-Schnurrbart (Mitte unten = x|y)
  function baron(c, b, t) {
    c.save(); c.translate(b.x + (b.wackel > 0 ? Math.sin(t * 70) * 6 : 0), b.y + Math.sin(t * 2.4) * 3); if (b.kaputt) { c.rotate(Math.min(.5, b.kaputt * .4)); c.translate(0, b.kaputt * 10); }
    zahnrad(c, -38, -16, 20, t * 1.5, "#b9c6cf"); zahnrad(c, 38, -16, 20, -t * 1.5, "#b9c6cf");
    zug(c, [[66, -86], [90, -86 + Math.sin(t * 4) * 26]], T, 7); kreis(c, 91, -86 + Math.sin(t * 4) * 26, 9, ROT);
    form(c, [[-68, -26], [68, -26], [58, -142], [-58, -142]], "#b0763f"); form(c, [[-61, -96], [61, -96], [57, -136], [-57, -136]], "#d79b55");
    kreis(c, -27, -116, 15, "#fff6d6"); kreis(c, 27, -116, 15, "#fff6d6"); kreis(c, -31, -114, 5, T, null); kreis(c, 23, -114, 5, T, null); zug(c, [[-45, -137], [-14, -128]], T, 6); zug(c, [[45, -137], [14, -128]], T, 6);
    form(c, [[0, -94], [-20, -99], [-44, -90], [-60, -98], [-54, -80], [-30, -79], [0, -87], [30, -79], [54, -80], [60, -98], [44, -90], [20, -99]], PAPIER, T, 2.5);
    for (let i = 0; i < 4; i++) { kasten(c, -46 + i * 24, -68, 20, 27, 3, PAPIER, T, 2.5); text(c, b.kaputt ? "0" : Math.floor(t * (b.wackel > 0 ? 25 : 3) + i * 3.7) % 10, -36 + i * 24, -54, 18); }
    kasten(c, -44, -149, 88, 9, 3, T, T, 1); kasten(c, -27, -186, 54, 39, 3, "#5a4a86"); c.fillStyle = GELB; c.fillRect(-25, -160, 50, 8); text(c, "≠", 0, -173, 20, "#fff"); c.restore();
  }
  function kugel(c, k, t) { kreis(c, k.x, k.y, k.r, "#5a4a86"); c.save(); c.translate(k.x, k.y); c.rotate(k.x / k.r); text(c, k.z, 0, 0, 18, "#fff"); c.restore(); }
  const muenze = (c, m, t) => { c.save(); c.translate(m.x, m.y + Math.sin(t * 3 + m.x) * 2); c.scale(Math.cos(t * 2.5 + m.x) * .75 || .1, 1); form(c, [[0, -12], [10, 0], [0, 12], [-10, 0]], GELB, T, 2.5); c.restore(); };

  // ---------- Würfelburg im Schrägbild: h[r][c], Reihe 0 hinten ----------
  function burgFlaechen(h, u = 60, d = 34) {
    const F = [], o = (c, r) => [c * u + (2 - r) * d, -(2 - r) * d], boden = (c, r) => { const [x, y] = o(c, r); return [[x, y], [x + u, y], [x + u + d, y - d], [x + d, y - d]]; };
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) F.push({ p: boden(c, r), f: "#e9f0f5", c, r, boden: 1 });
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) for (let e = 0; e < h[r][c]; e++) { const [x, y0] = o(c, r), y = y0 - e * u;
      F.push({ p: [[x + u, y], [x + u + d, y - d], [x + u + d, y - d - u], [x + u, y - u]], f: "#c98f2c", c, r }, { p: [[x, y - u], [x + u, y - u], [x + u + d, y - u - d], [x + d, y - u - d]], f: "#fff0c2", c, r }, { p: [[x, y], [x + u, y], [x + u, y - u], [x, y - u]], f: "#ffd35c", c, r }); }
    return F;
  }
  // Drehbare Burg: Blick aus dem Winkel w (0 = von vorne, 90 = von rechts), schräg von oben. Hintere Türme zuerst.
  function burgDrehen(h, w, u = 60, neig = 38) {
    const a = w * Math.PI / 180, s = Math.sin(a), k = Math.cos(a), sn = Math.sin(neig * Math.PI / 180), cn = Math.cos(neig * Math.PI / 180), F = [];
    const tiefe = (x, y) => -(x - 1.5) * s + (y - 1.5) * k, P = (x, y, z) => [((x - 1.5) * k + (y - 1.5) * s) * u, -(tiefe(x, y) * sn + z * cn) * u];
    const zellen = [0, 1, 2].flatMap(r => [0, 1, 2].map(c => ({ r, c, x: c, y: 2 - r }))).sort((p, q) => tiefe(q.x + .5, q.y + .5) - tiefe(p.x + .5, p.y + .5));
    const flaeche = (x, y, z) => [P(x, y, z), P(x + 1, y, z), P(x + 1, y + 1, z), P(x, y + 1, z)];
    for (const { r, c, x, y } of zellen) F.push({ p: flaeche(x, y, 0), f: "#e9f0f5", c, r, boden: 1 });
    const seiten = [[0, 0, 1, 0, 0, -1, "#ffd35c"], [1, 0, 1, 1, 1, 0, "#c98f2c"], [1, 1, 0, 1, 0, 1, "#e6b548"], [0, 1, 0, 0, -1, 0, "#b5822f"]].filter(q => -q[4] * s + q[5] * k < -1e-6);
    for (const { r, c, x, y } of zellen) for (let e = 0; e < h[r][c]; e++) { for (const [x0, y0, x1, y1, , , f] of seiten) F.push({ p: [P(x + x0, y + y0, e), P(x + x1, y + y1, e), P(x + x1, y + y1, e + 1), P(x + x0, y + y0, e + 1)], f, c, r }); F.push({ p: flaeche(x, y, e + 1), f: "#fff0c2", c, r, oben: e + 1 === h[r][c] }); }
    return { F, vorne: P(1.5, -.42, 0), hinten: tiefe(1.5, -.42) > 0 };
  }
  const burg = (c, h, x, y, m) => { c.save(); c.translate(x, y); c.scale(m, m); burgFlaechen(h).forEach(f => form(c, f.p, f.boden ? "#cfe3c8" : f.f, T, 3)); c.restore(); };

  // ---------- Hintergründe ----------
  const HIMMEL = { schlucht: ["#cfe4f1", "#fdf0d4"], burg: ["#d8ecdf", "#fbf6dd"], turm: ["#1c2f4c", "#5b6b94"], kueche: ["#2b2746", "#66806c"], baron: ["#3d2f52", "#a56a5c"] };
  const BODEN = { schlucht: ["#e0a868", "#b87642"], burg: ["#8cc48f", "#5a9264"], turm: ["#8793ad", "#5e6985"], kueche: ["#93a97c", "#55694f"], baron: ["#8b6f86", "#5d4a63"] };
  function hintergrund(c, thema, cam, W, H, G, t) {
    const v = c.createLinearGradient(0, 0, 0, H); HIMMEL[thema].forEach((f, i) => v.addColorStop(i, f)); c.fillStyle = v; c.fillRect(0, 0, W, H);
    const wdh = (faktor, abstand, f) => { const s = cam * faktor; for (let i = Math.floor(s / abstand) - 1; i * abstand - s < W + abstand; i++) f(i * abstand - s, Math.abs(i * 7919) % 5, i); };
    c.globalAlpha = thema === "turm" || thema === "baron" || thema === "kueche" ? .07 : .3; c.strokeStyle = thema === "turm" || thema === "baron" || thema === "kueche" ? "#fff" : "#8fb4c9"; c.lineWidth = 1; c.beginPath(); for (let x = -(cam * .15 % 32); x < W; x += 32) { c.moveTo(x, 0); c.lineTo(x, H); } for (let y = G % 32; y < H; y += 32) { c.moveTo(0, y); c.lineTo(W, y); } c.stroke(); c.globalAlpha = 1;
    if (thema === "schlucht") { kreis(c, W * .78, G - 300, 38, GELB, null); wdh(.2, 330, (x, n) => form(c, [[x - 60, G + 110], [x + 130, G - 170 - n * 22], [x + 330, G + 110]], "#e7c9a0", null)); wdh(.42, 270, (x, n) => { form(c, [[x, G + 110], [x + 110, G - 60 - n * 20], [x + 250, G + 110]], "#d6a873", null); zug(c, [[x + 110, G - 60 - n * 20], [x + 90, G + 110]], "#c08f58", 2); }); }
    if (thema === "burg") { wdh(.12, 420, (x, n) => { c.fillStyle = "#ffffffb0"; [0, 34, 68].forEach((d, i) => { c.beginPath(); c.arc(x + d, 120 + n * 24 - (i % 2) * 14, 28, 0, 7); c.fill(); }); }); wdh(.3, 380, (x, n) => { c.beginPath(); c.arc(x + 160, G + 180, 240 + n * 12, Math.PI, 0); c.fillStyle = "#a9d3a8"; c.fill(); }); wdh(.5, 190, (x, n) => { zug(c, [[x + 60, G + 30], [x + 60, G - 30 - n * 6]], "#6b5138", 7); form(c, [[x + 28, G - 24 - n * 6], [x + 60, G - 104 - n * 8], [x + 92, G - 24 - n * 6]], "#6fae78", null); }); }
    if (thema === "turm") { kreis(c, W * .8, G - 310, 34, "#fff3c4", null); wdh(.05, 90, (x, n, i) => { c.fillStyle = "#ffffffa0"; c.fillRect(x, 50 + (n * 71 + Math.abs(i) * 37) % 230, 3, 3); }); wdh(.3, 300, (x, n) => { const h = 170 + n * 26; c.fillStyle = "#384a70"; c.fillRect(x, G - h, 120, h + 60); form(c, [[x - 12, G - h], [x + 60, G - h - 74], [x + 132, G - h]], "#2d3c5e", null); c.fillStyle = GELB; c.fillRect(x + 48, G - h + 34, 22, 34); }); }
    if (thema === "kueche") { kreis(c, W * .82, G - 330, 30, "#fff3c4", null); wdh(.3, 360, (x, n) => { c.fillStyle = "#7a5640"; c.fillRect(x, G - 150, 290, 12); c.fillRect(x, G - 270, 290, 12); [["#6f9fb0", 34, 34], ["#a8708c", 28, 26], ["#8dab6b", 38, 40], ["#c99a4b", 28, 30]].forEach(([f, b, h], i) => { const flasche = (fx, fy) => { c.fillStyle = f; c.beginPath(); c.arc(fx, fy - b * .45, b * .5, 0, 7); c.fill(); c.fillRect(fx - 6, fy - b - h * .45, 12, h * .5); c.fillStyle = "#d9c7a0"; c.fillRect(fx - 7, fy - b - h * .45 - 7, 14, 8); }; flasche(x + 40 + i * 68, G - 150); flasche(x + 58 + i * 62, G - 270); }); }); }
    if (thema === "baron") { zahnrad(c, W * .2, G - 250, 90, t * .1, "#5d4a6e"); zahnrad(c, W * .43, G - 330, 60, -t * .15, "#6b5570"); zahnrad(c, W * .83, G - 280, 120, t * .08, "#5d4a6e"); }
  }
  function boden(c, thema, a, b, G, H) {
    const [o, u] = BODEN[thema]; c.fillStyle = u; c.fillRect(a, G, b - a, H - G); c.strokeStyle = "#00000022"; c.lineWidth = 2; c.beginPath(); for (let x = Math.ceil(a / 48) * 48; x < b; x += 48) { c.moveTo(x, G + 16); c.lineTo(x, H); } for (let y = G + 64; y < H; y += 48) { c.moveTo(a, y); c.lineTo(b, y); } c.stroke();
    c.fillStyle = o; c.fillRect(a, G, b - a, 16); zug(c, [[a, H], [a, G], [b, G], [b, H]], T, 3);
  }
  const platte = (c, p, thema) => { kasten(c, p.x, p.y, p.w, 18, 6, p.weg ? "#bfe3ee" : BODEN[thema][0]); c.strokeStyle = T; c.lineWidth = 1.5; c.beginPath(); for (let x = p.x + 12, i = 0; x < p.x + p.w - 6; x += 10, i++) { c.moveTo(x, p.y + 1); c.lineTo(x, p.y + (i % 5 ? 6 : 10)); } c.stroke(); };   // Plattformen sind Lineale
  const feder = (c, f) => { const h = f.druck > 0 ? 8 : 22; zug(c, [[f.x - 14, 440], [f.x + 14, 440 - h * .3], [f.x - 14, 440 - h * .6], [f.x + 14, 440 - h]], "#8fa3b0", 4); kasten(c, f.x - 22, 440 - h - 7, 44, 8, 4, ROT); };
  const flagge = (c, x, y) => { zug(c, [[x, y], [x, y - 110]], T, 6); form(c, [[x + 2, y - 108], [x + 62, y - 90], [x + 2, y - 70]], ROT); kreis(c, x, y - 112, 6, GELB); };
  const schild = (c, x, y, t) => { zug(c, [[x, y], [x, y - 40]], T, 6); kasten(c, x - 62, y - 78, 124, 40, 8, PAPIER); text(c, t, 0 + x, y - 58, 18, T, 112); };
  // Kessel mit Hexe Bruchhilde (runde Brille, orange Zöpfe, geflickter Hut mit Bruchstrich)
  function kessel(c, x, y, t, fertig) {
    c.save(); c.translate(x + 92, y + Math.sin(t * 2) * 1.5); form(c, [[-30, 0], [30, 0], [17, -62], [-17, -62]], "#6d4f8f"); form(c, [[-9, -16], [6, -16], [6, -31], [-9, -31]], "#93a97c", T, 2);
    zug(c, [[-15, -52], [-46, -58 + Math.sin(t * 3) * 6]], T, 9); zug(c, [[-15, -52], [-45, -58 + Math.sin(t * 3) * 6]], "#6d4f8f", 5); zug(c, [[-52, -92], [-42, -46 + Math.sin(t * 3) * 6]], "#7a5640", 5);
    [-1, 1].forEach(s => { zug(c, [[s * 15, -74], [s * 20, -56], [s * 18, -36]], T, 11); zug(c, [[s * 15, -74], [s * 20, -56], [s * 18, -36]], "#e08a3c", 6.5); kreis(c, s * 18, -38, 4.5, ROT, T, 2); }); kreis(c, 0, -78, 19, "#f0c9a0"); kreis(c, -8, -79, 6.5, "#fff", T, 2.5); kreis(c, 8, -79, 6.5, "#fff", T, 2.5); kreis(c, -9, -78, 2.2, T, null); kreis(c, 7, -78, 2.2, T, null); c.beginPath(); c.arc(0, -71, 6, .3, 2.8); c.strokeStyle = T; c.lineWidth = 2.5; c.stroke();
    form(c, [[-36, -91], [36, -91], [20, -99], [13, -130], [28, -143], [2, -140], [-19, -99]], "#3f5c4c"); text(c, "{1/2}", 0, -112, 14, "#fff"); c.restore();
    for (let i = 0; i < 3; i++) form(c, [[x - 40 + i * 26, y], [x - 28 + i * 26, y - 20 - Math.sin(t * 7 + i * 2) * 5], [x - 14 + i * 26, y]], i % 2 ? GELB : "#e08a3c", T, 2);
    c.beginPath(); c.moveTo(x - 46, y - 74); c.bezierCurveTo(x - 74, y - 10, x + 74, y - 10, x + 46, y - 74); c.closePath(); c.fillStyle = "#3d4a55"; c.fill(); c.strokeStyle = T; c.lineWidth = 3; c.stroke(); c.beginPath(); c.ellipse(x, y - 74, 50, 11, 0, 0, 7); c.fillStyle = fertig ? GELB : "#8fd07a"; c.fill(); c.stroke();
    for (let i = 0; i < 4; i++) { const q = (t * .5 + i / 4) % 1; c.globalAlpha = 1 - q; kreis(c, x - 28 + i * 18, y - 80 - q * 60, 5 + q * 6, fertig ? "#ffe9a8" : "#b9ecaa", T, 1.5); } c.globalAlpha = 1;
  }
  function tor(c, x, y, offen) { kasten(c, x - 8, y - 230, 96, 230, [40, 40, 0, 0], "#5e6985"); if (offen > 0) kasten(c, x + 6, y - 200, 68, 200, [30, 30, 0, 0], "#0f2130"); if (offen < 1) { const b = 68 * (1 - offen); kasten(c, x + 6, y - 200, b, 200, [30, 0, 0, 0], "#a8703f"); if (b > 40) { kreis(c, x + b / 2 + 6, y - 90, 15, GELB); text(c, "0–9", x + b / 2 + 6, y - 90, 11); } } }
  // Titelbild für Startseite und Spieleseite
  function plakat(v) {
    v.width = 1280; v.height = 600; const c = v.getContext("2d"); c.scale(1.25, 1.25); hintergrund(c, "baron", 0, 1024, 480, 400, 1); boden(c, "baron", -5, 1030, 400, 480);
    platte(c, { x: 330, y: 300, w: 170 }, "baron"); karte(c, { x: 415, y: 165, w: 130, h: 76, art: "text", text: "{1/2} + {1/4}", aktiv: true }, 0); muenze(c, { x: 560, y: 250 }, 0); muenze(c, { x: 610, y: 225 }, 0);
    c.save(); c.translate(0, 400); c.scale(1.9, 1.9); mika(c, { x: 70, y: -46, w: 28, h: 46, dir: 1, boden: true, vx: 0, schwert: true }, 0); c.restore(); klecks(c, { x: 600, y: 372, w: 36, h: 28, dir: -1 }, 0);
    c.save(); c.translate(830, 400); c.scale(1.5, 1.5); baron(c, { x: 0, y: 0 }, 1.4); c.restore(); return v;
  }
  return { form, kasten, kreis, zug, text, linie, karte, mika, klecks, baron, kugel, muenze, burgFlaechen, burgDrehen, burg, hintergrund, boden, platte, feder, flagge, schild, kessel, plakat, tor, zahnrad, T, GELB, ROT };
})();
