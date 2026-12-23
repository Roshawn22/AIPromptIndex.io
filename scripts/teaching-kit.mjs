// Run node scripts/teaching-kit.mjs to regenerate the two one-page US Letter handouts.
import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const root = 'public/research/prompt-overlap/';
const url = 'https://aipromptindex.io/research/prompt-overlap/';
const pages = {
  student: `
    <div class="name">Name ____________________________________ &nbsp; Date _________________</div>
    <h1>Would you reuse this answer?</h1>
    <p>A field is a blank in a prompt. Two fields can have the same name and ask for very different information. Today you’ll test a shortcut for deciding when to reuse a saved answer.</p>
    <h2>01 &nbsp; Same name, different task <span>4 min</span></h2>
    <p>Both templates ask for <b>PROBLEM</b>. A student saves “Solve 3x + 2 = 11.” Circle the task where this fits. Write a better answer for the other task.</p>
    <div class="pair"><div><b>Homework Mistake Finder</b><br>What question did your teacher set?</div><div><b>Brand Storytelling</b><br>What problem inspired the business?</div></div>
    <div class="lines"></div>
    <h2>02 &nbsp; Different names, similar task <span>6 min</span></h2>
    <p>Open the <a href="${url}#teaching-kit">classroom activity</a>. Record the exact results, then select all three extra labels. On paper, use the counts below. Each template appears in at most one of these groups.</p>
    <div class="strip">AUDIENCE 10 &nbsp; · &nbsp; TARGET_AUDIENCE 6 &nbsp; · &nbsp; AUDIENCE_TYPE 1 &nbsp; · &nbsp; AUDIENCE_DESCRIPTION 1</div>
    <p>Exact matches ________ &nbsp; All four labels ________ &nbsp; Additional templates ________</p>
    <p>Would “new managers” give enough context for both a chart and a speech? What else would you ask before reusing it?</p>
    <div class="lines"></div>
    <h2>03 &nbsp; Count matching pairs <span>5 min</span></h2>
    <p>Each pair counts once if it shares one or more exact names. Divide matches by all pairs in the same row. Round to two decimal places.</p>
    <table><tr><th>Category</th><th>Matches</th><th>All pairs</th><th>Match rate</th></tr>
    <tr><td>Same</td><td>375</td><td>2,242</td><td>________ %</td></tr>
    <tr><td>Different</td><td>265</td><td>13,334</td><td>________ %</td></tr></table>
    <p>Would you automatically reuse answers within a category? Give one reason.</p><div class="lines"></div>`,
  instructor: `
    <h1>Instructor key</h1>
    <p>Students distinguish a text match from a match in meaning. Use pairs of students, a calculator and the worksheet. The interactive version runs without a login or an AI service.</p>
    <h2>01 &nbsp; Same name, different task <span>4 min</span></h2>
    <p>The equation belongs in Homework Mistake Finder. A useful brand answer might be “Bike commuters in our town can’t get a flat fixed before work.” The equation is the assignment. The second answer describes an unmet need.</p>
    <div class="strip">Ask the class what could go wrong if a form filled the second field automatically.</div>
    <h2>02 &nbsp; Different names, similar task <span>6 min</span></h2>
    <p><b>10 exact matches, 18 grouped matches, 8 additional templates.</b> A chart may need to support a decision. A speech may need to persuade the same people to take action. Accept a different answer if the student explains what context transfers.</p>
    <p>Check the activity by adding labels in order. A matching pair shares any field after grouping. An existing match does not count twice.</p>
    <table><tr><th>Rule, cumulative</th><th>Audience templates</th><th>Matching pairs</th></tr>
    <tr><td>AUDIENCE only</td><td>10</td><td>640</td></tr>
    <tr><td>Add TARGET_AUDIENCE</td><td>16</td><td>695</td></tr>
    <tr><td>Add AUDIENCE_TYPE</td><td>17</td><td>710</td></tr>
    <tr><td>Add AUDIENCE_DESCRIPTION</td><td>18</td><td>725</td></tr></table>
    <h2>03 &nbsp; Count matching pairs <span>5 min</span></h2>
    <p><b>Same category</b> &nbsp; 375 ÷ 2,242 = 16.73% &nbsp; · &nbsp; <b>Different categories</b> &nbsp; 265 ÷ 13,334 = 1.99%.</p>
    <p>There are 177 × 176 ÷ 2 = 15,576 unordered pairs. The overall exact match rate is 640 ÷ 15,576 = 4.11%. Each template occurs in 176 pairs, so the observations are dependent. One catalog cannot establish how often users reuse answers or how well models perform.</p>
    <p><b>Exit check.</b> Look for one example of changed meaning, one justified grouping decision and both correct rates. A sound reuse rule shows the saved answer and asks before filling.</p>
    <p><b>Spreadsheet extension.</b> Filter <a href="${url}pairs.csv">pairs.csv</a> by same_category (1 or 0). Count rows where shared_count is at least 1, then divide by the full size of that category group.</p>`,
};
const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: {width: 816, height: 1056} });
  for (const [name, body] of Object.entries(pages)) {
    const path = root + name + '.pdf';
    await page.setContent(`<!doctype html><html lang="en"><meta charset="UTF-8"><title>AI Prompt Index · ${name} handout</title>
    <style>
    @page{size:letter;margin:0}
    *{box-sizing:border-box;-webkit-print-color-adjust:exact}
    body{margin:0;padding:36px 54px;color:#132d2c;font:14.5px/1.34 Arial,sans-serif}
    header,footer{display:flex;justify-content:space-between;align-items:center}
    header{border-bottom:3px solid #12675f;font-weight:bold;padding-bottom:11px;letter-spacing:1.4px;font-size:12px;color:#12675f}
    .name{margin:12px 0;font-size:14px}
    h1{font: bold 38px/1.12 Georgia;margin:15px 0 10px;letter-spacing:-1px}
    h2{margin:16px 0 7px;font-size:19px;color:#12675f}
    span{float:right;font-size:13px;margin-top:4px}
    p{margin:9px 0}a{color:#12675f}
    .pair,.strip{background:#edf6f2;padding:9px 12px;border-left:3px solid #12675f;margin:10px 0;font-size:14px}
    .pair{display:grid;grid-template-columns:1fr 1fr;gap:12px}
    .strip{font-size:13px}
    .lines{height:51px;background:repeating-linear-gradient(transparent 0 24px,#889c98 24px 25px)}
    table{width:100%;border-collapse:collapse;font-size:14px}
    td,th{padding:5px 10px;border-bottom:1px solid #bbceca;text-align:left}
    th{background:#edf6f2}
    footer{position:absolute;left:60px;right:60px;bottom:35px;border-top:1px solid #789b93;font-size:12px;padding-top:12px}
    </style><header>AI PROMPT INDEX <div>${name.toUpperCase()} &nbsp; / &nbsp; 15 MINUTES</div></header>
    <main>${body}</main>
    <footer><a href="${url}#teaching-kit">aipromptindex.io/research/prompt-overlap/#teaching-kit</a><div>Catalog snapshot · 19 Dec 2026</div></footer></html>`);
    const gap = await page.evaluate(() => document.querySelector('footer').getBoundingClientRect().top - document.querySelector('main').getBoundingClientRect().bottom);
    assert.ok(gap > 10, name + ' footer gap ' + gap);
    await page.pdf({path,printBackground:true,preferCSSPageSize:true,tagged:true});
    assert.equal(readFileSync(path, 'latin1').match(/\/Type\s*\/Page\b/g)?.length, 1);
  }
} finally {
  await browser.close();
}
