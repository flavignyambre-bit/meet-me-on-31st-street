// The illustrated street. Each building is a door into a room.
window.Street = (() => {
  const W = '#fff', wine = '#3d0413', glow = '#ffd0b8';
  const win = (x, y, w, h, on = 1, c = glow) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${on ? c : '#4c0719'}"/><path d="M${x} ${y + h / 2}h${w}M${x + w / 2} ${y}v${h}" stroke="#5e0a20" stroke-width="2.5"/>`;
  const door = (x, w = 46, h = 92, c = '#5e0a20') => `<rect x="${x - w / 2}" y="${620 - h}" width="${w}" height="${h}" fill="${c}"/><rect x="${x - w / 2 + 7}" y="${620 - h + 8}" width="${w - 14}" height="${h * .55}" fill="${glow}"/><circle cx="${x + w / 2 - 7}" cy="${620 - h * .32}" r="2.6" fill="#fff"/>`;
  const awning = (x, y, w, a, b, n = 8) => { const s = w / n; let o = ''; for (let i = 0; i < n; i++) o += `<path d="M${x + i * s} ${y}h${s}v30a${s / 2} 10 0 0 1-${s} 0z" fill="${i % 2 ? b : a}"/>`; return o + `<rect x="${x}" y="${y}" width="${w}" height="6" fill="#0002"/>`; };
  const shop = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${glow}"/><path d="M${x} ${y + h}L${x + w * .5} ${y}h${w * .22}L${x + w * .22} ${y + h}z" fill="#fff" opacity=".28"/>`;
  const sign = (x, y, t, s = 24, c = W) => `<text x="${x}" y="${y}" font-size="${s}" fill="${c}" text-anchor="middle" class="sg">${t}</text>`;
  const shade = (x, y, w) => `<rect x="${x + w - 20}" y="${y}" width="20" height="${620 - y}" fill="#2a0210" opacity=".28"/>`;
  const body = (x, y, w, c) => `<rect x="${x}" y="${y}" width="${w}" height="${620 - y}" fill="${c}"/>` + shade(x, y, w);
  const cornice = (x, y, w, c) => `<rect x="${x - 7}" y="${y - 12}" width="${w + 14}" height="14" fill="${c}"/>`;
  const doors = { florist: 157, arcade: 344, cafe: 555, home: 800, cinema: 1055, post: 1290, booth: 1415, bureau: 1505, station: 1720 };

  const B = {
    florist: () => body(20, 370, 180, '#c92a45') + cornice(20, 370, 180, '#e4576c') + win(48, 400, 36, 54) + win(136, 400, 36, 54, 0) + sign(110, 494, 'Fleuriste', 26) + shop(34, 536, 88, 62) + door(157) + awning(26, 504, 168, '#fff', '#e4576c')
      + [[44, 598, '#d3132f'], [62, 592, '#ff8a98'], [82, 598, '#fff'], [102, 593, '#d3132f']].map(([x, y, c]) => `<path d="M${x} ${y}v20" stroke="#2f6b45" stroke-width="3"/><circle cx="${x}" cy="${y - 4}" r="9" fill="${c}"/><circle cx="${x}" cy="${y - 4}" r="4" fill="#0002"/><path d="M${x - 9} 606h18l-3 16h-12z" fill="#5e0a20"/>`).join(''),
    arcade: () => body(212, 310, 204, '#6b0b26') + `<rect x="206" y="298" width="216" height="14" fill="#a01835"/>` + [0, 1, 2].map(i => win(236 + i * 58, 338, 38, 62, i != 1)).join('')
      + `<rect x="226" y="424" width="176" height="56" rx="28" fill="#ff3b57"/><rect x="232" y="430" width="164" height="44" rx="22" fill="none" stroke="#ffd9d6" stroke-width="2.5" stroke-dasharray="1 9" stroke-linecap="round"/>` + sign(314, 462, 'Arcade', 30) + shop(228, 510, 84, 88)
      + `<rect x="240" y="536" width="26" height="62" fill="#a01835"/><rect x="244" y="542" width="18" height="16" fill="#fff"/><rect x="274" y="536" width="26" height="62" fill="#3d0413"/><rect x="278" y="542" width="18" height="16" fill="#ff8a98"/>` + door(344, 54),
    cafe: () => body(428, 350, 220, '#e4576c') + cornice(428, 350, 220, '#ff8a98') + [0, 1, 2].map(i => win(452 + i * 62, 382, 44, 66, i != 2)).join('') + sign(538, 494, 'Café Trente et Un', 24) + shop(442, 540, 84, 58) + door(555) + shop(588, 540, 50, 58) + awning(434, 508, 208, '#8e0f22', '#fff', 10)
      + `<path d="M470 604h30M485 604v22M476 626h18" stroke="${wine}" stroke-width="4"/><path d="M479 594h12v8h-12z" fill="#fff"/><circle cx="485" cy="586" r="2" fill="#fff" opacity=".6"/>`,
    home: (lit) => body(660, 118, 270, '#8e0f22') + `<path d="M650 118h290l-22-30H672z" fill="#5e0a20"/>` + `<rect x="780" y="52" width="26" height="40" fill="#5e0a20"/>`
      + Array.from({ length: 31 }, (_, i) => { const r = i < 1 ? 0 : 1 + Math.floor((i - 1) / 6), c = i < 1 ? 2.5 : (i - 1) % 6; return win(682 + c * 40, 134 + r * 58, 26, 40, lit[i]); }).join('')
      + `<path d="M745 620v-108a55 50 0 0 1 110 0v108z" fill="#5e0a20"/>` + door(800, 58, 100, '#d3132f') + `<circle cx="800" cy="494" r="19" fill="#fff"/>` + `<text x="800" y="502" font-size="22" text-anchor="middle" fill="#8e0f22" class="sg">31</text>` + `<path d="M735 620h130v8h-130z" fill="#e4576c"/>`,
    cinema: () => body(942, 290, 236, '#4c0719') + `<rect x="1040" y="190" width="42" height="226" fill="#ff3b57"/><rect x="1046" y="196" width="30" height="214" fill="none" stroke="#ffd9d6" stroke-width="2.5" stroke-dasharray="1 9" stroke-linecap="round"/>` + [...'CINEMA'].map((c, i) => `<text x="1061" y="${230 + i * 34}" font-size="27" text-anchor="middle" fill="#fff" class="sg">${c}</text>`).join('')
      + win(966, 320, 44, 74) + win(1112, 320, 44, 74) + `<path d="M930 440h260l-14 62H944z" fill="#fff"/><path d="M944 502h232v8H944z" fill="#ff3b57"/>` + `<text x="1060" y="480" font-size="25" text-anchor="middle" fill="${wine}" class="sg">Tonight: us two</text>`
      + shop(958, 526, 56, 72) + shop(1098, 526, 56, 72) + `<rect x="968" y="538" width="36" height="48" fill="#d3132f"/><circle cx="986" cy="558" r="10" fill="#fff"/><rect x="1108" y="538" width="36" height="48" fill="#8e0f22"/><path d="M1126 574c-22-14-10-26 0-17 10-9 22 3 0 17z" fill="#ffb3bd"/>` + door(1055, 64),
    post: () => body(1190, 380, 174, '#b3152f') + `<path d="M1180 380h194l-97-58z" fill="#e4576c"/><circle cx="1277" cy="358" r="13" fill="#fff"/><path d="M1277 350v8h6" stroke="${wine}" stroke-width="2" fill="none"/>` + win(1212, 404, 38, 54) + win(1304, 404, 38, 54) + sign(1277, 500, 'Post Office', 25) + shop(1204, 528, 54, 70) + `<path d="M1214 552h34v24h-34z" fill="#fff"/><path d="M1214 552l17 14 17-14" fill="none" stroke="#d3132f" stroke-width="2.5"/>` + door(1290)
      + `<path d="M1328 620v-52a14 14 0 0 1 28 0v52z" fill="#ff3b57"/><rect x="1333" y="574" width="18" height="4" fill="${wine}"/>`,
    booth: () => `<rect x="1378" y="496" width="78" height="124" fill="#fff"/><rect x="1378" y="496" width="78" height="26" fill="#d3132f"/>` + `<text x="1417" y="515" font-size="17" text-anchor="middle" fill="#fff" class="sg">Photos</text>` + `<rect x="1386" y="530" width="40" height="90" fill="#3d0413"/><path d="M1386 530h40v56q-7 6-13 0t-13 0-14 0z" fill="#ff3b57"/><path d="M1398 530v56M1411 530v56" stroke="#8e0f22" stroke-width="2"/><rect x="1434" y="534" width="15" height="50" fill="${glow}"/><path d="M1434 550h15M1434 567h15" stroke="#8e0f22" stroke-width="2"/>`,
    bureau: () => body(1468, 330, 152, '#d3132f') + cornice(1468, 330, 152, '#ff8a98') + win(1488, 358, 36, 58, 0) + win(1562, 358, 36, 58) + sign(1544, 456, 'Bureau of', 22) + sign(1544, 482, 'Good Ideas', 22) + door(1505) + shop(1540, 528, 66, 70) + awning(1474, 496, 140, '#5e0a20', '#ff8a98', 7) + `<rect x="1550" y="548" width="20" height="30" fill="#fff" transform="rotate(-8 1560 563)"/><rect x="1575" y="548" width="20" height="30" fill="#8e0f22" transform="rotate(7 1585 563)"/>`,
    station: () => body(1632, 420, 176, '#7d0d28') + `<path d="M1622 420h196v-14h-196z" fill="#a01835"/><rect x="1688" y="240" width="64" height="170" fill="#a01835"/><path d="M1680 240h80l-40-62z" fill="#e4576c"/><circle cx="1720" cy="284" r="25" fill="#fff"/><g stroke="${wine}" stroke-width="3" stroke-linecap="round"><path id="hh" d="M1720 284v-12"/><path id="mh" d="M1720 284v-18"/></g>` + win(1708, 330, 24, 50) + sign(1720, 460, 'Station', 28) + `<path d="M1650 620v-90a24 24 0 0 1 48 0v90zM1742 620v-90a24 24 0 0 1 48 0v90z" fill="${glow}"/>` + door(1720, 34, 100)
  };
  const names = { florist: 'Florist', arcade: 'Arcade', cafe: 'Café, questions', home: 'Number 31, the windows', cinema: 'Cinema', post: 'Post Office, letters', booth: 'Photo booth', bureau: 'Bureau of Good Ideas, date ideas', station: 'Station, plan a date' };

  const person = (n, name, coat, trim) => `<g class="walker" id="w${n}"><g class="bob"><ellipse cx="0" cy="2" rx="19" ry="4" fill="#2a0210" opacity=".4"/><path d="M-6-20v20M6-20v20" stroke="${wine}" stroke-width="6" stroke-linecap="round"/><path d="M-9-62Q0-68 9-62L17-14H-17z" fill="${coat}"/><path d="M0-62v48" stroke="${trim}" stroke-width="2"/><circle cx="0" cy="-74" r="10.5" fill="#d99a80"/><path d="M-11-73a11 11 0 0 1 22-1q-8-5-11-5t-11 6z" fill="${wine}"/><path d="M-10-62q10 7 20 0v6q-10 6-20 0z" fill="#ff3b57"/></g><text y="24" font-size="17" text-anchor="middle" fill="#fff" class="wn">${name}</text></g>`;
  const lamp = x => `<circle cx="${x}" cy="478" r="46" fill="#ffd9c4" opacity=".16"/><path d="M${x} 640V494" stroke="#2a0210" stroke-width="6"/><path d="M${x - 10} 640h20" stroke="#2a0210" stroke-width="9"/><path d="M${x - 10} 466h20l-4 28h-12z" fill="#fff1e6"/><path d="M${x - 13} 466h26l-13-11z" fill="#2a0210"/>`;

  function svg(people, lit) {
    let far = '', mid = '';
    const h = [90, 150, 70, 190, 120, 60, 170, 100, 140, 80, 200, 110, 160, 75, 130, 180, 95, 145, 65, 155];
    h.forEach((v, i) => { far += `<rect x="${i * 96 - 20}" y="${470 - v * 1.5}" width="98" height="${v * 1.5 + 180}"/>`; mid += `<rect x="${i * 96 - 60}" y="${520 - h[(i + 7) % 20]}" width="80" height="${h[(i + 7) % 20] + 120}"/>`; });
    return `<svg viewBox="0 0 1830 760" role="group" aria-label="31st Street" preserveAspectRatio="xMidYMax slice">
<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8e0f2b"/><stop offset=".55" stop-color="#e02c48"/><stop offset="1" stop-color="#ff9c98"/></linearGradient><linearGradient id="road" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7d0d28"/><stop offset="1" stop-color="#4c0719"/></linearGradient></defs>
<rect width="1830" height="760" fill="url(#sky)"/><circle cx="1240" cy="190" r="104" fill="#ffe3dc"/>
<g fill="#ff8a98" opacity=".5"><path d="M120 190h260a24 24 0 0 0-30-34 44 44 0 0 0-84-8 36 36 0 0 0-62 12 30 30 0 0 0-84 30zM1330 250h210a20 20 0 0 0-26-28 36 36 0 0 0-70-6 30 30 0 0 0-50 10 26 26 0 0 0-64 24z"/></g>
<g fill="#f0687a">${far}</g><g fill="#c92a45">${mid}</g>
<rect y="620" width="1830" height="140" fill="url(#road)"/><rect y="620" width="1830" height="34" fill="#a01835"/><rect y="652" width="1830" height="5" fill="#ff8a98" opacity=".5"/>
${Object.keys(B).map(k => `<a href="#/${k}" class="bld" aria-label="${names[k]}">${B[k](lit)}</a>`).join('')}
<g opacity=".28" fill="${glow}">${Object.values(doors).map(x => `<path d="M${x - 16} 660h32l14 84h-60z"/>`).join('')}</g>
<path d="M0 708h1830" stroke="#ff8a98" stroke-width="4" stroke-dasharray="44 40" opacity=".45"/>
${[206, 654, 936, 1372, 1626].map(lamp).join('')}
${person(0, people[0], '#fff', '#e4576c')}${person(1, people[1], '#2a0210', '#ff8a98')}</svg>`;
  }
  return { svg, doors, names };
})();
