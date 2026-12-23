// Regenerate the social card with node scripts/seo/prompt-fields-graphic.mjs.
import { chromium } from 'playwright';
import { readFileSync } from 'node:fs';

const rows = JSON.parse(readFileSync('src/data/research/prompt-fields-2026-12-19.json', 'utf8'));
const sizes = rows.map(row => row.field_count).sort((a, b) => a - b);
const counts = Array.from({ length: Math.max(...sizes) }, (_, i) => sizes.filter(n => n === i + 1).length);
const median = sizes[Math.floor(sizes.length / 2)];
const peak = Math.max(...counts);
const encode = path => readFileSync(path).toString('base64');
const font = weight => encode(`node_modules/@fontsource/sora/files/sora-latin-` + weight + '-normal.woff2');
const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  await page.setContent(`<!doctype html>
    <style>
      ${[400, 700].map(weight => `@font-face{font-family:Sora;font-weight:${weight};src:url(data:font/woff2;base64,${font(weight)})}`).join('')}
      *{box-sizing:border-box}
      body{margin:0;padding:42px 58px;background:#f3f7ee;color:#073e39;font:400 22px Sora}
      header,footer,main{display:flex;align-items:center;justify-content:space-between}
      header div{display:flex;gap:15px;align-items:center;font-size:25px;font-weight:700}
      header span,footer{font-size:19px;color:#37645d}
      h1{font-size:54px;letter-spacing:-2.3px;margin:37px 0 35px}
      main{height:300px;gap:42px}
      article{height:100%;width:295px;flex-shrink:0;background:#06443d;color:white;
        border-radius:24px;padding:28px 30px;display:flex;flex-direction:column;justify-content:center}
      article strong{font-size:123px;line-height:1.04;color:#98f6cb}
      article span{font-size:24px;line-height:1.35}
      section{flex:1;font-size:19px}
      .bars{display:flex;height:224px;border-bottom:2px solid #92aea0;justify-content:space-around}
      .bar{display:flex;align-items:center;flex-direction:column;justify-content:flex-end;width:6%}
      b{font-size:20px;margin-bottom:5px}
      i{background:#59ad98;width:85%;border-radius:6px 6px 0 0}
      .peak i{background:#075b50}
      .ticks{display:flex;justify-content:space-around;margin:8px 0 0}
      .ticks span{width:6%;text-align:center}
      footer{border-top:2px solid #c9dacf;margin-top:38px;padding-top:20px}
      footer strong{color:#075b50}
    </style>
    <header><div><img width="44" height="44" src="data:image/svg+xml;base64,${encode('public/favicon.svg')}">AI Prompt Index</div>
      <span>Catalog study &nbsp; / &nbsp; December 19, 2026</span></header>
    <h1>Inside ${rows.length} AI prompt templates</h1>
    <main>
      <article><strong>${median}</strong><span>fields in the<br>median template</span></article>
      <section>Number of templates
        <div class="bars">${counts.map(n => `<div class="bar ${n === peak ? 'peak' : ''}"><b>${n}</b><i style="height:${n / peak * 182}px"></i></div>`).join('')}</div>
        <div class="ticks">${counts.map((_,i) => `<span>${i + 1}</span>`).join('')}</div>
        <div style="text-align:center;margin-top:5px">Fields per template</div>
      </section>
    </main>
    <footer><span>${sizes.reduce((a,b) => a+b)} fields · Repeated names count once per template</span>
    <strong>aipromptindex.io/research/prompt-fields/</strong></footer>`);
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: 'public/images/prompt-fields-2026-12-19.png' });
} finally {
  await browser.close();
}
