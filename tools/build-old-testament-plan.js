// Build old-testament-reading-plan-data.js from plan.txt and public-domain sources. Node only.
const fs = require('fs'), path = require('path');
const R = '/tmp/claude-0/s/760446457770/scratchpad/repos';
const kjv = JSON.parse(fs.readFileSync(path.join(R, '../src/KJV.json'), 'utf8'));
const KJV = {}; for (const b of kjv.books) KJV[b.name] = b;
const deut = n => JSON.parse(fs.readFileSync(path.join(R, 'deut/sources/en', n, n + '.json'), 'utf8')).books[0];
const E1 = deut('1-enoch'), E2 = deut('2-enoch'), M1 = deut('1-maccabees'), M2 = deut('2-maccabees');
// repair the 1 Enoch source: chapter 44 is absent and chapter 91:12-17 is stored as a second "91"
{ const ch91 = E1.chapters.filter(c => c.chapter === 91); if (ch91.length === 2) { const base = ch91[0].verses.length; ch91[1].verses.forEach((v, i) => ch91[0].verses.push({ verse: base + i + 1, text: v.text })); E1.chapters.splice(E1.chapters.indexOf(ch91[1]), 1); }
  if (!E1.chapters.find(c => c.chapter === 44)) { const i = E1.chapters.findIndex(c => c.chapter === 45); E1.chapters.splice(i, 0, { chapter: 44, verses: [{ verse: 1, text: "Also another phenomenon I saw in regard to the lightnings: how some of the stars arise and become lightnings and cannot part with their new form." }] }); } }
// 3 Maccabees from USFM
const usfm = fs.readFileSync(path.join(R, 'modern-brenton-septuagint/data/source/usfm/57-3MAenglxxup.usfm'), 'utf8');
const M3 = { chapters: [] }; let cur = null;
for (const line of usfm.split('\n')) {
  const c = line.match(/^\\c (\d+)/); if (c) { cur = { chapter: +c[1], verses: [] }; M3.chapters.push(cur); continue; }
  const v = line.match(/^\\v (\d+)\s+(.*)$/); if (v && cur) { let t = v[2].replace(/\\sc\s|\\sc\*/g, '').replace(/\\f .*?\\f\*/g, '').replace(/\\[a-z]+\*?/g, '').replace(/\s+/g, ' ').trim(); cur.verses.push({ verse: +v[1], text: t }); }
}
const BOOKS = { // display name -> {code, label, get(ch) -> [[v,t],...], src}
  'Genesis': k('GEN', 'Genesis'), 'Exodus': k('EXO', 'Exodus'), 'Leviticus': k('LEV', 'Leviticus'), 'Numbers': k('NUM', 'Numbers'), 'Deuteronomy': k('DEU', 'Deuteronomy'),
  'Joshua': k('JOS', 'Joshua'), 'Judges': k('JDG', 'Judges'), 'Ruth': k('RUT', 'Ruth'), '1 Samuel': k('1SA', 'I Samuel', '1 Samuel'), '2 Samuel': k('2SA', 'II Samuel', '2 Samuel'),
  '1 Kings': k('1KI', 'I Kings', '1 Kings'), '2 Kings': k('2KI', 'II Kings', '2 Kings'), '1 Chronicles': k('1CH', 'I Chronicles', '1 Chronicles'), '2 Chronicles': k('2CH', 'II Chronicles', '2 Chronicles'),
  'Ezra': k('EZR', 'Ezra'), 'Nehemiah': k('NEH', 'Nehemiah'), 'Esther': k('EST', 'Esther'), 'Job': k('JOB', 'Job'), 'Psalm': k('PSA', 'Psalms', 'Psalm'), 'Proverbs': k('PRO', 'Proverbs'),
  'Ecclesiastes': k('ECC', 'Ecclesiastes'), 'Song of Solomon': k('SNG', 'Song of Solomon'), 'Isaiah': k('ISA', 'Isaiah'), 'Jeremiah': k('JER', 'Jeremiah'), 'Lamentations': k('LAM', 'Lamentations'),
  'Ezekiel': k('EZK', 'Ezekiel'), 'Daniel': k('DAN', 'Daniel'), 'Hosea': k('HOS', 'Hosea'), 'Joel': k('JOL', 'Joel'), 'Amos': k('AMO', 'Amos'), 'Obadiah': k('OBA', 'Obadiah'), 'Jonah': k('JON', 'Jonah'),
  'Micah': k('MIC', 'Micah'), 'Nahum': k('NAM', 'Nahum'), 'Habakkuk': k('HAB', 'Habakkuk'), 'Zephaniah': k('ZEP', 'Zephaniah'), 'Haggai': k('HAG', 'Haggai'), 'Zechariah': k('ZEC', 'Zechariah'), 'Malachi': k('MAL', 'Malachi'),
  '1 Enoch': d('1EN', '1 Enoch', E1, 'R. H. Charles, 1917'), '2 Enoch': d('2EN', '2 Enoch', E2, 'W. R. Morfill and R. H. Charles, 1896'),
  '1 Maccabees': d('1MA', '1 Maccabees', M1, 'King James Version Apocrypha, 1611'), '2 Maccabees': d('2MA', '2 Maccabees', M2, 'King James Version Apocrypha, 1611'),
  '3 Maccabees': d('3MA', '3 Maccabees', M3, "Brenton's Septuagint, 1851"),
};
function k(code, kname, label) { return { code, label: label || kname, src: 'King James Version', get: ch => { const c = KJV[kname].chapters.find(x => x.chapter === ch); if (!c) throw new Error('no ' + kname + ' ' + ch); return c.verses.map(v => [v.verse, esc(v.text)]); } }; }
function d(code, label, book, src) { return { code, label, src, get: ch => { const c = book.chapters.find(x => x.chapter === ch); if (!c) throw new Error('no ' + label + ' ' + ch); return c.verses.map(v => [v.verse, esc(v.text)]); } }; }
function esc(s) { return s.replace(/[<>]/g, m => ({ '<': '&lt;', '>': '&gt;' }[m])).replace(/\s+/g, ' ').trim(); }

