// Raumstation aus Würfelmodulen über der Erde. o = {offen, fertig, karte}
function kubusBild(o) {
  const n = o.offen || 0, r = zufall(31); let sterne = "", mod = "";
  for (let i = 0; i < 90; i++) sterne += `<circle cx="${(r() * 740).toFixed()}" cy="${(r() * 700).toFixed()}" r="${(.6 + r() * 1.5).toFixed(1)}" fill="#fff" opacity="${(.4 + r() * .6).toFixed(2)}"/>`;
  const s = 74, P = (x, y, z) => [370 + (x - y) * s * .866, 330 + (x + y) * s * .5 - z * s], poly = (l, f) => `<path d="M${l.map(p => p.map(v => v.toFixed(1)).join(" ")).join("L")}Z" fill="${f}" stroke="#1b2530" stroke-width="3" stroke-linejoin="round"/>`;
  const flaeche = (a, u, v) => (p, q) => [a[0] + u[0] * p + v[0] * q, a[1] + u[1] * p + v[1] * q];
  const wuerfel = (x, y, z, i) => {
    const an = i !== null && i < n, L = P(x, y + 1, z + 1), M = P(x + 1, y + 1, z + 1), R = P(x + 1, y, z + 1), Lu = P(x, y + 1, z), Mu = P(x + 1, y + 1, z), Ru = P(x + 1, y, z);
    const li = flaeche(L, [M[0] - L[0], M[1] - L[1]], [Lu[0] - L[0], Lu[1] - L[1]]), re = flaeche(M, [R[0] - M[0], R[1] - M[1]], [Mu[0] - M[0], Mu[1] - M[1]]), q = (f, a, b, c, d) => [f(a, b), f(c, b), f(c, d), f(a, d)];
    let k = poly([P(x, y, z + 1), R, M, L], "#eef2f5") + poly([L, M, Mu, Lu], "#b9c4cd") + poly([M, R, Ru, Mu], "#8593a0");
    k += poly(q(re, .16, .16, .84, .84), "#74828f");
    k += i === null ? poly(q(li, .16, .16, .84, .84), "#a9b5bf") : poly(q(li, .2, .24, .8, .76), an ? "#8ff0c0" : "#26323e") + (an ? "" : poly(q(li, .42, .42, .58, .58), "#ff6a55"));
    return k;
  };
  for (const w of [[0, 0, 0, null], [1, 0, 0, null], [0, 1, 0, null], [0, 0, 1, null], [1, 1, 0, 0], [0, 1, 1, 1], [1, 0, 1, 2], [0, 0, 2, 3]]) mod += wuerfel(...w);
  const panel = (x, y, d) => { let g = `<path d="M${x} ${y}h${d * 34}" stroke="#aab6c0" stroke-width="9"/>`; for (let i = 0; i < 4; i++) { const a = x + d * (34 + i * 36); g += `<path d="M${a} ${y - 52}l${d * 32} -14v104l${-d * 32} 14z" fill="#234a86" stroke="#c4a24e" stroke-width="3"/><path d="M${a} ${y - 18}l${d * 32} -14M${a} ${y + 17}l${d * 32} -14M${a + d * 16} ${y - 59}v104" stroke="#6f93c9" stroke-width="1.500"/>`; } return g; };
  return `<svg viewBox="${o.karte ? "50 110 640 480" : "0 0 740 700"}" ${o.karte ? 'preserveAspectRatio="xMidYMid slice"' : ""} role="img" aria-label="Eine Raumstation aus würfelförmigen Modulen schwebt über der Erde.">
  <defs><radialGradient id="uErd" cx=".5" cy="0" r="1"><stop offset="0" stop-color="#7cc4f2"/><stop offset=".14" stop-color="#2f78bd"/><stop offset=".6" stop-color="#143e73"/></radialGradient><linearGradient id="uAll" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#05070f"/><stop offset="1" stop-color="#121c36"/></linearGradient></defs>
  <rect width="740" height="700" fill="url(#uAll)"/>${sterne}
  <circle cx="370" cy="1080" r="566" fill="#6fc0f5" opacity=".25"/><circle cx="370" cy="1080" r="552" fill="url(#uErd)"/>
  <path d="M150 588q60 -34 118 -28q30 14 12 34q-46 8 -40 40l-60 34q-52 -30 -30 -80zM430 552q70 -10 118 22q-8 30 -50 26q-22 34 -64 20q-26 -36 -4 -68z" fill="#3f8a5f"/><path d="M90 640q90 -44 190 -30M400 596q100 -14 190 30M250 662q110 -28 240 -6" fill="none" stroke="#fff" stroke-width="13" stroke-linecap="round" opacity=".6"/>
  ${panel(256, 330, -1)}${panel(484, 330, 1)}${mod}
  <path d="M370 182V120" stroke="#c9d3da" stroke-width="5"/><path d="M340 112q30 30 60 0z" fill="#dfe6eb" stroke="#1b2530" stroke-width="3"/><circle cx="370" cy="98" r="6" fill="${n > 3 ? "#8ff0c0" : "#ff6a55"}"/>
  ${o.fertig ? `<g transform="translate(560 500) rotate(-18)"><path d="M-86 4L-150 -10L-150 18Z" fill="#ffd98a"/><path d="M-86 4L-122 -4V12Z" fill="#fff"/><path d="M-84 -24H34Q86 -20 104 4Q86 28 34 32H-84Z" fill="#eef2f5" stroke="#1b2530" stroke-width="4"/><path d="M-84 -24l-22 -34h40l40 34zM-84 32l-22 30h40l40 -30z" fill="#c7503f" stroke="#1b2530" stroke-width="4"/><path d="M44 -14q34 2 46 16h-46z" fill="#2b5fa3" stroke="#1b2530" stroke-width="3"/><circle cx="-6" cy="2" r="10" fill="#8ff0c0" stroke="#1b2530" stroke-width="3"/><circle cx="-42" cy="2" r="10" fill="#8ff0c0" stroke="#1b2530" stroke-width="3"/></g>` : ""}</svg>`;
}
