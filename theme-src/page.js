// page.html → ../index.html (사이트). 인자로 경로를 주면 아티팩트용 HTML도 만든다.
const fs = require('fs'), path = require('path'); const { C, head, hero, logo } = require('./art.js');
const at = f => path.join(__dirname, f), src = fs.readFileSync(at('page.html'), 'utf8');
const art = { LOGO: `<svg viewBox="0 -14 300 178" aria-hidden="true">${logo('#fff', { hair: C.lime })}</svg>`,
  PEEK: `<svg viewBox="0 0 250 130" aria-hidden="true">${head(125, 92, 62, { hair: C.lime })}</svg>`,
  HERO: `<svg viewBox="-34 20 400 524" aria-hidden="true">${hero()}</svg>` };
const make = dl => Object.entries({ ...art, IOS: dl + 'apchin-theme-v3.ktheme', APK: dl + 'apchin-theme-v3.apk' }).reduce((h, [k, v]) => h.replace(`%${k}%`, () => v), src);
const site = make('downloads/').replace(/<meta name="claude:[^>]*>\n/g, '').replace(/\ba\/(?=[\w$]+[\w${}?:'=]*\.png)/g, 'assets/').replace(/`a\/|"a\//g, m => m[0] + 'assets/');
const cut = site.indexOf('<header');
fs.writeFileSync(at('../index.html'), `<!doctype html>\n<html lang="ko">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">\n<meta name="description" content="압친 카카오톡 테마 3.0. 접속한 폰에 맞는 파일을 받을 수 있습니다.">\n<link rel="icon" href="assets/profileImg01.png">\n<style>body{margin:0}img{max-width:100%}[hidden]{display:none!important}</style>\n${site.slice(0, cut)}</head>\n<body>\n${site.slice(cut)}</body>\n</html>\n`);
if (process.argv[2]) fs.writeFileSync(process.argv[2], make('https://github.com/DevToolXD/abcd/raw/refs/heads/claude/two-file-download-egi11f/downloads/').replace(/ download>/g, ' target="_blank" rel="noopener">'));
