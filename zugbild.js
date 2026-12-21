// Dampfzug bei Nacht im verschneiten Gebirge. o = {offen: gelöste Stationen, fertig, karte}
function zugBild(o) {
  const n = o.offen || 0, r = zufall(12); let sterne = "", schnee = "", schwellen = "", signale = "", niete = "";
  for (let i = 0; i < 34; i++) sterne += `<circle cx="${(r() * 740).toFixed()}" cy="${(r() * 210).toFixed()}" r="${(1 + r() * 1.3).toFixed(1)}" fill="#dfe9ff"/>`;
  for (let i = 0; i < 70; i++) schnee += `<circle cx="${(r() * 740).toFixed()}" cy="${(r() * 700).toFixed()}" r="${(1.5 + r() * 2.5).toFixed(1)}" fill="#fff" opacity="${(.35 + r() * .5).toFixed(2)}"/>`;
  for (let x = -10; x < 750; x += 34) schwellen += `<path d="M${x} 586h20v9h-20z" fill="#4a382c"/>`;
  for (let x = 262; x < 520; x += 16) niete += `<circle cx="${x}" cy="396" r="1.8" fill="#59666f"/><circle cx="${x}" cy="478" r="1.8" fill="#59666f"/>`;
  for (let i = 0; i < 4; i++) { const an = i < n, y = 268 + i * 44; signale += `<circle cx="664" cy="${y}" r="27" fill="${an ? "#3fd07a" : "#e0483c"}" opacity=".22"/><circle cx="664" cy="${y}" r="14" fill="${an ? "#5ff09a" : "#e8584a"}" stroke="#0c1116" stroke-width="4"/>`; }
  const rad = (x, y, R) => { let s = ""; for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6; s += `M${x} ${y}L${(x + Math.cos(a) * R).toFixed(1)} ${(y + Math.sin(a) * R).toFixed(1)}`; } return `<circle cx="${x}" cy="${y}" r="${R}" fill="#12181d" stroke="#a3302a" stroke-width="${R / 6}"/><path d="${s}" stroke="#a3302a" stroke-width="${R / 13}"/><circle cx="${x}" cy="${y}" r="${R + 3}" fill="none" stroke="#78858d" stroke-width="4"/><circle cx="${x}" cy="${y}" r="${R / 5}" fill="#78858d"/>`; };
  const fenster = x => `<rect x="${x}" y="368" width="42" height="56" rx="4" fill="#ffd784" stroke="#c7a25a" stroke-width="4"/><path d="M${x} 388h42" stroke="#c7a25a" stroke-width="3"/>`;
  const wolke = (x, y, s, a) => `<path transform="translate(${x} ${y}) scale(${s})" opacity="${a}" d="M-46 18C-70 14-66-16-42-16C-38-42-4-46 6-26C26-42 54-24 46-4C68 0 62 24 40 22C20 34-24 34-46 18Z" fill="#c9d3dd"/>`;
  return `<svg viewBox="${o.karte ? "80 150 640 480" : "0 0 740 700"}" ${o.karte ? 'preserveAspectRatio="xMidYMid slice"' : ""} role="img" aria-label="Ein Dampfzug steht nachts vor einem Signal im Schnee.">
  <defs><linearGradient id="zHim" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0b1430"/><stop offset="1" stop-color="#3a4d7c"/></linearGradient><linearGradient id="zKes" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a343c"/><stop offset=".22" stop-color="#6b7a85"/><stop offset=".5" stop-color="#28323a"/><stop offset="1" stop-color="#0e1418"/></linearGradient><linearGradient id="zLicht" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ffe9a8" stop-opacity=".85"/><stop offset="1" stop-color="#ffe9a8" stop-opacity="0"/></linearGradient></defs>
  <rect width="740" height="700" fill="url(#zHim)"/>${sterne}<circle cx="150" cy="215" r="34" fill="#f3efd8"/><circle cx="141" cy="207" r="6" fill="#ddd8bd"/><circle cx="160" cy="225" r="8" fill="#ddd8bd"/>
  <path d="M0 470L120 300L200 390L330 210L450 380L540 280L740 470V600H0Z" fill="#26365c"/><path d="M330 210L374 272L350 264L334 292L312 268L292 276ZM120 300L153 337L132 334L118 352L98 332ZM540 280L578 316L554 314L540 332L510 318Z" fill="#dfe8f5"/>
  <path d="M0 500Q180 440 380 490T740 470V700H0Z" fill="#9fb1cd"/>
  <path d="M0 560H740V700H0Z" fill="#dbe5f1"/><path d="M0 566Q190 552 380 566T740 562V588H0Z" fill="#c3d1e3"/>${schwellen}<path d="M0 583H740" stroke="#6d7a84" stroke-width="7"/><path d="M0 580H740" stroke="#c4ced5" stroke-width="2"/>
  <path d="M0 700V622Q160 596 330 624T740 612V700Z" fill="#f1f6fb"/>
  <path d="M664 230V583" stroke="#1d262d" stroke-width="12"/><path d="M646 583h36" stroke="#1d262d" stroke-width="10"/><rect x="638" y="240" width="52" height="188" rx="16" fill="#151c22" stroke="#3a464f" stroke-width="4"/><path d="M638 244q26 -22 52 0z" fill="#fff"/>${signale}
  <g><path d="M-20 340H142V528H-20Z" fill="#6d1f28"/><path d="M-20 440H142" stroke="#d3a94f" stroke-width="4"/><path d="M-20 340q80 -24 166 0v8h-166z" fill="#e9f0f8"/>${fenster(16)}${fenster(80)}<path d="M-20 528H150" stroke="#12181d" stroke-width="12"/>${rad(30, 556, 22)}${rad(98, 556, 22)}</g>
  <path d="M142 532H166" stroke="#12181d" stroke-width="9"/>
  <path d="M166 344H262V520H166Z" fill="#1c252c"/><path d="M154 344q56 -26 120 0v9h-120z" fill="#e9f0f8"/><rect x="190" y="372" width="48" height="50" rx="5" fill="#ffd784" stroke="#c7a25a" stroke-width="4"/>
  <path d="M258 388H520V486H258Z" fill="url(#zKes)"/><path d="M516 382h34q12 55 0 110h-34z" fill="#202a31"/><path d="M552 392q14 45 0 90z" fill="#3b4850"/>${niete}<path d="M318 386V488M392 386V488M462 386V488" stroke="#c79b45" stroke-width="5"/>
  <path d="M508 388V330h-8l-7 -22h52l-7 22h-8V388z" fill="#1a2228"/><path d="M491 306h56" stroke="#c79b45" stroke-width="6"/><path d="M340 388v-20q22 -28 44 0v20z" fill="#c79b45"/><path d="M420 388v-14q17 -20 34 0v14z" fill="#28323a"/><path d="M262 384q120 -10 78 0M384 384h36M454 384h52" stroke="#f1f6fb" stroke-width="7" stroke-linecap="round" fill="none"/>
  <path d="M166 500H566V524H166Z" fill="#161d23"/><path d="M166 522H574" stroke="#a3302a" stroke-width="8"/>
  ${rad(236, 540, 38)}${rad(326, 540, 38)}${rad(416, 540, 38)}${rad(500, 556, 21)}${rad(548, 556, 21)}
  <path d="M236 554H416" stroke="#b9c4cb" stroke-width="9" stroke-linecap="round"/><path d="M326 554L500 516" stroke="#9aa7af" stroke-width="7" stroke-linecap="round"/><path d="M482 496h64v34h-64z" fill="#28323a" stroke="#0e1418" stroke-width="3"/>
  <path d="M572 500h12v46h-12z" fill="#a3302a"/><path d="M584 508h14M598 498v20" stroke="#78858d" stroke-width="7"/><path d="M566 552l34 28h-46z" fill="#28323a"/>
  <circle cx="548" cy="372" r="15" fill="${o.fertig ? "#fff3c4" : "#ffe08a"}" stroke="#c79b45" stroke-width="5"/>${o.fertig ? `<path d="M556 366L740 300V470L556 380Z" fill="url(#zLicht)"/>` : ""}
  ${o.fertig ? wolke(500, 270, .8, .95) + wolke(430, 226, 1.15, .85) + wolke(320, 180, 1.5, .65) + wolke(180, 132, 1.7, .4) : wolke(516, 284, .45, .6)}
  ${schnee}</svg>`;
}