// parse a segment like "Genesis 5:21-24", "Job 4-7", "Numbers 8:1-9:14", "Obadiah 1", "Psalm 90"
function parseSeg(s) {
  s = s.trim();
  const m = s.match(/^(.*?)\s+(\d+)(?::(\d+))?(?:-(\d+)(?::(\d+))?)?$/);
  if (!m) throw new Error('bad segment: ' + s);
  const book = m[1].trim(); const c1 = +m[2], v1 = m[3] ? +m[3] : null, x = m[4] ? +m[4] : null, v2 = m[5] ? +m[5] : null;
  let c2, startV = v1, endV = null;
  if (v1 == null) { c2 = x || c1; }                       // chapters c1..x
  else if (x == null) { c2 = c1; endV = v1; }             // single verse
  else if (v2 == null) { c2 = c1; endV = x; }             // c1:v1-x  (same chapter)
  else { c2 = x; endV = v2; }                             // c1:v1-c2:v2
  return { book, c1, c2, v1: startV, v2: endV };
}
function label(seg) {
  const B = BOOKS[seg.book]; const name = seg.book === 'Psalm' ? 'Psalm' : B.label;
  if (seg.v1 == null) return seg.c1 === seg.c2 ? `${name} ${seg.c1}` : `${name} ${seg.c1}–${seg.c2}`;
  if (seg.c1 === seg.c2) return seg.v1 === seg.v2 ? `${name} ${seg.c1}:${seg.v1}` : `${name} ${seg.c1}:${seg.v1}–${seg.v2}`;
  return `${name} ${seg.c1}:${seg.v1}–${seg.c2}:${seg.v2}`;
}
function textFor(seg) {
  const B = BOOKS[seg.book]; const out = [];
  for (let ch = seg.c1; ch <= seg.c2; ch++) {
    let vs = B.get(ch);
    if (seg.v1 != null) {
      if (ch === seg.c1 && ch === seg.c2) vs = vs.filter(([v]) => v >= seg.v1 && v <= seg.v2);
      else if (ch === seg.c1) vs = vs.filter(([v]) => v >= seg.v1);
      else if (ch === seg.c2) vs = vs.filter(([v]) => v <= seg.v2);
    }
    if (seg.c1 !== seg.c2) out.push(['c', `${seg.book === 'Psalm' ? 'Psalm' : B.label} ${ch}`]);
    out.push(...vs);
  }
  return out;
}

