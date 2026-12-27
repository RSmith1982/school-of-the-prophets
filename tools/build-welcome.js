// Builds welcome.html from the One Blood, One Body template and tools/welcome-content.js
const fs = require('fs'), path = require('path');
const repo = path.join(__dirname, '..');
const C = require('./welcome-content.js');
let h = fs.readFileSync(path.join(repo, 'one-blood-one-body.html'), 'utf8');

const title = C.title;
h = h.replace(/<title>[^<]*<\/title>/, `<title>${title} \u2014 The School of The Prophets</title>`);
h = h.replace(/<h2>One Blood, One Body: Keeping Race War Out of the Church<\/h2>/, `<h2>${title}</h2>`);
h = h.replace(/<p class="lesson" style="max-width:var\(--measure\)">How the enemy uses race[^<]*<\/p>/, `<p class="lesson" style="max-width:var(--measure)">${C.blurb} Every student begins here. Each section is a reading with a short check. Enter your name as it should appear on your certificate, then begin.</p>`);

// table of contents
const toc = C.lessons.map((l, i) => `      <li><a href="#lesson-${i + 1}">${l.title}</a></li>`).join('\n');
h = h.replace(/<ol class="toc">[\s\S]*?<\/ol>/, `<ol class="toc">\n${toc}\n    </ol>`);

// lessons
const esc = s => s;
const lessons = C.lessons.map((l, i) => {
  const n = i + 1;
  const pts = l.key.points.map(p => `<li>${p}</li>`).join('');
  return `<h3 id="lesson-${n}">${n}. ${l.title}</h3><figure class="ill"><img src="images/welcome-${n}.svg" alt="${l.alt}" loading="lazy" width="800" height="450"><figcaption>${l.caption}</figcaption></figure>${l.html.trim()}
<aside class="key"><div class="key-t">${l.key.t}</div><p>${l.key.p}</p><ul class="key-points">${pts}</ul><blockquote class="verse"><span class="vh">From the Holy Bible</span>\u201c${l.key.verse}\u201d<cite>${l.key.ref}</cite></blockquote></aside>
<div class="check" data-check="${i}"></div>`;
}).join('\n');
h = h.replace(/<div class="lesson">[\s\S]*?<\/div>\n\n    <div class="actions">/, `<div class="lesson">\n${lessons}\n      </div>\n\n    <div class="actions">`);

// assessment intro
h = h.replace(/<p class="lesson">Sixteen questions\./, `<p class="lesson">Twenty questions.`);

// script data
h = h.replace(/const COURSE = \{[\s\S]*?\};/, `const COURSE = {\n  title: ${JSON.stringify(title)},\n  assessment: ${JSON.stringify(title)},\n  pass: 80, honors: 90\n};`);
h = h.replace(/const T = \{[^\n]*\};/, `const T = ${JSON.stringify(C.topics)};`);
h = h.replace(/const QUESTIONS = \[[\s\S]*?\n\];/, `const QUESTIONS = [\n${C.questions.map(q => ' ' + JSON.stringify(q) + ',').join('\n')}\n];`);
h = h.replace(/const LESSONS = \[[^\n]*\];/, `const LESSONS = ${JSON.stringify(C.lessons.map(l => l.title))};`);
h = h.replace(/const CHECKS = \[[^\n]*\];/, `const CHECKS = ${JSON.stringify(C.lessons.map(l => l.check))};`);

// debate request link in the reading's actions
h = h.replace(`<button class="btn gold" id="toExam" type="button">Take the assessment</button>\n      <button class="btn ghost" data-goto="1" type="button">Back</button>`,
  `<button class="btn gold" id="toExam" type="button">Take the assessment</button>\n      <button class="btn ghost" data-goto="1" type="button">Back</button>\n      <a class="btn ghost" href="debate-request.html?course=welcome">Request a debate on this course</a>`);

fs.writeFileSync(path.join(repo, 'welcome.html'), h);
console.log('welcome.html written:', C.lessons.length, 'lessons,', C.questions.length, 'questions');
