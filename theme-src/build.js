// 에셋 렌더링: node build.js <출력폴더>  →  <출력폴더>/{ios,android}
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
const { C, tuft, head, hero, logo } = require('./art.js');
const OUT = process.argv[2]; const jobs = [];
const add = (file, w, h, vb, body, opaque) => jobs.push({ file, w, h, vb, body, opaque });
const lin = (id, a, b) => `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;

/* ── 배경 (1440x2880 기준) ── */
const giant = (cx, cy, r, skin, line) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${skin}"/>` +
  head(cx, cy, r, { skin, shade: skin, eye: line, hair: skin, light: 0, tilt: -6 });
const chatBg = `<defs>${lin('a', '#C6E0E4', '#A3CAD1')}${lin('b', '#BFDCE1', '#AFD2D8')}</defs><rect width="1440" height="2880" fill="url(#a)"/>
  <circle cx="1130" cy="430" r="620" fill="#fff" opacity=".13"/><circle cx="1130" cy="430" r="400" fill="#fff" opacity=".13"/>
  ${giant(690, 2640, 640, '#B7D8DD', '#9AC4CC')}`;
const mainBg = `<rect width="1440" height="2880" fill="#F6FAFB"/>${giant(1010, 2560, 700, '#EFF5F7', '#E5EFF1')}`;
const passBg = `<defs>${lin('p', '#2B3EF2', C.cobalt)}</defs><rect width="1440" height="1440" fill="url(#p)"/>
  <circle cx="720" cy="1440" r="1020" fill="#fff" opacity=".045"/><circle cx="720" cy="1440" r="700" fill="#fff" opacity=".055"/>
  ${head(720, 1418, 232, { hair: C.lime })}
  <path fill="${C.coatL}" d="M372 1450V1392Q372 1350 414 1350H470Q512 1350 512 1392V1450ZM928 1450V1392Q928 1350 970 1350H1026Q1068 1350 1068 1392V1450Z"/>
  <path fill="${C.coatD}" d="M372 1392Q372 1350 414 1350H470Q512 1350 512 1392ZM928 1392Q928 1350 970 1350H1026Q1068 1350 1068 1392Z"/>`;
const splash = (w, h) => { const land = w > h, k = land ? h / 1440 : 1;
  const credit = (x, y, a) => `<text x="${x}" y="${y}" text-anchor="${a}" font-family="KR" font-size="${land ? 44 : 46}" fill="#fff" opacity=".8">made by 코스트</text>`;
  return land
  ? `<defs>${lin('s', '#2B3EF2', '#1D2CD0')}</defs><rect width="2560" height="1440" fill="url(#s)"/><circle cx="1810" cy="800" r="860" fill="#fff" opacity=".06"/><circle cx="1810" cy="800" r="590" fill="#7FBBC7"/>
     <ellipse cx="1820" cy="1296" rx="230" ry="22" fill="#5E9FAD"/><g transform="translate(1450 160) scale(2.1)">${hero()}</g><g transform="translate(230 400) scale(3)">${logo('#fff', { hair: C.lime })}</g>${credit(286, 1000, 'start')}`
  : `<defs>${lin('s', '#2B3EF2', '#1D2CD0')}</defs><rect width="1440" height="2560" fill="url(#s)"/><circle cx="720" cy="1440" r="860" fill="#fff" opacity=".06"/><circle cx="720" cy="1440" r="570" fill="#7FBBC7"/>
     <ellipse cx="730" cy="1922" rx="220" ry="22" fill="#5E9FAD"/><g transform="translate(390 890) scale(1.9)">${hero()}</g><g transform="translate(278 250) scale(2.9)">${logo('#fff', { hair: C.lime })}</g>${credit(720, 2170, 'middle')}`; };

/* ── 말풍선 (pt 단위) ── */
const B = {
  Send01: [66, 50, `${tuft(47, 19, .25, 26)}<rect y="16" width="60" height="34" rx="16" fill="${C.cobalt}"/>`],
  Send02: [44, 34, `<rect width="38" height="34" rx="16" fill="${C.cobalt}"/>`],
  Receive01: [66, 50, `${head(25, 13.9, 9.4, { skin: C.cobalt, shade: C.deep, eye: '#fff', light: 0 })}<rect x="6" y="16" width="60" height="34" rx="16" fill="#fff"/>`],
  Receive02: [44, 34, `<rect x="6" width="38" height="34" rx="16" fill="#fff"/>`],
};