const lines = fs.readFileSync(path.join(__dirname, 'plan.txt'), 'utf8').split('\n');
const plan = []; let part = null, n = 0; const seen = new Map();
for (let raw of lines) {
  raw = raw.trim(); if (!raw) continue;
  if (raw.startsWith('## ')) { part = raw.slice(3); continue; }
  let added = false; if (raw.startsWith('* ')) { added = true; raw = raw.slice(2); }
  const [refs, note] = raw.split('|').map(s => s.trim());
  const segs = []; for (const r of refs.split(';')) { let t = r.trim(); if (!/[A-Za-z]/.test(t) && segs.length) t = segs[segs.length - 1].book + ' ' + t; segs.push(parseSeg(t)); }
  const sections = segs.map(seg => ({ book: BOOKS[seg.book].code, label: label(seg), src: BOOKS[seg.book].src, text: textFor(seg) }));
  for (const seg of segs) { let ch = seg.c1; for (const [v] of textFor(seg)) { if (v === 'c') { continue; } } }
  for (const seg of segs) { const B = BOOKS[seg.book]; for (let ch = seg.c1; ch <= seg.c2; ch++) { let vs = B.get(ch).map(([v]) => v); if (seg.v1 != null) { if (seg.c1 === seg.c2) vs = vs.filter(v => v >= seg.v1 && v <= seg.v2); else if (ch === seg.c1) vs = vs.filter(v => v >= seg.v1); else if (ch === seg.c2) vs = vs.filter(v => v <= seg.v2); } const S = seen.get(seg.book + ' ' + ch) || []; S.push(...vs); seen.set(seg.book + ' ' + ch, S); } }
  n++;
  const first = segs[0];
  plan.push({ n, part, added, ps: first.book === 'Psalm' && segs.length === 1, ref: sections.map(s => s.label).join('; '), note, sections });
}
// coverage report: OT books full? psalms once?
const report = [];
for (const [name, B] of Object.entries(BOOKS)) {
  const total = (B.code.length === 3 && KJV[Object.keys(KJV).find(k2 => KJV[k2] === (KJV[name] || KJV[{ '1 Samuel': 'I Samuel', '2 Samuel': 'II Samuel', '1 Kings': 'I Kings', '2 Kings': 'II Kings', '1 Chronicles': 'I Chronicles', '2 Chronicles': 'II Chronicles', 'Psalm': 'Psalms' }[name]]))]) || null;
}
function chapCount(name) { const m = { '1 Samuel': 'I Samuel', '2 Samuel': 'II Samuel', '1 Kings': 'I Kings', '2 Kings': 'II Kings', '1 Chronicles': 'I Chronicles', '2 Chronicles': 'II Chronicles', 'Psalm': 'Psalms' }; const kb = KJV[m[name] || name]; if (kb) return kb.chapters.map(c => [c.chapter, c.verses.length]); const db = { '1 Enoch': E1, '2 Enoch': E2, '1 Maccabees': M1, '2 Maccabees': M2, '3 Maccabees': M3 }[name]; return db.chapters.map(c => [c.chapter, c.verses.length]); }
for (const name of Object.keys(BOOKS)) {
  for (const [ch, cnt] of chapCount(name)) {
    const used = seen.get(name + ' ' + ch) || []; const uniq = new Set(used);
    if (uniq.size < cnt) report.push(`${name} ${ch}: ${uniq.size}/${cnt} verses used`);
    if (used.length > uniq.size && !(name === 'Daniel' && (ch === 8 || ch === 11)) && !name.includes('Enoch')) report.push(`${name} ${ch}: ${used.length - uniq.size} verses repeated`);
  }
}
fs.writeFileSync(path.join(__dirname, 'coverage.txt'), report.join('\n') || 'complete');
const books = {}; for (const [name, B] of Object.entries(BOOKS)) books[B.code] = B.label;
fs.writeFileSync(path.join(__dirname, 'old-testament-reading-plan-data.js'), 'const DATA=' + JSON.stringify({ books, plan }) + ';\n');
console.log('readings:', plan.length, 'parts:', new Set(plan.map(p => p.part)).size, 'added:', plan.filter(p => p.added).length, 'coverage issues:', report.length);
