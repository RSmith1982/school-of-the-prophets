#!/usr/bin/env node
// One Voice: narrates the Old Testament reading plan, one mp3 per reading, with the Kokoro voice (sid 6, speed 0.95).
// Usage: node tools/one-voice.js [--minutes N] [--only n,n,...]
// Idempotent: skips readings whose mp3 already exists. Writes audio/ot/rNNN.mp3 and audio/ot/index.json.
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const ROOT = path.resolve(__dirname, '..');
const OUT = path.join(ROOT, 'audio', 'ot');
const GUITAR = '/home/claude/guitar';
const MODEL = path.join(GUITAR, 'models', 'kokoro-en-v0_19');
const args = process.argv.slice(2);
const minutes = +(args[args.indexOf('--minutes') + 1] || 0) || 0;
const only = args.includes('--only') ? args[args.indexOf('--only') + 1].split(',').map(Number) : null;
const deadline = minutes ? Date.now() + minutes * 60000 : Infinity;

fs.mkdirSync(OUT, { recursive: true });
const src = fs.readFileSync(path.join(ROOT, 'old-testament-reading-plan-data.js'), 'utf8');
const DATA = new Function(src.replace(/^const DATA=/, 'return ') + ';')();
const BOOKS = DATA.books;

function refToSpeech(ref) {
  return ref
    .replace(/(\d+):(\d+)[–-](\d+)/g, 'chapter $1, verses $2 to $3')
    .replace(/(\d+):(\d+)/g, 'chapter $1, verse $2')
    .replace(/(\b\d+)[–-](\d+)\b/g, 'chapters $1 to $2')
    .replace(/\b(\d+)\s+(Samuel|Kings|Chronicles|Enoch|Maccabees)/g, (m, n, b) => ['First', 'Second', 'Third'][n - 1] + ' ' + b)
    .replace(/;/g, '.');
}
function clean(t) {
  return String(t)
    .replace(/\[\d+:\d+[a-z]?\]/g, ' ')        // [5:6a] editorial markers
    .replace(/[⌈⌉⌊⌋]/g, '')
    .replace(/\s\.\s\.\s\./g, '…')
    .replace(/--/g, ', ')
    .replace(/\bLORD\b/g, 'Lord')
    .replace(/\s+/g, ' ')
    .trim();
}
function narration(d) {
  const parts = [];
  parts.push(`Reading ${d.n}. ${refToSpeech(d.ref)}.`);
  if (d.note) parts.push(clean(d.note) + '.');
  for (const s of d.sections) {
    let first = true;
    for (const it of s.text) {
      if (it[0] === 'c') { parts.push(refToSpeech(String(it[1]).replace(/(\D)\s(\d+)$/, '$1 chapter $2')) + '.'); first = false; continue; }
      if (typeof it[0] !== 'number') continue;
      if (first) { parts.push(refToSpeech(s.label) + '.'); first = false; }
      const v = clean(it[1]);
      if (v) parts.push(/[.!?;:,'"’”)]$/.test(v) ? v : v + '.');
    }
  }
  return parts.join(' ');
}

let tts = null;
function getTts() {
  if (tts) return tts;
  const sherpa = require(path.join(GUITAR, 'node_modules', 'sherpa-onnx-node'));
  tts = new sherpa.OfflineTts({ model: { kokoro: { model: MODEL + '/model.onnx', voices: MODEL + '/voices.bin', tokens: MODEL + '/tokens.txt', dataDir: MODEL + '/espeak-ng-data' }, numThreads: 2, debug: 0, provider: 'cpu' }, maxNumSentences: 1 });
  tts._sherpa = sherpa;
  return tts;
}
// Synthesize in chunks of ~600 characters at sentence boundaries, concatenate, write mp3.
function synth(text, mp3) {
  const t = getTts();
  const sentences = text.match(/[^.!?]+[.!?]+["’”)]?\s*|[^.!?]+$/g) || [text];
  const chunks = []; let cur = '';
  for (const s of sentences) { if ((cur + s).length > 600 && cur) { chunks.push(cur); cur = ''; } cur += s; }
  if (cur.trim()) chunks.push(cur);
  const wavs = [];
  chunks.forEach((c, i) => {
    const a = t.generate({ text: c.trim(), sid: 6, speed: 0.95 });
    const w = `${mp3}.${i}.wav`; t._sherpa.writeWave(w, { samples: a.samples, sampleRate: a.sampleRate }); wavs.push(w);
  });
  const list = `${mp3}.list`; fs.writeFileSync(list, wavs.map(w => `file '${w}'`).join('\n'));
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', list, '-af', 'loudnorm=I=-18:TP=-2:LRA=9,apad=pad_dur=0.6', '-ac', '1', '-ar', '22050', '-c:a', 'libmp3lame', '-b:a', '32k', mp3 + '.tmp.mp3']);
  fs.renameSync(mp3 + '.tmp.mp3', mp3);
  for (const w of wavs) fs.unlinkSync(w); fs.unlinkSync(list);
  const dur = +execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', mp3]).toString();
  return dur;
}

const indexPath = path.join(OUT, 'index.json');
const index = fs.existsSync(indexPath) ? JSON.parse(fs.readFileSync(indexPath, 'utf8')) : { voice: 'Kokoro 6', readings: {} };
let made = 0;
for (const d of DATA.plan) {
  if (only && !only.includes(d.n)) continue;
  const mp3 = path.join(OUT, `r${String(d.n).padStart(3, '0')}.mp3`);
  if (fs.existsSync(mp3) && index.readings[d.n]) continue;
  if (Date.now() > deadline) break;
  const t0 = Date.now();
  const dur = synth(narration(d), mp3);
  index.readings[d.n] = { d: Math.round(dur), b: fs.statSync(mp3).size };
  fs.writeFileSync(indexPath, JSON.stringify(index));
  made++;
  console.log(`r${d.n} ${Math.round(dur)}s in ${Math.round((Date.now() - t0) / 1000)}s`);
}
const total = Object.keys(index.readings).length;
console.log(`done: ${made} new, ${total}/${DATA.plan.length} readings have audio`);