/* ── 탭 아이콘 (38x38) ── */
const phone = 'M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.500 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.840 12.840 0 0 0 .7 2.81 2 2 0 0 1-.45 2.110L8.09 9.910a16 16 0 0 0 6 6l1.270-1.270a2 2 0 0 1 2.110-.45 12.840 12.840 0 0 0 2.810.7A2 2 0 0 1 22 16.920z';
const ico = {
  Home: s => [`<path d="M7 17.500L17 8.700Q19 7 21 8.700L31 17.500V27.500Q31 31 27.500 31H10.500Q7 31 7 27.500Z"/>`, `<path d="M15.500 31V24.500Q15.500 21 19 21T22.500 24.500V31"/>`],
  Friends: s => [`<circle cx="18.500" cy="14.500" r="7"/><path d="M7 31.500C7 26 11.500 24 18.500 24S30 26 30 31.500Z"/>`, `<path class="e" d="M13.700 12.200H17.500V15.400Q15.600 14.900 13.700 15.400ZM19.700 12.200H23.500V15.400Q21.600 14.900 19.700 15.400Z"/>`, tuft(23, 8.600, .115, 32, s ? C.cobalt : C.slate)],
  Chats: s => [`<path d="M12.500 8H25.500Q32 8 32 14.500V20Q32 26.500 25.500 26.500H18L11.500 31.500V26.400Q6 25.900 6 20V14.500Q6 8 12.500 8Z"/>`, `<path class="e" d="M11.500 13.500H17V18Q14.200 17.200 11.500 18ZM21 13.500H26.500V18Q23.700 17.200 21 18Z"/><path class="l" d="M18 22.500Q22 22.700 24 20.400"/>`],
  Find: s => [`<circle cx="17" cy="17" r="9.500"/>`, `<path class="l" d="M12 16.500Q12.500 12.500 16.500 12"/>`, `<path d="M24.500 24.500L31 31" stroke-width="${s ? 4 : 2.300}" stroke="${s ? C.cobalt : C.slate}" stroke-linecap="round"/>`],
  Browse: s => [`<rect x="7" y="7" width="10" height="10" rx="3"/><rect x="21" y="21" width="10" height="10" rx="3"/><rect x="7" y="21" width="10" height="10" rx="3"/>${s ? '' : '<rect x="21" y="7" width="10" height="10" rx="3"/>'}`, '', s ? `<rect x="20" y="6" width="12" height="12" rx="3.500" fill="${C.cobalt}"/><rect x="23.200" y="9.200" width="5.600" height="5.600" rx="1.500" fill="${C.lime}"/>` : ''],
  View: s => [`<rect x="6" y="8.500" width="26" height="21" rx="6.500"/>`, `<path class="e" d="M16.300 14.800Q16.300 13.600 17.400 14.200L23.200 17.900Q24.300 18.700 23.200 19.500L17.400 23.600Q16.300 24.200 16.300 23Z"/>`],
  Piccoma: s => [`<path d="M19 11.500Q15.500 8.500 8.500 8.700Q6.500 8.800 6.500 10.800V25.500Q6.500 27.500 8.500 27.500Q15.500 27.300 19 30Q22.500 27.300 29.500 27.500Q31.500 27.500 31.500 25.500V10.800Q31.500 8.800 29.500 8.700Q22.500 8.500 19 11.500Z"/>`, `<path class="l" d="M19 12V29"/>`],
  Shopping: s => [`<path d="M9.500 13.500H28.500Q30.200 13.500 30.400 15.200L31.500 27.500Q31.700 31 28.500 31H9.500Q6.300 31 6.500 27.500L7.600 15.200Q7.800 13.500 9.500 13.500Z"/>`, `<path class="l" d="M14.500 21Q19 26.500 23.500 21"/>`, `<path d="M13.500 13.500Q13.500 7 19 7T24.500 13.500" fill="none" stroke="${s ? C.cobalt : C.slate}" stroke-width="2.300"/>`],
  Call: s => [`<g transform="translate(6.500 6.500) scale(1.045)"><path d="${phone}"/></g>`, '', s ? `<path d="M22 7.500Q29.500 8.500 30.500 16M22 12.500Q25.500 13 26 16.300" fill="none" stroke="${C.lime}" stroke-width="2.300" stroke-linecap="round" style="paint-order:stroke"/>` : ''],
  More: s => ['', '', [9.5, 19, 28.5].map((x, i) => `<rect x="${x - 3}" y="16" width="6" height="6" rx="1.800" fill="${s ? C.cobalt : C.slate}"/>`).join('')],
};
const icon = (n, s) => { const [base, det, extra = ''] = ico[n](s); const m = s ? C.cobalt : C.slate;
  return `<style>.b *{fill:${s ? m : 'none'};stroke:${m};stroke-width:${s ? 1.6 : 2.3};stroke-linejoin:round}.d *{fill:none;stroke:${s ? C.lime : m};stroke-width:2.300;stroke-linecap:round;stroke-linejoin:round}.d .e{fill:${s ? C.white : m};stroke:none}</style>
    ${extra && n === 'Friends' ? extra : ''}<g class="b">${base}</g><g class="d">${det}</g>${n !== 'Friends' ? extra : ''}`; };

