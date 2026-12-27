// Draws images/welcome-1..7.svg in the School's palette
const fs = require('fs'), path = require('path');
const out = path.join(__dirname, '..', 'images');
const NAVY = '#14213D', DEEP = '#0E1830', BURG = '#6B1F2E', GOLD = '#C9A24C', SOFT = '#E4CE8E', PARCH = '#F5EFE1', INK = '#221A14';
const head = (label) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 450" width="800" height="450" role="img" aria-label="${label}"><defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${DEEP}"/><stop offset="1" stop-color="#2B3A5E"/></linearGradient><radialGradient id="glow" cx=".5" cy=".4" r=".6"><stop offset="0" stop-color="#FFE9A3" stop-opacity=".55"/><stop offset="1" stop-color="#FFE9A3" stop-opacity="0"/></radialGradient><linearGradient id="wood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7A5A3A"/><stop offset="1" stop-color="#4E3820"/></linearGradient></defs><rect width="800" height="450" fill="url(#sky)"/>`;
const foot = `</svg>`;
const serif = `font-family="EB Garamond, Garamond, Georgia, serif"`;
const book = (x, y, w, h, color = PARCH) => `<g transform="translate(${x} ${y})"><path d="M0 0 Q${w / 4} -${h * .12} ${w / 2} 0 Q${3 * w / 4} -${h * .12} ${w} 0 L${w} ${h} Q${3 * w / 4} ${h * .88} ${w / 2} ${h} Q${w / 4} ${h * .88} 0 ${h}Z" fill="${color}" stroke="${GOLD}" stroke-width="3"/><path d="M${w / 2} 0 L${w / 2} ${h}" stroke="${GOLD}" stroke-width="2"/>${[0.25, 0.4, 0.55, 0.7].map(f => `<path d="M${w * .08} ${h * f} L${w * .44} ${h * f} M${w * .56} ${h * f} L${w * .92} ${h * f}" stroke="#B9A98A" stroke-width="2"/>`).join('')}</g>`;
const lamp = (x, y) => `<g transform="translate(${x} ${y})"><path d="M-40 0 L40 0 L22 -40 L-22 -40Z" fill="${GOLD}"/><rect x="-4" y="-120" width="8" height="80" fill="${GOLD}"/><circle cx="0" cy="-120" r="8" fill="${GOLD}"/><ellipse cx="0" cy="12" rx="120" ry="60" fill="url(#glow)"/></g>`;
const cross = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-5" y="-60" width="10" height="120" fill="${GOLD}"/><rect x="-35" y="-30" width="70" height="10" fill="${GOLD}"/></g>`;
const figure = (x, y, robe = BURG, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="0" cy="2" rx="22" ry="5" fill="rgba(0,0,0,.2)"/><path d="M-20 0 L-16 -60 L16 -60 L20 0 Z" fill="${robe}"/><rect x="-12" y="-70" width="24" height="14" rx="4" fill="${robe}"/><circle cx="0" cy="-84" r="15" fill="#5A3A26"/></g>`;

const imgs = {
  1: head('An open Holy Bible on a lectern with a lamp above it and the words Veritas and Fides on either side.') +
    `<rect x="0" y="330" width="800" height="120" fill="#3B2A1A"/><rect x="330" y="260" width="140" height="80" fill="url(#wood)"/><rect x="300" y="250" width="200" height="14" fill="#5A4530"/>` +
    lamp(400, 150) + book(290, 200, 220, 60) +
    `<text x="150" y="240" ${serif} font-size="54" fill="${SOFT}" text-anchor="middle" letter-spacing="8">VERITAS</text><text x="650" y="240" ${serif} font-size="54" fill="${SOFT}" text-anchor="middle" letter-spacing="8">FIDES</text>` +
    `<path d="M100 265 L200 265 M600 265 L700 265" stroke="${GOLD}" stroke-width="2"/>` + foot,
  2: head('A road climbing a hill through five gates labelled Disciple, Evangelist, Pastor, Prophet and Bishop, with a side path marked Minister.') +
    `<path d="M0 450 Q200 380 400 300 T800 120 L800 450Z" fill="#3E5A3A"/><path d="M0 450 Q250 420 420 330 T800 160 L800 450Z" fill="#2F4A2E"/>` +
    `<path d="M60 440 C200 400 300 340 420 300 C540 260 640 220 760 150" stroke="${SOFT}" stroke-width="22" fill="none" stroke-linecap="round"/><path d="M60 440 C200 400 300 340 420 300 C540 260 640 220 760 150" stroke="${PARCH}" stroke-width="12" fill="none" stroke-linecap="round" stroke-dasharray="26 18"/>` +
    `<path d="M300 365 C360 390 440 400 560 380" stroke="${SOFT}" stroke-width="14" fill="none" stroke-linecap="round"/>` +
    [[130, 420, 'Disciple'], [280, 370, 'Evangelist'], [420, 300, 'Pastor'], [560, 250, 'Prophet'], [720, 160, 'Bishop']].map(([x, y, t]) => `<g transform="translate(${x} ${y})"><rect x="-26" y="-70" width="8" height="70" fill="${GOLD}"/><rect x="18" y="-70" width="8" height="70" fill="${GOLD}"/><path d="M-30 -70 Q0 -100 30 -70" stroke="${GOLD}" stroke-width="8" fill="none"/><text x="0" y="-104" ${serif} font-size="22" fill="${PARCH}" text-anchor="middle">${t}</text></g>`).join('') +
    `<text x="560" y="412" ${serif} font-size="22" fill="${PARCH}" text-anchor="middle" font-style="italic">Minister</text>` + foot,
  3: head('Four numbered stones on a path: enrollment, reading, assessment, results, with an hourglass beside the path.') +
    `<rect x="0" y="330" width="800" height="120" fill="#4E3820"/>` +
    [[110, 'I', 'Enrollment'], [300, 'II', 'Reading'], [490, 'III', 'Assessment'], [680, 'IV', 'Results']].map(([x, r, t]) => `<g transform="translate(${x} 300)"><ellipse cx="0" cy="40" rx="70" ry="14" fill="rgba(0,0,0,.25)"/><path d="M-70 30 Q-70 -40 0 -45 Q70 -40 70 30 Q0 50 -70 30Z" fill="${PARCH}" stroke="${GOLD}" stroke-width="3"/><text x="0" y="8" ${serif} font-size="40" fill="${NAVY}" text-anchor="middle">${r}</text><text x="0" y="90" ${serif} font-size="24" fill="${SOFT}" text-anchor="middle">${t}</text></g>`).join('') +
    `<g transform="translate(730 140)"><path d="M-30 -60 L30 -60 L30 -50 L5 0 L30 50 L30 60 L-30 60 L-30 50 L-5 0 L-30 -50Z" fill="none" stroke="${GOLD}" stroke-width="5"/><path d="M-22 -50 L22 -50 L2 -8 L-2 -8Z" fill="${SOFT}"/><path d="M-24 52 L24 52 L8 30 L-8 30Z" fill="${SOFT}"/></g>` +
    lamp(400, 120) + foot,
  4: head('A staircase of seven steps rising from Witness to Instructor, with a pair of hands laid on a head at the top.') +
    [...Array(7)].map((_, i) => { const x = 60 + i * 95, y = 400 - i * 42; return `<rect x="${x}" y="${y}" width="${800 - x}" height="${450 - y}" fill="${i % 2 ? '#2E3C5E' : '#3A4A70'}" stroke="${GOLD}" stroke-width="2"/><text x="${x + 46}" y="${y - 10}" ${serif} font-size="20" fill="${SOFT}" text-anchor="middle">${i + 1}</text>`; }).join('') +
    `<text x="110" y="440" ${serif} font-size="22" fill="${PARCH}" text-anchor="middle" font-style="italic">Witness</text><text x="300" y="356" ${serif} font-size="22" fill="${PARCH}" text-anchor="middle" font-style="italic">Disciple of</text><text x="520" y="268" ${serif} font-size="22" fill="${PARCH}" text-anchor="middle" font-style="italic">Minister of</text><text x="700" y="186" ${serif} font-size="22" fill="${PARCH}" text-anchor="middle" font-style="italic">Instructor of</text>` +
    foot,
  5: head('A scroll unrolling across a table with a purple ribbon marking a passage and a small shaded note beside it.') +
    `<rect x="0" y="300" width="800" height="150" fill="url(#wood)"/>` +
    `<g transform="translate(120 150)"><rect x="0" y="0" width="560" height="170" fill="${PARCH}" stroke="${GOLD}" stroke-width="3"/><circle cx="0" cy="85" r="26" fill="#C8B48A" stroke="${GOLD}" stroke-width="3"/><circle cx="560" cy="85" r="26" fill="#C8B48A" stroke="${GOLD}" stroke-width="3"/>${[30, 55, 80, 105, 130].map(y => `<path d="M40 ${y} L520 ${y}" stroke="#B9A98A" stroke-width="3"/>`).join('')}<path d="M40 80 L300 80" stroke="#5b2c83" stroke-width="5"/><rect x="36" y="68" width="8" height="24" fill="#5b2c83"/><text x="350" y="86" ${serif} font-size="16" fill="#5b2c83" letter-spacing="2">PROPHECY 37</text></g>` +
    `<g transform="translate(520 335)"><rect x="0" y="0" width="200" height="70" fill="#F3EBD9" stroke="${BURG}" stroke-width="3"/><rect x="0" y="0" width="6" height="70" fill="${BURG}"/><text x="18" y="26" ${serif} font-size="14" fill="${BURG}" letter-spacing="2">\u270e BISHOP R. P. SMITH NOTES</text><path d="M18 42 L180 42 M18 56 L140 56" stroke="#8A7A62" stroke-width="2"/></g>` +
    lamp(400, 90) + foot,
  6: head('Two swords crossed over an open Holy Bible, striking sparks.') +
    `<rect x="0" y="330" width="800" height="120" fill="#3B2A1A"/>` + book(260, 270, 280, 70) +
    `<g transform="translate(400 200)"><g transform="rotate(-40)"><rect x="-8" y="-170" width="16" height="200" fill="${PARCH}" stroke="${GOLD}" stroke-width="2"/><rect x="-40" y="30" width="80" height="12" fill="${GOLD}"/><rect x="-7" y="42" width="14" height="40" fill="${BURG}"/></g><g transform="rotate(40)"><rect x="-8" y="-170" width="16" height="200" fill="${PARCH}" stroke="${GOLD}" stroke-width="2"/><rect x="-40" y="30" width="80" height="12" fill="${GOLD}"/><rect x="-7" y="42" width="14" height="40" fill="${BURG}"/></g>${[0, 45, 90, 135, 180, 225, 270, 315].map(a => `<path d="M0 0 L0 -40" stroke="${SOFT}" stroke-width="4" stroke-linecap="round" transform="rotate(${a})"/>`).join('')}<circle cx="0" cy="0" r="12" fill="#FFF3C4"/></g>` +
    `<text x="400" y="420" ${serif} font-size="26" fill="${SOFT}" text-anchor="middle" font-style="italic">Iron sharpeneth iron</text>` + foot,
  7: head('A written request on a desk with a seal, a quill, and a small open book of rules beside it.') +
    `<rect x="0" y="300" width="800" height="150" fill="url(#wood)"/>` +
    `<g transform="translate(200 120)"><rect x="0" y="0" width="300" height="220" fill="${PARCH}" stroke="${GOLD}" stroke-width="3"/>${[40, 70, 100, 130, 160].map((y, i) => `<path d="M30 ${y} L${i === 0 ? 180 : 270} ${y}" stroke="#8A7A62" stroke-width="3"/>`).join('')}<circle cx="250" cy="185" r="24" fill="${BURG}"/><circle cx="250" cy="185" r="16" fill="none" stroke="${GOLD}" stroke-width="2"/></g>` +
    `<path d="M560 120 Q540 220 500 330" stroke="${PARCH}" stroke-width="8" fill="none" stroke-linecap="round"/><path d="M560 120 Q585 150 575 200 Q560 170 548 160Z" fill="${SOFT}"/>` +
    book(560, 300, 180, 50) + `<text x="650" y="300" ${serif} font-size="18" fill="${SOFT}" text-anchor="middle" font-style="italic">Rules of Debate</text>` +
    lamp(130, 130) + foot,
};
for (const [n, svg] of Object.entries(imgs)) fs.writeFileSync(path.join(out, `welcome-${n}.svg`), svg);
console.log('7 images written');
