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
// ---- Prophecy (shown in purple on the page). Whole books, or passages as "Book c:v-v" segments.
const PROPHETIC_BOOKS = ['Isaiah', 'Jeremiah', 'Ezekiel', 'Hosea', 'Joel', 'Amos', 'Obadiah', 'Micah', 'Nahum', 'Habakkuk', 'Zephaniah', 'Haggai', 'Zechariah', 'Malachi', '1 Enoch', '2 Enoch'];
const PROPHETIC_PASSAGES = `
Genesis 3:14-19; Genesis 6:3; Genesis 6:13-17; Genesis 9:25-27; Genesis 12:1-3; Genesis 13:14-17; Genesis 15:13-21; Genesis 16:10-12; Genesis 17:4-8; Genesis 17:16; Genesis 17:19-21; Genesis 18:10; Genesis 18:14; Genesis 22:16-18; Genesis 25:23; Genesis 26:2-5; Genesis 27:27-29; Genesis 27:39-40; Genesis 28:13-15; Genesis 35:10-12; Genesis 37:5-11; Genesis 40:12-19; Genesis 41:25-32; Genesis 46:3-4; Genesis 48:19-20; Genesis 49:1-27; Genesis 50:24
Exodus 3:16-22; Exodus 4:21-23; Exodus 7:1-5; Exodus 11:4-8; Exodus 12:12-13; Exodus 23:20-31; Exodus 34:10-11
Leviticus 26:3-45
Numbers 14:28-35; Numbers 23:7-10; Numbers 23:18-24; Numbers 24:3-9; Numbers 24:15-24
Deuteronomy 4:25-31; Deuteronomy 18:15-19; Deuteronomy 28:1-68; Deuteronomy 29:22-28; Deuteronomy 30:1-10; Deuteronomy 31:16-21; Deuteronomy 31:29; Deuteronomy 32:1-43; Deuteronomy 33:1-29
Joshua 6:26; Judges 13:3-5; 1 Samuel 2:27-36; 1 Samuel 3:11-14; 1 Samuel 8:11-18; 1 Samuel 10:1-7; 1 Samuel 13:13-14; 1 Samuel 15:28; 1 Samuel 28:16-19
2 Samuel 7:8-16; 2 Samuel 12:10-14; 2 Samuel 23:1-7; 1 Chronicles 17:7-14
1 Kings 9:3-9; 1 Kings 11:29-39; 1 Kings 13:1-3; 1 Kings 14:7-16; 1 Kings 16:1-4; 1 Kings 17:1; 1 Kings 17:14; 1 Kings 20:13-14; 1 Kings 20:22; 1 Kings 20:28; 1 Kings 20:36; 1 Kings 20:42; 1 Kings 21:19-24; 1 Kings 22:17-28
2 Kings 1:3-4; 2 Kings 1:6; 2 Kings 1:16; 2 Kings 2:21; 2 Kings 3:16-19; 2 Kings 4:16; 2 Kings 5:27; 2 Kings 7:1-2; 2 Kings 8:10-13; 2 Kings 9:6-10; 2 Kings 10:30; 2 Kings 13:17-19; 2 Kings 19:20-34; 2 Kings 20:5-6; 2 Kings 20:16-18; 2 Kings 21:10-15; 2 Kings 22:15-20
2 Chronicles 7:12-22; 2 Chronicles 12:5-8; 2 Chronicles 15:1-7; 2 Chronicles 16:7-9; 2 Chronicles 18:16-27; 2 Chronicles 19:2-3; 2 Chronicles 20:14-17; 2 Chronicles 21:12-15; 2 Chronicles 24:20; 2 Chronicles 25:7-9; 2 Chronicles 25:15-16; 2 Chronicles 34:23-28; 2 Chronicles 36:21
Job 19:25-27
Psalm 2:1-12; Psalm 16:8-11; Psalm 22:1-31; Psalm 40:6-8; Psalm 41:9; Psalm 45:1-17; Psalm 68:18; Psalm 69:1-36; Psalm 72:1-20; Psalm 89:19-37; Psalm 102:25-27; Psalm 110:1-7; Psalm 118:22-26; Psalm 132:11-18
Daniel 2:31-45; Daniel 4:10-27; Daniel 5:25-28; Daniel 7:1-28; Daniel 8:1-27; Daniel 9:1-27; Daniel 10:1-21; Daniel 11:1-45; Daniel 12:1-13
Jonah 3:4
`.split(/[\n;]/).map(s => s.trim()).filter(Boolean).map(parseSeg);
function isProphecy(book, ch, v) {
  if (PROPHETIC_BOOKS.includes(book)) return true;
  for (const p of PROPHETIC_PASSAGES) {
    if (p.book !== book || ch < p.c1 || ch > p.c2) continue;
    if (p.v1 == null) return true;
    if (p.c1 === p.c2) { if (v >= p.v1 && v <= p.v2) return true; }
    else if (ch === p.c1) { if (v >= p.v1) return true; }
    else if (ch === p.c2) { if (v <= p.v2) return true; }
    else return true;
  }
  return false;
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
    out.push(...vs.map(([v, t]) => isProphecy(seg.book, ch, v) ? [v, t, 1] : [v, t]));
  }
  return out;
}