/* ── 프로필, 잠금, 앱 아이콘 ── */
const sq = 'M0 60C0 14 14 0 60 0S120 14 120 60S106 120 60 120S0 106 0 60Z';
const prof1 = `<clipPath id="q"><path d="${sq}"/></clipPath><g clip-path="url(#q)"><rect width="120" height="120" fill="${C.cobalt}"/><circle cx="60" cy="74" r="66" fill="#fff" opacity=".08"/>${head(57, 73, 38, { hair: C.lime })}</g>`;
const prof2 = `<clipPath id="q"><path d="${sq}"/></clipPath><g clip-path="url(#q)"><rect width="120" height="120" fill="#C9E2E6"/><circle cx="60" cy="66" r="48" fill="#7FBBC7"/><g transform="translate(16.500 17) scale(.215)">${hero()}</g></g>`;
const moods = ['smirk', 'wink', 'wow', 'joy'];
const bulletOn = i => head(21, 25, 16.5, { mood: moods[i], hair: C.lime, light: 0 });
const bulletOff = `<circle cx="21" cy="25" r="14" fill="#fff" fill-opacity=".1" stroke="#fff" stroke-opacity=".55" stroke-width="2"/>`;
const addBtn = bg => `<rect width="42" height="34" rx="12" fill="${bg}"/>${tuft(21.500, 8.500, .07, 32, C.lime)}<circle cx="18" cy="13" r="4.600" fill="#fff"/><path d="M9.500 26C9.500 21.500 13 19.800 18 19.800S26.500 21.500 26.500 26Z" fill="#fff"/><path d="M32 13V21M28 17H36" stroke="${C.lime}" stroke-width="2.600" stroke-linecap="round"/>`;
const tab = (w, h, hair) => `<rect width="${w}" height="${h}" fill="#fff"/><rect width="${w}" height="${hair}" fill="#DDE8EA"/>`;

/* ── iOS ── */
const I = 'ios/Images/';
add(I + 'chatroomBgImage@3x.png', 1125, 2250, '0 0 1440 2880', chatBg, 1);
add(I + 'mainBgImage@3x.png', 1125, 2250, '0 0 1440 2880', mainBg, 1);
add(I + 'passcodeBgImage@3x.png', 1200, 1200, '0 0 1440 1440', passBg, 1);
for (const [n, [w, h, b]] of Object.entries(B)) for (const s of [2, 3]) add(`${I}chatroomBubble${n}@${s}x.png`, w * s, h * s, `0 0 ${w} ${h}`, b);
for (const s of [2, 3]) add(`${I}maintabBgImage@${s}x.png`, 470 * s, 49 * s, `0 0 ${470 * s} ${49 * s}`, tab(470 * s, 49 * s, s / 2), 1);
for (const n in ico) for (const on of [0, 1]) for (const s of [2, 3]) add(`${I}maintabIco${n}${on ? 'Selected' : ''}@${s}x.png`, 38 * s, 38 * s, '0 0 38 38', icon(n, on));
for (let i = 0; i < 4; i++) { add(`${I}passcodeImgCode0${i + 1}@3x.png`, 132, 132, '0 0 42 42', bulletOff); add(`${I}passcodeImgCode0${i + 1}Selected@3x.png`, 132, 132, '0 0 42 42', bulletOn(i)); }
add(I + 'passcodeKeypadPressed@3x.png', 180, 180, '0 0 60 60', '<circle cx="30" cy="30" r="30" fill="#4C5EFF"/>');
add(I + 'profileImg01@3x.png', 360, 360, '0 0 120 120', prof1); add(I + 'profileImg02@3x.png', 360, 360, '0 0 120 120', prof2);

