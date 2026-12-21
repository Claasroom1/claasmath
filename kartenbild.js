// Alte Seekarte auf einem Holztisch. o = {offen: gelöste Stationen, fertig, karte}
function kartenBild(o) {
  const n = o.offen || 0, P = [[196, 470], [284, 372], [398, 420], [470, 306], [560, 226]]; let st = "", wellen = "", bretter = "";
  for (let y = 0; y < 700; y += 88) bretter += `<path d="M0 ${y}H740" stroke="#2c1a0e" stroke-width="3"/><path d="M${(y * 37) % 600} ${y + 40}q80 -9 170 2" fill="none" stroke="#56371f" stroke-width="2"/>`;
  for (const [x, y] of [[110, 170], [150, 250], [120, 560], [600, 500], [520, 570], [610, 400], [250, 590], [330, 130], [430, 120]]) wellen += `<path d="M${x} ${y}q9 -9 18 0t18 0t18 0" fill="none" stroke="#7d9a94" stroke-width="2.5"/>`;
  const weg = "M" + P.map(p => p.join(" ")).join("L");
  P.forEach(([x, y], i) => {
    if (i === 4) st += o.fertig ? `<path d="M${x - 20} ${y - 20}l40 40M${x + 20} ${y - 20}l-40 40" stroke="#b3271e" stroke-width="10" stroke-linecap="round"/>` : `<path d="M${x - 15} ${y - 15}l30 30M${x + 15} ${y - 15}l-30 30" stroke="#7b4a35" stroke-width="7" stroke-linecap="round" opacity="${n > 3 ? 1 : .5}"/>`;
    else st += `<circle cx="${x}" cy="${y}" r="19" fill="${i < n ? "#b3271e" : "#f2e3bd"}" stroke="#5a3a22" stroke-width="3"/><text x="${x}" y="${y + 8}" text-anchor="middle" font-family="Georgia,serif" font-weight="700" font-size="22" fill="${i < n ? "#fff3d6" : "#5a3a22"}">${i + 1}</text>`;
  });
  const berg = (x, y, s) => `<path d="M${x} ${y}l${22 * s} ${-44 * s}l${22 * s} ${44 * s}z" fill="#c9ad7c" stroke="#6b4a2c" stroke-width="2.5" stroke-linejoin="round"/><path d="M${x + 22 * s} ${y - 44 * s}l${22 * s} ${44 * s}h${-15 * s}z" fill="#8e6d47"/>`;
  const baum = (x, y) => `<path d="M${x} ${y}q5 -16 2 -30" fill="none" stroke="#6b4a2c" stroke-width="4"/><path d="M${x + 2} ${y - 30}q-18 -9 -24 6q14 -7 24 -6q-10 -18 -24 -14q14 4 24 14q4 -19 20 -17q-15 5 -20 17q17 -7 24 8q-10 -9 -24 -8z" fill="#5e7a4a"/>`;
  return `<svg viewBox="${o.karte ? "60 90 620 470" : "0 0 740 700"}" ${o.karte ? 'preserveAspectRatio="xMidYMid slice"' : ""} role="img" aria-label="Eine alte Schatzkarte mit einer Insel und einem gestrichelten Weg.">
  <defs><radialGradient id="kPap" cx=".5" cy=".45" r=".75"><stop offset="0" stop-color="#f4e7c3"/><stop offset=".75" stop-color="#e6d09c"/><stop offset="1" stop-color="#c2a066"/></radialGradient></defs>
  <rect width="740" height="700" fill="#43291700"/><rect width="740" height="700" fill="#432917"/>${bretter}
  <path d="M66 92l150 8 130-10 160 9 166-8-7 130 9 140-9 150 8 118-170-7-140 9-160-9-138 7 8-140-9-130 9-140z" fill="#20120a" opacity=".45" transform="translate(9 12)"/>
  <path d="M66 92l150 8 130-10 160 9 166-8-7 130 9 140-9 150 8 118-170-7-140 9-160-9-138 7 8-140-9-130 9-140z" fill="url(#kPap)" stroke="#8a6a3c" stroke-width="3"/>
  <path d="M370 96V625M72 352H664" stroke="#b08f5a" stroke-width="2" opacity=".6"/>${wellen}
  <path d="M150 470C120 400 190 330 236 318C262 250 330 232 384 262C420 214 480 170 556 168C640 176 640 262 590 296C600 352 540 372 520 400C520 462 446 500 384 486C330 530 262 520 236 512C196 536 160 510 150 470Z" fill="#e8d29d" stroke="#6b4a2c" stroke-width="5"/>
  <path d="M136 474C104 392 178 316 226 306C252 236 330 216 380 246C418 198 478 154 560 153C656 162 656 270 606 304" fill="none" stroke="#7d9a94" stroke-width="2.5" opacity=".7"/>
  ${berg(300, 330, 1)}${berg(336, 338, 1.25)}${berg(384, 332, .9)}${baum(222, 420)}${baum(250, 452)}${baum(330, 470)}${baum(448, 388)}${baum(520, 336)}${baum(500, 216)}
  <path d="${weg}" fill="none" stroke="#7b2f22" stroke-width="5" stroke-dasharray="13 10"/>${st}
  <g transform="translate(588 470)"><circle r="50" fill="none" stroke="#6b4a2c" stroke-width="3"/><path d="M0 -62L10 -10L62 0L10 10L0 62L-10 10L-62 0L-10 -10Z" fill="#8e6d47" stroke="#5a3a22" stroke-width="2"/><path d="M0 -62L10 -10L0 0ZM62 0L10 10L0 0ZM0 62L-10 10L0 0ZM-62 0L-10 -10L0 0Z" fill="#f2e3bd"/><text y="-68" text-anchor="middle" font-family="Georgia,serif" font-weight="700" font-size="22" fill="#5a3a22">N</text></g>
  ${o.fertig ? '<g transform="translate(150 560)"><path d="M-70 0h140v84H-70z" fill="#7a4a22" stroke="#2c1a0e" stroke-width="5"/><path d="M-70 0q0 -14 8 -52h124q8 38 8 52z" fill="#5b3416" stroke="#2c1a0e" stroke-width="5"/><path d="M-58 -2q14 -26 32 -14q14 -20 30 -4q18 -16 28 4q18 -6 24 14z" fill="#ffcf5c"/><path d="M-44 0v84M44 0v84" stroke="#c99a3f" stroke-width="10"/><path d="M-13 14h26v26h-26z" fill="#c99a3f" stroke="#2c1a0e" stroke-width="3"/></g>' : ""}
  </svg>`;
}