const lines = fs.readFileSync(path.join(__dirname, 'old-testament-plan.txt'), 'utf8').split('\n');
const plan = []; let part = null, n = 0; const seen = new Map();
for (let raw of lines) {
  raw = raw.trim(); if (!raw) continue;
  if (raw.startsWith('## ')) { part = raw.slice(3); continue; }
  let added = false; if (raw.startsWith('* ')) { added = true; raw = raw.slice(2); }
  const [refs, note] = raw.split('|').map(s => s.trim());
  const segs = []; for (const r of refs.split(';')) { let t = r.trim(); if (!/[A-Za-z]/.test(t) && segs.length) t = segs[segs.length - 1].book + ' ' + t; segs.push(parseSeg(t)); }
  const sections = segs.map(seg => ({ book: BOOKS[seg.book].code, label: label(seg), src: BOOKS[seg.book].src, text: textFor(seg), _seg: seg }));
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
// ---- Prophecy numbering and fulfilment links (Stage 2)
const FUL = require('./old-testament-fulfilments.js');
// verse index: "Book ch:v" -> reading n (first occurrence)
const vindex = new Map();
for (const e of plan) for (const sec of e.sections) { const seg = sec._seg; let ch = seg.c1; for (const it of sec.text) { if (it[0] === 'c') { ch = +String(it[1]).match(/(\d+)$/)[1]; continue; } const key = seg.book + ' ' + ch + ':' + it[0]; if (!vindex.has(key)) vindex.set(key, e.n); } }
function parseRef(r) { const m = r.match(/^(.*?)\s+(\d+)(?::(\d+))?/); return m ? { book: m[1], ch: +m[2], v: m[3] ? +m[3] : 1 } : null; }
function proofFor(pr) { if (pr.url) return { t: pr.t, url: pr.url }; const ref = pr.t || pr; const q = parseRef(ref); if (q && BOOKS[q.book]) { const n = vindex.get(q.book + ' ' + q.ch + ':' + q.v); if (n) return { t: ref, n }; } return { t: ref, url: 'https://www.biblegateway.com/passage/?search=' + encodeURIComponent(ref) + '&version=KJV' }; }
const prophecies = []; let pn = 0;
for (const e of plan) for (const sec of e.sections) { const seg = sec._seg; let ch = seg.c1, run = null;
  for (const it of sec.text) { if (it[0] === 'c') { ch = +String(it[1]).match(/(\d+)$/)[1]; run = null; continue; }
    if (!it[2]) { run = null; continue; }
    if (!run) { pn++; run = { n: pn, r: e.n, ref: (seg.book === 'Psalm' ? 'Psalm' : BOOKS[seg.book].label) + ' ' + ch + ':' + it[0], proof: [] }; prophecies.push(run); it[3] = pn; }
    run.last = it[0]; const f = FUL[seg.book + ' ' + ch + ':' + it[0]]; if (f) for (const pr of f) { const x = proofFor(pr); if (!run.proof.some(y => y.t === x.t)) run.proof.push(x); } } }
for (const r of prophecies) { if (r.last && !r.ref.endsWith(':' + r.last)) r.ref += '–' + r.last; delete r.last; }
for (const e of plan) for (const sec of e.sections) delete sec._seg;
console.log('prophecies:', prophecies.length, 'with proof:', prophecies.filter(r => r.proof.length).length, 'fulfilment keys unused:', Object.keys(FUL).filter(k => !vindex.has(k)).join(', ') || 'none');
const books = {}; for (const [name, B] of Object.entries(BOOKS)) books[B.code] = B.label;
fs.writeFileSync(path.join(__dirname, '..', 'old-testament-reading-plan-data.js'), 'const DATA=' + JSON.stringify({ books, plan, prophecies }) + ';\n');
console.log('readings:', plan.length, 'parts:', new Set(plan.map(p => p.part)).size, 'added:', plan.filter(p => p.added).length, 'coverage issues:', report.length);
