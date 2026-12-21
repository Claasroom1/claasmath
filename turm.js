// Leuchtturm bei Nacht. o = {karte, offen: Zahl der gelösten Stockwerke, licht: true/false}
function turmBild(o) {
  const X = y => (y - 150) * .155;                       // Turm wird nach unten breiter
  const li = y => 322 - X(y), re = y => 418 + X(y);
  const teil = (o2, u, f) => `<path d="M${li(o2)} ${o2}L${re(o2)} ${o2}L${re(u)} ${u}L${li(u)} ${u}Z" fill="${f}"/>`;
  const offen = o.offen || 0, fY = [556, 470, 384, 298, 224];
  let fenster = "";
  fY.slice(0, 4).forEach((y, i) => {
    const hell = i < offen;
    fenster += `<g>${hell ? `<ellipse cx="370" cy="${y - 20}" rx="42" ry="46" fill="url(#schein)"/>` : ""}<path d="M357 ${y}v-34a13 14 0 0 1 26 0v34z" fill="${hell ? "#ffd98a" : "#0b161d"}" stroke="#5d6c72" stroke-width="3"/><path d="M370 ${y - 47}v47M357 ${y - 22}h26" stroke="${hell ? "#a97b2c" : "#33444c"}" stroke-width="2"/><path d="M352 ${y + 2}h36" stroke="#9aa6a8" stroke-width="4"/></g>`;
  });
  let gelaender = ""; for (let x = 296; x <= 444; x += 12.33) gelaender += `<path d="M${x} 124v25" stroke="#7d8d93" stroke-width="2"/>`;
  let wellen = ""; const z = [[40, 610, 90], [170, 622, 60], [520, 612, 110], [640, 632, 80], [90, 648, 120], [560, 660, 130], [330, 668, 90], [20, 682, 80]];
  for (const [x, y, l] of z) wellen += `<path d="M${x} ${y}q${l / 4} -5 ${l / 2} 0t${l / 2} 0" fill="none" stroke="#3f6577" stroke-width="2"/>`;
  const licht = o.licht;
  return `<svg viewBox="${o.karte ? "0 0 740 640" : "0 0 740 700"}" ${o.karte ? 'preserveAspectRatio="xMidYMin slice"' : ""} role="img" aria-label="${licht ? "Der Leuchtturm leuchtet weit über das Meer." : "Ein dunkler Leuchtturm auf einem Felsen im Nebel."}">
  <defs>
    <linearGradient id="himmel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0a141c"/><stop offset="1" stop-color="#27485a"/></linearGradient>
    <linearGradient id="rund" x1="0" x2="1"><stop offset="0" stop-color="#000" stop-opacity=".5"/><stop offset=".3" stop-color="#fff" stop-opacity=".1"/><stop offset="1" stop-color="#000" stop-opacity=".66"/></linearGradient>
    <linearGradient id="strahlL" x1="1" x2="0"><stop offset="0" stop-color="#fff0c2" stop-opacity=".95"/><stop offset="1" stop-color="#ffd98a" stop-opacity="0"/></linearGradient>
    <linearGradient id="strahlR" x1="0" x2="1"><stop offset="0" stop-color="#fff0c2" stop-opacity=".95"/><stop offset="1" stop-color="#ffd98a" stop-opacity="0"/></linearGradient>
    <radialGradient id="schein"><stop offset="0" stop-color="#ffc857" stop-opacity=".55"/><stop offset="1" stop-color="#ffc857" stop-opacity="0"/></radialGradient>
    <filter id="weich" x="-30%" y="-80%" width="160%" height="260%"><feGaussianBlur stdDeviation="24"/></filter>
  </defs>
  <rect width="740" height="700" fill="url(#himmel)"/>
  <g fill="#dfe9ea"><circle cx="80" cy="70" r="1.4"/><circle cx="190" cy="120" r="1"/><circle cx="560" cy="60" r="1.5"/><circle cx="660" cy="150" r="1.1"/><circle cx="240" cy="40" r="1.1"/><circle cx="490" cy="140" r="1"/></g>
  <rect y="596" width="740" height="104" fill="#17313e"/>${wellen}
  <g class="faehre" transform="translate(${licht ? 52 : 30} 0)"><path d="M0 578h118l-9 22H12z" fill="#22323a"/><path d="M0 578h118l-2 5H2z" fill="#d6dcdc"/><path d="M18 558h80v20H18zM30 543h48v15H30z" fill="#a9b6b9"/><path d="M60 526h14v17H60z" fill="#a8483c"/><g fill="#ffd98a"><path d="M25 564h7v6h-7zM38 564h7v6h-7zM51 564h7v6h-7zM64 564h7v6h-7zM77 564h7v6h-7zM36 548h6v5h-6zM48 548h6v5h-6z"/></g></g>
  <path d="M196 640l22-34 34-10 20-26 52 6 40-10 58 4 34 12 30 6 26 34 40 8 26 24 34 14 22 32H150l12-34z" fill="#2c3a40"/>
  <path d="M196 640l22-34 34-10 14 26-24 34-38 10zM272 570l52 6-20 34-38 12zM456 580l30 6 26 34-44 4-22-22zM552 628l26 24v46h-60l8-40z" fill="#3d4d53"/>
  <path d="M324 576l40-10 58 4 34 12-10 20-60 12-62-4zM242 656l24-34 38-12 40 24-30 34zM386 614l60-12 22 22-30 36-54 2z" fill="#344349"/>
  <g>${teil(150, 236, "#a8483c")}${teil(236, 322, "#d9d5c8")}${teil(322, 408, "#a8483c")}${teil(408, 494, "#d9d5c8")}${teil(494, 582, "#a8483c")}<path d="M${li(150)} 150L${re(150)} 150L${re(582)} 582L${li(582)} 582Z" fill="url(#rund)"/></g>
  ${fenster}
  <path d="M308 150h124l8 14H300z" fill="#49595f"/><path d="M290 146h160v6H290z" fill="#6b7b81"/>${gelaender}<path d="M294 124h152M294 136h152" stroke="#8b9a9f" stroke-width="3"/>
  ${licht ? '<g class="strahl"><path d="M344 96L-40 20V200L344 112Z" fill="url(#strahlL)"/><path d="M396 96L780 20V200L396 112Z" fill="url(#strahlR)"/></g><circle cx="370" cy="103" r="120" fill="url(#schein)"/>' : ""}
  <path d="M338 76h64v70h-64z" fill="${licht ? "#fff0c2" : "#182b35"}"/><path d="M338 76h64v70h-64zM354 76v70M370 76v70M386 76v70M338 99h64M338 123h64" fill="none" stroke="#5d6c72" stroke-width="3"/>
  <path d="M360 90h20v28h-20z" fill="${licht ? "#fff" : "#4a6470"}"/>
  <path d="M328 76h84q-6-34-42-42q-36 8-42 42z" fill="#8a3b31"/><path d="M328 76h84q-1-8-5-16h-74q-4 8-5 16z" fill="#6d2c25"/><circle cx="370" cy="30" r="7" fill="#8a3b31"/><path d="M370 24V6" stroke="#8b9a9f" stroke-width="2"/>
  <g class="nebel" fill="#b9cdd2" filter="url(#weich)" opacity="${licht ? .12 : .5}"><ellipse cx="150" cy="575" rx="230" ry="26"/><ellipse cx="610" cy="540" rx="210" ry="30"/><ellipse cx="370" cy="650" rx="380" ry="24"/><ellipse cx="640" cy="330" rx="150" ry="20" opacity=".5"/><ellipse cx="90" cy="380" rx="150" ry="20" opacity=".5"/></g>
  </svg>`;
}