/* ── Android ── */
const A = 'android/res/', X = A + 'drawable-xxhdpi/', W = A + 'drawable-sw600dp/';
for (const D of [X, W]) {
  add(D + 'theme_background_image.png', 1440, 2880, '0 0 1440 2880', mainBg, 1);
  add(D + 'theme_chatroom_background_image.png', 1440, 2880, '0 0 1440 2880', chatBg, 1);
  add(D + 'theme_passcode_background_image.png', 1440, 1440, '0 0 1440 1440', passBg, 1);
  add(D + 'theme_splash_image.png', 1440, 2560, '0 0 1440 2560', splash(1440, 2560), 1);
  add(D + 'theme_maintab_cell_image.9.png', 1440, 212, '0 0 1440 212', tab(1440, 212, 2), 1);
  const s = D === X ? 114 : 152;
  for (const [k, n] of Object.entries({ call: 'Call', chats: 'Chats', friends: 'Friends', more: 'More', now: 'View', piccoma: 'Piccoma', shopping: 'Shopping' }))
    for (const on of [0, 1]) add(`${D}theme_maintab_ico_${k}${on ? '_focused' : ''}_image.png`, s, s, '0 0 38 38', icon(n, on));
}
add(A + 'drawable-xhdpi/theme_splash_image.png', 720, 1280, '0 0 1440 2560', splash(1440, 2560), 1);
add(A + 'drawable-land-xhdpi/theme_splash_image.png', 1280, 720, '0 0 2560 1440', splash(2560, 1440), 1);
for (const d of ['land-xxhdpi', 'sw600dp-land']) add(`${A}drawable-${d}/theme_splash_image.png`, 2560, 1440, '0 0 2560 1440', splash(2560, 1440), 1);
for (const [a, b] of [['me_01', 'Send01'], ['me_02', 'Send02'], ['you_01', 'Receive01'], ['you_02', 'Receive02']]) { const [w, h, s] = B[b]; add(`${X}theme_chatroom_bubble_${a}_image.9.png`, w * 3, h * 3, `0 0 ${w} ${h}`, s); }
add(X + 'theme_find_add_friend_button_image.png', 126, 102, '0 0 42 34', addBtn(C.cobalt)); add(X + 'theme_find_add_friend_button_pressed_image.png', 126, 102, '0 0 42 34', addBtn(C.deep));
for (let i = 0; i < 4; i++) { add(`${X}theme_passcode_0${i + 1}_image.png`, 132, 132, '0 0 42 42', bulletOff); add(`${X}theme_passcode_0${i + 1}_checked_image.png`, 132, 132, '0 0 42 42', bulletOn(i)); }
add(X + 'theme_profile_01_image.png', 240, 240, '0 0 120 120', prof1);
const fg = `<circle cx="54" cy="60" r="60" fill="#fff" opacity=".08"/>${head(52, 57, 23, { hair: C.lime })}`;
for (const [d, k] of Object.entries({ mdpi: 1, hdpi: 1.5, xhdpi: 2, xxhdpi: 3, xxxhdpi: 4 })) { const M = `${A}mipmap-${d}/ic_launcher`;
  add(M + '_background.png', 108 * k, 108 * k, '0 0 108 108', `<rect width="108" height="108" fill="${C.cobalt}"/>`, 1); add(M + '_foreground.png', 108 * k, 108 * k, '0 0 108 108', fg);
  for (const [n, r] of [['', 16], ['_round', 36]]) add(`${M}${n}.png`, 48 * k, 48 * k, '18 18 72 72', `<clipPath id="r"><rect x="18" y="18" width="72" height="72" rx="${r}"/></clipPath><g clip-path="url(#r)"><rect width="108" height="108" fill="${C.cobalt}"/>${fg}</g>`); }

(async () => {
  const font = fs.existsSync(process.argv[3] || '') ? `@font-face{font-family:KR;src:url(data:font/woff2;base64,${fs.readFileSync(process.argv[3]).toString('base64')})}` : '';
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 2560, height: 2880 } });
  for (const j of jobs) {
    await p.setContent(`<style>${font}html,body{margin:0;background:transparent}svg{display:block}</style><svg xmlns="http://www.w3.org/2000/svg" width="${j.w}" height="${j.h}" viewBox="${j.vb}" preserveAspectRatio="none">${j.body}</svg>`);
    await p.evaluate(() => document.fonts.ready);
    const f = path.join(OUT, j.file); fs.mkdirSync(path.dirname(f), { recursive: true });
    await p.screenshot({ path: f, clip: { x: 0, y: 0, width: j.w, height: j.h }, omitBackground: !j.opaque });
  }
  await b.close(); console.log(jobs.length, 'assets');
})();
