// Spiegelkabinett auf dem Jahrmarkt. o = {offen: gelöste Räume, fertig, karte}
function spiegelBild(o) {
  const n = o.offen || 0; let birnen = "", rad = "", spiegel = "";
  for (let k = 0; k <= 22; k++) { const w = Math.PI * (1 - k / 22), x = 370 + 270 * Math.cos(w), y = 262 - 128 * Math.sin(w); birnen += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="6" fill="${k % 2 ? "#ffcf5c" : "#fff0c2"}"/>`; }
  for (let k = 0; k < 12; k++) { const w = k * Math.PI / 6, x = 610 + 118 * Math.cos(w), y = 150 + 118 * Math.sin(w); rad += `<path d="M610 150L${x.toFixed(1)} ${y.toFixed(1)}" stroke="#57456d" stroke-width="3"/><path d="M${(x - 9).toFixed(1)} ${(y + 3).toFixed(1)}h18l-3 13h-12z" fill="#6d5787"/>`; }
  [[128, 0], [246, 1], [494, 2], [612, 3]].forEach(([x, i]) => {
    const h = i < n;
    spiegel += `<g><path d="M${x - 45} 560V372a45 50 0 0 1 90 0V560z" fill="#b88a35"/><path d="M${x - 35} 550V374a35 40 0 0 1 70 0V550z" fill="${h ? "#dff3ff" : "#3b4d63"}"/><path d="M${x - 24} 520L${x + 20} 400M${x - 6} 535L${x + 26} 446" stroke="${h ? "#fff" : "#5d748e"}" stroke-width="6" stroke-linecap="round"/>${h ? `<path d="M${x - 14} 468l10 13 20-27" fill="none" stroke="#1f8a4c" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>` : ""}</g>`;
  });
  return `<svg viewBox="${o.karte ? "0 40 740 560" : "0 0 740 700"}" ${o.karte ? 'preserveAspectRatio="xMidYMid slice"' : ""} role="img" aria-label="Ein altes Spiegelkabinett auf einem nächtlichen Jahrmarkt.">
  <defs><linearGradient id="spH" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#140c1d"/><stop offset="1" stop-color="#4a3060"/></linearGradient><linearGradient id="spW" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8d2f4c"/><stop offset="1" stop-color="#5a1d33"/></linearGradient><radialGradient id="spL"><stop offset="0" stop-color="#ffcf5c" stop-opacity=".55"/><stop offset="1" stop-color="#ffcf5c" stop-opacity="0"/></radialGradient></defs>
  <rect width="740" height="700" fill="url(#spH)"/><g fill="#f0eaf4"><circle cx="70" cy="60" r="1.5"/><circle cx="180" cy="100" r="1"/><circle cx="300" cy="50" r="1.3"/><circle cx="430" cy="80" r="1"/><circle cx="40" cy="190" r="1.2"/></g>
  <path d="M560 420L610 150L660 420" fill="none" stroke="#57456d" stroke-width="9"/><circle cx="610" cy="150" r="118" fill="none" stroke="#57456d" stroke-width="7"/>${rad}
  <path d="M70 262a300 158 0 0 1 600 0z" fill="#b88a35"/><path d="M96 262a274 134 0 0 1 548 0z" fill="#3a1a44"/>${birnen}
  <text x="370" y="214" text-anchor="middle" font-family="Georgia,serif" font-weight="700" font-size="43" fill="#ffe7b0" textLength="370">Spiegelkabinett</text>
  <path d="M56 262h628v46H56z" fill="#c99a3f"/><path d="M56 300h628v8H56z" fill="#8a6420"/><path d="M66 308h608v282H66z" fill="url(#spW)"/>
  <path d="M187 308v282M305 308v282M435 308v282M553 308v282" stroke="#b88a35" stroke-width="7"/>
  <ellipse cx="370" cy="450" rx="190" ry="190" fill="url(#spL)" opacity="${n > 3 ? 1 : .35}"/>${spiegel}
  <path d="M312 590V396a58 62 0 0 1 116 0V590z" fill="#c99a3f"/><path d="M324 590V398a46 50 0 0 1 92 0V590z" fill="${o.fertig ? "#fff0c2" : "#1a1224"}"/>${o.fertig ? '<path d="M324 590V398a46 50 0 0 1 26-45L346 598z" fill="#6b4a1c"/>' : '<path d="M370 350V590" stroke="#c99a3f" stroke-width="4"/><circle cx="360" cy="478" r="5" fill="#ffcf5c"/><circle cx="380" cy="478" r="5" fill="#ffcf5c"/>'}
  <path d="M0 590h740v110H0z" fill="#241a30"/><path d="M290 590h160l22 26H268z" fill="#7a5a86"/><path d="M268 616h204l22 28H246z" fill="#624671"/>${o.fertig ? '<path d="M328 590h84l70 110H258z" fill="#ffcf5c" opacity=".28"/>' : ""}
  </svg>`;
}
