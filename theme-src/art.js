// 압친 v3 벡터 아트. 모든 이미지 에셋은 여기 도형에서 나온다.
const C = { cobalt:'#2233E6', deep:'#1725B8', night:'#101A86', ice:'#CFE7EA', teal:'#A9CDD3', mist:'#EEF5F6',
  ink:'#0D0F16', coat:'#4B4E59', coatL:'#636774', coatD:'#30323B', lime:'#6FFB3C', slate:'#5C6B72', white:'#FFFFFF' };
let uid = 0;

// 삐죽머리: 밑동 (0,0), 위로 자람. 폭 약 66, 높이 약 66
const tuft = (x, y, s, rot, fill = C.ink) =>
  `<path transform="translate(${x} ${y}) rotate(${rot}) scale(${s})" fill="${fill}" d="M-19 6C-24 -12 -30 -28 -37 -43C-25 -37 -16 -30 -9 -21C-8 -38 -4 -54 3 -69C9 -54 12 -39 12 -22C20 -31 29 -38 40 -43C32 -27 25 -10 21 7C9 13 -7 13 -19 6Z"/>`;

// 얼굴 표정. 100x100 기준
const eyes = {
  smirk: f => `<path fill="${f}" d="M10 31H42V54Q26 49.5 10 54ZM58 31H90V54Q74 49.5 58 54Z"/><path d="M43 78Q63 79 75 63" fill="none" stroke="${f}" stroke-width="4.6" stroke-linecap="round"/>`,
  wink: f => `<path fill="${f}" d="M10 31H42V54Q26 49.5 10 54Z"/><path d="M60 47Q74 36 89 47M41 74Q55 84 69 71" fill="none" stroke="${f}" stroke-width="5" stroke-linecap="round"/>`,
  wow: f => `<path fill="${f}" d="M14 27H40V55H14ZM60 27H86V55H60Z"/><ellipse cx="50" cy="77" rx="7.5" ry="8.5" fill="${f}"/>`,
  joy: f => `<path d="M14 33L37 43L14 53M86 33L63 43L86 53" fill="none" stroke="${f}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/><path fill="${f}" d="M34 66H66Q64 86 50 86Q36 86 34 66Z"/>`,
};
// 원형 머리. (cx,cy) 중심, r 반지름
function head(cx, cy, r, { skin = C.ice, shade = C.teal, eye = C.ink, hair = C.ink, mood = 'smirk', tilt = 0, hairS = 1, light = .55 } = {}) {
  const id = 'h' + uid++, s = r / 50;
  return `<g transform="translate(${cx} ${cy}) rotate(${tilt}) scale(${s}) translate(-50 -50)">
    <clipPath id="${id}"><circle cx="50" cy="50" r="50"/></clipPath>
    ${hair ? tuft(77, 11, .47 * hairS, 32, hair) : ''}
    <g clip-path="url(#${id})"><rect width="100" height="100" fill="${skin}"/>
      <path d="M100 18C101 66 70 95 14 90L30 110H110V10Z" fill="${shade}"/>
      ${light ? `<path d="M7 42C10 22 24 9 42 6" fill="none" stroke="#fff" stroke-opacity="${light}" stroke-width="3.4" stroke-linecap="round"/>` : ''}
      ${eyes[mood](eye)}</g></g>`;
}

// 전신 캐릭터. 약 420x560 좌표
function hero() {
  return `
  <path fill="${C.coatD}" d="M196 268C140 300 74 356 -34 372C-6 392 6 410 6 432C40 424 62 434 78 462C104 448 128 456 146 486L262 470L250 268Z"/>
  <path fill="#24262E" d="M146 486C128 456 104 448 78 462C100 420 140 350 182 300L190 470Z"/>
  <path fill="${C.ink}" d="M166 470H196L190 534Q188 542 178 542H156Q150 542 153 534L163 526ZM224 470H254L262 526L274 534Q278 542 270 542H244Q236 542 234 534Z"/>
  <path fill="${C.cobalt}" d="M186 270H244L262 482H158Z"/>
  <path fill="${C.deep}" d="M216 270H244L262 482H226Z"/>
  <path fill="${C.coat}" d="M190 256C150 266 126 292 118 330L88 494C116 504 146 506 172 502L212 286Z"/>
  <path fill="${C.coatL}" d="M190 256C150 266 126 292 118 330L112 362C126 320 150 292 200 280L212 286Z"/>
  <path fill="${C.coat}" d="M226 256C270 262 300 286 308 330L338 488C312 502 284 506 254 502L222 286Z"/>
  <path fill="${C.coatD}" d="M222 286L254 502C264 503 274 503 284 502L240 268Z"/>
  <path fill="${C.coatD}" d="M190 256L178 238L214 276L250 238L240 258L222 296H210Z"/>
  <path fill="${C.coatL}" d="M178 236C166 246 160 262 164 280L212 292L204 270ZM250 236C262 246 268 262 264 280L218 292L226 270Z"/>
  <g fill="none" stroke="${C.lime}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" transform="translate(26 14) rotate(8 140 360) scale(.86)"><path d="M122 376L133 344L144 376M126.500 365H139.500M156 376V344H165Q175 344 175 354Q175 364 165 364H156"/></g>
  ${head(212, 146, 116, { tilt: -5, hairS: 1.05 })}
  <path fill="${C.coatL}" d="M270 318C262 288 258 250 262 212C263 200 272 196 284 198L346 208C358 210 364 220 361 232L326 372C304 374 282 352 270 318Z"/>
  <path fill="${C.coat}" d="M326 372L361 232C364 220 358 210 346 208L334 206C340 262 326 316 296 354C306 366 316 372 326 372Z"/>
  <path fill="${C.coatD}" d="M284 198L346 208C356 209 362 216 361.500 226C334 226 296 222 262.500 212C264 200 272 196 284 198Z"/>`;
}

// 로고타이프. 316x160. ㅇ 자리에 얼굴이 들어간다.
const logo = (ink, o = {}) => `
  ${head(48, 52, 40, { hairS: 1.05, light: 0, ...o })}
  <g fill="${ink}"><path d="M102 2H126V36H146V58H126V94H102Z"/><path d="M18 102H42V115H102V102H126V160H18ZM42 131V143H102V131Z" fill-rule="evenodd"/>
  <path d="M192 0H216V14H246V35H217C219 52 232 66 250 73L239 92C224 86 212 77 204 65C196 77 184 86 169 92L158 73C176 66 189 52 191 35H162V14H192Z"/>
  <path d="M264 2H288V104H264ZM172 104H196V138H290V160H172Z"/></g>`;
module.exports = { C, tuft, head, hero, logo, eyes };
