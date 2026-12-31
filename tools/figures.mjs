// Moving illustrations for the chapters, drawn as SVG so they stay sharp on any phone,
// load instantly, and carry Bengali or English words.
//
// To place one in a chapter, put a line on its own in the .txt file:
//     [figure: oxygen]
// The build replaces it with the drawing and its caption, in the language of that page.
// A name that is not in this file stops the build, so a typing slip is noticed at once.
//
// House style: the site's colours (teal ink, red cells, mint and rose panels), soft round shapes,
// at most a few words inside the drawing, slow gentle movement that stops for readers who ask
// their phone for less motion. Every drawing must say only what the chapter says.

const C = {
  ink: '#15211F', teal: '#0B3F3D', teal2: '#126158', mint: '#E6F3EE', mintLine: '#BFE0D6',
  red: '#D8323F', rose: '#F08A93', roseBg: '#FDEDEE', vessel: '#F9DDE0', muted: '#5B6B68',
  amber: '#E39A2D', amberBg: '#FFF1DC', o2: '#4C74D9', lung: '#9ED2C6',
};
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const T = (x, y, s, o = {}) =>
  `<text x="${x}" y="${y}" text-anchor="${o.a || 'middle'}" font-size="${o.size || 14.5}" font-weight="${o.w || 500}" fill="${o.fill || C.ink}">${esc(s)}</text>`;

// One red cell, drawn the way the site draws them, optionally carrying an oxygen bubble.
const cell = (r = 11, o2 = true) =>
  `<circle r="${r}" fill="${C.red}"/><circle r="${r * 0.45}" fill="${C.rose}"/>` +
  (o2 ? `<circle cx="${r * 0.7}" cy="${-r * 0.85}" r="${r * 0.42}" fill="${C.o2}"/>` : '');

// A person, and the two copies ("নকশা") of the hemoglobin instructions they carry.
const person = (x, y, s = 1) =>
  `<g transform="translate(${x},${y}) scale(${s})"><circle cy="-14" r="11" fill="${C.teal}"/>` +
  `<path d="M-19 16c0-15 8-21 19-21s19 6 19 21z" fill="${C.teal}"/></g>`;
// kind: 'ok' (works), 'beta' (beta thalassemia mistake), 'e' (hemoglobin E)
function copy(x, y, kind, s = 1, cls = '') {
  const fill = kind === 'ok' ? C.mint : kind === 'e' ? C.amberBg : C.roseBg;
  const line = kind === 'ok' ? C.teal2 : kind === 'e' ? C.amber : C.red;
  const mark = kind === 'ok'
    ? `<path d="M-4 1l3 3 6-7" fill="none" stroke="${line}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>`
    : kind === 'e'
      ? `<text y="5" text-anchor="middle" font-size="12" font-weight="700" fill="${line}">E</text>`
      : `<path d="M-4-4l8 8M4-4l-8 8" stroke="${line}" stroke-width="2.4" stroke-linecap="round"/>`;
  return `<g${cls ? ` class="${cls}"` : ''} transform="translate(${x},${y}) scale(${s})"><rect x="-9" y="-14" width="18" height="28" rx="5" fill="${fill}" stroke="${line}" stroke-width="2"/>${mark}</g>`;
}
const pair = (x, y, a, b, s = 1, cls = '') => copy(x - 11 * s, y, a, s, cls) + copy(x + 11 * s, y, b, s, cls);

function svg(id, w, h, label, css, body) {
  return `<svg class="figsvg" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(label)}" font-family="inherit">` +
    `<style>${css}@media (prefers-reduced-motion:reduce){.${id} *{animation:none!important}}</style><g class="${id}">${body}</g></svg>`;
}

const FIG = {
  // Anaemia: hemoglobin as lorries carrying oxygen; fewer lorries in anaemia.
  oxygen(l) {
    const t = l === 'bn'
      ? { a: 'স্বাভাবিক', b: 'অ্যানিমিয়া', lung: 'ফুসফুস', body: 'শরীর',
          cap: 'রক্তের হিমোগ্লোবিন লরির মতো ফুসফুস থেকে অক্সিজেন (নীল) শরীরে পৌঁছে দেয়। অ্যানিমিয়ায় লরি কম, তাই অক্সিজেনও কম পৌঁছায়।' }
      : { a: 'Normal', b: 'Anaemia', lung: 'lungs', body: 'body',
          cap: 'Hemoglobin carries oxygen (blue) from the lungs to the body, like a fleet of lorries. In anaemia there are fewer lorries, so less oxygen arrives.' };
    const lane = (y, n, dur) => {
      let g = `<rect x="58" y="${y - 20}" width="244" height="40" rx="20" fill="${C.vessel}"/>`;
      for (let i = 0; i < n; i++) g += `<g transform="translate(70,${y})"><g class="fx-mv" style="animation-duration:${dur}s;animation-delay:-${(dur / n) * i}s">${cell(11)}</g></g>`;
      return g;
    };
    const lungs = (y) => `<g transform="translate(30,${y})"><path d="M-3-17c-13-2-19 13-17 24 1 7 8 9 17 5z" fill="${C.lung}"/><path d="M3-17c13-2 19 13 17 24-1 7-8 9-17 5z" fill="${C.lung}"/><path d="M0-22v16" stroke="${C.teal2}" stroke-width="2.4" stroke-linecap="round"/></g>`;
    const heart = (y) => `<g transform="translate(330,${y}) scale(1.35)"><path d="M0 9C-14-1-12-15-3-13c2 .5 3 2 3 3 0-1 1-2.5 3-3 9-2 11 12-3 22z" fill="${C.red}"/></g>`;
    const body =
      T(18, 24, t.a, { a: 'start', w: 700, fill: C.teal }) +
      lungs(66) + heart(66) + lane(66, 6, 7) +
      T(18, 136, t.b, { a: 'start', w: 700, fill: C.red }) +
      lungs(178) + heart(178) + lane(178, 2, 7) +
      T(30, 214, t.lung, { size: 12.5, fill: C.muted }) + T(330, 214, t.body, { size: 12.5, fill: C.muted });
    return {
      cap: t.cap,
      svg: svg('fx', 360, 222, t.cap,
        '.fx-mv{animation:fxdrive linear infinite}@keyframes fxdrive{0%{transform:translateX(0);opacity:0}8%{opacity:1}90%{opacity:1}100%{transform:translateX(220px);opacity:0}}',
        body),
    };
  },

  // Thalassemia: two copies; one faulty copy makes a healthy carrier, two cause thalassemia major.
  copies(l) {
    const t = l === 'bn'
      ? { c: ['দুটো নকশাই ঠিক', 'একটায় ভুল', 'দুটোতেই ভুল'], s: ['সুস্থ', 'বাহক, সুস্থ', 'থ্যালাসেমিয়া মেজর'],
          cap: 'হিমোগ্লোবিন তৈরির নকশা প্রত্যেকের থাকে দুটো করে। একটায় ভুল থাকলে মানুষটা বাহক, কিন্তু সুস্থ। দুটোতেই ভুল থাকলে থ্যালাসেমিয়া মেজর, তখন নিয়মিত রক্ত লাগে।' }
      : { c: ['Both copies work', 'One mistake', 'Two mistakes'], s: ['healthy', 'carrier, healthy', 'thalassemia major'],
          cap: 'Everyone carries two copies of the instructions for hemoglobin. One faulty copy makes a carrier, who is healthy. Two faulty copies cause thalassemia major, which needs regular blood.' };
    const col = (x, a, b, i) =>
      person(x, 52) + copy(x - 11, 104, a, 1, a === 'beta' ? 'cpbad' : '') + copy(x + 11, 104, b, 1, b === 'beta' ? 'cpbad' : '') +
      T(x, 150, t.c[i], { size: 14, w: 700, fill: i === 2 ? C.red : C.teal }) +
      T(x, 168, t.s[i], { size: 13.5, fill: C.muted });
    return {
      cap: t.cap,
      svg: svg('cp', 360, 182, t.cap,
        '.cpbad{animation:cppulse 2.6s ease-in-out infinite}@keyframes cppulse{0%,100%{opacity:1}50%{opacity:.4}}',
        col(60, 'ok', 'ok', 0) + col(180, 'ok', 'beta', 1) + col(300, 'beta', 'beta', 2)),
    };
  },

  // Thalassemia inheritance: two carrier parents and the chances for each pregnancy.
  inheritance(l) {
    const t = l === 'bn'
      ? { m: 'মা: বাহক', f: 'বাবা: বাহক', k: ['সুস্থ, বাহক নয়', 'বাহক', 'বাহক', 'মেজর'], o: ['৪ ভাগের ১', '৪ ভাগের ২', '৪ ভাগের ১'],
          cap: 'বাবা-মা দুজনেই বাহক হলে প্রতিবার গর্ভধারণে: ৪ ভাগের ১ ভাগ সম্ভাবনা বাচ্চা সুস্থ ও বাহকও নয়, ৪ ভাগের ২ ভাগ বাহক, আর ৪ ভাগের ১ ভাগ থ্যালাসেমিয়া মেজর।' }
      : { m: 'Mother: carrier', f: 'Father: carrier', k: ['Not affected', 'Carrier', 'Carrier', 'Major'], o: ['1 in 4', '2 in 4', '1 in 4'],
          cap: 'When both parents are carriers, in each pregnancy there is a 1 in 4 chance the baby is not affected, 2 in 4 that the baby is a carrier, and 1 in 4 that the baby has thalassemia major.' };
    const xs = [45, 135, 225, 315];
    const kids = [['ok', 'ok'], ['ok', 'beta'], ['beta', 'ok'], ['beta', 'beta']];
    let body =
      T(110, 16, t.m, { size: 14, w: 700, fill: C.teal }) + T(250, 16, t.f, { size: 14, w: 700, fill: C.teal }) +
      person(110, 50, 0.9) + pair(110, 96, 'ok', 'beta', 0.9) +
      person(250, 50, 0.9) + pair(250, 96, 'ok', 'beta', 0.9) +
      `<path d="M110 118v14M250 118v14M110 132h140M180 132v12M45 144h270" fill="none" stroke="${C.mintLine}" stroke-width="2.5" stroke-linecap="round"/>` +
      xs.map((x) => `<path d="M${x} 144v8" stroke="${C.mintLine}" stroke-width="2.5" stroke-linecap="round"/>`).join('');
    xs.forEach((x, i) => {
      body += `<g class="ih-kid" style="animation-delay:${0.6 + i * 0.5}s">` +
        person(x, 178, 0.72) + pair(x, 214, kids[i][0], kids[i][1], 0.72) +
        T(x, 246, t.k[i], { size: 13.5, w: 700, fill: i === 3 ? C.red : i === 0 ? C.teal : C.ink }) + '</g>';
    });
    body += T(45, 266, t.o[0], { size: 13.5, fill: C.muted }) + T(180, 266, t.o[1], { size: 13.5, fill: C.muted }) +
      T(315, 266, t.o[2], { size: 13.5, fill: C.muted });
    return {
      cap: t.cap,
      svg: svg('ih', 360, 276, t.cap,
        '.ih-kid{animation:ihin 9s ease-out infinite both}@keyframes ihin{0%{opacity:0;transform:translateY(-14px)}8%,88%{opacity:1;transform:none}100%{opacity:0}}',
        body),
    };
  },

  // HbE from one parent and beta thalassemia from the other.
  'hbe-beta'(l) {
    const t = l === 'bn'
      ? { a: 'একজনের HbE ট্রেট', b: 'অন্যজনের বিটা ট্রেট', k: 'এইচবিই বিটা থ্যালাসেমিয়া', s: 'হালকা থেকে নিয়মিত রক্ত লাগা পর্যন্ত',
          cap: 'একজনের রিপোর্টে HbE ট্রেট আর অন্যজনের বিটা থ্যালাসেমিয়া ট্রেট থাকলে বাচ্চা দুটোই পেতে পারে। তখন হয় এইচবিই বিটা থ্যালাসেমিয়া, যা হালকাও হতে পারে, আবার নিয়মিত রক্তও লাগতে পারে।' }
      : { a: 'HbE trait', b: 'Beta thalassemia trait', k: 'HbE beta thalassemia', s: 'from mild to needing regular blood',
          cap: 'If one partner has HbE trait and the other has beta thalassemia trait, a child can inherit both. That is HbE beta thalassemia, which can be mild or can need regular blood.' };
    const body =
      T(95, 16, t.a, { size: 14, w: 700, fill: C.amber }) + T(265, 16, t.b, { size: 14, w: 700, fill: C.red }) +
      person(95, 50, 0.9) + pair(95, 96, 'ok', 'e', 0.9) +
      person(265, 50, 0.9) + pair(265, 96, 'ok', 'beta', 0.9) +
      `<path class="hb-flow" d="M105 112C130 140 160 146 172 160M255 112C230 140 200 146 188 160" fill="none" stroke="${C.mintLine}" stroke-width="2.5" stroke-dasharray="5 6" stroke-linecap="round"/>` +
      `<g class="hb-kid">${person(180, 186, 0.8)}${pair(180, 224, 'e', 'beta', 0.8)}</g>` +
      T(180, 258, t.k, { size: 14.5, w: 700, fill: C.red }) + T(180, 276, t.s, { size: 13.5, fill: C.muted });
    return {
      cap: t.cap,
      svg: svg('hb', 360, 286, t.cap,
        '.hb-flow{animation:hbdash 1.4s linear infinite}@keyframes hbdash{to{stroke-dashoffset:-22}}.hb-kid{animation:hbin 6s ease-out infinite both}@keyframes hbin{0%{opacity:0;transform:translateY(-10px)}12%,88%{opacity:1;transform:none}100%{opacity:0}}',
        body),
    };
  },

  // Thalassemia transfusion: hemoglobin over time, with transfusions on time and with late ones.
  // No numbers: the safe band is where the doctor wants the hemoglobin, the low zone is where the marrow overworks.
  'transfusion-timing'(l) {
    const t = l === 'bn'
      ? { a: 'সময়মতো রক্ত', b: 'দেরি করে রক্ত', drop: 'রক্ত নেওয়া', low: 'ম্যারো বেশি খাটে, প্লীহা বাড়ে', time: 'সপ্তাহ ধরে →', ok: 'যেখানে থাকা উচিত',
          cap: 'সময়মতো রক্ত নিলে হিমোগ্লোবিন সেখানেই থাকে, যেখানে ডাক্তার রাখতে চান। বারবার দেরি হলে দুই বারের মাঝে হিমোগ্লোবিন অনেক নেমে যায়, ম্যারো বেশি খাটে আর প্লীহা বড় হতে থাকে।' }
      : { a: 'Blood on time', b: 'Blood late', drop: 'transfusion', low: 'marrow overworks, spleen grows', time: 'weeks →', ok: 'where it should be',
          cap: 'With transfusions on time, hemoglobin stays where the doctor wants it. When they keep getting late, it falls too low between transfusions: the marrow overworks and the spleen grows.' };
    const drop = (x, y) => `<path d="M${x} ${y - 8}c3 4 5 6.5 5 9a5 5 0 0 1-10 0c0-2.5 2-5 5-9z" fill="${C.red}"/>`;
    const panel = (oy, title, color, pts, jumps, low) => {
      let g = T(14, oy - 2, title, { a: 'start', w: 700, fill: color, size: 14 }) +
        `<rect x="34" y="${oy + 18}" width="312" height="30" rx="8" fill="${C.mint}"/>`;
      if (low) g += `<rect x="34" y="${oy + 48}" width="312" height="34" rx="8" fill="${C.roseBg}"/>` + T(340, oy + 74, t.low, { a: 'end', size: 12.5, fill: C.red, w: 600 });
      else g += T(340, oy + 66, t.ok, { a: 'end', size: 12.5, fill: C.teal2, w: 600 });
      g += `<path class="tt-line" pathLength="1" d="${pts}" fill="none" stroke="${color}" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round"/>`;
      g += jumps.map((x) => drop(x, oy + 14)).join('');
      return g;
    };
    const top = 'M40 45L100 68V45L160 68V45L220 68V45L280 68V45L340 68';
    const shift = (d, dy) => d.replace(/([MLV])(\d+)(?: (\d+))?/g, (m, c, a, b) => c === 'V' ? `V${+a + dy}` : `${c}${a} ${+b + dy}`);
    const late = 'M40 45L100 68V45L200 83V45L260 68V45L340 75';
    const body =
      `<g transform="translate(0,10)">${drop(262, 0)}${T(272, 4, t.drop, { a: 'start', size: 12.5, fill: C.muted })}</g>` +
      panel(30, t.a, C.teal, shift(top, 6), [100, 160, 220, 280], false) +
      panel(146, t.b, C.red, shift(late, 122), [100, 200, 260], true) +
      `<path d="M40 246h300" stroke="${C.mintLine}" stroke-width="2"/>` + T(340, 262, t.time, { a: 'end', size: 12.5, fill: C.muted });
    return {
      cap: t.cap,
      svg: svg('tt', 360, 270, t.cap,
        '.tt-line{stroke-dasharray:1;stroke-dashoffset:1;animation:ttdraw 8s ease-in-out infinite}@keyframes ttdraw{0%{stroke-dashoffset:1}65%,92%{stroke-dashoffset:0}100%{stroke-dashoffset:0;opacity:.2}}@media (prefers-reduced-motion:reduce){.tt-line{stroke-dashoffset:0}}',
        body),
    };
  },

  // Thalassemia, why regular care matters: iron in the heart over the years. Kept low with the daily medicine and
  // yearly check-ups (a small rise caught at a check-up); climbing while the child still feels fine when doses are skipped.
  'quiet-iron'(l) {
    const t = l === 'bn'
      ? { y: 'হৃৎপিণ্ডে আয়রন', x: 'বছরের পর বছর', band: 'কষ্ট টের পাওয়া যায়', fine: 'এখনও দিব্যি আছে', cu: 'চেক-আপ',
          a: 'রোজ ওষুধ, নিয়মিত চেক-আপ', b: 'ওষুধ বাদ, চেক-আপ বাদ',
          cap: 'রক্তের সঙ্গে আসা আয়রন জমে নিঃশব্দে। রোজ ওষুধ আর প্রতি বছর চেক-আপ হলে আয়রন কম থাকে, আর একটু বাড়লেও গোড়াতেই ধরা পড়ে। ওষুধ বাদ পড়তে থাকলে বছরের পর বছর আয়রন বাড়ে, অথচ বাচ্চা তখনও দিব্যি আছে। ছবিতে কোনো আসল মাপ নেই।' }
      : { y: 'iron in the heart', x: 'years go by', band: 'trouble is felt', fine: 'still feels fine', cu: 'check-up',
          a: 'medicine daily, check-ups kept', b: 'doses skipped, check-ups missed',
          cap: 'Iron from transfusions builds up without a sound. With the medicine every day and a check-up every year, it stays low, and a rise is caught early. When doses are skipped, it climbs for years while the child still feels fine. The drawing has no real numbers.' };
    const face = (x, y, sad) => `<g transform="translate(${x},${y})"><circle r="8" fill="${C.amberBg}" stroke="${C.amber}" stroke-width="1.6"/><circle cx="-2.8" cy="-1.6" r="1.1" fill="${C.ink}"/><circle cx="2.8" cy="-1.6" r="1.1" fill="${C.ink}"/>` +
      (sad ? `<path d="M-3 3.6c2-1.6 4-1.6 6 0" fill="none" stroke="${C.ink}" stroke-width="1.3" stroke-linecap="round"/>` : `<path d="M-3 2.2c2 2 4 2 6 0" fill="none" stroke="${C.ink}" stroke-width="1.3" stroke-linecap="round"/>`) + `</g>`;
    const tick = (x, y) => `<g class="qi-cu" transform="translate(${x},${y})"><circle r="6.5" fill="#fff" stroke="${C.teal2}" stroke-width="1.8"/><path d="M-3 0l2 2 4-4" fill="none" stroke="${C.teal2}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></g>`;
    const red = 'M40 186C120 172 200 126 332 64';
    const teal = 'M40 186L120 184C142 183 154 172 176 169C188 168 198 182 222 184L332 184';
    const body =
      `<rect x="40" y="40" width="292" height="40" rx="8" fill="${C.roseBg}"/>` + T(50, 64, t.band, { a: 'start', size: 12.5, fill: C.red, w: 600 }) +
      T(40, 30, t.y, { a: 'start', size: 13, fill: C.muted, w: 600 }) +
      `<path d="M40 200h292" stroke="${C.mintLine}" stroke-width="2"/><path d="M326 195l6 5-6 5" fill="none" stroke="${C.mintLine}" stroke-width="2" stroke-linecap="round"/>` +
      T(332, 218, t.x, { a: 'end', size: 12.5, fill: C.muted }) +
      `<path class="qi-line" pathLength="1" d="${teal}" fill="none" stroke="${C.teal2}" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>` +
      `<path class="qi-line" pathLength="1" d="${red}" fill="none" stroke="${C.red}" stroke-width="3.4" stroke-linecap="round"/>` +
      tick(80, 185) + tick(176, 169) + tick(262, 184) + T(176, 157, t.cu, { size: 12.5, fill: C.teal2, w: 600 }) +
      `<g class="qi-f">${face(118, 156, false)}${face(208, 120, false)}${face(300, 66, true)}</g>` +
      T(206, 145, t.fine, { a: 'start', size: 12.5, fill: '#9A5A0C', w: 600 }) +
      `<rect x="40" y="228" width="16" height="5" rx="2.5" fill="${C.teal2}"/>` + T(62, 234, t.a, { a: 'start', size: 12.5, fill: C.ink }) +
      `<rect x="40" y="246" width="16" height="5" rx="2.5" fill="${C.red}"/>` + T(62, 252, t.b, { a: 'start', size: 12.5, fill: C.ink });
    return {
      cap: t.cap,
      svg: svg('qi', 360, 262, t.cap,
        '.qi-line{stroke-dasharray:1;stroke-dashoffset:1;animation:qidraw 9s ease-in-out infinite}@keyframes qidraw{0%{stroke-dashoffset:1;opacity:1}55%,92%{stroke-dashoffset:0;opacity:1}100%{stroke-dashoffset:0;opacity:0}}' +
        '.qi-f,.qi-cu{animation:qifade 9s ease-in-out infinite}@keyframes qifade{0%,20%{opacity:0}45%,92%{opacity:1}100%{opacity:0}}' +
        '@media (prefers-reduced-motion:reduce){.qi-line{stroke-dashoffset:0}.qi-f,.qi-cu{opacity:1}}',
        body),
    };
  },

  // Thalassemia, the iron medicine: two jars. Blood bags drip iron into both; the daily medicine (a tap) lets it out of
  // one, so its level stays low; with the tap closed the level of the other keeps rising.
  'iron-jar'(l) {
    const t = l === 'bn'
      ? { a: 'রোজ খাওয়া হলে', b: 'বন্ধ থাকলে', drip: 'রক্তের সঙ্গে আয়রন', tap: 'ওষুধ', iron: 'আয়রন',
          cap: 'প্রতিবার রক্তের সঙ্গে একটু করে আয়রন শরীরে জমা হয়। রোজের ওষুধ সেটা বের করে দেয়, তাই মাত্রা কম থাকে। ওষুধ বন্ধ থাকলে আয়রন আসতেই থাকে আর মাত্রা বাড়তে থাকে, অথচ বাচ্চা কিছুই টের পায় না। ছবিতে কোনো আসল মাপ নেই।' }
      : { a: 'taken every day', b: 'stopped', drip: 'iron from each transfusion', tap: 'medicine', iron: 'iron',
          cap: 'Every transfusion adds a little iron to the body. The daily medicine lets it out, so the level stays low. When the medicine stops, the iron keeps coming and the level rises, though the child feels nothing. The drawing has no real numbers.' };
    const bag = (x) => `<g transform="translate(${x},30)"><rect x="-13" y="-12" width="26" height="30" rx="7" fill="${C.red}"/><rect x="-7" y="-17" width="14" height="6" rx="2" fill="${C.rose}"/><path d="M0 18v8" stroke="${C.red}" stroke-width="3" stroke-linecap="round"/></g>`;
    const drops = (x, to, cls) => [0, 1, 2].map((i) => `<circle class="${cls}" cx="${x}" cy="62" r="4" fill="${C.amber}" style="--to:${to}px;animation-delay:${(i * 0.9).toFixed(1)}s"/>`).join('');
    const jar = (x) => `<path d="M${x - 42} 76v86a14 14 0 0 0 14 14h56a14 14 0 0 0 14-14V76" fill="#fff" stroke="${C.mintLine}" stroke-width="2.5"/>`;
    const clip = (x, id) => `<clipPath id="${id}"><path d="M${x - 41} 77v85a13 13 0 0 0 13 13h56a13 13 0 0 0 13-13V77z"/></clipPath>`;
    const A = 95, B = 265;
    const body =
      `<defs>${clip(A, `ij-a-${l}`)}${clip(B, `ij-b-${l}`)}</defs>` +
      T(180, 14, t.drip, { size: 12.5, fill: C.muted, w: 600 }) +
      bag(A) + bag(B) + drops(A, 92, 'ij-d') + drops(B, 70, 'ij-d') +
      jar(A) + `<g clip-path="url(#ij-a-${l})"><rect x="${A - 45}" y="150" width="90" height="40" fill="${C.amberBg}"/><rect x="${A - 45}" y="150" width="90" height="4" fill="${C.amber}" opacity=".6"/></g>` +
      jar(B) + `<g clip-path="url(#ij-b-${l})"><g class="ij-rise"><rect x="${B - 45}" y="150" width="90" height="140" fill="${C.amberBg}"/><rect x="${B - 45}" y="150" width="90" height="4" fill="${C.amber}" opacity=".6"/></g></g>` +
      T(A, 166, t.iron, { size: 12.5, fill: '#9A5A0C', w: 600 }) + T(B, 166, t.iron, { size: 12.5, fill: '#9A5A0C', w: 600 }) +
      `<path d="M${A + 42} 160h14v10" fill="none" stroke="${C.teal2}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>` +
      [0, 1].map((i) => `<circle class="ij-out" cx="${A + 56}" cy="176" r="3.5" fill="${C.amber}" style="animation-delay:${(i * 0.9).toFixed(1)}s"/>`).join('') +
      T(A + 60, 200, t.tap, { size: 12.5, fill: C.teal2, w: 600 }) +
      `<path d="M${B + 42} 160h14v10" fill="none" stroke="${C.muted}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" opacity=".55"/>` +
      `<path d="M${B + 50} 179l8 8M${B + 58} 179l-8 8" stroke="${C.red}" stroke-width="2.4" stroke-linecap="round"/>` +
      T(B + 60, 202, t.tap, { size: 12.5, fill: C.muted, w: 600 }) +
      T(A, 222, t.a, { size: 13.5, fill: C.teal2, w: 700 }) + T(B, 222, t.b, { size: 13.5, fill: C.red, w: 700 });
    return {
      cap: t.cap,
      svg: svg('ij', 360, 232, t.cap,
        '.ij-d{animation:ijdrop 2.7s ease-in infinite;opacity:0}@keyframes ijdrop{0%{transform:translateY(0);opacity:0}10%{opacity:1}80%{opacity:1}100%{transform:translateY(var(--to));opacity:0}}' +
        '.ij-out{animation:ijout 1.8s ease-in infinite;opacity:0}@keyframes ijout{0%{transform:translateY(0);opacity:0}15%{opacity:1}100%{transform:translateY(14px);opacity:0}}' +
        '.ij-rise{animation:ijrise 10s ease-in-out infinite}@keyframes ijrise{0%{transform:translateY(0)}85%,100%{transform:translateY(-62px)}}' +
        '@media (prefers-reduced-motion:reduce){.ij-d,.ij-out{animation:none;opacity:0}.ij-rise{animation:none;transform:translateY(-62px)}}',
        body),
    };
  },
  // Thalassemia, everyday life: a child walks a road past school, play, work and marriage, each lighting up in turn,
  // while a red line of regular care (transfusions and the iron medicine) keeps pace underneath the whole way.
  'growing-up'(l) {
    const t = l === 'bn'
      ? { m: ['স্কুল', 'খেলা', 'চাকরি', 'বিয়ে'], care: 'নিয়মিত রক্ত আর আয়রন বের করার ওষুধ, সারা পথ',
          cap: 'নিয়মিত রক্ত আর আয়রন বের করার ওষুধ সঙ্গে চললে থ্যালাসেমিয়ার অনেক বাচ্চা স্কুল, খেলা, চাকরি আর বিয়ের পথ পেরিয়ে বড় হয়। চিকিৎসা চলে সারা পথ জুড়ে। ছবিতে কোনো আসল বয়স বা মাপ নেই।' }
      : { m: ['School', 'Play', 'Work', 'Marriage'], care: 'regular transfusions and the iron medicine, all the way',
          cap: 'With regular transfusions and the iron medicine going alongside, many children with thalassemia grow up through school, play, work and marriage. The care keeps going the whole way. The drawing has no real ages or numbers.' };
    const icon = [
      `<rect x="-11" y="-8" width="22" height="21" rx="5" fill="${C.amberBg}" stroke="${C.amber}" stroke-width="2"/><path d="M-5 -8v-3a5 5 0 0 1 10 0v3" fill="none" stroke="${C.amber}" stroke-width="2"/><rect x="-6" y="1" width="12" height="6" rx="2" fill="${C.amber}"/>`,
      `<g transform="rotate(35)"><rect x="-4" y="-15" width="8" height="21" rx="3" fill="${C.amberBg}" stroke="${C.amber}" stroke-width="2"/><path d="M0 6v9" stroke="${C.teal2}" stroke-width="3" stroke-linecap="round"/></g><circle cx="-10" cy="-8" r="4" fill="${C.red}"/>`,
      `<rect x="-13" y="-5" width="26" height="18" rx="4" fill="${C.mint}" stroke="${C.teal2}" stroke-width="2"/><path d="M-5 -5v-4h10v4" fill="none" stroke="${C.teal2}" stroke-width="2"/><path d="M-13 3h26" stroke="${C.teal2}" stroke-width="2"/>`,
      `<circle cx="-5" cy="3" r="8" fill="none" stroke="${C.amber}" stroke-width="3"/><circle cx="6" cy="3" r="8" fill="none" stroke="${C.amber}" stroke-width="3"/><path d="M-5 -10l3 4-3 3-3-3z" fill="${C.o2}"/>`,
    ];
    const X0 = 45, X1 = 315, xs = [82, 160, 238, 312];
    const pc = (x) => +(((x - X0) / (X1 - X0)) * 88).toFixed(1);
    let keys = '';
    const stops = xs.map((x, i) => {
      const p = pc(x);
      keys += `@keyframes gu${i}{0%,${Math.max(0, p - 2)}%{opacity:.28}${p}%,94%{opacity:1}100%{opacity:.28}}.gu-m${i}{animation:gu${i} 11s ease-in-out infinite}`;
      return `<g class="gu-m${i}"><circle cx="${x}" cy="56" r="22" fill="#fff" stroke="${C.mintLine}" stroke-width="2"/><g transform="translate(${x},56)">${icon[i]}</g>` +
        `<circle cx="${x}" cy="122" r="6" fill="#fff" stroke="${C.teal2}" stroke-width="2.6"/>` + T(x, 148, t.m[i], { size: 13.5, fill: C.teal2, w: 700 }) + '</g>';
    }).join('');
    const body =
      `<path d="M${X0 - 15} 122H${X1 + 15}" stroke="${C.mint}" stroke-width="12" stroke-linecap="round"/>` + stops +
      `<g class="gu-w"><g transform="translate(${X0},104) scale(.5)">${person(0, 0, 1)}</g></g>` +
      `<g transform="translate(${X0 - 14},172)">${cell(6, false)}</g>` +
      `<path class="gu-c" pathLength="1" d="M${X0} 172H${X1 + 10}" stroke="${C.red}" stroke-width="4" stroke-linecap="round"/>` +
      T(180, 194, t.care, { size: 12.5, fill: C.muted, w: 600 });
    return {
      cap: t.cap,
      svg: svg('gu', 360, 204, t.cap,
        keys +
        '.gu-w{animation:guw 11s linear infinite}@keyframes guw{0%{transform:translateX(0)}88%,100%{transform:translateX(' + (X1 - X0) + 'px)}}' +
        '.gu-c{stroke-dasharray:1;stroke-dashoffset:1;animation:guc 11s linear infinite}@keyframes guc{0%{stroke-dashoffset:1}88%,100%{stroke-dashoffset:0}}' +
        '@media (prefers-reduced-motion:reduce){.gu-w{transform:translateX(' + (X1 - X0) + 'px)}.gu-c{stroke-dashoffset:0}[class^=gu-m]{opacity:1}}',
        body),
    };
  },
  // Low platelets: a cut in a blood vessel wall. With enough platelets (purple) they gather and seal the gap;
  // with too few, only two arrive and the gap stays open longer. No blood is drawn leaking out.
  'platelet-plug'(l) {
    const P = '#7A5AD1';
    const t = l === 'bn'
      ? { a: 'প্লেটলেট যথেষ্ট', b: 'প্লেটলেট কম', cut: 'কাটা জায়গা', sealed: 'মুখ বন্ধ', open: 'মুখ খোলা থাকে বেশিক্ষণ',
          cap: 'কোথাও কাটলে প্লেটলেট (বেগুনি) ছুটে গিয়ে একসঙ্গে জুড়ে ফাঁকটা বন্ধ করে। প্লেটলেট কম থাকলে কম পৌঁছায়, তাই রক্ত থামতে বেশি সময় লাগে। ছবিতে কোনো আসল মাপ নেই।' }
      : { a: 'Enough platelets', b: 'Too few', cut: 'a cut', sealed: 'sealed', open: 'stays open longer',
          cap: 'At a cut, platelets (purple) gather and stick together to seal the gap. With too few, fewer arrive, so bleeding takes longer to stop. The drawing has no real numbers.' };
    const gx = [170, 179, 188, 197, 206];
    const lane = (y, n, cls, lab, done) => {
      let g = T(40, y - 16, lab, { a: 'start', size: 13.5, fill: n > 2 ? C.teal2 : C.red, w: 700 }) +
        `<rect x="40" y="${y}" width="280" height="46" fill="${C.vessel}"/>` +
        `<path d="M40 ${y}H164M212 ${y}H320M40 ${y + 46}H320" stroke="${C.rose}" stroke-width="5" stroke-linecap="round"/>` +
        `<path d="M164 ${y}l3 -8M212 ${y}l-3 -8" stroke="${C.rose}" stroke-width="4" stroke-linecap="round"/>` +
        `<rect x="166" y="${y - 4}" width="44" height="8" rx="4" fill="none" stroke="${C.muted}" stroke-width="1.2" stroke-dasharray="3 3"/>`;
      for (let i = 0; i < 6; i++) g += `<g transform="translate(${70 + i * 42},${y + 31})">${cell(7, false)}</g>`;
      for (let i = 0; i < n; i++) {
        const sx = 60 + i * 22, sy = y + 16;
        g += `<ellipse class="${cls}" cx="${gx[i]}" cy="${y}" rx="5.6" ry="3.8" fill="${P}" style="--dx:${sx - gx[i]}px;--dy:${sy - y}px;animation-delay:${(i * 0.45).toFixed(2)}s"/>`;
      }
      return g + T(188, y - 16, done, { size: 12.5, fill: n > 2 ? C.teal2 : '#9A5A0C', w: 600 }).replace('<text', `<text class="${cls}-t"`);
    };
    const body = lane(48, 5, 'pp-a', t.a, t.sealed) + lane(150, 2, 'pp-b', t.b, t.open);
    return {
      cap: t.cap,
      svg: svg('pp', 360, 214, t.cap,
        '.pp-a,.pp-b{animation:ppgo 8s ease-in-out infinite;opacity:0}@keyframes ppgo{0%{transform:translate(var(--dx),var(--dy));opacity:0}8%{opacity:1}55%,92%{transform:translate(0,0);opacity:1}100%{transform:translate(0,0);opacity:0}}' +
        '.pp-a-t,.pp-b-t{animation:pptx 8s ease-in-out infinite;opacity:0}@keyframes pptx{0%,62%{opacity:0}70%,92%{opacity:1}100%{opacity:0}}' +
        '@media (prefers-reduced-motion:reduce){.pp-a,.pp-b{animation:none;opacity:1;transform:none}.pp-a-t,.pp-b-t{animation:none;opacity:1}}',
        body),
    };
  },
  // Dengue: a timeline. A few days of fever, then the risky window after the fever goes (it pulses as the
  // dot passes), then getting better, then a stretch of tiredness. No real days are drawn.
  'dengue-days'(l) {
    const t = l === 'bn'
      ? { a: 'জ্বর', goes: 'জ্বর ছাড়ল', b: 'কড়া নজর', c: 'সেরে ওঠা', d: 'ক্লান্তি', look: 'বিপদের লক্ষণ?',
          cap: 'ডেঙ্গু সাধারণত শুরু হয় কয়েকদিনের খুব জ্বর দিয়ে। বিপদের সময় প্রায়ই আসে জ্বর ছাড়ার পরে, তাই তখনই সবচেয়ে কাছ থেকে নজর রাখতে হয়। তারপর বেশিরভাগ মানুষ এক-দু সপ্তাহে সেরে ওঠেন, যদিও কয়েক সপ্তাহ, কখনো কয়েক মাস ক্লান্তি থাকতে পারে। ছবিতে কোনো আসল দিন নেই।' }
      : { a: 'Fever', goes: 'fever goes', b: 'Watch closely', c: 'Getting better', d: 'Tired', look: 'warning signs?',
          cap: 'Dengue usually starts with a few days of high fever. The risky time often comes after the fever goes, so that is when to watch most closely. Most people then get better within one to two weeks, though tiredness can last for weeks, sometimes months. The drawing has no real days.' };
    const y = 98, h = 26;
    const body =
      `<rect x="20" y="${y}" width="90" height="${h}" rx="13" fill="${C.amberBg}" stroke="${C.amber}" stroke-width="2"/>` +
      `<rect class="dd-w" x="114" y="${y}" width="88" height="${h}" rx="13" fill="${C.roseBg}" stroke="${C.red}" stroke-width="2.4"/>` +
      `<rect x="206" y="${y}" width="90" height="${h}" rx="13" fill="${C.mint}" stroke="${C.mintLine}" stroke-width="2"/>` +
      `<rect x="300" y="${y}" width="42" height="${h}" rx="13" fill="#fff" stroke="${C.mintLine}" stroke-width="2" stroke-dasharray="4 4"/>` +
      T(65, y - 10, t.a, { size: 12.5, fill: '#9A5A0C', w: 700 }) + T(158, y - 10, t.b, { size: 12.5, fill: C.red, w: 700 }) +
      T(251, y - 10, t.c, { size: 12.5, fill: C.teal2, w: 700 }) + T(321, y - 10, t.d, { size: 11.5, fill: C.muted, w: 600 }) +
      `<path d="M112 ${y - 4}v${h + 12}" stroke="${C.ink}" stroke-width="1.6" stroke-dasharray="3 3"/>` + T(112, y + h + 22, t.goes, { size: 12, fill: C.ink, w: 600 }) +
      `<g class="dd-l"><circle cx="158" cy="30" r="13" fill="#fff" stroke="${C.red}" stroke-width="2.4"/><path d="M158 22v9" stroke="${C.red}" stroke-width="3" stroke-linecap="round"/><circle cx="158" cy="36" r="1.9" fill="${C.red}"/>` +
      T(158, 62, t.look, { size: 12, fill: C.red, w: 600 }) + '</g>' +
      `<g class="dd-m"><circle cx="30" cy="${y + h / 2}" r="7" fill="${C.teal}"/></g>`;
    return {
      cap: t.cap,
      svg: svg('dd', 360, 160, t.cap,
        '.dd-m{animation:ddmv 12s linear infinite}@keyframes ddmv{0%{transform:translateX(0)}92%,100%{transform:translateX(292px)}}' +
        '.dd-w{animation:ddw 12s ease-in-out infinite}@keyframes ddw{0%,26%{stroke-width:2.4}31%,52%{stroke-width:5}57%,100%{stroke-width:2.4}}' +
        '.dd-l{animation:ddl 12s ease-in-out infinite;opacity:0}@keyframes ddl{0%,26%{opacity:0}31%,54%{opacity:1}60%,100%{opacity:0}}' +
        '@media (prefers-reduced-motion:reduce){.dd-m{animation:none;transform:translateX(128px)}.dd-w{animation:none;stroke-width:4}.dd-l{animation:none;opacity:1}}',
        body),
    };
  },
  // Low platelets, ITP: two lines of the platelet count over time, drawn slowly. The child's dips and climbs back by
  // itself; the adult's dips and stays lower. Small marks are regular checks, in both lanes (Dr. Roy, 2026-11-22: no watch-only content). No numbers, no real time.
  'itp-paths'(l) {
    const P = '#7A5AD1';
    const t = l === 'bn'
      ? { a: 'বাচ্চাদের', b: 'বড়দের', ok: 'যথেষ্ট প্লেটলেট', a2: 'প্রায়ই নিজে থেকে সেরে যায়', b2: 'থেকে যেতে পারে, নিয়মিত দেখাতে হয়', time: 'সময়',
          cap: 'বাচ্চাদের আইটিপিতে প্লেটলেট কমে যায়, আর প্রায়ই কয়েক সপ্তাহ বা মাসে নিজে থেকে আবার বাড়ে। বড়দের বেশি দিন কম থাকতে পারে, তখন নিয়মিত পরীক্ষা (ছোট দাগ) আর হেমাটোলজিস্ট যে চিকিৎসা ঠিক করেন, সেটা চলে। ছবিতে কোনো আসল মাপ বা সময় নেই।' }
      : { a: 'In a child', b: 'In an adult', ok: 'enough platelets', a2: 'often settles by itself', b2: 'may last, with regular checks', time: 'time',
          cap: 'In a child with ITP the count falls and often climbs back by itself within weeks or months. In an adult it may stay low for longer, with regular checks (the small marks) and the treatment the hematologist plans. The drawing has no real numbers or times.' };
    const lane = (y, d, lab, lab2, col, ticks) => {
      let g = T(24, y - 8, lab, { a: 'start', size: 13.5, fill: C.teal2, w: 700 }) +
        `<rect x="24" y="${y}" width="312" height="70" rx="12" fill="${C.mint}"/>` +
        `<path d="M34 ${y + 18}H326" stroke="${C.mintLine}" stroke-width="2" stroke-dasharray="5 5"/>` +
        T(326, y + 12, t.ok, { a: 'end', size: 12.5, fill: C.muted, w: 600 }) +
        `<path class="ip-l" pathLength="1" d="${d}" fill="none" stroke="${P}" stroke-width="4" stroke-linecap="round"/>`;
      for (const x of ticks) g += `<path class="ip-t" d="M${x} ${y + 60}v-8" stroke="${C.teal2}" stroke-width="2.4" stroke-linecap="round"/>`;
      return g + T(180, y + 90, lab2, { size: 12.5, fill: col, w: 600 });
    };
    const body =
      lane(34, 'M36 52C70 52 74 92 100 92S150 88 180 70 250 50 324 50', t.a, t.a2, C.teal2, [90, 140]) +
      lane(150, 'M36 166C70 166 74 206 100 206S150 196 180 198 250 190 324 194', t.b, t.b2, '#9A5A0C', [120, 170, 220, 270, 320]) +
      `<path d="M36 262H324" stroke="${C.muted}" stroke-width="1.6"/><path d="M318 257l7 5-7 5" fill="none" stroke="${C.muted}" stroke-width="1.6"/>` +
      T(180, 280, t.time, { size: 12.5, fill: C.muted, w: 600 });
    return {
      cap: t.cap,
      svg: svg('ip', 360, 290, t.cap,
        '.ip-l{stroke-dasharray:1;stroke-dashoffset:1;animation:ipl 10s ease-in-out infinite}@keyframes ipl{0%{stroke-dashoffset:1}70%,94%{stroke-dashoffset:0}100%{stroke-dashoffset:0;opacity:.2}}' +
        '.ip-t{opacity:0;animation:ipt 10s ease-in-out infinite}@keyframes ipt{0%,45%{opacity:0}60%,94%{opacity:1}100%{opacity:0}}' +
        '@media (prefers-reduced-motion:reduce){.ip-l{stroke-dashoffset:0}.ip-t{opacity:1}}',
        body),
    };
  },
  // Anaemia, B12 and folate: the road B12 takes from food to blood. In the top lane a B12 dot (blue) leaves the food,
  // picks up the stomach's helper (teal) and goes through the gut into the blood. In the lower lane, pernicious anaemia,
  // the stomach makes no helper, so the dot stops there and fades. No numbers.
  'b12-route'(l) {
    const t = l === 'bn'
      ? { food: 'খাবার', st: 'পাকস্থলী', gut: 'অন্ত্র', blood: 'রক্ত', a: 'স্বাভাবিক', b: 'পারনিশাস অ্যানিমিয়া', help: 'সাহায্যকারী প্রোটিন', no: 'সাহায্যকারী নেই',
          cap: 'খাবারের বি১২ (নীল) পাকস্থলীতে একটা সাহায্যকারী প্রোটিনের (সবুজ) সঙ্গে জোড়ে, তারপর অন্ত্র দিয়ে রক্তে যায়। পারনিশাস অ্যানিমিয়ায় পাকস্থলী সেই প্রোটিন বানাতে পারে না, তাই বি১২ ওখানেই আটকে যায়, যত খাবারই খান। ছবিতে কোনো আসল মাপ নেই।' }
      : { food: 'food', st: 'stomach', gut: 'gut', blood: 'blood', a: 'Usual road', b: 'Pernicious anaemia', help: 'helper protein', no: 'no helper',
          cap: 'B12 from food (blue) joins a helper protein (green) in the stomach, then passes through the gut into the blood. In pernicious anaemia the stomach cannot make the helper, so B12 stops there, however much food is eaten. The drawing has no real numbers.' };
    const X = [44, 136, 228, 316];
    const station = (x, y, lab, kind) => {
      const shape = kind === 'food'
        ? `<rect x="${x - 20}" y="${y - 16}" width="40" height="32" rx="10" fill="${C.amberBg}" stroke="${C.amber}" stroke-width="2"/><ellipse cx="${x - 5}" cy="${y}" rx="9" ry="5" fill="${C.amber}"/><circle cx="${x + 9}" cy="${y - 2}" r="5" fill="#fff" stroke="${C.amber}" stroke-width="1.6"/>`
        : kind === 'st'
          ? `<path d="M${x - 16} ${y - 14}c10-4 18 2 18 10s10 4 12 -2c6 14-6 24-18 22s-18-10-12-30z" fill="${C.roseBg}" stroke="${C.rose}" stroke-width="2"/>`
          : kind === 'gut'
            ? `<path d="M${x - 18} ${y - 8}h30a6 6 0 0 1 0 12h-24a6 6 0 0 0 0 12h30" fill="none" stroke="${C.rose}" stroke-width="5" stroke-linecap="round"/>`
            : `<g transform="translate(${x},${y})">${cell(13, false)}</g>`;
      return shape + T(x, y + 32, lab, { size: 12.5, fill: C.muted, w: 600 });
    };
    const lane = (y, title, blocked) => {
      let g = T(20, y - 30, title, { a: 'start', size: 13.5, fill: blocked ? C.red : C.teal2, w: 700 }) +
        `<path d="M${X[0] + 22} ${y}H${X[3] - 16}" stroke="${C.mintLine}" stroke-width="3" stroke-dasharray="4 5"/>`;
      g += station(X[0], y, t.food, 'food') + station(X[1], y, t.st, 'st') + station(X[2], y, t.gut, 'gut') + station(X[3], y, t.blood, 'blood');
      if (blocked) {
        g += `<g transform="translate(${X[1] + 26},${y - 22})"><circle r="9" fill="#fff" stroke="${C.red}" stroke-width="2"/><path d="M-4-4l8 8M4-4l-8 8" stroke="${C.red}" stroke-width="2.4" stroke-linecap="round"/></g>`;
        g += `<g class="br-d br-stop"><circle cx="${X[0]}" cy="${y - 1}" r="6" fill="${C.o2}"/></g>`;
        g += T(X[1] + 40, y + 50, t.no, { size: 12.5, fill: C.red, w: 600 });
      } else {
        g += `<g class="br-d br-go"><circle cx="${X[0]}" cy="${y - 1}" r="6" fill="${C.o2}"/><circle class="br-h" cx="${X[0] + 9}" cy="${y - 1}" r="5" fill="${C.teal2}"/></g>`;
        g += T(X[1], y - 26, t.help, { size: 12.5, fill: C.teal2, w: 600 });
      }
      return g;
    };
    const body = lane(62, t.a, false) + lane(178, t.b, true);
    const go = X[3] - X[0], stop = X[1] - X[0];
    return {
      cap: t.cap,
      svg: svg('br', 360, 250, t.cap,
        `.br-go{animation:brgo 9s ease-in-out infinite}@keyframes brgo{0%{transform:translateX(0)}35%{transform:translateX(${stop}px)}45%{transform:translateX(${stop}px)}85%,100%{transform:translateX(${go}px)}}` +
        `.br-h{opacity:0;animation:brh 9s ease-in-out infinite}@keyframes brh{0%,33%{opacity:0}40%,100%{opacity:1}}` +
        `.br-stop{animation:brst 9s ease-in-out infinite}@keyframes brst{0%{transform:translateX(0);opacity:1}35%{transform:translateX(${stop - 6}px);opacity:1}60%{transform:translateX(${stop - 6}px);opacity:1}80%,100%{transform:translateX(${stop - 6}px);opacity:.15}}` +
        `@media (prefers-reduced-motion:reduce){.br-go{transform:translateX(${go}px)}.br-h{opacity:1}.br-stop{transform:translateX(${stop - 6}px)}}`,
        body),
    };
  },
  // Blood problems with other cancers: four tiles, one per way a cancer or its treatment can touch the blood
  // (fewer red cells, fewer white cells, fewer platelets, clots). Each tile lights in turn. No numbers.
  'cancer-blood-four'(l) {
    const t = l === 'bn'
      ? { k: [['লোহিত কণিকা কম', 'ক্লান্তি, হাঁফ'], ['শ্বেত কণিকা কম', 'ইনফেকশন, জ্বর'], ['প্লেটলেট কম', 'কালশিটে, রক্ত পড়া'], ['রক্ত জমাট', 'পা ফোলা, হাঁফ']],
          cap: 'অন্য কোথাও শুরু হওয়া ক্যান্সার, আর তার চিকিৎসা, চারভাবে রক্তে প্রভাব ফেলতে পারে: লোহিত কণিকা, শ্বেত কণিকা বা প্লেটলেট কমে যাওয়া, আর রক্ত জমাট বাঁধা। নতুন কোনো লক্ষণ হলে ক্যান্সারের ডাক্তারকে জানান।' }
      : { k: [['Fewer red cells', 'tired, breathless'], ['Fewer white cells', 'infection, fever'], ['Fewer platelets', 'bruising, bleeding'], ['Clots', 'swollen leg, breathless']],
          cap: 'A cancer that started elsewhere, and its treatment, can touch the blood in four ways: fewer red cells, fewer white cells, fewer platelets, and clots. Tell your cancer doctor about any new sign.' };
    const icon = [
      `${cell(14, false)}`,
      `<circle r="14" fill="#fff" stroke="${C.teal2}" stroke-width="2.4"/><circle cx="-4" cy="-2" r="4" fill="${C.teal2}"/><circle cx="5" cy="4" r="3.5" fill="${C.teal2}"/>`,
      `<circle cx="-9" cy="-4" r="4" fill="${C.amber}"/><circle cx="6" cy="-8" r="3" fill="${C.amber}"/><circle cx="4" cy="7" r="4.5" fill="${C.amber}"/><circle cx="-6" cy="9" r="2.5" fill="${C.amber}"/>`,
      `<path d="M-6-16h8v18c0 4 2 6 7 8v4H-6c-2 0-3-2-3-4V-8c0-5 1-8 3-8z" fill="${C.mint}" stroke="${C.teal2}" stroke-width="2"/><circle cx="-2" cy="2" r="4" fill="${C.red}"/>`,
    ];
    const P = [[20, 14], [190, 14], [20, 126], [190, 126]];
    let body = '';
    P.forEach(([x, y], i) => {
      body += `<rect x="${x}" y="${y}" width="150" height="102" rx="16" fill="${C.mint}" stroke="${C.mintLine}" stroke-width="1.5"/>`;
      body += `<rect class="cb-hi" style="animation-delay:${i * 2}s" x="${x}" y="${y}" width="150" height="102" rx="16" fill="${C.roseBg}" stroke="${C.red}" stroke-width="2.5"/>`;
      body += `<g transform="translate(${x + 75},${y + 30})">${icon[i]}</g>`;
      body += T(x + 75, y + 68, t.k[i][0], { size: 13.5, w: 700, fill: C.teal });
      body += T(x + 75, y + 87, t.k[i][1], { size: 12.5, fill: C.muted });
    });
    return {
      cap: t.cap,
      svg: svg('cb', 360, 242, t.cap,
        '.cb-hi{opacity:0;animation:cbhi 8s ease-in-out infinite}@keyframes cbhi{0%{opacity:0}6%,22%{opacity:1}30%,100%{opacity:0}}' +
        '@media (prefers-reduced-motion:reduce){.cb-hi{animation:none;opacity:0}}',
        body),
    };
  },
  // Cancer and anaemia: red cells leave the bone marrow along a vessel into the blood. Three things lower them:
  // the marrow makes them more slowly, too little food to build them, and some are lost by bleeding. No numbers.
  'cb-anaemia-why'(l) {
    const t = l === 'bn'
      ? { m: 'বোন ম্যারো', b: 'রক্ত', s1: 'ধীরে তৈরি', s2: 'চিকিৎসা, ম্যারোতে', s3: 'ক্যান্সার, অসুখ', f: 'কম খাওয়া', d: 'রক্ত পড়ে কমে',
          cap: 'বোন ম্যারো লোহিত কণিকা বানিয়ে রক্তে পাঠায়। চিকিৎসা, ম্যারোতে ক্যান্সার বা অসুখ নিজেই তৈরি ধীর করে দিতে পারে, কম খেলে কাঁচামাল কমে, আর রক্ত পড়লে কণিকা বেরিয়ে যায়। কারণ খুঁজবেন ডাক্তার।' }
      : { m: 'Bone marrow', b: 'Blood', s1: 'Made slowly', s2: 'treatment, cancer', s3: 'in marrow, illness', f: 'Too little food', d: 'Lost by bleeding',
          cap: 'The bone marrow makes red cells and sends them into the blood. Treatment, cancer in the marrow or the illness itself can slow it, too little food leaves less to build with, and bleeding loses cells. The doctor finds which.' };
    let body = `<rect x="14" y="40" width="100" height="86" rx="14" fill="${C.mint}" stroke="${C.mintLine}" stroke-width="1.5"/>`;
    [[44, 66], [82, 72], [60, 100]].forEach(([x, y]) => { body += `<g transform="translate(${x},${y})">${cell(10, false)}</g>`; });
    body += `<rect x="112" y="75" width="116" height="18" rx="9" fill="${C.vessel}"/>`;
    [0, 1, 2].forEach((i) => {
      body += `<g transform="translate(118,84)"><g class="ca-mv" style="transform:translateX(${i * 36}px);animation-delay:-${i * 2}s">${cell(7, false)}</g></g>`;
    });
    body += `<rect x="226" y="40" width="120" height="100" rx="16" fill="#fff" stroke="${C.teal2}" stroke-width="2"/>`;
    [[252, 70], [292, 62], [320, 92], [266, 110], [306, 120]].forEach(([x, y]) => { body += `<g transform="translate(${x},${y})">${cell(10, false)}</g>`; });
    body += `<g transform="translate(286,150)"><path class="ca-drip" d="M0-8c-4 6-6 9-6 12a6 6 0 0 0 12 0c0-3-2-6-6-12z" fill="${C.red}"/></g>`;
    body += `<g transform="translate(170,118)"><ellipse rx="22" ry="7" fill="#fff" stroke="${C.teal2}" stroke-width="2"/><ellipse rx="12" ry="3.5" fill="${C.mint}"/></g>`;
    body += T(64, 28, t.m, { size: 13.5, w: 700, fill: C.teal }) + T(286, 28, t.b, { size: 13.5, w: 700, fill: C.teal });
    body += T(64, 148, t.s1, { size: 13, w: 700, fill: C.red }) + T(64, 166, t.s2, { size: 12.5, fill: C.muted }) + T(64, 183, t.s3, { size: 12.5, fill: C.muted });
    body += T(170, 148, t.f, { size: 13, w: 700, fill: C.red });
    body += T(286, 196, t.d, { size: 13, w: 700, fill: C.red });
    return {
      cap: t.cap,
      svg: svg('ca', 360, 210, t.cap,
        '.ca-mv{animation:camv 6s linear infinite}@keyframes camv{0%{transform:translateX(0);opacity:0}8%{opacity:1}90%{opacity:1}100%{transform:translateX(104px);opacity:0}}' +
        '.ca-drip{animation:cadrip 3s ease-in infinite}@keyframes cadrip{0%{transform:translateY(0);opacity:1}100%{transform:translateY(22px);opacity:0}}' +
        '@media (prefers-reduced-motion:reduce){.ca-mv,.ca-drip{animation:none}}',
        body),
    };
  },
  // Thrombosis in cancer: a clot around a PICC line, and the line staying while the medicine helps stop it growing.
  'picc-way'(l) {
    const t = l === 'bn'
      ? { a: 'পিক লাইন', b: 'পোর্ট', x: ['কনুইয়ের ওপরে ঢোকে,', 'মাথাটা বাইরে থাকে'], y: ['চামড়ার নিচে চাকতি,', 'বাইরে কিছু থাকে না'],
          cap: 'দুটো নলই শেষ হয় হার্টের কাছের বড় শিরায়। ওখানে রক্ত জোরে বয়, তাই ওষুধ চট করে মিশে যায়।' }
      : { a: 'PICC line', b: 'Port', x: ['Goes in at the upper arm,', 'one end stays outside'], y: ['A disc under the skin,', 'nothing stays outside'],
          cap: 'Both tubes end in the large vein near the heart. Blood flows fast there, so the medicine is quickly diluted.' };
    const body1 = (dx, title, two, way, extra) => `<g transform="translate(${dx},0)"><rect x="4" y="6" width="168" height="222" rx="16" fill="#fff" stroke="${C.mintLine}" stroke-width="1.5"/>` +
      T(88, 30, title, { size: 15, w: 700, fill: C.teal2 }) +
      `<circle cx="88" cy="58" r="17" fill="${C.amberBg}" stroke="${C.amber}" stroke-width="1.5"/><path d="M76 74h24v10c14 3 34 5 42 18l16 62h-22l-10-34v48H50v-48l-10 34H18l16-62c8-13 28-15 42-18z" fill="${C.amberBg}" stroke="${C.amber}" stroke-width="1.5" stroke-linejoin="round"/>` +
      `<path d="M28 156C36 122 46 98 66 97c14 0 26 2 26 14v14" fill="none" stroke="${C.vessel}" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/>` +
      `<path d="M92 124c7-9 22-5 20 8-1 10-12 16-20 22-8-6-19-12-20-22-2-13 13-17 20-8z" fill="${C.red}"/>` +
      `<path d="${way}" fill="none" stroke="${C.teal2}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><path class="piccw-f" d="${way}" fill="none" stroke="${C.mint}" stroke-width="2.6" stroke-linecap="round" stroke-dasharray="3 11"/>` + extra +
      T(88, 200, two[0], { size: 12.5 }) + T(88, 217, two[1], { size: 12.5 }) + '</g>';
    const out = `<rect x="23" y="128" width="22" height="16" rx="4" fill="#fff" stroke="${C.teal2}" stroke-width="1.8" opacity=".9" transform="rotate(18 34 136)"/><path d="M33 137C26 142 16 142 14 152" fill="none" stroke="${C.teal2}" stroke-width="4" stroke-linecap="round"/><circle cx="14" cy="156" r="4" fill="${C.amber}"/>`;
    const disc = `<circle cx="58" cy="110" r="9.500" fill="${C.mint}" stroke="${C.teal2}" stroke-width="3"/><circle class="piccw-d" cx="58" cy="110" r="4" fill="${C.teal2}"/>`;
    return { cap: t.cap, svg: svg('piccw', 360, 234, t.cap,
      '.piccw-f{animation:piccwf 1.6s linear infinite}@keyframes piccwf{to{stroke-dashoffset:-28}}.piccw-d{animation:piccwd 2.4s ease-in-out infinite}@keyframes piccwd{50%{opacity:.35}}',
      body1(2, t.a, t.x, 'M33 137C40 112 50 98 66 97C80 97 92 99 92 111V119', out) + body1(182, t.b, t.y, 'M58 110C60 100 64 97 70 97C82 97 92 99 92 111V119', disc)) };
  },
  'needle-layers'(l) {
    const t = l === 'bn'
      ? { h: [['চামড়ার', 'মধ্যে'], ['চামড়ার', 'নিচে'], ['শিরায়', ''], ['মাংস-', 'পেশিতে']], r: ['চামড়া', 'চর্বি', 'মাংসপেশি'], n: 'লুকোনো কালশিটে',
          cap: 'সুচ যত গভীরে যায়, রক্ত তত কম চোখে পড়ে। প্লেটলেট কম থাকলে মাংসপেশির ভিতরে কালশিটে চোখের আড়ালে বাড়তে পারে।' }
      : { h: [['Into the', 'skin'], ['Under the', 'skin'], ['Into a', 'vein'], ['Into a', 'muscle']], r: ['skin', 'fat', 'muscle'], n: 'hidden bruise',
          cap: 'The deeper the needle goes, the harder it is to see any bleeding. When platelets are low, a bruise inside a muscle can grow out of sight.' };
    const X = [104, 172, 240, 314], D = [64, 100, 101, 166], V = '#8D6CC0';
    const body =
      `<rect x="70" y="54" width="286" height="22" fill="#F6D9C4"/><rect x="70" y="76" width="286" height="48" fill="${C.amberBg}"/><rect x="70" y="124" width="286" height="86" rx="0" fill="${C.vessel}"/>` +
      [138, 152, 180, 196].map((y) => `<path d="M70 ${y}c48-7 96 7 143 0s96-7 143 0" fill="none" stroke="${C.rose}" stroke-width="1.4" opacity=".45"/>`).join('') +
      [[69, t.r[0]], [104, t.r[1]], [170, t.r[2]]].map(([y, s]) => T(4, y, s, { a: 'start', size: 12.5, w: 600, fill: C.muted })).join('') +
      `<rect x="212" y="91" width="56" height="20" rx="10" fill="#fff" stroke="${C.o2}" stroke-width="2.4"/>` +
      `<g class="ndl-b"><ellipse cx="314" cy="168" rx="36" ry="24" fill="${V}" opacity=".45"/><ellipse cx="314" cy="168" rx="22" ry="14" fill="${V}" opacity=".6"/></g>` +
      X.map((x, i) => T(x, 20, t.h[i][0], { size: 12.5, w: 700, fill: i === 3 ? C.red : C.teal }) + T(x, 37, t.h[i][1], { size: 12.5, w: 700, fill: i === 3 ? C.red : C.teal }) +
        `<path d="M${x} 46V${D[i] - 9}" stroke="${C.teal2}" stroke-width="1.6" stroke-dasharray="2 4" stroke-linecap="round"/>` +
        `<g transform="translate(${x},${D[i]})"><g class="ndl-d ndl-${i}"><path d="M0-9c4 5 6 8 6 11a6 6 0 0 1-12 0c0-3 2-6 6-11z" fill="${C.teal2}"/></g></g>`).join('') +
      T(314, 228, t.n, { size: 12.5, w: 700, fill: '#6A4BA3', a: 'middle' });
    return { cap: t.cap, svg: svg('ndl', 360, 236, t.cap,
      '.ndl-d{animation:6s ease-out infinite}' + D.map((d, i) => `.ndl-${i}{animation-name:ndl${i}}@keyframes ndl${i}{0%{transform:translateY(${50 - d}px);opacity:0}6%{opacity:1}25%,90%{transform:translateY(0);opacity:1}100%{opacity:0}}`).join('') +
      '.ndl-b{transform-origin:314px 168px;animation:ndlb 6s ease-out infinite}@keyframes ndlb{0%,26%{transform:scale(.2);opacity:0}34%{opacity:1}75%,92%{transform:scale(1);opacity:1}100%{transform:scale(1);opacity:0}}',
      body) };
  },
  'steroid-gap'(l) {
    const t = l === 'bn'
      ? { a: 'একদিনে বন্ধ করলে', b: 'ধাপে ধাপে কমালে', m: 'ট্যাবলেট', o: 'শরীরের নিজের হরমোন', g: ['টান', 'পড়ে'], n: ['নিজের হরমোন', 'ফেরার সময় পায়'], w: 'সময়',
          cap: 'রোজ ট্যাবলেট খেলে শরীরের নিজের হরমোন কমে যায়। একদিনে বন্ধ করলে মাঝে টান পড়ে। ধাপে ধাপে কমালে শরীর ফিরতে সময় পায়।' }
      : { a: 'Stopped in one day', b: 'Brought down in steps', m: 'tablets', o: 'the body\'s own hormone', g: ['too', 'little'], n: ['its own hormone', 'has time to return'], w: 'time',
          cap: 'While the tablets come every day, the body makes less of its own hormone. Stop in one day and there is a gap. Bring them down in steps and the body has time to return.' };
    const chart = (y, h, tab, own, extra) => T(12, y, h[0], { a: 'start', size: 14, w: 700, fill: h[1] }) +
      `<rect x="10" y="${y + 10}" width="340" height="96" rx="10" fill="#fff" stroke="${C.mintLine}"/>` + extra +
      `<path d="${tab} V${y + 104} H12 Z" fill="${C.amberBg}"/><path d="${tab}" fill="none" stroke="${C.amber}" stroke-width="3" stroke-linejoin="round"/>` +
      `<path d="${own}" fill="none" stroke="${C.teal2}" stroke-width="3.4" stroke-linecap="round"/>`;
    const body =
      `<circle cx="18" cy="14" r="6" fill="${C.amber}"/>` + T(29, 18.5, t.m, { a: 'start', size: 13, w: 600 }) +
      `<circle cx="130" cy="14" r="6" fill="${C.teal2}"/>` + T(141, 18.5, t.o, { a: 'start', size: 13, w: 600 }) +
      chart(46, [t.a, C.red], 'M12 72H170', 'M14 92C50 94 60 134 100 138H190C240 138 280 126 346 94', `<rect class="stg-g" x="172" y="58" width="92" height="93" fill="${C.roseBg}"/>`) +
      `<g class="stg-g">` + T(218, 88, t.g[0], { size: 14, w: 700, fill: C.red }) + T(218, 105, t.g[1], { size: 14, w: 700, fill: C.red }) + '</g>' +
      chart(180, [t.b, C.teal], 'M12 206H130V222H180V238H230V254H280V284', 'M14 226C50 228 60 268 100 272H140C200 270 250 252 346 226', '') +
      T(262, 210, t.n[0], { size: 12.5, w: 600, fill: C.teal }) + T(262, 225, t.n[1], { size: 12.5, w: 600, fill: C.teal }) +
      `<g class="stg-m"><path d="M12 58V150M12 192V284" stroke="${C.muted}" stroke-width="1.6" stroke-dasharray="3 4"/></g>` +
      T(334, 304, t.w, { a: 'end', size: 12.5, fill: C.muted }) + `<path d="M338 300h12m-4-4l4 4-4 4" fill="none" stroke="${C.muted}" stroke-width="1.6"/>`;
    return { cap: t.cap, svg: svg('stg', 360, 312, t.cap,
      '.stg-m{animation:stgm 9s linear infinite}@keyframes stgm{0%{transform:translateX(0)}88%,100%{transform:translateX(334px)}}.stg-g{animation:stgg 9s linear infinite}@keyframes stgg{0%,40%{opacity:.25}46%,70%{opacity:1}80%,100%{opacity:.6}}',
      body) };
  },
  'aiha-spleen'(l) {
    const t = l === 'bn'
      ? { m: ['অস্থিমজ্জা', 'নতুন কণিকা বানায়'], a: ['অ্যান্টিবডি', 'গায়ে সেঁটে যায়'], s: ['প্লীহা', 'সরিয়ে দেয়'], b: 'হলুদ জিনিস বেরোয়, চোখ হলুদ হয়',
          cap: 'অ্যান্টিবডি নিজের লোহিত কণিকার গায়ে সেঁটে যায়। প্লীহা সেগুলো সরিয়ে দেয়। অস্থিমজ্জা তাড়াতাড়ি নতুন বানায়, কিন্তু সব সময় পেরে ওঠে না।' }
      : { m: ['Bone marrow', 'makes new cells'], a: ['An antibody', 'holds on to a cell'], s: ['The spleen', 'removes it'], b: 'a yellow substance is left, and the eyes turn yellow',
          cap: 'Antibodies hold on to the person\'s own red cells. The spleen removes the marked cells. The marrow makes new ones faster, but cannot always keep up.' };
    const Y = (r) => `<g transform="rotate(${r}) translate(0,-13)"><path d="M0 4V-3M0-3l-5-6M0-3l5-6" fill="none" stroke="#6A4BA3" stroke-width="2.6" stroke-linecap="round"/></g>`;
    const body =
      `<rect x="76" y="92" width="196" height="56" fill="${C.vessel}"/>` +
      `<g transform="translate(8,66)"><path d="M12 14a13 13 0 0 1 22-10 13 13 0 0 1 24 10c0 7-6 10-6 18v44c0 8 6 11 6 18a13 13 0 0 1-24 10 13 13 0 0 1-22-10c0-7 6-10 6-18V32c0-8-6-11-6-18z" fill="#fff" stroke="${C.muted}" stroke-width="2"/><path d="M24 30h22v48H24z" fill="${C.rose}" opacity=".7"/></g>` +
      [0, 1, 2, 3].map((i) => `<g transform="translate(66,120)"><g class="aih-c" style="animation-delay:${-i * 2}s;transform:translateX(${30 + i * 52}px)"><g>${cell(11, false)}</g><g class="aih-y" style="animation-delay:${-i * 2}s;opacity:${i > 1 ? 1 : 0}">${Y(-40)}${Y(35)}${Y(150)}</g></g></g>`).join('') +
      `<path d="M284 66c40-6 58 22 54 56s-26 62-50 54c-16-6-6-28-10-48s-14-58 6-62z" fill="#A64757"/>` +
      T(44, 24, t.m[0], { size: 13, w: 700, fill: C.teal, a: 'middle' }).replace('x="44"', 'x="52"') + T(56, 42, t.m[1], { size: 12.5, w: 500, a: 'middle' }) +
      T(184, 58, t.a[0], { size: 13, w: 700, fill: '#6A4BA3' }) + T(184, 76, t.a[1], { size: 12.5 }) +
      T(306, 24, t.s[0], { size: 13, w: 700, fill: '#A64757' }) + T(306, 42, t.s[1], { size: 12.5 }) +
      `<g class="aih-b"><path d="M308 184v14" stroke="${C.amber}" stroke-width="3" stroke-linecap="round" stroke-dasharray="3 6"/></g><rect x="8" y="202" width="344" height="30" rx="15" fill="${C.amberBg}"/>` + T(180, 222, t.b, { size: 12.5, w: 600, fill: '#8A5A12' });
    return { cap: t.cap, svg: svg('aih', 360, 240, t.cap,
      '.aih-c{animation:aihc 8s linear infinite}@keyframes aihc{0%{transform:translateX(0);opacity:0}5%{opacity:1}80%{transform:translateX(212px);opacity:1}92%{transform:translateX(238px);opacity:.2}100%{transform:translateX(240px);opacity:0}}.aih-y{animation:aihy 8s linear infinite}@keyframes aihy{0%,34%{opacity:0}42%,100%{opacity:1}}.aih-b{animation:aihb 2s ease-in-out infinite}@keyframes aihb{50%{opacity:.35}}',
      body) };
  },
  'liver-gate'(l) {
    const t = l === 'bn'
      ? { a: 'সুস্থ লিভার', b: 'দাগ পড়া লিভার', v: 'লিভার', p: 'পিলে', g: 'পেট-অন্ত্র', x: ['রক্ত সহজে', 'বয়ে যায়'], y: ['রক্ত পিছোয়,', 'পিলে ফোলে'], k: 'বেগুনি: প্লেটলেট',
          cap: 'দাগ পড়া লিভার দিয়ে রক্ত সহজে বয়ে যেতে পারে না। পিছিয়ে এসে পিলে ফুলিয়ে দেয়, আর বড় পিলে প্লেটলেট আটকে রাখে।' }
      : { a: 'A healthy liver', b: 'A scarred liver', v: 'liver', p: 'spleen', g: 'bowels', x: ['blood passes', 'easily'], y: ['blood backs up,', 'the spleen swells'], k: 'purple: platelets',
          cap: 'Blood cannot pass easily through a scarred liver. It backs up and swells the spleen, and a large spleen holds platelets back.' };
    const P = '#7A5AD1';
    const panel = (x, sick) => {
      const liver = sick ? 'M10 74c0-20 14-30 30-28 8-6 18-2 24 2 10-4 20 0 22 10 0 10-10 12-16 20-8 2-10 12-20 12-8 6-18 4-24-2-10 0-16-6-16-14z' : 'M8 72c2-24 26-34 52-30 18 2 30 8 28 18-2 12-18 14-30 24-14 10-30 14-40 8-8-4-11-11-10-20z';
      const sp = sick ? `<path d="M124 40c22-6 36 14 34 42s-14 46-30 42c-14-4-8-24-12-40s-8-40 8-44z" fill="#A64757"/>` + [[128, 58], [142, 66], [130, 80], [146, 88], [134, 102], [144, 108]].map(([a, b], i) => `<ellipse class="lvg-h" style="animation-delay:${i * 0.5}s" cx="${a}" cy="${b}" rx="4.500" ry="3.200" fill="#D9CCF7"/>`).join('')
        : `<path d="M134 56c12-3 19 8 18 22s-8 24-16 22c-8-2-5-12-7-21s-4-21 5-23z" fill="#A64757"/><ellipse cx="141" cy="76" rx="4" ry="3" fill="#D9CCF7"/>`;
      const flow = 'M84 166V128C84 112 70 104 58 90', side = 'M84 128C96 118 108 108 126 94';
      return `<g transform="translate(${x},34)"><rect x="0" y="0" width="172" height="222" rx="14" fill="${sick ? C.roseBg : C.mint}"/>` +
        T(86, 22, sick ? t.b : t.a, { size: 13.5, w: 700, fill: sick ? C.red : C.teal }) +
        `<path d="${flow}" fill="none" stroke="${C.vessel}" stroke-width="${sick ? 15 : 11}" stroke-linecap="round"/><path d="${side}" fill="none" stroke="${C.vessel}" stroke-width="${sick ? 13 : 8}" stroke-linecap="round"/>` +
        `<path d="${liver}" fill="${sick ? '#B7806A' : '#A9553F'}"/>` + (sick ? `<path d="M22 62c10 6 16-4 26 4M34 82c8-6 16 4 26-6M54 56c6 4 12 0 18 6" fill="none" stroke="#F6E3D8" stroke-width="2.4" stroke-linecap="round"/>` : '') + sp +
        `<path class="${sick ? 'lvg-s' : 'lvg-f'}" d="${flow}" fill="none" stroke="${C.red}" stroke-width="4" stroke-linecap="round" stroke-dasharray="1 11"/>` +
        (sick ? `<path class="lvg-f" d="${side}" fill="none" stroke="${C.red}" stroke-width="4" stroke-linecap="round" stroke-dasharray="1 11"/>` : `<path class="lvg-r" d="${side}" fill="none" stroke="${C.red}" stroke-width="3" stroke-linecap="round" stroke-dasharray="1 14"/>`) +
        `<path d="M66 172c0-8 36-8 36 0s-36 4-36 11 36 3 36 10" fill="none" stroke="#D59A7C" stroke-width="7" stroke-linecap="round"/>` +
        T(31, 112, t.v, { size: 12.5, w: 600 }) + T(sick ? 138 : 140, sick ? 140 : 116, t.p, { size: 12.5, w: 600 }) + T(60, 186, t.g, { size: 12.5, w: 600, a: 'end' }) +
        '</g>' + T(x + 86, 276, (sick ? t.y : t.x)[0], { size: 13, w: 700, fill: sick ? C.red : C.teal }) + T(x + 86, 293, (sick ? t.y : t.x)[1], { size: 13, w: 700, fill: sick ? C.red : C.teal });
    };
    return { cap: t.cap, svg: svg('lvg', 360, 302, t.cap,
      '.lvg-f{animation:lvgf 1.2s linear infinite}@keyframes lvgf{to{stroke-dashoffset:-24}}.lvg-s{animation:lvgf 6s linear infinite}.lvg-r{animation:lvgr 1.6s linear infinite}@keyframes lvgr{to{stroke-dashoffset:30}}.lvg-h{animation:lvgh 3s ease-in-out infinite}@keyframes lvgh{50%{transform:translate(2px,-3px)}}',
      `<ellipse cx="112" cy="17" rx="6" ry="4.200" fill="#D9CCF7" stroke="${P}" stroke-width="1"/>` + T(124, 21.5, t.k, { a: 'start', size: 12.5, fill: '#5A3FAE', w: 600 }) + panel(4, false) + panel(184, true)) };
  },
  'tooth-socket'(l) {
    const t = l === 'bn'
      ? { h: ['১. চাপ', '২. ছিপি', '৩. সেরে ওঠা'], n: [['গজ কামড়ে', 'অন্তত দশ মিনিট'], ['গর্তে রক্তের', 'ছিপি জমে'], ['মাড়ি ঢেকে', 'আসে']],
          cap: 'দাঁত তোলার পরে গর্তে জমা ছিপিটাই রক্ত আটকে রাখে। তাই প্রথম দিন কুলকুচি, স্ট্র বা জোরে থুতু নয়।' }
      : { h: ['1. Press', '2. Plug', '3. Heal'], n: [['bite on gauze,', '10 min or more'], ['a clot plugs', 'the socket'], ['the gum closes', 'over it']],
          cap: 'After a tooth is out, the clot in the socket is what holds the blood back. So no rinsing, straws or hard spitting on the first day.' };
    const tooth = (x) => `<path d="M${x} 74c0-14 6-18 13-16 4 2 6 2 10 0 7-2 13 2 13 16 0 10-3 14-5 22l-4 34c-1 8-7 8-8 0l-2-22c0-4-4-4-4 0l-2 22c-1 8-7 8-8 0l-3-34c-1-8 0-12 0-22z" transform="scale(.62)" transform-origin="${x + 18} 74" fill="#fff" stroke="${C.muted}" stroke-width="2.4"/>`;
    const p = (i) => {
      const x = 4 + i * 120;
      return `<g transform="translate(${x},0)">` + T(56, 18, t.h[i], { size: 14, w: 700, fill: C.teal }) +
        `<path d="M4 80C16 72 28 76 40 80V${i === 2 ? '78C46 74 66 74 72 78V80' : '116C44 126 68 126 72 116V80'}C84 76 96 72 108 80V146H4z" fill="${C.rose}" opacity=".75"/><path d="M4 146h104v-22H4z" fill="${C.amberBg}"/>` +
        tooth(3) + tooth(73) +
        (i === 0 ? `<g class="tsk-g"><rect x="36" y="60" width="40" height="18" rx="5" fill="#fff" stroke="${C.teal2}" stroke-width="2"/><path d="M42 66h28M42 72h28" stroke="${C.mintLine}" stroke-width="2"/><path d="M56 34v18m-6-6l6 6 6-6" fill="none" stroke="${C.teal2}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></g>` : '') +
        (i === 1 ? `<path class="tsk-p" d="M41 86C50 81 62 81 71 86V115C67 124 45 124 41 115z" fill="${C.amber}" stroke="#B4692F" stroke-width="1.600"/><g class="tsk-p"><path d="M46 94l20 14M66 94l-20 14M56 88v28" stroke="#fff" stroke-width="1.6" opacity=".8"/></g>` : '') +
        (i === 2 ? `<path class="tsk-h" d="M40 82C48 76 64 76 72 82" fill="none" stroke="${C.red}" stroke-width="3" stroke-linecap="round" opacity=".7"/>` : '') +
        T(56, 166, t.n[i][0], { size: 12.5, w: 600 }) + T(56, 182, t.n[i][1], { size: 12.5, w: 600 }) + '</g>';
    };
    return { cap: t.cap, svg: svg('tsk', 360, 192, t.cap,
      '.tsk-g{animation:tskg 2.4s ease-in-out infinite}@keyframes tskg{50%{transform:translateY(5px)}}.tsk-p{transform-origin:56px 118px;animation:tskp 5s ease-out infinite}@keyframes tskp{0%{transform:scaleY(.1);opacity:.3}45%,100%{transform:none;opacity:1}}.tsk-h{stroke-dasharray:40;animation:tskh 5s ease-in-out infinite}@keyframes tskh{0%,30%{stroke-dashoffset:40}75%,100%{stroke-dashoffset:0}}',
      p(0) + p(1) + p(2)) };
  },
  'g6pd-shield'(l) {
    const t = l === 'bn'
      ? { s: ['সাধারণ দিন', 'ধাক্কা', 'কণিকা ভাঙে'], a: ['এনজাইম কম,', 'তবু কাজ', 'চলে'], b: ['সংক্রমণ,', 'কিছু ওষুধ, বাকলা,', 'ন্যাপথলিন'], c: ['প্রস্রাব গাঢ়,', 'চোখ হলুদ', ''],
          cap: 'বেশিরভাগ দিন কিছুই হয় না। কিছু একটা ধাক্কা দিলে অনেক লোহিত কণিকা একসঙ্গে ভেঙে যায়। তখন এখনই হাসপাতাল।' }
      : { s: ['Ordinary day', 'The trigger', 'Cells break'], a: ['Little enzyme,', 'but the cells', 'still work'], b: ['Infection, some', 'medicines, fava', 'beans, mothballs'], c: ['Dark urine,', 'yellow eyes', ''],
          cap: 'Most days nothing happens. When something puts strain on them, many red cells break at once. That needs a hospital now.' };
    const bit = (x, y, a) => `<path transform="translate(${x},${y}) rotate(${a})" d="M-9 5A10 10 0 0 1 6-7L1-1z" fill="${C.red}"/>`;
    let body = '';
    [t.s, t.s, t.s].forEach((_, i) => { body += `<rect x="${4 + i * 119}" y="6" width="114" height="194" rx="14" fill="#fff" stroke="${C.mintLine}" stroke-width="1.5"/><rect class="g6s-${i}" x="${4 + i * 119}" y="6" width="114" height="194" rx="14" fill="${[C.mint, C.amberBg, C.roseBg][i]}" stroke="${[C.teal2, C.amber, C.red][i]}" stroke-width="2"/>` +
      T(61 + i * 119, 30, t.s[i], { size: 13.5, w: 700, fill: [C.teal2, '#8A5A12', C.red][i] }) + [t.a, t.b, t.c][i].map((s, k) => (s ? T(61 + i * 119, 154 + k * 17, s, { size: 12.5 }) : '')).join(''); });
    [[40, 66], [80, 62], [60, 92], [36, 116], [86, 112]].forEach(([x, y]) => { body += `<g transform="translate(${x},${y})">${cell(12, true)}</g>`; });
    body += `<g transform="translate(180,86)"><g class="g6s-z"><path d="M6-38L-18 8H0l-6 32L22-10H4z" fill="${C.amber}" stroke="#B4692F" stroke-width="2" stroke-linejoin="round"/></g></g>`;
    body += [[272, 62, 0], [300, 58, 120], [328, 66, 210], [276, 90, 60], [306, 88, 300], [334, 96, 20]].map((x) => bit(...x)).join('') +
      `<path d="M284 106h34l-4 26a5 5 0 0 1-5 4h-16a5 5 0 0 1-5-4z" fill="#fff" stroke="${C.muted}" stroke-width="1.8"/><path d="M286 116h30l-3 16a4 4 0 0 1-4 3h-16a4 4 0 0 1-4-3z" fill="#7A3B1D"/>`;
    return { cap: t.cap, svg: svg('g6s', 360, 206, t.cap,
      '.g6s-0{animation:g6sa 9s infinite}.g6s-1{animation:g6sb 9s infinite}.g6s-2{animation:g6sc 9s infinite}@keyframes g6sa{0%,28%{opacity:1}36%,94%{opacity:0}100%{opacity:1}}@keyframes g6sb{0%,30%{opacity:0}38%,60%{opacity:1}68%,100%{opacity:0}}@keyframes g6sc{0%,62%{opacity:0}70%,92%{opacity:1}100%{opacity:0}}.g6s-z{animation:g6sz 1.5s ease-in-out infinite}@keyframes g6sz{50%{transform:scale(1.12)}}',
      body) };
  },
  'pnh-shield'(l) {
    const t = l === 'bn'
      ? { a: 'সুস্থ লোহিত কণিকা', b: 'পিএনএইচ কণিকা', x: 'ঢাল আছে, আক্রমণ আটকায়', y: 'ঢাল নেই, কণিকা ভাঙে', k: 'কমপ্লিমেন্ট',
          cap: 'কমপ্লিমেন্ট জীবাণু মারার প্রোটিন। সুস্থ কণিকার ঢাল তাকে ঠেকায়। পিএনএইচ-এ ঢালটা থাকে না, তাই রক্তনালির ভেতরেই কণিকা ভেঙে যায়।' }
      : { a: 'A healthy red cell', b: 'A PNH red cell', x: 'The shield holds', y: 'No shield, the cell breaks', k: 'complement',
          cap: 'Complement is a set of proteins that kills germs. A shield protects healthy red cells from it. In PNH the shield is missing, so red cells break inside the blood vessels.' };
    const dart = (cls, from) => [0, 72, 144, 216, 288].map((a, i) => `<g transform="rotate(${a})"><path class="pnhs-${cls}" style="animation-delay:-${i * 0.5}s" d="M0-${from}l-5-10h10z" fill="${C.amber}" stroke="#B4692F" stroke-width="1.2" stroke-linejoin="round"/></g>`).join('');
    const pane = (x, h, f, col, bg) => `<rect x="${x}" y="6" width="174" height="184" rx="16" fill="${bg}" stroke="${col}" stroke-width="1.5"/>` + T(x + 87, 30, h, { size: 14, w: 700, fill: col }) + T(x + 87, 178, f, { size: 12.5, w: 600 });
    const frag = [[-14, -10, 0], [14, -12, 110], [18, 12, 200], [-10, 16, 300], [2, 2, 50]].map(([x, y, a]) => `<path transform="translate(${x},${y}) rotate(${a})" d="M-10 6A12 12 0 0 1 8-8L1-1z" fill="${C.red}"/>`).join('');
    return { cap: t.cap, svg: svg('pnhs', 360, 218, t.cap,
      '.pnhs-a{animation:pnhsa 2.500s ease-in-out infinite}@keyframes pnhsa{0%,100%{transform:translateY(-16px)}50%{transform:translateY(0)}}.pnhs-b{animation:pnhsb 5s ease-in infinite}@keyframes pnhsb{0%{transform:translateY(-16px);opacity:1}45%,100%{transform:translateY(20px);opacity:0}}.pnhs-c{animation:pnhsc 5s infinite}@keyframes pnhsc{0%,42%{opacity:1}52%,94%{opacity:0}100%{opacity:1}}.pnhs-d{animation:pnhsd 5s infinite}@keyframes pnhsd{0%,42%{opacity:0;transform:scale(.7)}54%,92%{opacity:1;transform:scale(1.15)}100%{opacity:0}}',
      pane(3, t.a, t.x, C.teal2, C.mint) + pane(183, t.b, t.y, C.red, C.roseBg) +
      `<g transform="translate(90,102)">${cell(24, false)}<circle r="32" fill="none" stroke="${C.teal2}" stroke-width="4.500"/>${dart('a', 37)}</g>` +
      `<g transform="translate(270,102)"><g class="pnhs-c">${cell(24, false)}</g><g class="pnhs-d">${frag}</g>${dart('b', 37)}</g>` +
      `<path d="M120 200l-5-10h10z" transform="translate(${l === 'bn' ? 10 : 6},10)" fill="${C.amber}" stroke="#B4692F" stroke-width="1.2"/>` + T(l === 'bn' ? 142 : 138, 210, t.k, { a: 'start', size: 13, w: 600, fill: '#8A5A12' })) };
  },
  'hlh-switch'(l) {
    const t = l === 'bn'
      ? { a: 'সাধারণ সংক্রমণে', b: 'এইচএলএইচ-এ', x: ['জীবাণু শেষ,', 'সুইচ বন্ধ'], y: ['সুইচ বন্ধ হয় না,', 'রক্তকণিকাও গিলে ফেলে'], on: 'চালু', off: 'বন্ধ',
          cap: 'সাধারণত জীবাণু মরে গেলে প্রতিরোধ কোষ থেমে যায়। এইচএলএইচ-এ থামে না, নিজের রক্তকণিকাও গিলে ফেলে। চিকিৎসার কাজ সুইচটা বন্ধ করা।' }
      : { a: 'An ordinary infection', b: 'In HLH', x: ['The germs are gone,', 'the switch goes off'], y: ['The switch stays on,', 'blood cells are swallowed'], on: 'on', off: 'off',
          cap: 'Defence cells usually stop once the germs are dead. In HLH they do not stop, and they swallow healthy blood cells too. Treatment works to switch them off.' };
    const def = (x, y, r, cls = '') => `<g transform="translate(${x},${y})"><g${cls ? ` class="${cls}"` : ''}><path d="${[[0, -1], [0.8, -1.15, 1.2, -0.4, 1, 0], [1.2, 0.8, 0.5, 1.1, 0, 1], [-0.8, 1.15, -1.2, 0.5, -1, 0], [-1.15, -0.7, -0.5, -1.1, 0, -1]].map((q, i) => (i ? 'C' : 'M') + q.map((v) => (v * r).toFixed(1)).join(' ')).join('')}z" fill="#CFC2F0" stroke="#7B62C4" stroke-width="2"/><ellipse cx="-${r * 0.2}" cy="-${r * 0.1}" rx="${r * 0.42}" ry="${r * 0.36}" fill="#7B62C4"/></g></g>`;
    const germ = (x, y) => `<g transform="translate(${x},${y})"><circle r="6" fill="${C.lung}" stroke="${C.teal2}" stroke-width="1.6"/><path d="M0-6v-4M0 6v4M-6 0h-4M6 0h4" stroke="${C.teal2}" stroke-width="1.600" stroke-linecap="round"/></g>`;
    const sw = (x, y, red) => `<g transform="translate(${x},${y})"><rect x="-26" y="-13" width="52" height="26" rx="13" fill="${red ? C.red : C.mint}" stroke="${red ? C.red : C.teal2}" stroke-width="2"/>` +
      (red ? `<circle class="hlhs-p" cx="13" cy="0" r="9.500" fill="#fff"/>` : `<rect class="hlhs-r" x="-26" y="-13" width="52" height="26" rx="13" fill="${C.amber}"/><circle class="hlhs-k" cx="-13" cy="0" r="9.500" fill="#fff" stroke="${C.teal2}" stroke-width="1.5"/>`) + '</g>';
    const pane = (x, h, f, col) => `<rect x="${x}" y="6" width="174" height="218" rx="16" fill="#fff" stroke="${col}" stroke-width="1.5"/>` + T(x + 87, 30, h, { size: 14, w: 700, fill: col }) + T(x + 87, 196, f[0], { size: 12.5 }) + T(x + 87, 212, f[1], { size: 12.5 });
    return { cap: t.cap, svg: svg('hlhs', 360, 230, t.cap,
      '.hlhs-g{animation:hlhsg 8s infinite}@keyframes hlhsg{0%,30%{opacity:1}48%,94%{opacity:0}100%{opacity:1}}.hlhs-k{animation:hlhsk 8s infinite}@keyframes hlhsk{0%,50%{transform:translateX(26px)}58%,96%{transform:translateX(0)}100%{transform:translateX(26px)}}.hlhs-r{animation:hlhsr 8s infinite}@keyframes hlhsr{0%,50%{opacity:1}58%,96%{opacity:0}100%{opacity:1}}.hlhs-p{animation:hlhsp 1s ease-in-out infinite}@keyframes hlhsp{50%{opacity:.55}}.hlhs-w{animation:hlhsw 1.3s ease-in-out infinite}@keyframes hlhsw{50%{transform:scale(1.13)}}.hlhs-e{animation:hlhse 4s ease-in infinite}@keyframes hlhse{0%,15%{transform:translate(0,0);opacity:1}70%,85%{transform:translate(var(--x),var(--y)) scale(.45);opacity:.9}100%{transform:translate(var(--x),var(--y)) scale(.3);opacity:0}}',
      pane(3, t.a, t.x, C.teal2) + pane(183, t.b, t.y, C.red) + sw(90, 54, false) + sw(270, 54, true) +
      def(70, 122, 23) + def(122, 140, 17) + `<g class="hlhs-g">${germ(98, 98)}${germ(40, 154)}${germ(98, 168)}${germ(140, 104)}</g>` +
      def(222, 112, 23, 'hlhs-w') + def(286, 104, 21, 'hlhs-w') + def(254, 152, 23, 'hlhs-w') + def(322, 146, 20, 'hlhs-w') +
      [[252, 88, -26, 22], [330, 108, -38, -6], [208, 160, 42, -8], [290, 166, 28, -18]].map(([x, y, a, b], i) => `<g transform="translate(${x},${y})"><g class="hlhs-e" style="--x:${a}px;--y:${b}px;animation-delay:-${i}s">${cell(9, false)}</g></g>`).join('')) };
  },
  'cthr-line'(l) {
    const t = l === 'bn'
      ? { v: 'হাতের শিরা', ln: 'লাইন', c: 'জমাট রক্ত', a: ['হাত ফোলে, ব্যথা হয়', 'ওষুধ বাড়তে বাধা দেয়'],
          cap: 'লাইনের চারপাশে রক্ত জমাট বাঁধলে হাত ভারী লাগতে পারে, ফুলে ব্যথা হতে পারে। রক্ত পাতলা করার ওষুধ জমাট বাড়া আটকাতে সাহায্য করে, আর লাইনটা অনেক সময়েই রেখে দেওয়া যায়।' }
      : { v: 'A vein in the arm', ln: 'the line', c: 'a clot', a: ['The arm swells and hurts', 'Medicine holds it back'],
          cap: 'A clot around the line can make the arm heavy, painful and swollen. A blood thinner helps stop it growing, and the line can often stay.' };
    let body = T(10, 28, t.v, { a: 'start', size: 14, w: 700, fill: C.red }) +
      `<rect x="10" y="46" width="340" height="84" rx="42" fill="${C.vessel}"/>`;
    [0, 1, 2, 3, 4].forEach((i) => { body += `<g transform="translate(26,${i % 2 ? 114 : 106})"><g class="cthr-mv" style="animation-delay:-${i * 1.4}s">${cell(8, false)}</g></g>`; });
    body += `<g transform="translate(232,86)"><g class="cthr-clot"><path d="M-46-22L46 24M-46 22L46-24M-52 2H52M-20-32L18 34M22-32L-22 34" stroke="${C.amber}" stroke-width="2.4" stroke-linecap="round"/>` +
      [[-34, -14], [-14, -22], [8, -21], [30, -13], [-36, 14], [-14, 22], [10, 23], [32, 14], [-46, 1], [46, 1]].map(([x, y]) => `<g transform="translate(${x},${y})">${cell(9, false)}</g>`).join('') + '</g></g>';
    body += `<path d="M138 8C138 46 146 84 180 84H322" fill="none" stroke="${C.teal2}" stroke-width="11" stroke-linecap="round"/><path d="M138 8C138 46 146 84 180 84H322" fill="none" stroke="${C.mint}" stroke-width="5" stroke-linecap="round"/>`;
    body += T(150, 28, t.ln, { a: 'start', size: 14, w: 700, fill: C.teal2 }) + T(262, 28, t.c, { a: 'start', size: 14, w: 700, fill: '#8A5A12' });
    [[10, C.roseBg, C.red, 'a'], [184, C.mint, C.teal2, 'b']].forEach(([x, bg, ln, k], i) => {
      body += `<rect x="${x}" y="146" width="166" height="38" rx="12" fill="#fff" stroke="${C.mintLine}" stroke-width="1.5"/><rect class="cthr-${k}" x="${x}" y="146" width="166" height="38" rx="12" fill="${bg}" stroke="${ln}" stroke-width="2"/>` +
        T(x + 83, 170, t.a[i], { size: 13, w: 700, fill: C.ink });
    });
    return {
      cap: t.cap,
      svg: svg('cthr', 360, 194, t.cap,
        '.cthr-mv{animation:cthrmv 7s linear infinite}@keyframes cthrmv{0%{transform:translateX(0);opacity:0}8%,88%{opacity:1}100%{transform:translateX(306px);opacity:0}}' +
        '.cthr-clot{animation:cthrcl 12s ease-in-out infinite}@keyframes cthrcl{0%{transform:scale(.3)}50%,92%{transform:scale(1)}100%{transform:scale(.3)}}' +
        '.cthr-a{animation:cthra 12s ease-in-out infinite}@keyframes cthra{0%,18%{opacity:0}28%,52%{opacity:1}60%,100%{opacity:0}}' +
        '.cthr-b{animation:cthrb 12s ease-in-out infinite}@keyframes cthrb{0%,54%{opacity:0}64%,94%{opacity:1}100%{opacity:0}}',
        body),
    };
  },
  // Cancer and clots: red cells flow along a vein; at one spot they slow and a clot builds up. Below, the four things in
  // cancer that push the blood towards clotting light up in turn. No numbers. Says only what the chapter says.
  'cb-clots-why'(l) {
    const t = l === 'bn'
      ? { v: 'শিরা', c: 'জমাট রক্ত', k: ['ক্যান্সার নিজেই', 'কেমোথেরাপি', 'অপারেশন', 'শুয়ে থাকা'],
          cap: 'ক্যান্সার নিজে, কেমোথেরাপি, অপারেশন আর অনেকক্ষণ শুয়ে থাকা, প্রত্যেকটাই শিরায় রক্ত জমাট বাঁধার দিকে ঠেলে দিতে পারে, প্রায়ই একসঙ্গে। এক পা বা হাত ফুলে ব্যথা হলে এখনই হাসপাতালে যান।' }
      : { v: 'A vein', c: 'a clot', k: ['The cancer', 'Chemotherapy', 'An operation', 'Lying still'],
          cap: 'The cancer, chemotherapy, an operation and lying still for long can each push the blood in a vein towards clotting, often together. A painful swollen leg or arm needs a hospital now.' };
    let body = `<rect x="14" y="38" width="332" height="50" rx="25" fill="${C.vessel}"/>`;
    body += T(22, 26, t.v, { a: 'start', size: 13.5, w: 700, fill: C.teal2 }) + T(262, 26, t.c, { size: 13, w: 700, fill: C.red });
    [0, 1, 2, 3].forEach((i) => {
      body += `<g transform="translate(30,${63 + ((i % 2) ? 8 : -8)})"><g class="cbcl-mv" style="transform:translateX(${i * 48}px);animation-delay:-${i * 1.5}s">${cell(9, false)}</g></g>`;
    });
    body += `<g transform="translate(262,63)"><g class="cbcl-clot">` +
      `<path d="M-26-12l52 24M-26 12l52-24M-30 0h60" stroke="${C.amber}" stroke-width="2.4" stroke-linecap="round"/>` +
      [[-12, -6], [4, -10], [14, 4], [-4, 8], [-18, 6]].map(([x, y]) => `<g transform="translate(${x},${y})">${cell(8, false)}</g>`).join('') +
      `</g></g>`;
    const P = [[14, 106], [190, 106], [14, 152], [190, 152]];
    P.forEach(([x, y], i) => {
      body += `<rect x="${x}" y="${y}" width="156" height="38" rx="12" fill="${C.mint}" stroke="${C.mintLine}" stroke-width="1.5"/>`;
      body += `<rect class="cbcl-hi" style="animation-delay:${i * 2}s" x="${x}" y="${y}" width="156" height="38" rx="12" fill="${C.roseBg}" stroke="${C.red}" stroke-width="2"/>`;
      body += T(x + 78, y + 24, t.k[i], { size: 13.5, w: 700, fill: C.teal });
    });
    return {
      cap: t.cap,
      svg: svg('cbcl', 360, 202, t.cap,
        '.cbcl-mv{animation:cbclmv 6s linear infinite}@keyframes cbclmv{0%{transform:translateX(0);opacity:0}8%{opacity:1}85%{opacity:1}100%{transform:translateX(190px);opacity:0}}' +
        '.cbcl-clot{transform-origin:0 0;animation:cbclclot 8s ease-in-out infinite}@keyframes cbclclot{0%{transform:scale(.45)}60%,100%{transform:scale(1)}}' +
        '.cbcl-hi{opacity:0;animation:cbclhi 8s ease-in-out infinite}@keyframes cbclhi{0%{opacity:0}6%,22%{opacity:1}30%,100%{opacity:0}}' +
        '@media (prefers-reduced-motion:reduce){.cbcl-mv,.cbcl-clot{animation:none}.cbcl-hi{animation:none;opacity:0}}',
        body),
    };
  },
  // Low counts after treatment: a line of the counts dips after each chemotherapy cycle and comes back up in the rest
  // before the next. The line draws itself left to right. No numbers, no axis. Says only what the chapter says.
  'cb-counts-cycle'(l) {
    const t = l === 'bn'
      ? { k: 'কাউন্ট', low: 'কম থাকার দিন', r: 'বিরতি', c: 'কেমো',
          cap: 'প্রতিটা কেমোথেরাপি সাইকেলের পরে কয়েকদিন কাউন্ট কমে যেতে পারে, আর পরের সাইকেলের আগের বিরতিতে সাধারণত আবার বেড়ে ওঠে। জ্বর, না থামা রক্তপাত বা অকারণে মাড়ি থেকে রক্ত পড়া, এর কোনোটা হলে এখনই হাসপাতালে যান।' }
      : { k: 'Counts', low: 'Low days', r: 'Rest', c: 'Chemo',
          cap: 'After each chemotherapy cycle the counts can fall for some days, and in the rest before the next cycle they usually come back up. A fever, bleeding that will not stop or gums that bleed for no reason need a hospital now.' };
    let body = '';
    [95, 205].forEach((x) => {
      body += `<rect x="${x}" y="40" width="55" height="104" rx="10" fill="${C.mint}"/>` + T(x + 27, 32, t.r, { size: 13, w: 700, fill: C.teal2 });
    });
    const d = 'M20 60H40C70 60 70 122 95 122C120 122 120 60 150 60C180 60 180 122 205 122C230 122 230 60 260 60C290 60 290 122 315 122C332 122 336 96 344 84';
    body += `<path d="${d}" fill="none" stroke="${C.mintLine}" stroke-width="4" stroke-linecap="round"/>`;
    body += `<path class="cbct-ln" d="${d}" pathLength="100" fill="none" stroke="${C.teal2}" stroke-width="4" stroke-linecap="round" stroke-dasharray="100"/>`;
    body += T(20, 48, t.k, { a: 'start', size: 13, w: 700, fill: C.teal });
    [95, 205, 315].forEach((x) => { body += `<circle cx="${x}" cy="122" r="5" fill="${C.red}"/>`; });
    body += T(95, 140, t.low, { size: 12.5, w: 700, fill: C.red });
    [40, 150, 260].forEach((x) => {
      body += `<g transform="translate(${x - 9},150)"><rect width="18" height="22" rx="4" fill="${C.amberBg}" stroke="${C.amber}" stroke-width="2"/><path d="M9 22v8" stroke="${C.amber}" stroke-width="2"/></g>`;
      body += T(x, 196, t.c, { size: 12.5, w: 700, fill: C.muted });
    });
    return {
      cap: t.cap,
      svg: svg('cbct', 360, 206, t.cap,
        '.cbct-ln{stroke-dashoffset:100;animation:cbctln 9s linear infinite}@keyframes cbctln{0%{stroke-dashoffset:100}80%,100%{stroke-dashoffset:0}}' +
        '@media (prefers-reduced-motion:reduce){.cbct-ln{animation:none;stroke-dashoffset:0}}',
        body),
    };
  },
  // Cancer in the marrow: cancer cells travel in the blood from where the cancer started into the bone marrow, where
  // they slowly fill the space and fewer blood cells leave for the blood. No numbers. Says only what the chapter says.
  'cb-marrow-why'(l) {
    const t = l === 'bn'
      ? { o1: 'স্তন, প্রস্টেট,', o2: 'ফুসফুস', m: 'বোন ম্যারো', b: 'রক্তে কম কণিকা',
          cap: 'ক্যান্সারের কোষ রক্তের সঙ্গে এসে বোন ম্যারোতে বসে, রক্ত তৈরির জায়গা দখল করে, তাই রক্তে কম কণিকা যায়। এমন হয়েছে কিনা, বোন ম্যারো পরীক্ষায় বোঝা যায়।' }
      : { o1: 'Breast, prostate,', o2: 'lung', m: 'Bone marrow', b: 'Fewer cells into the blood',
          cap: 'Cancer cells travel in the blood, settle in the bone marrow and take up the space where blood is made, so fewer cells reach the blood. A bone marrow test shows whether this has happened.' };
    const ca = `<circle r="9" fill="${C.amberBg}" stroke="${C.amber}" stroke-width="2.4"/><circle r="3" fill="${C.amber}"/>`;
    let body = `<rect x="6" y="44" width="112" height="56" rx="12" fill="${C.amberBg}" stroke="${C.amber}" stroke-width="1.5"/>`;
    body += T(62, 68, t.o1, { size: 12, w: 700, fill: C.teal }) + T(62, 86, t.o2, { size: 12, w: 700, fill: C.teal });
    body += `<rect x="116" y="65" width="58" height="14" rx="7" fill="${C.vessel}"/>`;
    [0, 1].forEach((i) => { body += `<g transform="translate(124,72)"><g class="cbmw-mv" style="animation-delay:-${i * 2}s">${ca.replace('r="9"', 'r="6"').replace('r="3"', 'r="2"')}</g></g>`; });
    body += `<rect x="172" y="34" width="176" height="112" rx="16" fill="${C.mint}" stroke="${C.mintLine}" stroke-width="1.5"/>`;
    body += T(260, 24, t.m, { size: 13.5, w: 700, fill: C.teal });
    const P = [[198, 60], [234, 60], [270, 60], [306, 60], [198, 96], [234, 96], [270, 96], [306, 96], [216, 128], [252, 128], [288, 128]];
    const K = [1, 5, 6, 10, 3, 8];
    P.forEach(([x, y], i) => {
      const k = K.indexOf(i);
      body += `<g transform="translate(${x},${y})">${cell(9, false)}</g>`;
      if (k >= 0) body += `<g transform="translate(${x},${y})"><g class="cbmw-in" style="animation-delay:${k * 1.2}s">${ca}</g></g>`;
    });
    body += `<path d="M260 150v14" stroke="${C.red}" stroke-width="2" stroke-dasharray="3 3"/>`;
    body += `<g transform="translate(260,150)"><g class="cbmw-out">${cell(6, false)}</g></g>`;
    body += T(260, 190, t.b, { size: 13, w: 700, fill: C.red });
    return {
      cap: t.cap,
      svg: svg('cbmw', 360, 200, t.cap,
        '.cbmw-mv{animation:cbmwmv 4s linear infinite}@keyframes cbmwmv{0%{transform:translateX(0);opacity:0}10%{opacity:1}85%{opacity:1}100%{transform:translateX(46px);opacity:0}}' +
        '.cbmw-in{opacity:0;animation:cbmwin 10s ease-in-out infinite}@keyframes cbmwin{0%,8%{opacity:0}20%,85%{opacity:1}100%{opacity:0}}' +
        '.cbmw-out{animation:cbmwout 2.5s ease-in infinite}@keyframes cbmwout{0%{transform:translateY(0);opacity:1}100%{transform:translateY(22px);opacity:0}}' +
        '@media (prefers-reduced-motion:reduce){.cbmw-mv,.cbmw-out{animation:none}.cbmw-in{animation:none;opacity:1}}',
        body),
    };
  },
  // Before birth: top, a D negative mother's antibodies cross the placenta and the baby's red cells fade; bottom, two
  // carrier parents and the baby. No numbers. Says only what the chapter says.
  'bb-why'(l) {
    const t = l === 'bn'
      ? { m: 'মা: ডি নেগেটিভ', p: 'গর্ভফুল', b: 'শিশু: ডি পজিটিভ', a: 'অ্যান্টিবডি', c: 'বাবা: বাহক', d: 'মা: বাহক', k: 'শিশু',
          cap: 'মায়ের অ্যান্টিবডি গর্ভফুল পেরিয়ে শিশুর লোহিত কণিকা ভেঙে দিতে পারে। মা-বাবা দুজনেই বাহক হলে শিশু থ্যালাসেমিয়া বা সিকল সেল নিয়ে জন্মাতে পারে। গর্ভাবস্থার রক্ত পরীক্ষা আর স্ক্যানে বোঝা যায় কোন বাচ্চার ওপর বেশি নজর দরকার।' }
      : { m: 'Mother: D negative', p: 'Placenta', b: 'Baby: D positive', a: 'antibodies', c: 'Father: carrier', d: 'Mother: carrier', k: 'Baby',
          cap: "The mother's antibodies can cross the placenta and break down the baby's red cells. When both parents are carriers, the baby can be born with thalassemia or sickle cell. Blood tests and scans in pregnancy show which babies need a closer watch." };
    const Y = `<path d="M0 6V0M0 0l-5-6M0 0l5-6" stroke="${C.o2}" stroke-width="2.4" stroke-linecap="round" fill="none"/>`;
    let body = `<rect x="10" y="30" width="120" height="74" rx="14" fill="${C.mint}" stroke="${C.mintLine}" stroke-width="1.5"/>`;
    body += `<rect x="150" y="26" width="16" height="82" rx="8" fill="${C.roseBg}" stroke="${C.rose}" stroke-width="1.5"/>`;
    body += `<rect x="186" y="30" width="164" height="74" rx="14" fill="#fff" stroke="${C.teal2}" stroke-width="2"/>`;
    body += T(70, 22, t.m, { size: 12.5, w: 700, fill: C.teal }) + T(158, 124, t.p, { size: 11.5, w: 700, fill: C.muted }) + T(268, 22, t.b, { size: 12.5, w: 700, fill: C.teal });
    [0, 1, 2].forEach((i) => { body += `<g transform="translate(40,${50 + i * 14})"><g class="bbw-mv" style="animation-delay:-${i * 1.3}s">${Y}</g></g>`; });
    body += T(70, 98, t.a, { size: 12, fill: C.o2, w: 700 });
    [[220, 56], [262, 74], [304, 56], [320, 88], [236, 90]].forEach(([x, y], i) => {
      body += `<g transform="translate(${x},${y})"><g class="bbw-rc" style="animation-delay:${i * 0.8}s">${cell(9, false)}</g></g>`;
    });
    const half = (x, y) => `<g transform="translate(${x},${y})"><circle r="13" fill="#fff" stroke="${C.red}" stroke-width="2"/><path d="M0-13a13 13 0 0 1 0 26z" fill="${C.red}"/></g>`;
    body += half(60, 158) + half(160, 158);
    body += `<path d="M78 158h62M110 158v14l60 0" stroke="${C.mintLine}" stroke-width="2" fill="none"/>`;
    body += `<g transform="translate(262,166)"><circle r="16" fill="${C.amberBg}" stroke="${C.amber}" stroke-width="2"/><text x="0" y="5" text-anchor="middle" font-size="13" font-weight="700" fill="${C.amber}">?</text></g>`;
    body += `<path d="M178 158l64 8" stroke="${C.amber}" stroke-width="2" stroke-dasharray="4 4"/>`;
    body += T(60, 192, t.c, { size: 12, w: 700, fill: C.teal }) + T(160, 192, t.d, { size: 12, w: 700, fill: C.teal }) + T(262, 200, t.k, { size: 12.5, w: 700, fill: C.teal });
    return {
      cap: t.cap,
      svg: svg('bbw', 360, 210, t.cap,
        '.bbw-mv{animation:bbwmv 4s linear infinite}@keyframes bbwmv{0%{transform:translateX(0);opacity:0}10%{opacity:1}85%{opacity:1}100%{transform:translateX(150px);opacity:0}}' +
        '.bbw-rc{animation:bbwrc 4s ease-in-out infinite}@keyframes bbwrc{0%,40%{opacity:1}70%,90%{opacity:.2}100%{opacity:1}}' +
        '@media (prefers-reduced-motion:reduce){.bbw-mv,.bbw-rc{animation:none}}',
        body),
    };
  },
  // Before birth, testing: four steps top to bottom (mother's blood test, father's blood test, both carriers,
  // a test of the baby offered); a dot walks down the steps. The last box carries the boy-or-girl line. No numbers.
  'bbt-path'(l) {
    const t = l === 'bn'
      ? { s: ['মায়ের রক্ত পরীক্ষা: বাহক?', 'বাবার রক্ত পরীক্ষা', 'দুজনেই বাহক, বা বাবার পরীক্ষা হয়নি', 'বাচ্চার পরীক্ষা: সিভিএস বা অ্যামনিওসেন্টেসিস'],
          n: 'শুধু রক্তের অসুখটাই দেখা হয়। ছেলে না মেয়ে, বলা হয় না।',
          cap: 'আগে মায়ের রক্ত পরীক্ষা, মা বাহক হলে বাবার। দুজনেই বাহক হলে, বা বাবার পরীক্ষা করানো না গেলে, বাচ্চার পরীক্ষার কথা বলা হতে পারে। এই পরীক্ষায় শুধু রক্তের অসুখটাই দেখা হয়। বাচ্চা ছেলে না মেয়ে, তা এতে বলা হয় না।' }
      : { s: ["Mother's blood test: a carrier?", "Father's blood test", 'Both carriers, or father not tested', 'Test of the baby: CVS or amniocentesis'],
          n: 'Only the blood condition. Not boy or girl.',
          cap: "First the mother's blood test, then the father's if she is a carrier. If both are carriers, or the father cannot be tested, a test of the baby can be offered. This test looks only for the blood condition. It is not used to tell whether the baby is a boy or a girl." };
    let body = `<path d="M30 30V178" stroke="${C.mintLine}" stroke-width="2" stroke-dasharray="4 5"/>`;
    t.s.forEach((x, i) => {
      const y = 12 + i * 48, last = i === 3;
      body += `<rect x="48" y="${y}" width="302" height="36" rx="10" fill="${last ? C.amberBg : C.mint}" stroke="${last ? C.amber : C.mintLine}" stroke-width="1.5"/>`;
      body += `<circle cx="30" cy="${y + 18}" r="7" fill="#fff" stroke="${C.teal2}" stroke-width="2"/>`;
      body += T(199, y + 23, x, { size: 12.5, w: 700, fill: last ? C.amber : C.teal });
    });
    body += `<g class="bbtp-dot"><circle cx="30" cy="30" r="5" fill="${C.red}"/></g>`;
    body += T(199, 222, t.n, { size: 12, w: 700, fill: C.muted });
    return {
      cap: t.cap,
      svg: svg('bbtp', 360, 236, t.cap,
        '.bbtp-dot{animation:bbtpd 6s ease-in-out infinite}@keyframes bbtpd{0%,10%{transform:translateY(0)}25%,35%{transform:translateY(48px)}50%,60%{transform:translateY(96px)}75%,100%{transform:translateY(144px)}}' +
        '@media (prefers-reduced-motion:reduce){.bbtp-dot{animation:none;transform:translateY(144px)}}',
        body),
    };
  },
  // Genetic counselling: a small family tree. One person has the condition (red); soft rings come on, one after the other,
  // around the relatives who may be offered a test. Says only what the chapter says. No numbers.
  'gc-tree'(l) {
    const t = l === 'bn'
      ? { a: ['এঁর অসুখ ধরা পড়েছে'], b: ['টেস্টের কথা', 'বলা হতে পারে'],
          cap: 'পরিবারের একজনের জিনের অসুখ ধরা পড়লে আত্মীয়দের জন্যও তার মানে থাকতে পারে। কাউন্সেলর বোঝান পরিবারে কার টেস্টের কথা বলা হবে, আর কখন। কাউকে জোর করা হয় না।' }
      : { a: ['Has the condition'], b: ['May be offered', 'a test'],
          cap: 'A gene condition found in one person can matter to relatives too. The counsellor helps the family see who may be offered a test, and when. Nobody is made to take one.' };
    const who = (x, y, fill) =>
      `<g transform="translate(${x},${y}) scale(.85)"><circle cy="-14" r="11" fill="${fill}"/><path d="M-19 16c0-15 8-21 19-21s19 6 19 21z" fill="${fill}"/></g>`;
    let body = `<path d="M128 44H232M180 44V80M70 80H290M70 80V98M180 80V98M290 80V98" fill="none" stroke="${C.mintLine}" stroke-width="2.5"/>`;
    body += who(110, 44, C.teal) + who(250, 44, C.teal);
    [70, 290].forEach((x, i) => {
      body += `<circle class="gct-r" style="animation-delay:${i * 1.6}s" cx="${x}" cy="124" r="27" fill="none" stroke="${C.amber}" stroke-width="3.5"/>`;
      body += who(x, 132, C.teal);
      t.b.forEach((ln, j) => { body += T(x, 176 + j * 17, ln, { size: 12.5, w: 700, fill: C.amber }); });
    });
    body += who(180, 132, C.red);
    t.a.forEach((ln, j) => { body += T(180, 176 + j * 17, ln, { size: 12.5, w: 700, fill: C.red }); });
    return {
      cap: t.cap,
      svg: svg('gct', 360, 200, t.cap,
        '.gct-r{opacity:0;animation:gctr 5s ease-in-out infinite}@keyframes gctr{0%,10%{opacity:0}30%,65%{opacity:1}90%,100%{opacity:0}}' +
        '@media (prefers-reduced-motion:reduce){.gct-r{opacity:1}}',
        body),
    };
  },
  // Genetic counselling, before marriage: two reports slide together and are read side by side. Says only what the chapter says.
  'gcm-pair'(l) {
    const t = l === 'bn'
      ? { a: 'তাঁর রিপোর্ট', b: 'ওঁর রিপোর্ট', mid: 'একসঙ্গে পড়া হয়',
          cap: 'দুজনেই নিজের নিজের রিপোর্ট নিয়ে যান, আর ডাক্তারবাবু বা কাউন্সেলর দুটো পাশাপাশি রেখে পড়েন। একটা রিপোর্ট দিয়ে বলা যায় না, দুজনের সন্তান কী পেতে পারে।' }
      : { a: 'Her report', b: 'His report', mid: 'read together',
          cap: 'Each partner brings their own report, and the doctor or counsellor reads the two side by side. One report alone cannot say what the couple\'s children may inherit.' };
    const card = (x, label, cls) =>
      `<g class="${cls}"><rect x="${x}" y="22" width="92" height="104" rx="10" fill="#fff" stroke="${C.teal2}" stroke-width="2"/>` +
      `<path d="M${x + 14} 48h64M${x + 14} 64h64M${x + 14} 80h40" stroke="${C.mintLine}" stroke-width="3" stroke-linecap="round"/>` +
      T(x + 46, 114, label, { size: 12.5, w: 700, fill: C.teal }) + `</g>`;
    const body = card(40, t.a, 'gcmp-l') + card(228, t.b, 'gcmp-r') +
      `<g class="gcmp-t"><circle cx="180" cy="72" r="18" fill="${C.mint}" stroke="${C.teal2}" stroke-width="2"/><path d="M171 72l7 7 12-14" fill="none" stroke="${C.teal2}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></g>` +
      T(180, 158, t.mid, { size: 13.5, w: 700, fill: C.teal2 });
    return {
      cap: t.cap,
      svg: svg('gcmp', 360, 172, t.cap,
        '.gcmp-l{animation:gcmpl 6s ease-in-out infinite}.gcmp-r{animation:gcmpr 6s ease-in-out infinite}.gcmp-t{animation:gcmpt 6s ease-in-out infinite}' +
        '@keyframes gcmpl{0%,15%{transform:translateX(0)}45%,85%{transform:translateX(48px)}100%{transform:translateX(0)}}' +
        '@keyframes gcmpr{0%,15%{transform:translateX(0)}45%,85%{transform:translateX(-48px)}100%{transform:translateX(0)}}' +
        '@keyframes gcmpt{0%,40%{opacity:0}55%,85%{opacity:1}100%{opacity:0}}' +
        '@media (prefers-reduced-motion:reduce){.gcmp-t{opacity:1}}',
        body),
    };
  },
  // Genetic counselling, after a diagnosis: the diagnosed person's report comes first, and dashed lines run from it to the relatives
  // the doctor may think about. Says only what the chapter says. No numbers.
  'gcd-family'(l) {
    const t = l === 'bn'
      ? { rep: 'যাঁর অসুখ ধরা পড়েছে, তাঁর রিপোর্ট', r: ['ভাই, বোন', 'বাবা, মা', 'মাসি, মামা'],
          cap: 'আগে যাঁর অসুখ ধরা পড়েছে তাঁর রিপোর্ট। সেটা দেখে ডাক্তারবাবু বলেন কোন আত্মীয়ের টেস্টের কথা বলা হতে পারে, আর কোন টেস্ট। প্রত্যেকে নিজের সিদ্ধান্ত নেন।' }
      : { rep: "The diagnosed person's report", r: ['Brother, sister', 'Mother, father', 'Aunt, uncle'],
          cap: "The diagnosed person's report comes first. It tells the doctor which relatives may be offered a test, and which test. Each person decides for themselves." };
    const who = (x, y) =>
      `<g transform="translate(${x},${y}) scale(.8)"><circle cy="-14" r="11" fill="${C.teal}"/><path d="M-19 16c0-15 8-21 19-21s19 6 19 21z" fill="${C.teal}"/></g>`;
    let body = `<rect x="70" y="12" width="220" height="44" rx="10" fill="#fff" stroke="${C.red}" stroke-width="2"/>` +
      T(180, 40, t.rep, { size: 12.5, w: 700, fill: C.red });
    [60, 180, 300].forEach((x, i) => {
      body += `<path class="gcdf-l" style="animation-delay:${i * 0.5}s" d="M180 56V80H${x}V108" fill="none" stroke="${C.amber}" stroke-width="2.5" stroke-dasharray="6 6"/>`;
      body += who(x, 128) + T(x, 168, t.r[i], { size: 12.5, w: 700, fill: C.teal });
    });
    return {
      cap: t.cap,
      svg: svg('gcdf', 360, 184, t.cap,
        '.gcdf-l{animation:gcdfd 3s linear infinite}@keyframes gcdfd{to{stroke-dashoffset:-24}}',
        body),
    };
  },
  'gcp-chance'(l) {
    const t = l === 'bn'
      ? { p: 'দুজনেই বাহক', o: ['সুস্থ', 'বাহক', 'বাহক', 'থ্যালাসেমিয়া মেজর'], again: 'প্রতিবার গর্ভধারণ আলাদা',
          cap: 'দুজনেই সাধারণ বিটা থ্যালাসেমিয়ার বাহক হলে, প্রতিবার গর্ভধারণে ৪-এর মধ্যে ১ সম্ভাবনা থ্যালাসেমিয়া মেজরের। আগের বাচ্চা এটা বদলায় না। অন্য ধরনের ক্ষেত্রে কাউন্সেলর আপনার পরিবারের সম্ভাবনা বলবেন।' }
      : { p: 'Both parents are carriers', o: ['Well', 'Carrier', 'Carrier', 'Thalassemia major'], again: 'Every pregnancy starts again',
          cap: 'When both parents carry the usual beta thalassemia gene, each pregnancy has a 1 in 4 chance of thalassemia major. An earlier child does not change it. For other types the counsellor gives your family its chance.' };
    const who = (x, y) =>
      `<g transform="translate(${x},${y}) scale(.7)"><circle cy="-14" r="11" fill="${C.teal}"/><path d="M-19 16c0-15 8-21 19-21s19 6 19 21z" fill="${C.teal}"/></g>`;
    let body = who(150, 36) + who(210, 36) + T(180, 14, t.p, { size: 12.5, w: 700, fill: C.teal2 });
    const xs = [45, 135, 225, 315];
    xs.forEach((cx, i) => {
      const bad = i === 3;
      body += `<path d="M180 52V70H${cx}V86" fill="none" stroke="${C.muted}" stroke-width="1.5"/>` +
        `<rect class="gcpc-b" style="animation-delay:${i * 1.5}s" x="${cx - 40}" y="86" width="80" height="48" rx="10" fill="${bad ? C.roseBg : C.mint}" stroke="${bad ? C.red : C.teal2}" stroke-width="2"/>`;
      const w = t.o[i].split(' ');
      if (w.length > 1) body += T(cx, 107, w[0], { size: 12.5, w: 700, fill: bad ? C.red : C.teal2 }) + T(cx, 124, w[1], { size: 12.5, w: 700, fill: bad ? C.red : C.teal2 });
      else body += T(cx, 115, t.o[i], { size: 12.5, w: 700, fill: bad ? C.red : C.teal2 });
    });
    body += T(180, 160, t.again, { size: 12.5, fill: C.muted });
    return {
      cap: t.cap,
      svg: svg('gcpc', 360, 172, t.cap,
        '.gcpc-b{animation:gcpcp 6s ease-in-out infinite}@keyframes gcpcp{0%,22%{stroke-width:4.5}30%,100%{stroke-width:2}}',
        body),
    };
  },
  'gcc-split'(l) {
    const t = l === 'bn'
      ? { a: 'ক্যানসারের কোষের টেস্ট', a2: 'রক্ত বা বোন ম্যারোর কোষ', b: 'বংশের ঝুঁকির টেস্ট', b2: 'রক্ত বা লালার নমুনা', neq: 'এক নয়',
          cap: 'ক্যানসারের কোষের টেস্ট দেখে কোষের বদল। বংশের ঝুঁকির টেস্ট দেখে সেই মানুষ জন্মের সময় কী পেয়েছেন। দ্বিতীয়টা কাউন্সেলর আগে বুঝিয়ে বলেন।' }
      : { a: 'Test on cancer cells', a2: 'blood or marrow cells', b: 'Test for inherited risk', b2: 'blood or saliva', neq: 'not the same',
          cap: 'A test on the cancer cells looks at changes in those cells. A test for inherited risk looks at what that person was born with. A counsellor explains the second one first.' };
    const panel = (x, head, sub, col, bg, cls, ic) =>
      `<rect class="${cls}" x="${x}" y="22" width="150" height="112" rx="12" fill="${bg}" stroke="${col}" stroke-width="2"/>` + ic +
      T(x + 75, 100, head, { size: 12.5, w: 700, fill: col }) + T(x + 75, 120, sub, { size: 12.5, fill: C.muted });
    const cells = [0, 1, 2].map(i => `<circle cx="${50 + i * 24}" cy="52" r="9" fill="${C.red}" opacity="${i === 1 ? 0.55 : 0.9}"/>`).join('');
    const person = `<g transform="translate(275,56) scale(.8)"><circle cy="-14" r="11" fill="${C.teal}"/><path d="M-19 16c0-15 8-21 19-21s19 6 19 21z" fill="${C.teal}"/></g>`;
    const body = panel(10, t.a, t.a2, C.red, C.roseBg, 'gccs-a', cells) +
      panel(200, t.b, t.b2, C.teal2, C.mint, 'gccs-b', person) +
      T(180, 80, '≠', { size: 22, w: 700, fill: C.muted }) + T(180, 152, t.neq, { size: 12.5, fill: C.muted });
    return {
      cap: t.cap,
      svg: svg('gccs', 360, 164, t.cap,
        '.gccs-a{animation:gccsp 6s ease-in-out infinite}.gccs-b{animation:gccsp 6s ease-in-out 3s infinite}@keyframes gccsp{0%,40%{stroke-width:4}50%,100%{stroke-width:2}}',
        body),
    };
  },
  'lbd-weights'(l) {
    const t = l === 'bn'
      ? { a: 'ভার', b: 'সাহায্য',
          cap: 'হাসপাতাল, ব্যথা, ক্লান্তি আর লোকের প্রশ্ন একদিকে ভার চাপায়। পরিবার, বন্ধু, ডাক্তার আর একই অবস্থার মানুষ অন্যদিকে। সাহায্য থাকলে ভার সামলানো সহজ হতে পারে।' }
      : { a: 'The weight', b: 'Support',
          cap: 'Hospital visits, pain, tiredness and other people\'s questions weigh on one side. Family, friends, the doctor and people in the same situation sit on the other. Support can make the weight easier to carry.' };
    const blocks = (x, col, n, op) => Array.from({ length: n }, (_, i) =>
      `<rect x="${x + (i % 2) * 26}" y="${-18 - Math.floor(i / 2) * 20}" width="22" height="16" rx="4" fill="${col}" opacity="${op - i * 0.08}"/>`).join('');
    const body =
      `<path d="M168 148h24l-12-34z" fill="${C.teal2}"/>` +
      `<g class="lbdw-beam" style="transform-origin:180px 114px"><rect x="40" y="110" width="280" height="6" rx="3" fill="${C.teal}"/>` +
      `<g transform="translate(60,108)">${blocks(0, C.red, 4, 0.95)}</g><g transform="translate(250,108)">${blocks(0, C.teal2, 4, 0.9)}</g></g>` +
      T(70, 140, t.a, { size: 12.5, w: 700, fill: C.red }) + T(290, 140, t.b, { size: 12.5, w: 700, fill: C.teal2 });
    return {
      cap: t.cap,
      svg: svg('lbdw', 360, 160, t.cap,
        '.lbdw-beam{animation:lbdwt 6s ease-in-out infinite}@keyframes lbdwt{0%{transform:rotate(-8deg)}60%,100%{transform:rotate(0deg)}}',
        body),
    };
  },
  'lcml-path'(l) {
    const t = l === 'bn'
      ? { s: ['রিপোর্ট', 'পরিকল্পনা', 'ওষুধ', 'চেকআপ'], loop: 'নিয়মিত রক্ত পরীক্ষা আর চেকআপ',
          cap: 'রিপোর্টের পর টিম ফেজ আর পরিকল্পনা বুঝিয়ে বলে, ওষুধ শুরু হলে নিয়মিত চেকআপ আর রক্ত পরীক্ষা চলে। সেই ফল দেখে চিকিৎসা চালানো, বদলানো না বন্ধ করা, টিম ঠিক করে। নিজে থেকে ওষুধ বন্ধ বা বদল করবেন না।' }
      : { s: ['Report', 'Plan', 'Medicine', 'Check-up'], loop: 'Regular blood tests and check-ups',
          cap: 'After the report, the team explains the phase and the plan. Once a medicine starts, regular check-ups and blood tests follow. Your doctor uses the results to decide what comes next. Never stop or change a medicine on your own.' };
    const xs = [44, 132, 220, 308];
    let body = '';
    xs.forEach((x, i) => {
      body += `<rect class="lcmlp-n" style="animation-delay:${i * 1.2}s" x="${x - 38}" y="30" width="76" height="40" rx="12" fill="${C.mint}" stroke="${C.teal2}" stroke-width="2"/>` +
        T(x, 55, t.s[i], { size: 12.5, w: 700, fill: C.teal2 });
      if (i < 3) body += `<path d="M${x + 38} 50H${xs[i + 1] - 38}" stroke="${C.teal}" stroke-width="2"/>`;
    });
    body += `<path class="lcmlp-l" d="M308 76C308 112 44 112 44 78" fill="none" stroke="${C.amber}" stroke-width="2.5" stroke-dasharray="6 6"/>` +
      T(174, 124, t.loop, { size: 12.5, fill: C.muted });
    return {
      cap: t.cap,
      svg: svg('lcmlp', 360, 140, t.cap,
        '.lcmlp-n{animation:lcmlpa 5s ease-in-out infinite}@keyframes lcmlpa{0%,25%{stroke-width:4.5}35%,100%{stroke-width:2}}.lcmlp-l{animation:lcmlpd 3s linear infinite}@keyframes lcmlpd{to{stroke-dashoffset:-24}}',
        body),
    };
  },
  'lcll-path'(l) {
    const t = l === 'bn'
      ? { s: ['নজর রাখা', 'চিকিৎসা', 'রেমিশন', 'চেকআপ'], loop: 'দরকার হলে আবার চিকিৎসা',
          cap: 'সিএলএলে প্রথমে নিয়মিত চেকআপে নজর রাখা হয়। দরকার হলে চিকিৎসা শুরু হয়, তারপর রেমিশন, যা কয়েক বছর চলতে পারে। ফিরে এলে আবার চিকিৎসা লাগতে পারে। কখন কী লাগবে, ডাক্তার ঠিক করেন।' }
      : { s: ['Watch', 'Treat', 'Remission', 'Check-up'], loop: 'Treatment again if it is needed',
          cap: 'With CLL, the first step is often watching with regular check-ups. Treatment starts when it is needed, then comes remission, which can last for years. If CLL comes back, treatment may be needed again. Your doctor decides what is needed and when.' };
    const xs = [44, 132, 220, 308];
    let body = '';
    xs.forEach((x, i) => {
      body += `<rect class="lcllp-n" style="animation-delay:${i * 1.2}s" x="${x - 38}" y="30" width="76" height="40" rx="12" fill="${C.mint}" stroke="${C.teal2}" stroke-width="2"/>` +
        T(x, 55, t.s[i], { size: 11.5, w: 700, fill: C.teal2 });
      if (i < 3) body += `<path d="M${x + 38} 50H${xs[i + 1] - 38}" stroke="${C.teal}" stroke-width="2"/>`;
    });
    body += `<path class="lcllp-l" d="M308 76C308 112 132 112 132 78" fill="none" stroke="${C.amber}" stroke-width="2.5" stroke-dasharray="6 6"/>` +
      T(220, 124, t.loop, { size: 12, fill: C.muted });
    return {
      cap: t.cap,
      svg: svg('lcllp', 360, 140, t.cap,
        '.lcllp-n{animation:lcllpa 5s ease-in-out infinite}@keyframes lcllpa{0%,25%{stroke-width:4.5}35%,100%{stroke-width:2}}.lcllp-l{animation:lcllpd 3s linear infinite}@keyframes lcllpd{to{stroke-dashoffset:-24}}',
        body),
    };
  },
  'lal-path'(l) {
    const t = l === 'bn'
      ? { s: ['পরীক্ষা', 'চিকিৎসা', 'রেমিশন', 'চেকআপ'], loop: 'দরকার হলে আবার চিকিৎসা',
          cap: 'অ্যাকিউট লিউকেমিয়ায় পরীক্ষার পর চিকিৎসা তাড়াতাড়ি শুরু হয়, প্রায়ই দফায় দফায়, হাসপাতালে। চিকিৎসা কাজ করলে রেমিশন আসে, তারপর নিয়মিত চেকআপ চলে। ফিরে এলে আবার চিকিৎসা লাগতে পারে। কী লাগবে, বিশেষজ্ঞ টিম ঠিক করে।' }
      : { s: ['Tests', 'Treat', 'Remission', 'Check-up'], loop: 'Treatment again if it is needed',
          cap: 'In acute leukaemia, treatment starts soon after the tests, often in rounds and in hospital. When it works, remission follows, then regular check-ups. If the leukaemia comes back, treatment may be needed again. Your specialist team decides what is needed.' };
    const xs = [44, 132, 220, 308];
    let body = '';
    xs.forEach((x, i) => {
      body += `<rect class="lalp-n" style="animation-delay:${i * 1.2}s" x="${x - 38}" y="30" width="76" height="40" rx="12" fill="${C.mint}" stroke="${C.teal2}" stroke-width="2"/>` +
        T(x, 55, t.s[i], { size: 11.5, w: 700, fill: C.teal2 });
      if (i < 3) body += `<path d="M${x + 38} 50H${xs[i + 1] - 38}" stroke="${C.teal}" stroke-width="2"/>`;
    });
    body += `<path class="lalp-l" d="M308 76C308 112 132 112 132 78" fill="none" stroke="${C.amber}" stroke-width="2.5" stroke-dasharray="6 6"/>` +
      T(220, 124, t.loop, { size: 12, fill: C.muted });
    return {
      cap: t.cap,
      svg: svg('lalp', 360, 140, t.cap,
        '.lalp-n{animation:lalpa 5s ease-in-out infinite}@keyframes lalpa{0%,25%{stroke-width:4.5}35%,100%{stroke-width:2}}.lalp-l{animation:lalpd 3s linear infinite}@keyframes lalpd{to{stroke-dashoffset:-24}}',
        body),
    };
  },
  'lat-path'(l) {
    const t = l === 'bn'
      ? { s: ['হাসপাতাল', 'বাড়ি', 'চেকআপ', 'সুস্থতা'], loop: 'শুরুতে সাধারণত সপ্তাহে একবার চেকআপ',
          cap: 'ট্রান্সপ্লান্টের পর কয়েক সপ্তাহ হাসপাতালে, তারপর বাড়িতে নিয়মিত চেকআপ, শুরুতে সাধারণত সপ্তাহে একবার। পুরোপুরি সুস্থ হতে এক বছর পর্যন্ত লাগতে পারে। কী দরকার, ট্রান্সপ্লান্ট টিম বুঝিয়ে বলবে।' }
      : { s: ['Hospital', 'Home', 'Check-ups', 'Recovery'], loop: 'Check-ups, usually weekly at first',
          cap: 'After a transplant, several weeks in hospital come first, then home with regular check-ups, usually weekly at first. Full recovery can take up to a year. Your transplant team explains what you need.' };
    const xs = [44, 132, 220, 308];
    let body = '';
    xs.forEach((x, i) => {
      body += `<rect class="latp-n" style="animation-delay:${i * 1.2}s" x="${x - 38}" y="30" width="76" height="40" rx="12" fill="${C.mint}" stroke="${C.teal2}" stroke-width="2"/>` +
        T(x, 55, t.s[i], { size: 11.5, w: 700, fill: C.teal2 });
      if (i < 3) body += `<path d="M${x + 38} 50H${xs[i + 1] - 38}" stroke="${C.teal}" stroke-width="2"/>`;
    });
    body += `<path class="latp-l" d="M220 76C220 112 132 112 132 78" fill="none" stroke="${C.amber}" stroke-width="2.5" stroke-dasharray="6 6"/>` +
      T(176, 124, t.loop, { size: 12, fill: C.muted });
    return {
      cap: t.cap,
      svg: svg('latp', 360, 140, t.cap,
        '.latp-n{animation:latpa 5s ease-in-out infinite}@keyframes latpa{0%,25%{stroke-width:4.5}35%,100%{stroke-width:2}}.latp-l{animation:latpd 3s linear infinite}@keyframes latpd{to{stroke-dashoffset:-24}}',
        body),
    };
  },
  'lth-path'(l) {
    const t = l === 'bn'
      ? { s: ['রক্ত', 'ওষুধ', 'চেকআপ', 'কথা বলা'], loop: 'ক্লান্ত লাগলে টিমকে বলুন',
          cap: 'রক্ত নেওয়া, ওষুধ আর চেকআপ নিয়মমতো চলে। নিয়মটা ভারী লাগলে চুপ না থেকে টিমকে বলুন। কী বদলানো যাবে, টিম ঠিক করবে।' }
      : { s: ['Blood', 'Medicine', 'Check-ups', 'Speak up'], loop: 'Tired of it? Tell the team',
          cap: 'Transfusions, medicine and check-ups go on as planned. If the routine feels too heavy, tell the team rather than staying quiet. The team decides what can change.' };
    const xs = [44, 132, 220, 308];
    let body = '';
    xs.forEach((x, i) => {
      body += `<rect class="lthp-n" style="animation-delay:${i * 1.2}s" x="${x - 38}" y="30" width="76" height="40" rx="12" fill="${C.mint}" stroke="${C.teal2}" stroke-width="2"/>` +
        T(x, 55, t.s[i], { size: 11.5, w: 700, fill: C.teal2 });
      if (i < 3) body += `<path d="M${x + 38} 50H${xs[i + 1] - 38}" stroke="${C.teal}" stroke-width="2"/>`;
    });
    body += `<path class="lthp-l" d="M308 76C308 112 220 112 220 78" fill="none" stroke="${C.amber}" stroke-width="2.5" stroke-dasharray="6 6"/>` +
      T(264, 124, t.loop, { size: 12, fill: C.muted });
    return {
      cap: t.cap,
      svg: svg('lthp', 360, 140, t.cap,
        '.lthp-n{animation:lthpa 5s ease-in-out infinite}@keyframes lthpa{0%,25%{stroke-width:4.5}35%,100%{stroke-width:2}}.lthp-l{animation:lthpd 3s linear infinite}@keyframes lthpd{to{stroke-dashoffset:-24}}',
        body),
    };
  },
  'lit-path'(l) {
    const t = l === 'bn'
      ? { s: ['চেকআপ', 'প্লেটলেট', 'পরিকল্পনা', 'নিরাপদ'], loop: 'দুশ্চিন্তা হলে ডাক্তারকে বলুন',
          cap: 'চেকআপে প্লেটলেট দেখা হয়, ডাক্তার পরিকল্পনা ঠিক করেন, আর আপনি নিরাপদে থাকেন। অপেক্ষার দুশ্চিন্তা হলে চুপ না থেকে ডাক্তারকে বলুন।' }
      : { s: ['Check-up', 'Platelets', 'Plan', 'Stay safe'], loop: 'Worried? Tell the doctor',
          cap: 'At check-ups the platelet count is watched, the doctor decides the plan, and you stay safe. If the waiting weighs on you, tell the doctor rather than staying quiet.' };
    const xs = [44, 132, 220, 308];
    let body = '';
    xs.forEach((x, i) => {
      body += `<rect class="litp-n" style="animation-delay:${i * 1.2}s" x="${x - 38}" y="30" width="76" height="40" rx="12" fill="${C.mint}" stroke="${C.teal2}" stroke-width="2"/>` +
        T(x, 55, t.s[i], { size: 11.5, w: 700, fill: C.teal2 });
      if (i < 3) body += `<path d="M${x + 38} 50H${xs[i + 1] - 38}" stroke="${C.teal}" stroke-width="2"/>`;
    });
    body += `<path class="litp-l" d="M308 76C308 112 220 112 220 78" fill="none" stroke="${C.amber}" stroke-width="2.5" stroke-dasharray="6 6"/>` +
      T(264, 124, t.loop, { size: 12, fill: C.muted });
    return {
      cap: t.cap,
      svg: svg('litp', 360, 140, t.cap,
        '.litp-n{animation:litpa 5s ease-in-out infinite}@keyframes litpa{0%,25%{stroke-width:4.5}35%,100%{stroke-width:2}}.litp-l{animation:litpd 3s linear infinite}@keyframes litpd{to{stroke-dashoffset:-24}}',
        body),
    };
  },
  'lco-path'(l) {
    const t = l === 'bn'
      ? { s: ['তথ্য', 'বলুন', 'দেখা', 'সাহায্য'], loop: 'একা লাগলে টিমকে বলুন',
          cap: 'ক্যান্সার ছোঁয়াচে নয়, এটা সহজ করে বলুন, কাছের মানুষদের আসতে বলুন, আর দরকারে সাহায্য নিন। একা লাগলে চুপ না থেকে ক্যান্সার টিমকে বলুন।' }
      : { s: ['The fact', 'Say it', 'Reach out', 'Support'], loop: 'Feeling alone? Tell the team',
          cap: 'Cancer is not catching. Say so plainly, ask people close to you to visit, and take support when you need it. If you feel alone, tell the cancer team rather than staying quiet.' };
    const xs = [44, 132, 220, 308];
    let body = '';
    xs.forEach((x, i) => {
      body += `<rect class="lcop-n" style="animation-delay:${i * 1.2}s" x="${x - 38}" y="30" width="76" height="40" rx="12" fill="${C.mint}" stroke="${C.teal2}" stroke-width="2"/>` +
        T(x, 55, t.s[i], { size: 11.5, w: 700, fill: C.teal2 });
      if (i < 3) body += `<path d="M${x + 38} 50H${xs[i + 1] - 38}" stroke="${C.teal}" stroke-width="2"/>`;
    });
    body += `<path class="lcop-l" d="M308 76C308 112 220 112 220 78" fill="none" stroke="${C.amber}" stroke-width="2.5" stroke-dasharray="6 6"/>` +
      T(264, 124, t.loop, { size: 12, fill: C.muted });
    return {
      cap: t.cap,
      svg: svg('lcop', 360, 140, t.cap,
        '.lcop-n{animation:lcopa 5s ease-in-out infinite}@keyframes lcopa{0%,25%{stroke-width:4.5}35%,100%{stroke-width:2}}.lcop-l{animation:lcopd 3s linear infinite}@keyframes lcopd{to{stroke-dashoffset:-24}}',
        body),
    };
  },
  'fnp-path'(l) {
    const t = l === 'bn'
      ? { s: ['আগের বাচ্চা', 'পরীক্ষা', 'পরিকল্পনা', 'জন্মের পর'], loop: 'আগে থেকে ডাক্তারকে বলুন',
          cap: 'আগের বাচ্চার প্লেটলেট কম থাকলে ডাক্তারকে বলুন। মা-বাবার রক্ত পরীক্ষা হয়, বিশেষজ্ঞ টিম পরের গর্ভাবস্থার পরিকল্পনা করে, আর জন্মের পর বাচ্চার প্লেটলেট দেখা হয়।' }
      : { s: ['Past baby', 'Blood tests', 'Plan', 'After birth'], loop: 'Tell your doctor early',
          cap: 'If an earlier baby had low platelets, tell your doctor. The parents have blood tests, a specialist team plans the next pregnancy, and the baby\'s platelets are checked after birth.' };
    const xs = [44, 132, 220, 308];
    let body = '';
    xs.forEach((x, i) => {
      body += `<rect class="fnpp-n" style="animation-delay:${i * 1.2}s" x="${x - 38}" y="30" width="76" height="40" rx="12" fill="${C.mint}" stroke="${C.teal2}" stroke-width="2"/>` +
        T(x, 55, t.s[i], { size: 11.5, w: 700, fill: C.teal2 });
      if (i < 3) body += `<path d="M${x + 38} 50H${xs[i + 1] - 38}" stroke="${C.teal}" stroke-width="2"/>`;
    });
    body += `<path class="fnpp-l" d="M308 76C308 112 220 112 220 78" fill="none" stroke="${C.amber}" stroke-width="2.5" stroke-dasharray="6 6"/>` +
      T(264, 124, t.loop, { size: 12, fill: C.muted });
    return {
      cap: t.cap,
      svg: svg('fnpp', 360, 140, t.cap,
        '.fnpp-n{animation:fnppa 5s ease-in-out infinite}@keyframes fnppa{0%,25%{stroke-width:4.5}35%,100%{stroke-width:2}}.fnpp-l{animation:fnppd 3s linear infinite}@keyframes fnppd{to{stroke-dashoffset:-24}}',
        body),
    };
  },
  'ftw-path'(l) {
    const t = l === 'bn'
      ? { s: ['অ্যান্টিবডি', 'স্ক্যান', 'রক্ত দেওয়া', 'জন্মের পর'], loop: 'স্ক্যান দেখে ঠিক হয়',
          cap: 'মায়ের রক্তে অ্যান্টিবডি পাওয়া গেলে স্ক্যানে বাচ্চার রক্তাল্পতা দেখা হয়। দরকার হলে বিশেষজ্ঞ কেন্দ্রে নাড়ির মধ্য দিয়ে বাচ্চাকে রক্ত দেওয়া হয়, আর জন্মের পরও নজর রাখা হয়।' }
      : { s: ['Antibodies', 'Scans', 'Transfusion', 'After birth'], loop: 'Scans guide the plan',
          cap: 'If the mother has antibodies, scans check the baby for anaemia. If needed, a specialist centre gives blood through the umbilical cord, and the baby is watched after birth.' };
    const xs = [44, 132, 220, 308];
    let body = '';
    xs.forEach((x, i) => {
      body += `<rect class="ftwp-n" style="animation-delay:${i * 1.2}s" x="${x - 38}" y="30" width="76" height="40" rx="12" fill="${C.mint}" stroke="${C.teal2}" stroke-width="2"/>` +
        T(x, 55, t.s[i], { size: 11.5, w: 700, fill: C.teal2 });
      if (i < 3) body += `<path d="M${x + 38} 50H${xs[i + 1] - 38}" stroke="${C.teal}" stroke-width="2"/>`;
    });
    body += `<path class="ftwp-l" d="M220 76C220 112 132 112 132 78" fill="none" stroke="${C.amber}" stroke-width="2.5" stroke-dasharray="6 6"/>` +
      T(176, 124, t.loop, { size: 12, fill: C.muted });
    return {
      cap: t.cap,
      svg: svg('ftwp', 360, 140, t.cap,
        '.ftwp-n{animation:ftwpa 5s ease-in-out infinite}@keyframes ftwpa{0%,25%{stroke-width:4.5}35%,100%{stroke-width:2}}.ftwp-l{animation:ftwpd 3s linear infinite}@keyframes ftwpd{to{stroke-dashoffset:-24}}',
        body),
    };
  },
  'lbp-path'(l) {
    const t = l === 'bn'
      ? { s: ["কোমরে ব্যথা", "চলাফেরা", "কয়েক সপ্তাহ", "ডাক্তার"], loop: "লক্ষণ থাকলে আগে যান",
          cap: "বেশির ভাগ কোমরের ব্যথা চলাফেরা চালিয়ে গেলে কয়েক সপ্তাহে সেরে যায়। না সারলে, রাতে বেশি হলে, বা ওজন কমলে আরও আগে ডাক্তার দেখান।" }
      : { s: ["Backache", "Stay active", "Few weeks", "Doctor"], loop: "Warning signs: go sooner",
          cap: "Most low back pain settles within weeks if you stay active. If it does not, is worse at night, or comes with weight loss, see a doctor sooner." };
    const xs = [44, 132, 220, 308];
    let body = '';
    xs.forEach((x, i) => {
      body += `<rect class="lbpp-n" style="animation-delay:${i * 1.2}s" x="${x - 38}" y="30" width="76" height="40" rx="12" fill="${C.mint}" stroke="${C.teal2}" stroke-width="2"/>` +
        T(x, 55, t.s[i], { size: 11.5, w: 700, fill: C.teal2 });
      if (i < 3) body += `<path d="M${x + 38} 50H${xs[i + 1] - 38}" stroke="${C.teal}" stroke-width="2"/>`;
    });
    body += `<path class="lbpp-l" d="M308 76C308 112 220 112 220 78" fill="none" stroke="${C.amber}" stroke-width="2.5" stroke-dasharray="6 6"/>` +
      T(264, 124, t.loop, { size: 12, fill: C.muted });
    return {
      cap: t.cap,
      svg: svg('lbpp', 360, 140, t.cap,
        '.lbpp-n{animation:lbppa 5s ease-in-out infinite}@keyframes lbppa{0%,25%{stroke-width:4.5}35%,100%{stroke-width:2}}.lbpp-l{animation:lbppd 3s linear infinite}@keyframes lbppd{to{stroke-dashoffset:-24}}',
        body),
    };
  },
  'lba-path'(l) {
    const t = l === 'bn'
      ? { s: ["ম্যারো", "লোহিত কণিকা", "অ্যানিমিয়া", "পরীক্ষা"], loop: "আগে ডাক্তারকে বলুন",
          cap: "প্লাজমা কোষ ম্যারোতে ভিড় করলে লোহিত কণিকা কম তৈরি হয়। তাতে অ্যানিমিয়া, ক্লান্তি আর হাঁপানি হয়। রক্ত পরীক্ষায় তা দেখা যায়।" }
      : { s: ["Marrow", "Red cells", "Anaemia", "Tests"], loop: "Tell the doctor early",
          cap: "When plasma cells crowd the marrow, fewer red cells are made. That causes anaemia, tiredness and breathlessness, and a blood test shows it." };
    const xs = [44, 132, 220, 308];
    let body = '';
    xs.forEach((x, i) => {
      body += `<rect class="lbap-n" style="animation-delay:${i * 1.2}s" x="${x - 38}" y="30" width="76" height="40" rx="12" fill="${C.mint}" stroke="${C.teal2}" stroke-width="2"/>` +
        T(x, 55, t.s[i], { size: 11.5, w: 700, fill: C.teal2 });
      if (i < 3) body += `<path d="M${x + 38} 50H${xs[i + 1] - 38}" stroke="${C.teal}" stroke-width="2"/>`;
    });
    body += `<path class="lbap-l" d="M308 76C308 112 220 112 220 78" fill="none" stroke="${C.amber}" stroke-width="2.5" stroke-dasharray="6 6"/>` +
      T(264, 124, t.loop, { size: 12, fill: C.muted });
    return {
      cap: t.cap,
      svg: svg('lbap', 360, 140, t.cap,
        '.lbap-n{animation:lbapa 5s ease-in-out infinite}@keyframes lbapa{0%,25%{stroke-width:4.5}35%,100%{stroke-width:2}}.lbap-l{animation:lbapd 3s linear infinite}@keyframes lbapd{to{stroke-dashoffset:-24}}',
        body),
    };
  },
  'lbb-bone'(l) {
    const t = l === 'bn'
      ? { a: 'স্বাভাবিক ম্যারো', b: 'প্লাজমা কোষ বেশি', ok: 'হাড় মজবুত', no: 'হাড় দুর্বল, ভাঙতে পারে',
          cap: 'বোন ম্যারোর প্লাজমা কোষ বেড়ে গেলে ভিড় করে, আর হাড়ের দেয়াল ক্ষয়ে দুর্বল হয়। দুর্বল হাড় সামান্য টানেও ভেঙে যেতে পারে।' }
      : { a: 'Usual marrow', b: 'Too many plasma cells', ok: 'strong bone', no: 'weak bone, can break',
          cap: 'When plasma cells in the bone marrow multiply, they crowd it and the wall of the bone wears thin. A weakened bone can break after a small strain.' };
    const dot = (x, y, d) => `<circle class="lbb-d" style="animation-delay:${d}s" cx="${x}" cy="${y}" r="4.2" fill="#7A5AD1"/>`;
    const few = [[84, 70], [102, 96], [86, 120]];
    const many = [[258, 62], [276, 70], [262, 84], [282, 94], [258, 104], [274, 114], [262, 126], [284, 130], [270, 98], [254, 74], [288, 112], [266, 140]];
    let body = `<rect x="52" y="34" width="76" height="130" rx="30" fill="${C.mint}" stroke="${C.teal2}" stroke-width="7"/>` +
      `<rect x="222" y="34" width="76" height="130" rx="30" fill="${C.mint}" stroke="${C.teal2}" stroke-width="2.5"/>`;
    few.forEach(([x, y], i) => { body += dot(x, y, i * 0.8); });
    many.forEach(([x, y], i) => { body += dot(x, y, i * 0.35); });
    body += `<path class="lbb-c" d="M224 112l22-10 10 12 22-12 18 8" fill="none" stroke="${C.red}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="90" />` +
      T(90, 188, t.a, { size: 12.5, w: 700, fill: C.teal2 }) + T(90, 206, t.ok, { size: 12, fill: C.muted }) +
      T(260, 188, t.b, { size: 12.5, w: 700, fill: C.red }) + T(260, 206, t.no, { size: 12, fill: C.muted });
    return {
      cap: t.cap,
      svg: svg('lbb', 360, 216, t.cap,
        '.lbb-d{animation:lbbp 3.2s ease-in-out infinite}@keyframes lbbp{0%,100%{opacity:.55}50%{opacity:1}}.lbb-c{animation:lbbc 4.5s ease-in-out infinite}@keyframes lbbc{0%,30%{stroke-dashoffset:90}60%,100%{stroke-dashoffset:0}}',
        body),
    };
  },
  'ferritin-path'(l) {
    const t = l === 'bn'
      ? { s: ["ফেরিটিন", "ল্যাবের সীমা", "আপনার লক্ষণ", "ডাক্তার"], loop: "একসঙ্গে পড়ুন",
          cap: "ফেরিটিন দেখায় জমানো আয়রন। রিপোর্টের সীমা আর ডাক্তারের ধরা সীমা আলাদা হতে পারে। তাই ডাক্তার সংখ্যাটা লক্ষণের সঙ্গে মিলিয়ে পড়েন।" }
      : { s: ["Ferritin", "Lab range", "Your signs", "Doctor"], loop: "Read together",
          cap: "Ferritin shows the iron stores. The lab range and the line doctors use can differ, so the doctor reads the number with your symptoms." };
    const xs = [44, 132, 220, 308];
    let body = '';
    xs.forEach((x, i) => {
      body += `<rect class="ferp-n" style="animation-delay:${i * 1.2}s" x="${x - 38}" y="30" width="76" height="40" rx="12" fill="${C.mint}" stroke="${C.teal2}" stroke-width="2"/>` +
        T(x, 55, t.s[i], { size: 11.5, w: 700, fill: C.teal2 });
      if (i < 3) body += `<path d="M${x + 38} 50H${xs[i + 1] - 38}" stroke="${C.teal}" stroke-width="2"/>`;
    });
    body += `<path class="ferp-l" d="M308 76C308 112 220 112 220 78" fill="none" stroke="${C.amber}" stroke-width="2.5" stroke-dasharray="6 6"/>` +
      T(264, 124, t.loop, { size: 12, fill: C.muted });
    return {
      cap: t.cap,
      svg: svg('ferp', 360, 140, t.cap,
        '.ferp-n{animation:ferpa 5s ease-in-out infinite}@keyframes ferpa{0%,25%{stroke-width:4.5}35%,100%{stroke-width:2}}.ferp-l{animation:ferpd 3s linear infinite}@keyframes ferpd{to{stroke-dashoffset:-24}}',
        body),
    };
  },
  // Anaemia from a long illness: iron kept in the store while the marrow waits (NIDDK).
  'locked-store'(l) {
    const t = l === 'bn'
      ? { a: 'ভাঁড়ার', b: 'বোন ম্যারো', gate: 'প্রদাহ', cap: 'দীর্ঘ অসুখের প্রদাহে আয়রন ভাঁড়ারে আটকে থাকতে পারে, আর বোন ম্যারো লোহিত কণিকা বানানোর মতো যথেষ্ট আয়রন পায় না।' }
      : { a: 'Iron store', b: 'Bone marrow', gate: 'Inflammation', cap: 'In a long illness, inflammation can keep iron in the store, so the bone marrow does not get enough of it to make red cells.' };
    let body = `<rect x="14" y="34" width="120" height="104" rx="18" fill="${C.amberBg}" stroke="${C.amber}" stroke-width="2"/>` +
      `<rect x="226" y="34" width="120" height="104" rx="18" fill="${C.roseBg}" stroke="${C.rose}" stroke-width="2"/>` +
      T(74, 160, t.a, { size: 13, w: 700 }) + T(286, 160, t.b, { size: 13, w: 700 });
    [[40, 62], [68, 56], [96, 64], [48, 90], [78, 86], [108, 94], [38, 116], [66, 114], [94, 118]].forEach(([x, y], i) => {
      body += `<circle class="lst-fe" style="animation-delay:-${i * 0.4}s" cx="${x}" cy="${y}" r="8" fill="${C.amber}"/>`;
    });
    body += `<path d="M134 86H226" stroke="${C.vessel}" stroke-width="16" stroke-linecap="round"/>` +
      `<circle class="lst-go" cx="142" cy="86" r="6.5" fill="${C.amber}"/>` +
      `<rect x="174" y="58" width="12" height="56" rx="6" fill="${C.teal}"/>` +
      T(180, 46, t.gate, { size: 12.5, w: 700, fill: C.teal }) +
      `<g transform="translate(268,80)">${cell(13, false)}</g><g transform="translate(306,104)">${cell(13, false)}</g>`;
    return {
      cap: t.cap,
      svg: svg('lst', 360, 172, t.cap,
        '.lst-fe{animation:lstf 4s ease-in-out infinite}@keyframes lstf{0%,100%{transform:translateY(0)}50%{transform:translateY(3px)}}.lst-go{animation:lstg 3.2s ease-in-out infinite}@keyframes lstg{0%,100%{transform:translateX(0)}50%{transform:translateX(24px)}}',
        body),
    };
  },
  'mtx-path'(l) {
    const t = l === 'bn'
      ? { s: ["চিকিৎসা", "কোষ সংগ্রহ", "কেমো", "কোষ ফেরত"], loop: "দল রক্তের গণনা দেখে",
          cap: "আগে চিকিৎসা, তারপর নিজের স্টেম সেল সংগ্রহ, উচ্চমাত্রার কেমো, আর শেষে সেই কোষ ফেরত। হাসপাতালে দল রক্তের গণনা লক্ষ্য রাখে।" }
      : { s: ["Treatment", "Collect", "High dose", "Cells back"], loop: "Team watches counts",
          cap: "First treatment, then your own stem cells are collected, then high-dose chemotherapy, then the cells are given back. The team watches your blood counts in hospital." };
    const xs = [44, 132, 220, 308];
    let body = '';
    xs.forEach((x, i) => {
      body += `<rect class="mtxp-n" style="animation-delay:${i * 1.2}s" x="${x - 38}" y="30" width="76" height="40" rx="12" fill="${C.mint}" stroke="${C.teal2}" stroke-width="2"/>` +
        T(x, 55, t.s[i], { size: 11.5, w: 700, fill: C.teal2 });
      if (i < 3) body += `<path d="M${x + 38} 50H${xs[i + 1] - 38}" stroke="${C.teal}" stroke-width="2"/>`;
    });
    body += `<path class="mtxp-l" d="M308 76C308 112 220 112 220 78" fill="none" stroke="${C.amber}" stroke-width="2.5" stroke-dasharray="6 6"/>` +
      T(264, 124, t.loop, { size: 12, fill: C.muted });
    return {
      cap: t.cap,
      svg: svg('mtxp', 360, 140, t.cap,
        '.mtxp-n{animation:mtxpa 5s ease-in-out infinite}@keyframes mtxpa{0%,25%{stroke-width:4.5}35%,100%{stroke-width:2}}.mtxp-l{animation:mtxpd 3s linear infinite}@keyframes mtxpd{to{stroke-dashoffset:-24}}',
        body),
    };
  },
  'mtr-path'(l) {
    const t = l === 'bn'
      ? { s: ["পরীক্ষা", "পরিকল্পনা", "চিকিৎসা", "চেক-আপ"], loop: "ফিরলে আবার চিকিৎসা",
          cap: "পরীক্ষার পর দল পরিকল্পনা ঠিক করে, চিকিৎসা শুরু হয়, আর নিয়মিত চেক-আপে দেখা হয় কেমন সাড়া দিচ্ছে। মায়েলোমা ফিরলে আবার চিকিৎসা হয়।" }
      : { s: ["Tests", "Plan", "Treatment", "Check-ups"], loop: "If it returns, treat again",
          cap: "After the tests the team makes a plan, treatment starts, and regular check-ups show how you are responding. If myeloma returns, treatment can start again." };
    const xs = [44, 132, 220, 308];
    let body = '';
    xs.forEach((x, i) => {
      body += `<rect class="mtrp-n" style="animation-delay:${i * 1.2}s" x="${x - 38}" y="30" width="76" height="40" rx="12" fill="${C.mint}" stroke="${C.teal2}" stroke-width="2"/>` +
        T(x, 55, t.s[i], { size: 11.5, w: 700, fill: C.teal2 });
      if (i < 3) body += `<path d="M${x + 38} 50H${xs[i + 1] - 38}" stroke="${C.teal}" stroke-width="2"/>`;
    });
    body += `<path class="mtrp-l" d="M308 76C308 112 220 112 220 78" fill="none" stroke="${C.amber}" stroke-width="2.5" stroke-dasharray="6 6"/>` +
      T(264, 124, t.loop, { size: 12, fill: C.muted });
    return {
      cap: t.cap,
      svg: svg('mtrp', 360, 140, t.cap,
        '.mtrp-n{animation:mtrpa 5s ease-in-out infinite}@keyframes mtrpa{0%,25%{stroke-width:4.5}35%,100%{stroke-width:2}}.mtrp-l{animation:mtrpd 3s linear infinite}@keyframes mtrpd{to{stroke-dashoffset:-24}}',
        body),
    };
  },
  'lmy-path'(l) {
    const t = l === 'bn'
      ? { s: ["দল", "চিকিৎসা", "চেক-আপ", "দিনযাপন"], loop: "ফিরলে আবার চিকিৎসা",
          cap: "একটা দল আপনার জন্য পরিকল্পনা করে, চিকিৎসা চলে, চেক-আপে দেখা হয় কেমন আছেন, আর আপনি নিজের দিনগুলো নিয়ে এগোন। মায়েলোমা ফিরলে আবার চিকিৎসা হয়।" }
      : { s: ["Team", "Treatment", "Check-ups", "Your days"], loop: "If it returns, treat again",
          cap: "A team makes a plan for you, treatment goes on, check-ups show how you are doing, and you carry on with your days. If myeloma returns, treatment can start again." };
    const xs = [44, 132, 220, 308];
    let body = '';
    xs.forEach((x, i) => {
      body += `<rect class="lmyp-n" style="animation-delay:${i * 1.2}s" x="${x - 38}" y="30" width="76" height="40" rx="12" fill="${C.mint}" stroke="${C.teal2}" stroke-width="2"/>` +
        T(x, 55, t.s[i], { size: 11.5, w: 700, fill: C.teal2 });
      if (i < 3) body += `<path d="M${x + 38} 50H${xs[i + 1] - 38}" stroke="${C.teal}" stroke-width="2"/>`;
    });
    body += `<path class="lmyp-l" d="M308 76C308 112 220 112 220 78" fill="none" stroke="${C.amber}" stroke-width="2.5" stroke-dasharray="6 6"/>` +
      T(264, 124, t.loop, { size: 12, fill: C.muted });
    return {
      cap: t.cap,
      svg: svg('lmyp', 360, 140, t.cap,
        '.lmyp-n{animation:lmypa 5s ease-in-out infinite}@keyframes lmypa{0%,25%{stroke-width:4.5}35%,100%{stroke-width:2}}.lmyp-l{animation:lmypd 3s linear infinite}@keyframes lmypd{to{stroke-dashoffset:-24}}',
        body),
    };
  },
  'sgl-path'(l) {
    const t = l === 'bn'
      ? { s: ["সংক্রমণ", "গ্রন্থি ফোলে", "বিশ্রাম", "কমে যায়"], loop: "থেকে গেলে ডাক্তার",
          cap: "সংক্রমণে গ্রন্থি ফোলে, আর সাধারণত এক থেকে দুই সপ্তাহে কমে যায়। না কমলে, বাড়লে বা শক্ত লাগলে ডাক্তার দেখান।" }
      : { s: ["Infection", "Glands swell", "Rest", "Settles"], loop: "If it stays: see a doctor",
          cap: "A gland swells near an infection and usually goes down within one to two weeks. If it does not, grows or feels hard, see a doctor." };
    const xs = [44, 132, 220, 308];
    let body = '';
    xs.forEach((x, i) => {
      body += `<rect class="sglp-n" style="animation-delay:${i * 1.2}s" x="${x - 38}" y="30" width="76" height="40" rx="12" fill="${C.mint}" stroke="${C.teal2}" stroke-width="2"/>` +
        T(x, 55, t.s[i], { size: 11.5, w: 700, fill: C.teal2 });
      if (i < 3) body += `<path d="M${x + 38} 50H${xs[i + 1] - 38}" stroke="${C.teal}" stroke-width="2"/>`;
    });
    body += `<path class="sglp-l" d="M308 76C308 112 220 112 220 78" fill="none" stroke="${C.amber}" stroke-width="2.5" stroke-dasharray="6 6"/>` +
      T(264, 124, t.loop, { size: 12, fill: C.muted });
    return {
      cap: t.cap,
      svg: svg('sglp', 360, 140, t.cap,
        '.sglp-n{animation:sglpa 5s ease-in-out infinite}@keyframes sglpa{0%,25%{stroke-width:4.5}35%,100%{stroke-width:2}}.sglp-l{animation:sglpd 3s linear infinite}@keyframes sglpd{to{stroke-dashoffset:-24}}',
        body),
    };
  },
  'hdg-path'(l) {
    const t = l === 'bn'
      ? { s: ["বায়োপসি", "স্ক্যান", "পরিকল্পনা", "চিকিৎসা"], loop: "ফিরলে আবার চিকিৎসা",
          cap: "বায়োপসিতে ধরা পড়ে, স্ক্যানে দেখা যায় কোথায় আছে, দল পরিকল্পনা করে, তারপর চিকিৎসা। ফিরে এলে আবার চিকিৎসা হতে পারে।" }
      : { s: ["Biopsy", "Scans", "Plan", "Treatment"], loop: "If it returns, treat again",
          cap: "A biopsy confirms it, scans show where it is, the team makes a plan, then treatment. If it returns, treatment can be given again." };
    const xs = [44, 132, 220, 308];
    let body = '';
    xs.forEach((x, i) => {
      body += `<rect class="hdgp-n" style="animation-delay:${i * 1.2}s" x="${x - 38}" y="30" width="76" height="40" rx="12" fill="${C.mint}" stroke="${C.teal2}" stroke-width="2"/>` +
        T(x, 55, t.s[i], { size: 11.5, w: 700, fill: C.teal2 });
      if (i < 3) body += `<path d="M${x + 38} 50H${xs[i + 1] - 38}" stroke="${C.teal}" stroke-width="2"/>`;
    });
    body += `<path class="hdgp-l" d="M308 76C308 112 220 112 220 78" fill="none" stroke="${C.amber}" stroke-width="2.5" stroke-dasharray="6 6"/>` +
      T(264, 124, t.loop, { size: 12, fill: C.muted });
    return {
      cap: t.cap,
      svg: svg('hdgp', 360, 140, t.cap,
        '.hdgp-n{animation:hdgpa 5s ease-in-out infinite}@keyframes hdgpa{0%,25%{stroke-width:4.5}35%,100%{stroke-width:2}}.hdgp-l{animation:hdgpd 3s linear infinite}@keyframes hdgpd{to{stroke-dashoffset:-24}}',
        body),
    };
  },
  'dlb-path'(l) {
    const t = l === 'bn'
      ? { s: ["বায়োপসি", "স্ক্যান", "চিকিৎসা", "চেক-আপ"], loop: "ফিরলে নতুন চিকিৎসা",
          cap: "বায়োপসিতে ধরা পড়ে, স্ক্যানে দেখা যায় কোথায় আছে, সঙ্গে সঙ্গে চিকিৎসা শুরু হয়, তারপর নিয়মিত চেক-আপ। ফিরে এলে নতুন চিকিৎসা বা ট্রান্সপ্লান্ট ভাবা হতে পারে।" }
      : { s: ["Biopsy", "Scans", "Treatment", "Check-up"], loop: "If it returns: newer treatment",
          cap: "A biopsy confirms it, scans show where it is, treatment starts straight away, then regular check-ups. If it returns, newer treatment or a transplant may be considered." };
    const xs = [44, 132, 220, 308];
    let body = '';
    xs.forEach((x, i) => {
      body += `<rect class="dlbp-n" style="animation-delay:${i * 1.2}s" x="${x - 38}" y="30" width="76" height="40" rx="12" fill="${C.mint}" stroke="${C.teal2}" stroke-width="2"/>` +
        T(x, 55, t.s[i], { size: 11.5, w: 700, fill: C.teal2 });
      if (i < 3) body += `<path d="M${x + 38} 50H${xs[i + 1] - 38}" stroke="${C.teal}" stroke-width="2"/>`;
    });
    body += `<path class="dlbp-l" d="M308 76C308 112 220 112 220 78" fill="none" stroke="${C.amber}" stroke-width="2.5" stroke-dasharray="6 6"/>` +
      T(264, 124, t.loop, { size: 12, fill: C.muted });
    return {
      cap: t.cap,
      svg: svg('dlbp', 360, 140, t.cap,
        '.dlbp-n{animation:dlbpa 5s ease-in-out infinite}@keyframes dlbpa{0%,25%{stroke-width:4.5}35%,100%{stroke-width:2}}.dlbp-l{animation:dlbpd 3s linear infinite}@keyframes dlbpd{to{stroke-dashoffset:-24}}',
        body),
    };
  },
  'fol-path'(l) {
    const t = l === 'bn'
      ? { s: ["বায়োপসি", "স্ক্যান", "পরিকল্পনা", "চেক-আপ"], loop: "দরকার হলে চিকিৎসা",
          cap: "বায়োপসিতে ধরা পড়ে, স্ক্যানে দেখা যায় কোথায় আছে, দল পরিকল্পনা করে, তারপর নিয়মিত চেক-আপ। পরীক্ষায় দরকার দেখা দিলে চিকিৎসা শুরু হয়।" }
      : { s: ["Biopsy", "Scans", "Plan", "Check-up"], loop: "Treatment when tests show need",
          cap: "A biopsy usually confirms it, scans show where it is, the team makes a plan, then regular check-ups. Treatment starts when the tests show you need it." };
    const xs = [44, 132, 220, 308];
    let body = '';
    xs.forEach((x, i) => {
      body += `<rect class="folp-n" style="animation-delay:${i * 1.2}s" x="${x - 38}" y="30" width="76" height="40" rx="12" fill="${C.mint}" stroke="${C.teal2}" stroke-width="2"/>` +
        T(x, 55, t.s[i], { size: 11.5, w: 700, fill: C.teal2 });
      if (i < 3) body += `<path d="M${x + 38} 50H${xs[i + 1] - 38}" stroke="${C.teal}" stroke-width="2"/>`;
    });
    body += `<path class="folp-l" d="M308 76C308 112 220 112 220 78" fill="none" stroke="${C.amber}" stroke-width="2.5" stroke-dasharray="6 6"/>` +
      T(264, 124, t.loop, { size: 12, fill: C.muted });
    return {
      cap: t.cap,
      svg: svg('folp', 360, 140, t.cap,
        '.folp-n{animation:folpa 5s ease-in-out infinite}@keyframes folpa{0%,25%{stroke-width:4.5}35%,100%{stroke-width:2}}.folp-l{animation:folpd 3s linear infinite}@keyframes folpd{to{stroke-dashoffset:-24}}',
        body),
    };
  },
  'llm-path'(l) {
    const t = l === 'bn'
      ? { s: ["দল", "চিকিৎসা", "চেক-আপ", "দিনযাপন"], loop: "ফিরলে আবার চিকিৎসা",
          cap: "একটা দল আপনার জন্য পরিকল্পনা করে, চিকিৎসা চলে বা অপেক্ষার পরিকল্পনা থাকে, চেক-আপে দেখা হয় কেমন আছেন, আর আপনি নিজের দিনগুলো নিয়ে এগোন। ফিরলে আবার চিকিৎসা হয়।" }
      : { s: ["Team", "Treatment", "Check-ups", "Your days"], loop: "If it returns, treat again",
          cap: "A team makes a plan for you, treatment goes on or the plan is watch and wait, check-ups show how you are doing, and you carry on with your days. If lymphoma returns, treatment can start again." };
    const xs = [44, 132, 220, 308];
    let body = '';
    xs.forEach((x, i) => {
      body += `<rect class="llmp-n" style="animation-delay:${i * 1.2}s" x="${x - 38}" y="30" width="76" height="40" rx="12" fill="${C.mint}" stroke="${C.teal2}" stroke-width="2"/>` +
        T(x, 55, t.s[i], { size: 11.5, w: 700, fill: C.teal2 });
      if (i < 3) body += `<path d="M${x + 38} 50H${xs[i + 1] - 38}" stroke="${C.teal}" stroke-width="2"/>`;
    });
    body += `<path class="llmp-l" d="M308 76C308 112 220 112 220 78" fill="none" stroke="${C.amber}" stroke-width="2.5" stroke-dasharray="6 6"/>` +
      T(264, 124, t.loop, { size: 12, fill: C.muted });
    return {
      cap: t.cap,
      svg: svg('llmp', 360, 140, t.cap,
        '.llmp-n{animation:llmpa 5s ease-in-out infinite}@keyframes llmpa{0%,25%{stroke-width:4.5}35%,100%{stroke-width:2}}.llmp-l{animation:llmpd 3s linear infinite}@keyframes llmpd{to{stroke-dashoffset:-24}}',
        body),
    };
  },
  // High hemoglobin: two lanes of a blood vessel. Usual blood flows freely; thick blood has more red cells packed in
  // and moves more slowly. No numbers. Says only what the chapter says (more cells or less liquid, thicker, slower).
  'thick-blood'(l) {
    const t = l === 'bn'
      ? { a: 'সাধারণ রক্ত', b: 'ঘন রক্ত', fast: 'সহজে বয়', slow: 'ধীরে বয়',
          cap: 'লোহিত কণিকা বেশি হলে, বা তাদের চারপাশের জলীয় অংশ কমে গেলে, রক্ত ঘন হয়ে ধীরে বয়। ঘন রক্তে জমাট বাঁধার সম্ভাবনা বাড়তে পারে, তাই রিপোর্ট বেশি এলে ডাক্তার দেখান। ছবিতে কোনো আসল মাপ নেই।' }
      : { a: 'Usual blood', b: 'Thick blood', fast: 'flows easily', slow: 'flows slowly',
          cap: 'With more red cells, or less liquid around them, the blood gets thicker and flows more slowly. Thick blood can raise the chance of a clot, so a high report needs a doctor. The drawing has no real numbers.' };
    const lane = (y, n, dur, r) => {
      let g = `<rect x="20" y="${y - 24}" width="320" height="48" rx="24" fill="${C.vessel}"/>`;
      for (let i = 0; i < n; i++) {
        const dy = n > 8 ? ((i % 3) - 1) * 12 : 0;
        const x = Math.round((292 / n) * i);
        g += `<g transform="translate(34,${y + dy})"><g class="tb-mv" style="transform:translateX(${x}px);animation-duration:${dur}s;animation-delay:-${((dur / n) * i).toFixed(2)}s">${cell(r, false)}</g></g>`;
      }
      return g;
    };
    const body =
      T(20, 22, t.a, { a: 'start', size: 13.5, w: 700, fill: C.teal2 }) + T(340, 22, t.fast, { a: 'end', size: 12.5, fill: C.muted }) +
      lane(60, 5, 6, 10) +
      T(20, 128, t.b, { a: 'start', size: 13.5, w: 700, fill: C.red }) + T(340, 128, t.slow, { a: 'end', size: 12.5, fill: C.muted }) +
      lane(166, 18, 16, 10);
    return {
      cap: t.cap,
      svg: svg('tb', 360, 204, t.cap,
        '.tb-mv{animation:tbdrive linear infinite}@keyframes tbdrive{0%{transform:translateX(0);opacity:0}6%{opacity:1}92%{opacity:1}100%{transform:translateX(292px);opacity:0}}',
        body),
    };
  },
  // Thalassemia, the sugar test: sugar (amber dots) slowly sticks to the hemoglobin in a red cell, and the HbA1c dial reads it.
  // Top lane, usual red cells: the dial settles in the middle and matches the sugar. Lower lane, thalassemia, a variant such as
  // HbE, or transfused blood: the dial swings between low and high, because the reading may not match. No numbers.
  'hba1c-cells'(l) {
    const t = l === 'bn'
      ? { a: 'সাধারণ লোহিত কণিকা', b: 'থ্যালাসেমিয়া, HbE, বা রক্ত নেওয়া', sug: 'সুগার', dial: 'HbA1c', ok: 'মিলে যায়', no: 'কম বা বেশি আসতে পারে', lo: 'কম', hi: 'বেশি',
          cap: 'রক্তের সুগার (হলুদ) ধীরে ধীরে লোহিত কণিকার হিমোগ্লোবিনে লেগে যায়, আর HbA1c সেটাই মাপে। সাধারণ কণিকায় রিপোর্ট আসল সুগারের সঙ্গে মেলে। থ্যালাসেমিয়ায়, HbE-র মতো ভ্যারিয়েন্টে, বা রক্ত নিলে রিপোর্ট আসলের চেয়ে কম বা বেশি আসতে পারে। ছবিতে কোনো আসল মাপ নেই।' }
      : { a: 'Usual red cells', b: 'Thalassemia, HbE, transfusion', sug: 'sugar', dial: 'HbA1c', ok: 'matches', no: 'may read low or high', lo: 'low', hi: 'high',
          cap: 'Sugar in the blood (yellow) slowly sticks to the hemoglobin in red cells, and HbA1c measures it. With usual red cells the report matches the real sugar. In thalassemia, with a variant such as HbE, or after transfusions, it may read lower or higher than the real sugar. The drawing has no real numbers.' };
    const lane = (y, title, odd) => {
      let g = T(20, y - 40, title, { a: 'start', size: 13.5, fill: odd ? C.red : C.teal2, w: 700 });
      g += `<g transform="translate(70,${y})">${cell(22, false)}` + (odd ? `<circle r="22" fill="none" stroke="${C.amber}" stroke-width="3" stroke-dasharray="5 4"/>` : '') + `</g>`;
      [[-14, -18], [12, -16], [18, 8], [-6, 16], [-18, 4]].forEach(([dx, dy], i) => {
        g += `<circle class="hc-s hc-s${i}" cx="${70 + dx}" cy="${y + dy}" r="4.5" fill="${C.amber}" stroke="#fff" stroke-width="1.2"/>`;
      });
      g += T(70, y + 40, t.sug, { size: 12, fill: '#9A5A0C', w: 600 });
      g += `<path d="M104 ${y}h90" stroke="${C.mintLine}" stroke-width="3" stroke-dasharray="4 5"/><path d="M190 ${y - 5}l8 5-8 5" fill="none" stroke="${C.mintLine}" stroke-width="3"/>`;
      const cx = 268, cy = y + 12;
      g += `<path d="M${cx - 44} ${cy}a44 44 0 0 1 88 0" fill="none" stroke="${C.mint}" stroke-width="12"/>`;
      g += `<path d="M${cx - 10} ${cy - 43}a44 44 0 0 1 20 0" fill="none" stroke="${C.teal2}" stroke-width="12"/>`;
      g += T(cx - 44, cy + 18, t.lo, { size: 11.5, fill: C.muted }) + T(cx + 44, cy + 18, t.hi, { size: 11.5, fill: C.muted });
      g += `<g class="${odd ? 'hc-swing' : 'hc-settle'}" style="transform-origin:${cx}px ${cy}px"><path d="M${cx} ${cy}V${cy - 38}" stroke="${odd ? C.red : C.teal}" stroke-width="3.5" stroke-linecap="round"/></g><circle cx="${cx}" cy="${cy}" r="5" fill="${C.teal}"/>`;
      g += T(cx, cy - 54, t.dial, { size: 12.5, fill: C.teal, w: 700 });
      g += T(cx, cy + 36, odd ? t.no : t.ok, { size: 12.5, fill: odd ? C.red : C.teal2, w: 600 });
      return g;
    };
    const body = lane(74, t.a, false) + lane(212, t.b, true);
    const dots = [0, 1, 2, 3, 4].map((i) => `.hc-s${i}{animation-delay:${i * 0.9}s}`).join('');
    return {
      cap: t.cap,
      svg: svg('hc', 360, 270, t.cap,
        `.hc-s{opacity:0;animation:hcs 9s ease-in-out infinite}${dots}@keyframes hcs{0%,10%{opacity:0;transform:scale(.4)}25%,85%{opacity:1;transform:scale(1)}100%{opacity:0}}` +
        `.hc-settle{animation:hcset 9s ease-in-out infinite}@keyframes hcset{0%{transform:rotate(-70deg)}50%,100%{transform:rotate(0deg)}}` +
        `.hc-swing{animation:hcsw 6s ease-in-out infinite}@keyframes hcsw{0%,100%{transform:rotate(-55deg)}50%{transform:rotate(55deg)}}` +
        `@media (prefers-reduced-motion:reduce){.hc-s{opacity:1}.hc-settle{transform:none}.hc-swing{transform:rotate(45deg)}}`,
        body),
    };
  },
  // Thalassemia, Hemoglobin E: three people and their two copies. E with a normal copy (trait), E with E (HbE disease),
  // E with beta (HbE beta thalassemia). The bar under each shows how much it affects life: none, a little, and for
  // HbE beta a bar that swings between mild and severe, because it varies. No numbers.
  'hbe-three'(l) {
    const t = l === 'bn'
      ? { n: [['HbE ট্রেট'], ['HbE ডিজিজ'], ['HbE বিটা', 'থ্যালাসেমিয়া']], s: ['সুস্থ বাহক', 'সাধারণত হালকা', 'হালকা থেকে গুরুতর'], lo: 'কম', hi: 'বেশি', k: 'জীবনে প্রভাব',
          cap: 'HbE একটা নকশায় থাকলে মানুষটি সুস্থ বাহক। দুটো নকশাতেই E থাকলে সাধারণত শুধু হালকা অ্যানিমিয়া। একটায় E আর অন্যটায় বিটা থ্যালাসেমিয়া থাকলে অসুখটা হালকা থেকে গুরুতর, যে কোনোরকম হতে পারে, তাই নিয়মিত দেখাশোনা লাগে। ছবিতে কোনো আসল মাপ নেই।' }
      : { n: [['HbE trait'], ['HbE disease'], ['HbE beta', 'thalassemia']], s: ['healthy carrier', 'usually mild', 'mild to severe'], lo: 'less', hi: 'more', k: 'effect on life',
          cap: 'With E in one copy, the person is a healthy carrier. With E in both copies, there is usually only mild anaemia. With E in one copy and beta thalassemia in the other, the illness can be anything from mild to severe, so it needs regular care. The drawing has no real numbers.' };
    const X = [60, 180, 300], kinds = [['e', 'ok'], ['e', 'e'], ['e', 'beta']];
    let body = '';
    X.forEach((x, i) => {
      body += person(x, 46, 0.95) + pair(x, 96, kinds[i][0], kinds[i][1], 1.05);
      t.n[i].forEach((line, j) => { body += T(x, 136 + j * 16, line, { size: 13, fill: C.ink, w: 700 }); });
      const by = 174;
      body += `<rect x="${x - 44}" y="${by}" width="88" height="12" rx="6" fill="${C.mint}" stroke="${C.mintLine}" stroke-width="1.5"/>`;
      if (i === 1) body += `<rect x="${x - 44}" y="${by}" width="22" height="12" rx="6" fill="${C.amber}"/>`;
      if (i === 2) body += `<rect class="ht-v" x="${x - 44}" y="${by}" width="88" height="12" rx="6" fill="${C.red}"/>`;
      body += T(x, by + 30, t.s[i], { size: 12.5, fill: i === 0 ? C.teal2 : i === 1 ? '#9A5A0C' : C.red, w: 600 });
    });
    body += T(180, 226, t.k, { size: 12.5, fill: C.muted, w: 600 });
    return {
      cap: t.cap,
      svg: svg('ht', 360, 236, t.cap,
        '.ht-v{transform-box:fill-box;transform-origin:left center;animation:htv 6s ease-in-out infinite}@keyframes htv{0%,100%{transform:scaleX(.22)}45%,60%{transform:scaleX(1)}}' +
        '@media (prefers-reduced-motion:reduce){.ht-v{transform:scaleX(.6)}}',
        body),
    };
  },
  // Blood cancers: the bone marrow as a workshop. Top lane, healthy: red cells, white cells (blue) and platelets (purple)
  // leave the marrow into the blood in a steady mix. Lower lane, a blood cancer: faulty cells (dark) appear one by one and
  // fill the marrow, and fewer healthy cells leave. No blood, no numbers.
  'marrow-crowd'(l) {
    const P = '#7A5AD1', BAD = '#2E3A59';
    const t = l === 'bn'
      ? { a: 'সুস্থ বোন ম্যারো', b: 'রক্তের ক্যান্সার', m: 'বোন ম্যারো', bl: 'রক্ত', bad: 'খারাপ কোষ',
          cap: 'বোন ম্যারো রোজ লোহিত কণিকা, শ্বেত কণিকা (নীল) আর প্লেটলেট (বেগুনি) বানিয়ে রক্তে পাঠায়। রক্তের ক্যান্সারে একটা খারাপ কোষ (কালচে) বাড়তে বাড়তে ম্যারো ভরিয়ে ফেলে, তাই সুস্থ কোষ কম বেরোয়: ক্লান্তি, সংক্রমণ আর রক্ত পড়া সেখান থেকেই। ছবিতে কোনো আসল মাপ নেই।' }
      : { a: 'Healthy marrow', b: 'Blood cancer', m: 'marrow', bl: 'blood', bad: 'faulty cells',
          cap: 'The bone marrow makes red cells, white cells (blue) and platelets (purple) every day and sends them into the blood. In a blood cancer, faulty cells (dark) multiply and fill the marrow, so fewer healthy cells come out, which is why tiredness, infections and bleeding follow. The drawing has no real numbers.' };
    const white = `<circle r="7.5" fill="#fff" stroke="${C.o2}" stroke-width="2.2"/><circle r="3.2" fill="${C.o2}"/>`;
    const plt = `<ellipse rx="5" ry="3.4" fill="${P}"/>`;
    const out = (y, n, cls) => {
      const kinds = [cell(7, false), white, plt];
      let g = `<rect x="150" y="${y - 20}" width="190" height="40" rx="20" fill="${C.vessel}"/>`;
      for (let i = 0; i < n; i++) g += `<g transform="translate(150,${y})"><g class="${cls}" style="animation-delay:-${(6 / n * i).toFixed(2)}s">${kinds[i % 3]}</g></g>`;
      return g + T(300, y - 26, t.bl, { size: 12.5, fill: C.muted, w: 600 });
    };
    const box = (y, title, col) => T(20, y - 44, title, { a: 'start', size: 13.5, fill: col, w: 700 }) +
      `<rect x="20" y="${y - 32}" width="120" height="64" rx="16" fill="${C.amberBg}" stroke="${C.amber}" stroke-width="2"/>` + T(80, y + 48, t.m, { size: 12.5, fill: C.muted, w: 600 });
    let body = box(68, t.a, C.teal2) + out(68, 9, 'mc-go');
    const seeds = [[40, 56], [58, 82], [84, 52], [104, 78], [124, 58], [48, 70], [72, 66], [96, 64], [118, 82], [36, 84]];
    [[44, 58, 'r'], [70, 80, 'w'], [96, 56, 'p'], [118, 76, 'r'], [60, 68, 'w']].forEach(([x, y, k]) => {
      body += `<g transform="translate(${x},${y})">${k === 'r' ? cell(7, false) : k === 'w' ? white : plt}</g>`;
    });
    body += box(196, t.b, C.red) + out(196, 3, 'mc-go');
    [[46, 184], [72, 208], [98, 182], [120, 204], [60, 196]].forEach(([x, y]) => { body += `<g transform="translate(${x},${y})">${cell(6.5, false)}</g>`; });
    seeds.forEach(([x, y], i) => {
      body += `<circle class="mc-bad" cx="${x}" cy="${y + 128}" r="8" fill="${BAD}" style="animation-delay:${(i * 0.45).toFixed(2)}s"/>`;
    });
    body += `<circle cx="156" cy="148" r="6" fill="${BAD}"/>` + T(166, 152, t.bad, { a: 'start', size: 12.5, fill: BAD, w: 700 });
    return {
      cap: t.cap,
      svg: svg('mc', 360, 256, t.cap,
        '.mc-go{animation:mcgo 6s linear infinite}@keyframes mcgo{0%{transform:translateX(4px);opacity:0}10%{opacity:1}88%{opacity:1}100%{transform:translateX(180px);opacity:0}}' +
        '.mc-bad{opacity:0;animation:mcb 9s ease-out infinite}@keyframes mcb{0%{opacity:0;transform:scale(.3)}8%,90%{opacity:1;transform:scale(1)}100%{opacity:0}}.mc-bad{transform-box:fill-box;transform-origin:center}' +
        '@media (prefers-reduced-motion:reduce){.mc-go{transform:translateX(90px);opacity:1}.mc-bad{opacity:1;transform:none}}',
        body),
    };
  },
  // Blood cancers, CML: the three phases as a road (chronic, accelerated, blast). Top lane, tablets taken without gaps and
  // checked with tests: the dot stays in the slow chronic phase, with small test marks. Lower lane, tablets stopped: the dot
  // drifts slowly towards the faster phases. No numbers, no times.
  'cml-phases'(l) {
    const t = l === 'bn'
      ? { z: ['ক্রনিক (ধীর)', 'অ্যাক্সিলারেটেড', 'ব্লাস্ট'], a: 'ট্যাবলেট ফাঁক ছাড়া, নিয়মিত পরীক্ষা', b: 'ট্যাবলেট বন্ধ', test: 'পরীক্ষা',
          cap: 'সিএমএলের তিনটে পর্যায়: ক্রনিক (ধীর), অ্যাক্সিলারেটেড আর ব্লাস্ট। ফাঁক ছাড়া ট্যাবলেট আর নিয়মিত পরীক্ষা সিএমএলকে ধীর পর্যায়ে ধরে রাখতে পারে। নিজে থেকে বন্ধ করলে সেটা দ্রুত পর্যায়ের দিকে এগোতে পারে। ছবিতে কোনো আসল সময় নেই।' }
      : { z: ['Chronic (slow)', 'Accelerated', 'Blast'], a: 'Tablets without gaps, regular tests', b: 'Tablets stopped', test: 'tests',
          cap: 'CML has three phases: chronic (slow), accelerated and blast. Tablets taken without gaps, checked with regular tests, can hold CML in the slow phase. Stopped on one’s own, it can move towards the faster phases. The drawing has no real times.' };
    const road = (y) =>
      `<rect x="20" y="${y}" width="170" height="30" rx="15" fill="${C.mint}" stroke="${C.mintLine}" stroke-width="2"/>` +
      `<rect x="194" y="${y}" width="72" height="30" rx="15" fill="${C.amberBg}" stroke="${C.amber}" stroke-width="2"/>` +
      `<rect x="270" y="${y}" width="70" height="30" rx="15" fill="${C.roseBg}" stroke="${C.red}" stroke-width="2"/>`;
    const labels = (y) => T(105, y, t.z[0], { size: 12.5, fill: C.teal2, w: 700 }) + T(230, y, t.z[1], { size: 12, fill: '#9A5A0C', w: 700 }) + T(305, y, t.z[2], { size: 12.5, fill: C.red, w: 700 });
    let body = labels(34) +
      T(20, 60, t.a, { a: 'start', size: 13, fill: C.teal2, w: 700 }) + road(68) +
      `<g class="cp-a"><circle cx="50" cy="83" r="8" fill="${C.teal}"/></g>`;
    [70, 110, 150].forEach((x) => { body += `<path class="cp-t" d="M${x} 104v-6" stroke="${C.teal2}" stroke-width="2.4" stroke-linecap="round"/>`; });
    body += T(110, 122, t.test, { size: 12.5, fill: C.muted, w: 600 }) +
      T(20, 156, t.b, { a: 'start', size: 13, fill: C.red, w: 700 }) + road(164) +
      `<g class="cp-b"><circle cx="50" cy="179" r="8" fill="${C.teal}"/></g>`;
    return {
      cap: t.cap,
      svg: svg('cp', 360, 210, t.cap,
        '.cp-a{animation:cpa 5s ease-in-out infinite alternate}@keyframes cpa{0%{transform:translateX(0)}100%{transform:translateX(110px)}}' +
        '.cp-t{animation:cpt 2.5s ease-in-out infinite}@keyframes cpt{0%,100%{opacity:.35}50%{opacity:1}}' +
        '.cp-b{animation:cpb 12s ease-in infinite}@keyframes cpb{0%{transform:translateX(0)}85%,100%{transform:translateX(262px)}}' +
        '@media (prefers-reduced-motion:reduce){.cp-a{transform:translateX(60px)}.cp-b{transform:translateX(200px)}.cp-t{opacity:1}}',
        body),
    };
  },
  // Blood cancers, myeloma: the bone marrow in the middle, and the four places myeloma shows itself around it (bones,
  // calcium in the blood, kidneys, blood counts). Each link lights up in turn. No numbers, no frightening images.
  'myeloma-four'(l) {
    const t = l === 'bn'
      ? { m: 'বোন ম্যারো', n: ['হাড় দুর্বল', 'ক্যালসিয়াম বেশি', 'কিডনির ক্ষতি', 'রক্তকণিকা কম'], s: ['ব্যথা, সহজে ভাঙা', 'জলতেষ্টা, গুলিয়ে যাওয়া', 'প্রস্রাব কম', 'ক্লান্তি, সংক্রমণ'],
          cap: 'মায়েলোমার কোষ বোন ম্যারোতে জমে, আর চার জায়গায় ধরা দিতে পারে: হাড় দুর্বল হয়, রক্তে ক্যালসিয়াম বাড়ে, কিডনির ক্ষতি হয়, আর রক্তকণিকা কমে যায়। ছবিতে কোনো আসল মাপ নেই।' }
      : { m: 'bone marrow', n: ['Bones weaken', 'Calcium rises', 'Kidneys strain', 'Blood counts fall'], s: ['pain, break easily', 'thirst, confusion', 'less urine', 'tiredness, infections'],
          cap: 'Myeloma cells build up in the bone marrow and can show themselves in four places: the bones weaken, calcium rises in the blood, the kidneys are harmed, and the blood counts fall. The drawing has no real numbers.' };
    const P = [[90, 58], [270, 58], [90, 196], [270, 196]];
    const icon = [
      `<rect x="-20" y="-6" width="40" height="12" rx="6" fill="#fff" stroke="${C.muted}" stroke-width="2"/><circle cx="-20" cy="-5" r="6" fill="#fff" stroke="${C.muted}" stroke-width="2"/><circle cx="-20" cy="5" r="6" fill="#fff" stroke="${C.muted}" stroke-width="2"/><circle cx="20" cy="-5" r="6" fill="#fff" stroke="${C.muted}" stroke-width="2"/><circle cx="20" cy="5" r="6" fill="#fff" stroke="${C.muted}" stroke-width="2"/><path d="M-2-6l4 5-3 3 3 4" fill="none" stroke="${C.red}" stroke-width="2" stroke-linecap="round"/>`,
      `<circle r="15" fill="${C.amberBg}" stroke="${C.amber}" stroke-width="2"/><text y="5" text-anchor="middle" font-size="13" font-weight="700" fill="#9A5A0C">Ca</text>`,
      `<path d="M-6-14c-12 0-14 14-8 22s14 8 14-2c0-6-4-6-4-10s2-10-2-10z" fill="${C.roseBg}" stroke="${C.rose}" stroke-width="2"/><path d="M6-14c12 0 14 14 8 22s-14 8-14-2c0-6 4-6 4-10s-2-10 2-10z" fill="${C.roseBg}" stroke="${C.rose}" stroke-width="2"/>`,
      `<g transform="translate(-8,0)">${cell(9, false)}</g><g transform="translate(10,4)">${cell(6, false)}</g>`,
    ];
    let body = `<rect x="130" y="100" width="100" height="48" rx="14" fill="${C.amberBg}" stroke="${C.amber}" stroke-width="2"/>`;
    [[150, 118], [170, 130], [190, 116], [208, 132], [160, 136], [200, 122]].forEach(([x, y]) => { body += `<circle cx="${x}" cy="${y}" r="5.5" fill="#2E3A59"/>`; });
    body += T(180, 166, t.m, { size: 12.5, fill: C.muted, w: 600 });
    P.forEach(([x, y], i) => {
      const ex = x < 180 ? 130 : 230, ey = y < 124 ? 104 : 144;
      body += `<path class="mf-l" style="animation-delay:${(i * 1.5).toFixed(1)}s" d="M${ex} ${ey}L${x + (x < 180 ? 28 : -28)} ${y + (y < 124 ? 10 : -10)}" stroke="${C.red}" stroke-width="3" stroke-linecap="round"/>`;
      body += `<g transform="translate(${x},${y})"><g class="mf-i" style="animation-delay:${(i * 1.5).toFixed(1)}s">${icon[i]}</g></g>`;
      const ty = y < 124 ? y - 36 : y + 34;
      body += T(x, ty, t.n[i], { size: 13, fill: C.ink, w: 700 }) + T(x, ty + 15, t.s[i], { size: 12, fill: C.muted, w: 600 });
    });
    return {
      cap: t.cap,
      svg: svg('mf', 360, 250, t.cap,
        '.mf-l{opacity:.15;animation:mfl 6s ease-in-out infinite}@keyframes mfl{0%,100%{opacity:.15}8%,22%{opacity:1}30%{opacity:.15}}' +
        '.mf-i{transform-box:fill-box;transform-origin:center;animation:mfi 6s ease-in-out infinite}@keyframes mfi{0%,100%{transform:scale(1)}12%{transform:scale(1.15)}24%{transform:scale(1)}}' +
        '@media (prefers-reduced-motion:reduce){.mf-l{opacity:.8}.mf-i{transform:none}}',
        body),
    };
  },
  // Blood cancers, acute leukaemia: the road from signs to treatment, which is short and should be walked quickly.
  // A dot moves from the signs (a few weeks), to a blood count, to the hematologist, to treatment, each stop lighting up.
  'acute-clock'(l) {
    const t = l === 'bn'
      ? { s: [['লক্ষণ', 'কয়েক সপ্তাহে'], ['রক্ত পরীক্ষা', 'দেরি না করে'], ['হেমাটোলজিস্ট', 'তাড়াতাড়ি'], ['চিকিৎসা', 'সঙ্গে সঙ্গে']],
          cap: 'অ্যাকিউট লিউকেমিয়া কয়েক সপ্তাহে বাড়ে। তাই লক্ষণ থেকে রক্ত পরীক্ষা, হেমাটোলজিস্ট আর চিকিৎসা পর্যন্ত পথটা দেরি না করে পেরোতে হয়। ছবিতে কোনো আসল সময় নেই।' }
      : { s: [['Signs', 'over a few weeks'], ['Blood count', 'without delay'], ['Hematologist', 'quickly'], ['Treatment', 'straight away']],
          cap: 'Acute leukaemia grows over a few weeks, so the road from the first signs to a blood count, a hematologist and treatment should be walked without delay. The drawing has no real times.' };
    const X = [45, 135, 225, 315], y = 92;
    const icon = [
      `<circle r="15" fill="${C.amberBg}" stroke="${C.amber}" stroke-width="2"/><path d="M0-7v8" stroke="#9A5A0C" stroke-width="2.6" stroke-linecap="round"/><circle cy="6" r="1.8" fill="#9A5A0C"/>`,
      `<circle r="15" fill="#fff" stroke="${C.red}" stroke-width="2"/><g transform="translate(-3,0)">${cell(6, false)}</g><g transform="translate(6,3)">${cell(4, false)}</g>`,
      `<circle r="15" fill="${C.mint}" stroke="${C.teal2}" stroke-width="2"/><circle cy="-4" r="4.5" fill="${C.teal}"/><path d="M-8 9c0-5 3.5-7.5 8-7.5s8 2.5 8 7.5z" fill="${C.teal}"/>`,
      `<circle r="15" fill="${C.mint}" stroke="${C.teal2}" stroke-width="2"/><path d="M-6 0l4 4 8-9" fill="none" stroke="${C.teal2}" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>`,
    ];
    let body = `<path d="M${X[0]} ${y}H${X[3]}" stroke="${C.mintLine}" stroke-width="4" stroke-linecap="round"/>`;
    X.forEach((x, i) => {
      body += `<g transform="translate(${x},${y})"><g class="ac-s" style="animation-delay:${(i * 1.1).toFixed(1)}s">${icon[i]}</g></g>`;
      body += T(x, y + 36, t.s[i][0], { size: 13, fill: C.ink, w: 700 }) + T(x, y + 52, t.s[i][1], { size: 12, fill: C.muted, w: 600 });
    });
    body += `<g class="ac-d"><circle cx="${X[0]}" cy="${y - 28}" r="7" fill="${C.red}"/></g>`;
    return {
      cap: t.cap,
      svg: svg('ac', 360, 160, t.cap,
        `.ac-d{animation:acd 5s ease-in-out infinite}@keyframes acd{0%,8%{transform:translateX(0)}30%{transform:translateX(90px)}52%{transform:translateX(180px)}74%,100%{transform:translateX(270px)}}` +
        '.ac-s{transform-box:fill-box;transform-origin:center;animation:acs 5s ease-in-out infinite}@keyframes acs{0%,100%{transform:scale(1)}10%{transform:scale(1.15)}20%{transform:scale(1)}}' +
        '@media (prefers-reduced-motion:reduce){.ac-d{transform:translateX(270px)}.ac-s{transform:none}}',
        body),
    };
  },
  // Blood cancers, CLL: watch and wait as a long, slow road. A gently rising line of lymphocytes over years, with
  // regular check-up dots along it; a dot walks the road, each check-up lights as it passes, and treatment starts
  // only at the end, when signs appear. No numbers, no real intervals.
  'cll-watch'(l) {
    const P = '#7A5AD1';
    const t = l === 'bn'
      ? { y: 'লিম্ফোসাইট', x: 'বছরের পর বছর', chk: 'নিয়মিত চেকআপ', tx: 'দরকার হলে চিকিৎসা',
          cap: 'সিএলএল সাধারণত খুব ধীরে বাড়ে। অনেকের প্রথমে নিয়মিত চেকআপ হয়, আর লক্ষণ বা পরীক্ষায় দরকার বোঝা গেলে চিকিৎসা শুরু হয়। মাঝে নতুন লক্ষণ হলে অপেক্ষা না করে জানান।' }
      : { y: 'lymphocytes', x: 'years', chk: 'regular check-ups', tx: 'treatment when needed',
          cap: 'CLL usually grows very slowly. Many people first have regular check-ups, and treatment starts when signs or tests show it is needed. New signs in between are reported without waiting.' };
    const pts = [[40, 190], [90, 184], [140, 176], [190, 166], [240, 152], [290, 132], [330, 108]];
    let body = `<path d="M30 210H340M30 210V40" stroke="${C.mintLine}" stroke-width="1.6"/>` +
      T(34, 34, t.y, { a: 'start', size: 12.5, fill: C.muted, w: 600 }) + T(336, 228, t.x, { a: 'end', size: 12.5, fill: C.muted, w: 600 });
    body += `<path d="M${pts.map(p => p.join(' ')).join('L')}" fill="none" stroke="${P}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`;
    pts.slice(0, 6).forEach(([x, y], i) => {
      body += `<circle class="cw-c" style="animation-delay:${[0, 1.3, 2.5, 3.8, 5.2, 6.5][i]}s" cx="${x}" cy="${y}" r="6.5" fill="#fff" stroke="${C.teal2}" stroke-width="2"/>`;
    });
    body += T(150, 206, t.chk, { a: 'middle', size: 12.5, fill: C.teal2, w: 700 });
    body += `<circle cx="330" cy="108" r="9" fill="${C.red}" opacity=".9"/>` + T(326, 86, t.tx, { a: 'end', size: 12.5, fill: C.red, w: 700 });
    body += `<circle class="cw-d" r="5" fill="${C.teal}"><animateMotion dur="7.7s" repeatCount="indefinite" path="M${pts.map(p => p.join(' ')).join('L')}"/></circle>`;
    return {
      cap: t.cap,
      svg: svg('cw', 360, 240, t.cap,
        '.cw-c{animation:cwc 7.7s linear infinite}@keyframes cwc{0%,12%{fill:#7A5AD1}20%,100%{fill:#fff}}' +
        '@media (prefers-reduced-motion:reduce){.cw-c{animation:none}.cw-d{display:none}}',
        body),
    };
  },
  // The bone marrow test: the pelvis seen from the back, with the spine in the middle (grey, untouched). A needle moves
  // gently in and out of the back of the right hip bone; beside it, the two samples it gives (a drop of liquid marrow
  // and a thin core) go to the microscope. No faces, no blood, no numbers.
  'marrow-test'(l) {
    const P = '#7A5AD1';
    const t = l === 'bn'
      ? { spine: 'শিরদাঁড়া: হাত দেওয়া হয় না', hip: 'কোমরের হাড়', asp: 'তরল মজ্জা', core: 'সরু টুকরো', mic: 'প্যাথোলজিস্ট',
          cap: 'চামড়া অবশ করে কোমরের হাড়ের পেছন দিক থেকে অল্প তরল মজ্জা আর একটা সরু টুকরো নেওয়া হয়। শিরদাঁড়ায় হাত দেওয়া হয় না। প্যাথোলজিস্ট দুটোই মাইক্রোস্কোপে দেখেন।' }
      : { spine: 'spine: not touched', hip: 'hip bone', asp: 'liquid marrow', core: 'thin core', mic: 'pathologist',
          cap: 'With the skin numbed, a little liquid marrow and a thin core are taken from the back of the hip bone. The spine is not touched. A pathologist looks at both under a microscope.' };
    let body = '';
    for (let i = 0; i < 6; i++) body += `<rect x="104" y="${30 + i * 22}" width="22" height="17" rx="4" fill="#e8e8ee" stroke="#b8b8c4" stroke-width="1.5"/>`;
    body += `<path d="M100 120c-30-10-62-4-80 18c-10 14-6 34 10 42c24 10 56 4 70-14z" fill="${C.mint}" stroke="${C.teal2}" stroke-width="2"/>` +
      `<path d="M130 120c30-10 62-4 80 18c10 14 6 34-10 42c-24 10-56 4-70-14z" fill="${C.mint}" stroke="${C.teal2}" stroke-width="2"/>` +
      '';
    body += `<g class="mt-n"><path d="M196 92L176 134" stroke="${C.ink}" stroke-width="3" stroke-linecap="round"/><rect x="190" y="78" width="16" height="10" rx="3" transform="rotate(25 198 83)" fill="${C.teal}"/></g>`;
    body += T(115, 22, t.spine, { a: 'middle', size: 12, fill: C.muted, w: 600 }) + T(176, 205, t.hip, { a: 'middle', size: 12.5, fill: C.teal2, w: 700 });
    body += `<path d="M232 118h28" stroke="${C.mintLine}" stroke-width="1.6" stroke-dasharray="3 3"/>`;
    body += `<path d="M272 96c-6 9-10 14-10 19a10 10 0 0 0 20 0c0-5-4-10-10-19z" fill="${C.red}" opacity=".8"/>` + T(272, 146, t.asp, { a: 'middle', size: 12, fill: C.muted, w: 600 });
    body += `<rect x="300" y="100" width="34" height="9" rx="4.5" fill="${P}" opacity=".8"/>` + T(317, 128, t.core, { a: 'middle', size: 12, fill: C.muted, w: 600 });
    body += `<g transform="translate(296,160)"><path d="M10 40h28M24 40v-8M14 32h20l-4-14h-12zM20 18l6-14 6 3-5 13" fill="none" stroke="${C.teal2}" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/></g>` +
      T(320, 218, t.mic, { a: 'middle', size: 12, fill: C.teal2, w: 700 });
    return {
      cap: t.cap,
      svg: svg('mt', 360, 230, t.cap,
        '.mt-n{animation:mtn 4s ease-in-out infinite}@keyframes mtn{0%,100%{transform:translate(6px,-12px)}45%,60%{transform:translate(0,0)}}' +
        '@media (prefers-reduced-motion:reduce){.mt-n{animation:none}}',
        body),
    };
  },
  // The bone marrow test, aspiration: left, liquid marrow moves up into the syringe; right, a dry tap, where the
  // marrow is packed or scarred and stays put. A plain tube, no faces, no blood, no numbers.
  'marrow-pull'(l) {
    const P = '#7A5AD1';
    const t = l === 'bn'
      ? { a: 'মজ্জা আসছে', b: 'ড্রাই ট্যাপ', bone: 'হাড়ের ভেতর', a2: 'তরল, তাই উঠে আসে', b2: 'ঠাসা বা আঁশে ভরা, তাই আসে না',
          cap: 'বাঁ দিকে মজ্জা তরল, সিরিঞ্জে উঠে আসছে। ডান দিকে মজ্জা কোষে ঠাসা বা ক্ষতচিহ্নের মতো আঁশে ভরা, তাই সিরিঞ্জ খালি। কারণ খুঁজতে তখন সরু টুকরোটা কাজে লাগে।' }
      : { a: 'marrow comes', b: 'dry tap', bone: 'inside the bone', a2: 'liquid, so it rises', b2: 'packed or scarred, so it stays',
          cap: 'On the left the marrow is liquid and rises into the syringe. On the right it is packed with cells or scarred, so the syringe stays empty, and the thin core helps to find out why.' };
    const side = (x, dry) => {
      let b = `<rect x="${x - 70}" y="142" width="140" height="66" rx="14" fill="${C.mint}" stroke="#b8b8c4" stroke-width="6"/>`;
      b += `<rect x="${x - 17}" y="34" width="34" height="62" rx="5" fill="#fff" stroke="${C.teal2}" stroke-width="2.4"/>` +
        `<path d="M${x - 4} 96v74M${x + 4} 96v74" stroke="${C.teal2}" stroke-width="2"/>`;
      if (dry) {
        b += `<path d="M${x - 15} 90h30" stroke="${C.teal2}" stroke-width="3"/>`;
        for (let r = 0; r < 3; r++) for (let c = 0; c < 9; c++) {
          const cx = x - 56 + c * 14, cy = 160 + r * 15;
          if (Math.abs(cx - x) < 9 && r === 0) continue;
          b += `<circle cx="${cx}" cy="${cy}" r="6" fill="${P}" opacity=".75"/>`;
        }
        b += `<path d="M${x - 62} 168c30-10 60 12 122-2M${x - 62} 186c40 10 80-12 122 2" fill="none" stroke="${C.amber}" stroke-width="2"/>`;
      } else {
        b += `<rect x="${x - 15}" y="66" width="30" height="28" rx="3" fill="${C.rose}" opacity=".85"/><path d="M${x - 15} 64h30" stroke="${C.teal2}" stroke-width="3"/>`;
        [[-48, 162], [-30, 184], [-52, 192], [-14, 192], [18, 188], [32, 164], [50, 186], [-28, 160], [54, 164]].forEach(([dx, y]) => { b += `<circle cx="${x + dx}" cy="${y}" r="5" fill="${P}" opacity=".7"/>`; });
        for (let i = 0; i < 3; i++) b += `<circle class="mp-d" style="animation-delay:${i}s" cx="${x}" cy="166" r="3" fill="${C.red}"/>`;
      }
      return b;
    };
    const body = side(92, false) + side(268, true) +
      T(92, 22, t.a, { size: 14, fill: C.teal2, w: 700 }) + T(268, 22, t.b, { size: 14, fill: C.teal2, w: 700 }) +
      T(92, 230, t.a2, { size: 12.5, fill: C.muted, w: 600 }) + T(268, 230, t.b2, { size: 12.5, fill: C.muted, w: 600 }) +
      T(180, 132, t.bone, { size: 12.5, fill: C.muted, w: 600 });
    return {
      cap: t.cap,
      svg: svg('mp', 360, 242, t.cap,
        '.mp-d{animation:mpd 3s linear infinite}@keyframes mpd{0%{transform:translateY(0)}80%,100%{transform:translateY(-74px)}}' +
        '@media (prefers-reduced-motion:reduce){.mp-d{animation:none}}',
        body),
    };
  },
  // The bone marrow test, biopsy: the liquid sample as loose cells on a slide, the core with everything in its place
  // (bone, fat spaces, cells, one patch). No faces, no blood, no numbers.
  'marrow-core'(l) {
    const P = '#7A5AD1';
    const t = l === 'bn'
      ? { liq: 'তরল নমুনা', core: 'সরু টুকরো', l2: 'আলাদা আলাদা কোষ', patch: 'দল বেঁধে থাকা কোষ', space: 'চর্বি', bone: 'হাড়',
          cap: 'তরল নমুনায় কোষগুলো আলাদা আলাদা দেখা যায়। সরু টুকরোয় হাড়, চর্বি আর কোষ যে যার জায়গায় থাকে, তাই এক কোণে দল বেঁধে থাকা কোষও চোখে পড়ে।' }
      : { liq: 'liquid sample', core: 'thin core', l2: 'single cells', patch: 'cells in a patch', space: 'fat', bone: 'bone',
          cap: 'The liquid sample shows cells one by one. In the thin core the bone, the fat and the cells all stay in their places, so a patch of cells in one corner can be seen.' };
    let b = T(180, 22, t.liq, { size: 14, fill: C.teal2, w: 700 }) +
      `<rect x="50" y="32" width="260" height="58" rx="8" fill="#fff" stroke="${C.mintLine}" stroke-width="2.4"/><ellipse cx="180" cy="61" rx="100" ry="22" fill="${C.roseBg}"/>`;
    [[100, 60], [122, 50], [138, 70], [158, 56], [178, 72], [196, 52], [214, 66], [236, 54], [252, 66]].forEach(([x, y], i) => {
      b += `<circle class="mc-f" style="animation-delay:${(i % 3) * 0.6}s" cx="${x}" cy="${y}" r="5.5" fill="${i % 4 === 1 ? C.red : P}" opacity=".8"/>`;
    });
    b += T(180, 108, t.l2, { size: 12.5, fill: C.muted, w: 600 }) + T(180, 144, t.core, { size: 14, fill: C.teal2, w: 700 });
    b += `<rect x="24" y="156" width="312" height="52" rx="22" fill="${C.roseBg}" stroke="${C.teal2}" stroke-width="2"/>` +
      `<path d="M44 160c14 14 6 30 16 44M150 158c-8 16 10 28 0 48" fill="none" stroke="#b8b8c4" stroke-width="9" stroke-linecap="round"/>`;
    [[84, 172], [106, 190], [126, 172], [186, 194], [206, 172], [180, 172]].forEach(([x, y]) => { b += `<circle cx="${x}" cy="${y}" r="9" fill="#fff" stroke="${C.mintLine}" stroke-width="1.5"/>`; });
    [[74, 192], [94, 188], [106, 170], [120, 194], [136, 188], [168, 184], [196, 186], [222, 190], [222, 170]].forEach(([x, y], i) => { b += `<circle cx="${x}" cy="${y}" r="4.6" fill="${i % 3 === 1 ? C.red : P}" opacity=".75"/>`; });
    b += '<g class="mc-p">';
    [[268, 172], [280, 168], [292, 174], [272, 184], [284, 181], [296, 186], [278, 194], [290, 197]].forEach(([x, y]) => { b += `<circle cx="${x}" cy="${y}" r="6" fill="${C.amber}"/>`; });
    b += '</g>';
    b += `<path d="M52 208v12M126 184v36M283 202v18" stroke="${C.muted}" stroke-width="1.2"/>` +
      T(48, 235, t.bone, { size: 12.5, fill: C.muted, w: 600 }) + T(136, 235, t.space, { size: 12.5, fill: C.muted, w: 600 }) + T(277, 235, t.patch, { size: 12.5, fill: C.muted, w: 600 });
    return {
      cap: t.cap,
      svg: svg('mc', 360, 246, t.cap,
        '.mc-f{animation:mcf 4s ease-in-out infinite}@keyframes mcf{0%,100%{transform:translate(0,0)}50%{transform:translate(4px,-4px)}}' +
        '.mc-p{animation:mcp 3s ease-in-out infinite}@keyframes mcp{0%,100%{opacity:1}50%{opacity:.55}}' +
        '@media (prefers-reduced-motion:reduce){.mc-f,.mc-p{animation:none}}',
        b),
    };
  },
  // Blood cancers, MDS: the marrow as a box of young cells on the left, a blood vessel on the right. Young cells move
  // towards the blood; most fade before they get there, so the blood side stays thin. No faces, no numbers.
  'mds-marrow'(l) {
    const P = '#7A5AD1';
    const t = l === 'bn'
      ? { m: 'অস্থিমজ্জা', b: 'রক্ত', y: 'কচি কণিকা', few: 'সুস্থ কণিকা কম',
          cap: 'এমডিএস-এ মজ্জার কচি কণিকাগুলো সুস্থ কণিকা হয়ে বড় হয় না, তাই রক্তে সুস্থ লোহিত কণিকা, শ্বেত কণিকা বা প্লেটলেট কম পড়ে।' }
      : { m: 'bone marrow', b: 'blood', y: 'young cells', few: 'few healthy cells',
          cap: 'In MDS, young cells in the marrow do not grow up into healthy cells, so the blood is short of healthy red cells, white cells or platelets.' };
    let body = `<rect x="14" y="40" width="160" height="150" rx="18" fill="${C.mint}" stroke="${C.teal2}" stroke-width="2"/>` +
      `<rect x="232" y="40" width="114" height="150" rx="40" fill="${C.roseBg}" stroke="${C.rose}" stroke-width="2"/>`;
    body += T(94, 30, t.m, { a: 'middle', size: 12.5, fill: C.teal2, w: 700 }) + T(289, 30, t.b, { a: 'middle', size: 12.5, fill: C.rose, w: 700 });
    const ys = [70, 100, 130, 160];
    ys.forEach((y, i) => [40, 75, 110].forEach((x, j) => {
      body += `<circle cx="${x + (i % 2) * 12}" cy="${y}" r="${7 + ((i + j) % 3)}" fill="${P}" opacity="${0.45 + ((i * j) % 3) * 0.15}"/>`;
    }));
    body += T(94, 208, t.y, { a: 'middle', size: 12, fill: C.muted, w: 600 });
    [0, 1, 2, 3, 4].forEach(i => {
      body += `<circle class="md-c md-${i === 2 ? 'ok' : 'x'}" style="animation-delay:${(i * 0.9).toFixed(1)}s" cx="150" cy="${76 + i * 20}" r="6" fill="${i === 2 ? C.red : P}"/>`;
    });
    body += `<circle cx="276" cy="98" r="9" fill="${C.red}" opacity=".85"/><circle cx="304" cy="140" r="5" fill="#b9a7e8"/>`;
    body += T(289, 208, t.few, { a: 'middle', size: 12, fill: C.rose, w: 700 });
    return {
      cap: t.cap,
      svg: svg('md', 360, 222, t.cap,
        '.md-c{animation:mdx 4.5s ease-in infinite}.md-ok{animation-name:mdok}' +
        '@keyframes mdx{0%{transform:translateX(0);opacity:1}55%{transform:translateX(50px);opacity:0}100%{opacity:0}}' +
        '@keyframes mdok{0%{transform:translateX(0);opacity:1}80%{transform:translateX(120px);opacity:1}100%{transform:translateX(120px);opacity:0}}' +
        '@media (prefers-reduced-motion:reduce){.md-c{animation:none}}',
        body),
    };
  },
  // Blood cancers, MPN: two blood vessels. Above, usual blood: a few red cells flowing quickly. Below, thick blood:
  // packed red cells and platelets moving slowly, with a small clot forming at a narrowing. No faces, no numbers.
  'mpn-thick'(l) {
    const t = l === 'bn'
      ? { a: 'পাতলা রক্ত: সহজে চলে', b: 'ঘন রক্ত: ধীরে চলে', clot: 'জমাট',
          cap: 'রক্তকণিকা বেশি হলে রক্ত ঘন হয়ে ধীরে চলে, আর জমাট বাঁধার ঝুঁকি বাড়ে। চিকিৎসার লক্ষ্য রক্তকণিকা কমানো আর সেই ঝুঁকি কমানো।' }
      : { a: 'thinner blood: flows easily', b: 'thick blood: flows slowly', clot: 'clot',
          cap: 'With too many blood cells, the blood becomes thick and flows slowly, and the risk of a clot goes up. Treatment aims to bring the counts and that risk down.' };
    const vessel = (y) => `<rect x="14" y="${y}" width="332" height="44" rx="22" fill="${C.roseBg}" stroke="${C.rose}" stroke-width="2"/>`;
    let body = vessel(38) + vessel(132);
    body += T(18, 28, t.a, { a: 'start', size: 12.5, fill: C.muted, w: 700 }) + T(18, 122, t.b, { a: 'start', size: 12.5, fill: C.red, w: 700 });
    body += '<defs><clipPath id="mt2a"><rect x="16" y="40" width="328" height="40" rx="20"/></clipPath><clipPath id="mt2b"><rect x="16" y="134" width="328" height="40" rx="20"/></clipPath></defs><g clip-path="url(#mt2a)"><g class="mt-fast">';
    for (let i = 0; i < 6; i++) body += `<ellipse cx="${30 + i * 60}" cy="60" rx="9" ry="6" fill="${C.red}" opacity=".8"/>`;
    body += '</g></g><g clip-path="url(#mt2b)"><g class="mt-slow">';
    for (let i = 0; i < 26; i++) body += `<ellipse cx="${24 + i * 12 + (i % 2) * 3}" cy="${146 + (i % 3) * 8}" rx="7" ry="5" fill="${C.red}" opacity=".85"/>`;
    for (let i = 0; i < 6; i++) body += `<circle cx="${40 + i * 50}" cy="${150 + (i % 2) * 12}" r="3" fill="#b9a7e8"/>`;
    body += '</g></g>';
    body += `<g class="mt-clot"><circle cx="300" cy="154" r="11" fill="#8b1e2d"/><circle cx="292" cy="150" r="4" fill="#b9a7e8"/><circle cx="306" cy="160" r="4" fill="#b9a7e8"/></g>` +
      T(300, 196, t.clot, { a: 'middle', size: 12, fill: C.red, w: 700 });
    return {
      cap: t.cap,
      svg: svg('mt2', 360, 208, t.cap,
        '.mt-fast{animation:mtf 2.4s linear infinite}@keyframes mtf{from{transform:translateX(-60px)}to{transform:translateX(0)}}' +
        '.mt-slow{animation:mts 9s linear infinite}@keyframes mts{from{transform:translateX(-12px)}to{transform:translateX(0)}}' +
        '.mt-clot{transform-box:fill-box;transform-origin:center;animation:mtc 6s ease-in-out infinite}@keyframes mtc{0%{transform:scale(.4);opacity:.3}60%,100%{transform:scale(1);opacity:1}}' +
        '@media (prefers-reduced-motion:reduce){.mt-fast,.mt-slow,.mt-clot{animation:none}}',
        body),
    };
  },
  // Blood cancers, infection: the white cell count across one round of chemotherapy, as a line that dips into a
  // shaded "low count" window and climbs back. A dot travels the line; while it is in the window a thermometer and a
  // phone light up. No numbers, no days.
  'infection-window'(l) {
    const t = l === 'bn'
      ? { y: 'শ্বেত কণিকা', x: 'কেমোথেরাপির একটা দফা', win: 'কণিকা কম', call: 'জ্বর হলেই হাসপাতাল',
          cap: 'প্রতিটা দফার কেমোথেরাপিতে কিছু সময় শ্বেত কণিকা খুব কমে যায়, তখন সংক্রমণের ঝুঁকি সবচেয়ে বেশি। তখন জ্বর বা কাঁপুনি হলে এখনই হাসপাতালে যান।' }
      : { y: 'white cells', x: 'one round of chemotherapy', win: 'low count', call: 'fever? go now',
          cap: 'In each round of chemotherapy there are times when the white cells are very low, and the risk of infection is highest. A fever or shivering then means a hospital now.' };
    const path = 'M30 70C90 70 110 72 140 150C160 196 210 196 230 150C258 86 290 72 340 70';
    let body = `<rect x="128" y="120" width="116" height="78" rx="10" fill="${C.roseBg}" stroke="${C.rose}" stroke-dasharray="4 4"/>` +
      T(186, 136, t.win, { a: 'middle', size: 11.5, fill: C.red, w: 700 }) +
      `<path d="M30 206H346M30 206V40" stroke="${C.mintLine}" stroke-width="1.6"/>` +
      T(34, 34, t.y, { a: 'start', size: 12.5, fill: C.muted, w: 600 }) + T(342, 228, t.x, { a: 'end', size: 12, fill: C.muted, w: 600 }) +
      `<path d="${path}" fill="none" stroke="${C.teal}" stroke-width="3" stroke-linecap="round"/>` +
      `<circle r="6" fill="${C.teal2}"><animateMotion dur="7s" repeatCount="indefinite" path="${path}"/></circle>`;
    body += `<g class="iw-a"><rect x="300" y="118" width="8" height="26" rx="4" fill="#fff" stroke="${C.red}" stroke-width="2"/><circle cx="304" cy="148" r="6" fill="${C.red}"/>` +
      T(352, 176, t.call, { a: 'end', size: 12, fill: C.red, w: 700 }) + '</g>';
    return {
      cap: t.cap,
      svg: svg('iw', 360, 240, t.cap,
        '.iw-a{animation:iwa 7s linear infinite}@keyframes iwa{0%,30%{opacity:.15}38%,62%{opacity:1}70%,100%{opacity:.15}}' +
        '@media (prefers-reduced-motion:reduce){.iw-a{animation:none}}',
        body),
    };
  },
  // Anaemia, aplastic: two pieces of marrow side by side. Left, a healthy marrow packed with young cells of three kinds.
  // Right, aplastic anaemia: the same space with only a few cells, which slowly fade and return. No numbers.
  'aplastic-marrow'(l) {
    const t = l === 'bn'
      ? { a: 'সুস্থ মজ্জা', b: 'অ্যাপ্লাস্টিক অ্যানিমিয়া', a2: 'কচি কণিকায় ভরা', b2: 'কোষ খুব কম',
          cap: 'অ্যাপ্লাস্টিক অ্যানিমিয়ায় মজ্জার স্টেম সেল নষ্ট হয়ে যায়, তাই লোহিত কণিকা, শ্বেত কণিকা আর প্লেটলেট তিনটেই কম তৈরি হয়। ম্যারো পরীক্ষায় এটা দেখা যায়।' }
      : { a: 'healthy marrow', b: 'aplastic anaemia', a2: 'full of young cells', b2: 'very few cells',
          cap: 'In aplastic anaemia the stem cells in the marrow are damaged, so too few red cells, white cells and platelets are made. The marrow test shows this.' };
    const kinds = [C.red, '#7A5AD1', '#b9a7e8'];
    let body = `<rect x="14" y="40" width="156" height="150" rx="18" fill="${C.mint}" stroke="${C.teal2}" stroke-width="2"/>` +
      `<rect x="190" y="40" width="156" height="150" rx="18" fill="#fbf6ee" stroke="${C.mintLine}" stroke-width="2"/>`;
    body += T(92, 30, t.a, { a: 'middle', size: 12.5, fill: C.teal2, w: 700 }) + T(268, 30, t.b, { a: 'middle', size: 12.5, fill: C.red, w: 700 });
    for (let r = 0; r < 5; r++) for (let c = 0; c < 5; c++) {
      body += `<circle cx="${34 + c * 29 + (r % 2) * 6}" cy="${60 + r * 28}" r="7" fill="${kinds[(r + c) % 3]}" opacity=".85"/>`;
    }
    [[220, 80], [300, 120], [250, 160]].forEach(([x, y], i) => {
      body += `<circle class="ap-c" style="animation-delay:${i * 1.2}s" cx="${x}" cy="${y}" r="7" fill="${kinds[i]}"/>`;
    });
    body += T(92, 208, t.a2, { a: 'middle', size: 12, fill: C.muted, w: 600 }) + T(268, 208, t.b2, { a: 'middle', size: 12, fill: C.muted, w: 600 });
    return {
      cap: t.cap,
      svg: svg('ap', 360, 220, t.cap,
        '.ap-c{animation:apc 4s ease-in-out infinite}@keyframes apc{0%,100%{opacity:.9}50%{opacity:.2}}' +
        '@media (prefers-reduced-motion:reduce){.ap-c{animation:none}}',
        body),
    };
  },
  // Haemophilia: two small cuts side by side. Left, clotting factor is there: threads cross the cut and the drops stop.
  // Right, the factor is missing: no threads form and drops keep falling. No faces, no numbers.
  'haemophilia-clot'(l) {
    const t = l === 'bn'
      ? { a: 'ফ্যাক্টর আছে: জমাট বাঁধে', b: 'ফ্যাক্টর কম: রক্ত পড়তেই থাকে',
          cap: 'জমাট বাঁধার ফ্যাক্টর থাকলে কাটা জায়গায় সুতোর মতো জাল তৈরি হয়ে রক্ত থামে। হিমোফিলিয়ায় ফ্যাক্টর কম থাকে, তাই রক্ত পড়া অনেকক্ষণ চলে।' }
      : { a: 'factor present: a clot forms', b: 'factor missing: bleeding goes on',
          cap: 'With clotting factor, threads form across a cut and the bleeding stops. In haemophilia the factor is low, so bleeding goes on for longer.' };
    const skin = (x) => `<rect x="${x}" y="60" width="150" height="34" rx="8" fill="#f3d9c4" stroke="#c99f84" stroke-width="1.5"/><path d="M${x + 55} 60l12 34M${x + 70} 60l12 34" stroke="${C.red}" stroke-width="3"/>`;
    let body = skin(14) + skin(196);
    body += T(89, 40, t.a, { a: 'middle', size: 12, fill: C.teal2, w: 700 }) + T(271, 40, t.b, { a: 'middle', size: 12, fill: C.red, w: 700 });
    body += '<g class="hc-net">';
    for (let i = 0; i < 5; i++) body += `<path d="M${60 + i * 6} 62L${88 - i * 4} 92" stroke="#b07a2a" stroke-width="1.6"/>`;
    body += '</g>';
    body += `<path class="hc-d1" d="M82 98c-4 6-6 9-6 12a6 6 0 0 0 12 0c0-3-2-6-6-12z" fill="${C.red}"/>`;
    [0, 1, 2].forEach(i => {
      body += `<path class="hc-d" style="animation-delay:${i * 0.8}s" d="M264 98c-4 6-6 9-6 12a6 6 0 0 0 12 0c0-3-2-6-6-12z" fill="${C.red}"/>`;
    });
    return {
      cap: t.cap,
      svg: svg('hc', 360, 190, t.cap,
        '.hc-net{animation:hcn 4s ease-in-out infinite}@keyframes hcn{0%,20%{opacity:0}50%,100%{opacity:1}}' +
        '.hc-d1{animation:hcd1 4s ease-in infinite}@keyframes hcd1{0%{transform:translateY(0);opacity:1}40%{transform:translateY(30px);opacity:0}100%{opacity:0}}' +
        '.hc-d{animation:hcd 2.4s ease-in infinite}@keyframes hcd{0%{transform:translateY(0);opacity:1}100%{transform:translateY(70px);opacity:0}}' +
        '@media (prefers-reduced-motion:reduce){.hc-net,.hc-d1,.hc-d{animation:none}}',
        body),
    };
  },
  // Antiphospholipid syndrome: top, blood flows freely; bottom, antibodies (orange Y) join in and a clot builds up in the vessel.
  'aps-sticky'(l) {
    const P = '#7A5AD1';
    const t = l === 'bn'
      ? { a: 'রক্ত সহজে বয়ে যায়', b: 'অ্যান্টিবডি থাকলে জমাট বাঁধতে পারে', cap: 'ওপরে রক্ত স্বাভাবিক ভাবে বয়ে যাচ্ছে। নিচে অ্যান্টিবডি (কমলা) প্লেটলেটের (বেগুনি) সঙ্গে জুড়ে গিয়ে জমাট তৈরি করছে, রক্তের রাস্তা সরু হয়ে যাচ্ছে।' }
      : { a: 'Blood flows freely', b: 'With the antibodies, a clot can form', cap: 'Top: blood flows as it should. Bottom: antibodies (orange) join up with platelets (purple), a clot builds, and the path for blood gets narrow.' };
    const y = (x, z, r) => `<path transform="translate(${x},${z}) rotate(${r})" d="M0 6V0M0 0l-5-6M0 0l5-6" fill="none" stroke="${C.amber}" stroke-width="2.8" stroke-linecap="round"/>`;
    const pl = (x, z) => `<ellipse cx="${x}" cy="${z}" rx="7.5" ry="5.4" fill="${P}"/>`;
    const wall = (z) => `<rect x="14" y="${z - 26}" width="332" height="52" fill="${C.vessel}"/><path d="M14 ${z - 26}h332M14 ${z + 26}h332" stroke="${C.rose}" stroke-width="5" stroke-linecap="round"/>`;
    const flow = (z, c, dy) => [0, 1, 2, 3, 4, 5].map((i) => `<g transform="translate(0,${z + dy[i % dy.length]})"><g class="${c}" style="animation-delay:-${(i * 1.1).toFixed(1)}s">${i % 3 === 2 ? pl(0, 0) : cell(7, false)}</g></g>`).join('');
    const clot = [[150, 20], [165, 21], [180, 21], [195, 21], [210, 20], [157, 11], [173, 12], [188, 12], [203, 11], [166, 2], [181, 3], [196, 2], [174, -7], [188, -7]];
    const ys = [[158, 17, 20], [187, 17, -15], [165, 7, -30], [195, 7, 25], [181, -2, 0], [150, 11, -40], [210, 11, 40]];
    return {
      cap: t.cap,
      svg: svg('ap', 360, 216, t.cap,
        '.ap-f{animation:apf 6.6s linear infinite}@keyframes apf{0%{transform:translateX(24px);opacity:0}8%,92%{opacity:1}100%{transform:translateX(336px);opacity:0}}' +
        '.ap-n{animation:apn 6.6s linear infinite}@keyframes apn{0%{transform:translate(24px,0);opacity:0}8%{opacity:1}38%{transform:translate(130px,0)}48%{transform:translate(168px,-17px)}60%{transform:translate(214px,-17px)}72%{transform:translate(250px,0)}92%{opacity:1}100%{transform:translate(336px,0);opacity:0}}' +
        '.ap-c{animation:apc 9s ease-out infinite}@keyframes apc{0%{opacity:0;transform:translate(-30px,-12px)}12%,94%{opacity:1;transform:none}100%{opacity:0;transform:none}}',
        T(14, 22, t.a, { a: 'start', size: 13, w: 700, fill: C.teal }) + wall(60) + flow(60, 'ap-f', [-12, 3, 13]) +
        T(14, 126, t.b, { a: 'start', size: 13, w: 700, fill: '#B3202C' }) + wall(164) + flow(164, 'ap-n', [-2, -6, -3]) +
        clot.map(([x, d], i) => `<g class="ap-c" style="animation-delay:${(i * 0.22).toFixed(2)}s">${pl(x, 164 + d)}</g>`).join('') +
        ys.map(([x, d, r], i) => `<g class="ap-c" style="animation-delay:${(0.4 + i * 0.4).toFixed(1)}s">${y(x, 164 + d, r)}</g>`).join('')),
    };
  },
  // M band: left, many different plasma cells make many proteins, a wide soft smudge; right, one group makes one protein, one sharp line.
  'mband-lines'(l) {
    const t = l === 'bn'
      ? { a: 'নানা রকম প্রোটিন', b: 'একই প্রোটিন, অনেকটা', c: 'চওড়া, আবছা ছোপ', d: 'সরু দাগ: M band', cap: 'বাঁ দিকে: নানা প্লাজমা সেল নানা রকম অ্যান্টিবডি বানায়, পরীক্ষায় দেখা যায় আবছা ছোপ। ডান দিকে: একটা দলের সবাই একই প্রোটিন বানায়, দেখা যায় একটা স্পষ্ট দাগ। দাগটা দেখে ক্যান্সার কি না বলা যায় না।' }
      : { a: 'Many kinds of protein', b: 'A lot of one protein', c: 'A wide, soft smudge', d: 'One sharp line: M band', cap: 'Left: different plasma cells make many kinds of antibody, which show as a soft smudge. Right: one group of cells all make the same protein, which shows as one sharp line. The line alone cannot tell you whether it is cancer.' };
    const K = ['#4C74D9', C.amber, C.teal2, '#D65C9B', '#7A5AD1', '#8A6A3A'];
    const pc = (x, y, k) => `<ellipse cx="${x}" cy="${y}" rx="13" ry="10" fill="${k}" opacity=".28"/><ellipse cx="${x}" cy="${y}" rx="13" ry="10" fill="none" stroke="${k}" stroke-width="1.8"/><circle cx="${x - 4}" cy="${y}" r="5" fill="${k}"/>`;
    const y3 = (x, y, k, d) => `<g transform="translate(${x},${y})"><g class="mb-y" style="animation-delay:-${d}s"><path d="M0 6V0M0 0l-4.500-5M0 0l4.500-5" fill="none" stroke="${k}" stroke-width="2.600" stroke-linecap="round"/></g></g>`;
    const P = [[34, 48], [78, 42], [122, 50], [50, 76], [98, 78], [140, 80]];
    const side = (ox, one) => P.map(([x, y], i) => pc(ox + x, y, one ? '#7A5AD1' : K[i])).join('') + P.map(([x, y], i) => y3(ox + x, 104, one ? '#7A5AD1' : K[i], (i * 0.7).toFixed(1))).join('');
    const strip = (x) => `<rect x="${x}" y="152" width="156" height="34" rx="6" fill="#fff" stroke="${C.mintLine}" stroke-width="1.5"/>` + [[14, 16], [44, 6], [66, 8]].map(([a, w]) => `<rect x="${x + a}" y="157" width="${w}" height="24" rx="3" fill="${C.teal}" opacity=".32"/>`).join('');
    return {
      cap: t.cap,
      svg: svg('mb', 360, 214, t.cap,
        '.mb-y{animation:mby 4.2s ease-in infinite}@keyframes mby{0%{transform:translateY(-14px);opacity:0}25%{opacity:1}100%{transform:translateY(40px);opacity:0}}' +
        '.mb-s{animation:mbs 6s ease-out infinite}@keyframes mbs{0%{opacity:.1}35%,100%{opacity:1}}',
        `<defs><linearGradient id="mbg"><stop offset="0" stop-color="${C.teal}" stop-opacity="0"/><stop offset=".5" stop-color="${C.teal}" stop-opacity=".45"/><stop offset="1" stop-color="${C.teal}" stop-opacity="0"/></linearGradient></defs>` +
        T(90, 20, t.a, { size: 13, w: 700, fill: C.teal }) + T(270, 20, t.b, { size: 13, w: 700, fill: C.teal }) +
        side(2, false) + side(182, true) + strip(12) + strip(192) +
        `<rect class="mb-s" x="92" y="157" width="68" height="24" fill="url(#mbg)"/><rect class="mb-s" x="302" y="155" width="5" height="28" rx="2" fill="#7A5AD1"/>` +
        T(90, 205, t.c, { size: 12.5, w: 600 }) + T(270, 205, t.d, { size: 12.5, w: 600 })),
    };
  },
  // ---- Food supplements and blood (Dr. Roy, 2026-12-28). Generic names only; no amounts anywhere.
  // 1: five supplies drop into the marrow and red cells come out.
  'supp-marrow'(l) {
    const t = l === 'bn'
      ? { n: ['আয়রন', 'বি১২', 'ফলিক অ্যাসিড', 'বি৬', 'কপার'], m: 'মজ্জা', cap: 'মজ্জায় রক্ত তৈরি হতে এই পাঁচটাই লাগে। যেটা কম, সেটা না দিলে অন্যগুলো বেশি দিয়ে লাভ হয় না।' }
      : { n: ['Iron', 'B12', 'Folic acid', 'B6', 'Copper'], m: 'marrow', cap: 'The marrow uses all five to make blood. If one is short, more of the others will not fill its place.' };
    const K = [C.red, '#D65C9B', C.teal2, C.amber, '#B4692F'];
    const X = [40, 106, 180, 254, 320];
    return {
      cap: t.cap,
      svg: svg('sm', 360, 226, t.cap,
        '.sm-d{animation:smd 5s ease-in infinite}@keyframes smd{0%,12%{transform:none;opacity:1}62%{transform:translateY(62px);opacity:1}72%,100%{transform:translateY(74px);opacity:0}}' +
        '.sm-r{animation:smr 5s linear infinite}@keyframes smr{0%{transform:translateX(0);opacity:0}15%,85%{opacity:1}100%{transform:translateX(250px);opacity:0}}',
        X.map((x, i) => T(x, 20, t.n[i], { size: 12.5, w: 700, fill: C.teal }) + `<g transform="translate(${x},44)"><circle class="sm-d" style="animation-delay:-${(i * 0.9).toFixed(1)}s" r="10" fill="${K[i]}"/></g>`).join('') +
        `<path d="M46 116c-20-14-38 8-22 22-16 14 2 36 22 22h268c20 14 38-8 22-22 16-14-2-36-22-22z" fill="#fff" stroke="${C.mintLine}" stroke-width="4"/><rect x="52" y="124" width="256" height="28" rx="14" fill="${C.roseBg}"/>` +
        T(180, 143, t.m, { size: 13.5, w: 700, fill: '#B3202C' }) +
        `<rect x="34" y="182" width="292" height="32" rx="16" fill="${C.vessel}"/>` +
        [0, 1, 2, 3, 4, 5].map((i) => `<g transform="translate(54,198)"><g class="sm-r" style="animation-delay:-${(i * 0.83).toFixed(2)}s">${cell(9, false)}</g></g>`).join('')),
    };
  },
  // 2: the gut wall. Balanced: both get in. A lot of zinc: copper is left outside.
  'supp-zinc'(l) {
    const t = l === 'bn'
      ? { a: 'জিঙ্ক অল্প: কপারও ঢোকে', b: 'জিঙ্ক বেশি: কপার আটকে যায়', z: 'জিঙ্ক', c: 'কপার', cap: 'অন্ত্রে অনেকটা জিঙ্ক এলে শরীর কপার কম টানে। কপার কম পড়লে মজ্জা রক্তের কণিকা কম বানায়।' }
      : { a: 'A little zinc: copper gets in', b: 'A lot of zinc: copper is shut out', z: 'zinc', c: 'copper', cap: 'When a lot of zinc reaches the gut, the body takes in less copper. Without enough copper, the marrow makes fewer blood cells.' };
    const dot = (k) => k === 'z' ? `<circle r="7" fill="${C.o2}"/>` : `<circle r="7" fill="#B4692F"/>`;
    const row = (y, items, n) => `<rect x="14" y="${y - 28}" width="150" height="56" rx="12" fill="${C.amberBg}"/><rect x="206" y="${y - 28}" width="140" height="56" rx="12" fill="${C.vessel}"/>` +
      `<path d="M185 ${y - 30}v16M185 ${y + 14}v16" stroke="${C.rose}" stroke-width="12" stroke-linecap="round"/>` +
      items.map(([k, x, dy, go], i) => `<g transform="translate(${x},${y + dy})"><g class="${go ? 'sz-g' : 'sz-n'}" style="--dx:${198 - x}px;--dy:${-dy}px;animation-delay:-${(i * 0.7).toFixed(1)}s">${dot(k)}</g></g>`).join('') +
      Array.from({ length: n }, (_, i) => `<g transform="translate(${238 + (i % 4) * 26},${y - 12 + Math.floor(i / 4) * 24})">${cell(8, false)}</g>`).join('');
    return {
      cap: t.cap,
      svg: svg('sz', 360, 236, t.cap,
        '.sz-g{animation:szg 4.2s ease-in-out infinite}@keyframes szg{0%{transform:none;opacity:1}55%{transform:translate(var(--dx),var(--dy));opacity:1}75%,100%{transform:translate(calc(var(--dx) + 26px),var(--dy));opacity:0}}' +
        '.sz-n{animation:szn 4.2s ease-in-out infinite}@keyframes szn{0%,100%{transform:none}45%{transform:translate(12px,0)}55%{transform:translate(-3px,0)}}',
        T(14, 20, t.a, { a: 'start', size: 13, w: 700, fill: C.teal }) + row(60, [['z', 36, -10, true], ['c', 62, 10, true], ['z', 92, 12, true], ['c', 116, -8, true]], 8) +
        T(14, 116, t.b, { a: 'start', size: 13, w: 700, fill: '#B3202C' }) + row(156, [['z', 100, -14, true], ['z', 128, 0, true], ['z', 104, 14, true], ['z', 78, 0, true], ['c', 32, -12, false], ['c', 50, 12, false]], 3) +
        `<circle cx="90" cy="214" r="7" fill="${C.o2}"/>` + T(102, 219, t.z, { a: 'start', size: 13, w: 600 }) + `<circle cx="206" cy="214" r="7" fill="#B4692F"/>` + T(218, 219, t.c, { a: 'start', size: 13, w: 600 })),
    };
  },
  // 3: the INR as a dial. K2 pulls it towards clots, glucosamine towards bleeding. No numbers.
  'supp-inr'(l) {
    const t = l === 'bn'
      ? { lo: 'জমাট বাঁধার ভয়', hi: 'রক্ত পড়ার ভয়', ok: 'ঠিক জায়গা', a: 'ভিটামিন কে২', b: 'গ্লুকোসামিন', cap: 'আইএনআর-এর কাঁটা মাঝখানে থাকা দরকার। কে২ তাকে নামিয়ে দিতে পারে, গ্লুকোসামিন তুলে দিতে পারে।' }
      : { lo: 'risk of a clot', hi: 'risk of bleeding', ok: 'right level', a: 'Vitamin K2', b: 'Glucosamine', cap: 'The INR needle should stay in the middle. K2 can pull it down, and glucosamine can push it up.' };
    const arc = (a1, a2, k) => { const p = (a) => `${(180 + 100 * Math.cos(a)).toFixed(1)} ${(150 - 100 * Math.sin(a)).toFixed(1)}`; return `<path d="M${p(a1)}A100 100 0 0 1 ${p(a2)}" fill="none" stroke="${k}" stroke-width="22"/>`; };
    const pi = Math.PI;
    return {
      cap: t.cap,
      svg: svg('si', 360, 222, t.cap,
        '.si-n{transform-origin:180px 150px;animation:sin 9s ease-in-out infinite}@keyframes sin{0%,14%,50%,64%,100%{transform:rotate(0)}26%,40%{transform:rotate(-58deg)}76%,90%{transform:rotate(58deg)}}' +
        '.si-a{animation:sia 9s ease-in-out infinite}@keyframes sia{0%,14%,48%,100%{opacity:.35}24%,40%{opacity:1}}.si-b{animation:sib 9s ease-in-out infinite}@keyframes sib{0%,64%,98%,100%{opacity:.35}74%,90%{opacity:1}}',
        arc(pi, pi * 0.68, '#8D74D8') + arc(pi * 0.66, pi * 0.34, C.lung) + arc(pi * 0.32, 0, C.rose) +
        T(180, 34, t.ok, { size: 13, w: 700, fill: C.teal2 }) +
        `<g class="si-n"><path d="M174 150L180 66l6 84z" fill="${C.ink}"/></g><circle cx="180" cy="150" r="11" fill="${C.ink}"/>` +
        T(72, 174, t.lo, { size: 12.5, w: 700, fill: '#5B43A8' }) + T(288, 174, t.hi, { size: 12.5, w: 700, fill: '#B3202C' }) +
        `<g class="si-a"><rect x="12" y="186" width="120" height="28" rx="14" fill="#EDE7FB"/>${T(72, 205, t.a, { size: 13, w: 600 })}</g>` +
        `<g class="si-b"><rect x="228" y="186" width="120" height="28" rx="14" fill="${C.roseBg}"/>${T(288, 205, t.b, { size: 13, w: 600 })}</g>`),
    };
  },
  // 4: blood with the usual number of red cells, and crowded, slow blood after anabolic steroids.
  'supp-thick'(l) {
    const t = l === 'bn'
      ? { a: 'স্বাভাবিক রক্ত', b: 'অ্যানাবলিক স্টেরয়েডের পর: ঘন রক্ত', cap: 'অ্যানাবলিক স্টেরয়েডে লোহিত কণিকা বেড়ে যায়। রক্ত ঘন হয়ে ধীরে চলে, জমাট বাঁধার ভয় বাড়ে।' }
      : { a: 'Normal blood', b: 'After anabolic steroids: thick blood', cap: 'Anabolic steroids raise the number of red cells. The blood gets thicker and slower, and a clot is more likely.' };
    const lane = (y, n, dur, r) => `<rect x="14" y="${y - 28}" width="332" height="56" rx="10" fill="${C.vessel}"/><path d="M20 ${y - 28}h320M20 ${y + 28}h320" stroke="${C.rose}" stroke-width="5" stroke-linecap="round"/>` +
      Array.from({ length: n }, (_, i) => `<g transform="translate(24,${y + [-15, 1, 16][i % 3]})"><g class="st-m" style="animation-duration:${dur}s;animation-delay:-${((dur / n) * i).toFixed(2)}s">${cell(r, false)}</g></g>`).join('');
    return {
      cap: t.cap,
      svg: svg('st', 360, 196, t.cap,
        '.st-m{animation:stm linear infinite}@keyframes stm{0%{transform:translateX(0);opacity:0}6%,94%{opacity:1}100%{transform:translateX(312px);opacity:0}}',
        T(14, 20, t.a, { a: 'start', size: 13, w: 700, fill: C.teal }) + lane(58, 8, 5, 8) + T(14, 114, t.b, { a: 'start', size: 13, w: 700, fill: '#B3202C' }) + lane(152, 30, 17, 8)),
    };
  },
  // 5: the same blood, two readings. With extra biotin the test's own glue is taken up and the reading moves.
  'supp-biotin'(l) {
    const t = l === 'bn'
      ? { a: 'বায়োটিন ছাড়া', b: 'বাড়তি বায়োটিন নিয়ে', ok: 'ঠিক ফল', no: 'ভুল ফল', cap: 'একই মানুষের একই রক্ত। বাড়তি বায়োটিন (কমলা) পরীক্ষার আঠার জায়গা দখল করে নেয়, তাই মেশিনের সংখ্যা সরে যায়।' }
      : { a: 'Without biotin', b: 'With extra biotin', ok: 'true result', no: 'false result', cap: 'The same blood from the same person. Extra biotin (orange) takes up the places meant for the test, so the number on the machine moves.' };
    const side = (ox, bad) => T(ox + 90, 20, bad ? t.b : t.a, { size: 13, w: 700, fill: bad ? '#B3202C' : C.teal }) +
      `<path d="M${ox + 30} 34h36v74a18 18 0 0 1-36 0z" fill="#fff" stroke="${C.muted}" stroke-width="2.4"/><path d="M${ox + 32} 58h32v50a16 16 0 0 1-32 0z" fill="${C.rose}"/>` +
      (bad ? [[40, 70], [54, 80], [42, 92], [56, 102], [46, 112]].map(([x, y], i) => `<circle class="sb-o" style="animation-delay:-${(i * 0.6).toFixed(1)}s" cx="${ox + x}" cy="${y}" r="5" fill="${C.amber}"/>`).join('') : '') +
      `<path d="M${ox + 76} 80h14m-6-6l6 6-6 6" fill="none" stroke="${C.muted}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>` +
      `<rect x="${ox + 98}" y="44" width="68" height="74" rx="10" fill="${bad ? C.roseBg : C.mint}" stroke="${bad ? C.rose : C.mintLine}" stroke-width="2"/><path d="M${ox + 108} 98h48" stroke="${C.muted}" stroke-width="3" stroke-linecap="round"/><path d="M${ox + 124} 92v12h16v-12" fill="none" stroke="${C.teal2}" stroke-width="2.4"/>` +
      `<g class="${bad ? 'sb-x' : ''}"><path d="M${ox + 132} 94l-7-14h14z" fill="${bad ? C.red : C.teal2}"/></g>` +
      T(ox + 132, 138, bad ? t.no : t.ok, { size: 13, w: 700, fill: bad ? '#B3202C' : C.teal2 });
    return {
      cap: t.cap,
      svg: svg('sb', 360, 152, t.cap,
        '.sb-o{animation:sbo 3s ease-in-out infinite}@keyframes sbo{0%,100%{transform:none}50%{transform:translateY(-6px)}}.sb-x{animation:sbx 6s ease-in-out infinite}@keyframes sbx{0%,10%{transform:none}35%,60%{transform:translateX(21px)}85%{transform:translateX(-21px)}100%{transform:none}}',
        side(0, false) + `<path d="M180 30v106" stroke="${C.mintLine}" stroke-width="2" stroke-dasharray="4 5"/>` + side(180, true)),
    };
  },
  // 6: platelets plug a cut; when they are less sticky, some drift off and it takes longer.
  'supp-platelets'(l) {
    const P = '#7A5AD1';
    const t = l === 'bn'
      ? { a: 'প্লেটলেট গায়ে গায়ে লেগে থাকে', b: 'কম আঠালো হলে সময় লাগে', cap: 'প্লেটলেট (বেগুনি) কাটা জায়গা বোজায়। কিছু সাপ্লিমেন্টে ওরা একটু কম আঠালো হতে পারে, রক্ত পাতলা করার ওষুধ খেলে সেটা বোঝা যায় বেশি।' }
      : { a: 'Platelets stick together', b: 'Less sticky, so it takes longer', cap: 'Platelets (purple) plug a cut. Some supplements may make them a little less sticky, which shows more if you already take a blood thinner.' };
    const p = (x, y, c, d) => `<g transform="translate(${x},${y})"><ellipse class="${c}" style="animation-delay:-${d}s" rx="9" ry="6" fill="${P}"/></g>`;
    const lane = (y) => `<rect x="14" y="${y - 26}" width="332" height="50" fill="${C.vessel}"/><path d="M14 ${y - 26}h332M14 ${y + 24}h132M214 ${y + 24}h132" stroke="${C.rose}" stroke-width="5" stroke-linecap="round"/>` +
      [34, 84, 268, 318].map((x, i) => `<g transform="translate(${x},${y - 6 + (i % 2) * 10})">${cell(7, false)}</g>`).join('');
    const S = [[156, 20], [173, 22], [190, 22], [205, 19], [165, 10], [182, 11], [198, 9]];
    return {
      cap: t.cap,
      svg: svg('sp', 360, 202, t.cap,
        '.sp-s{animation:sps 4s ease-in-out infinite}@keyframes sps{0%,100%{transform:none}50%{transform:translateY(-1.5px)}}.sp-f{animation:spf 5s ease-in infinite}@keyframes spf{0%{transform:none;opacity:1}30%{transform:translate(4px,-6px)}100%{transform:translate(120px,-22px);opacity:0}}.sp-d{animation:spd 2.8s ease-in infinite}@keyframes spd{0%{transform:none;opacity:0}20%{opacity:1}100%{transform:translateY(24px);opacity:0}}',
        T(14, 20, t.a, { a: 'start', size: 13, w: 700, fill: C.teal }) + lane(56) + S.map(([x, d], i) => p(x, 56 + d, 'sp-s', i * 0.4)).join('') +
        T(14, 112, t.b, { a: 'start', size: 13, w: 700, fill: '#B3202C' }) + lane(148) + S.slice(0, 2).map(([x, d], i) => p(x, 148 + d, 'sp-s', i * 0.4)).join('') +
        [[190, 20, 0], [180, 8, 1.7], [200, 10, 3.3]].map(([x, d, z]) => p(x, 148 + d, 'sp-f', z)).join('') +
        [0, 1].map((i) => `<g transform="translate(${190 + i * 14},174)"><g class="sp-d" style="animation-delay:-${i * 1.4}s">${cell(5.5, false)}</g></g>`).join('')),
    };
  },
  // 7: iron from a meal, with and without tea.
  'supp-tea'(l) {
    const t = l === 'bn'
      ? { a: 'চা ছাড়া খাবার', b: 'চায়ের সঙ্গে খাবার', g: 'অন্ত্র', bl: 'রক্ত', cap: 'চায়ের উপাদান (খয়েরি) খাবারের আয়রনকে (লাল) আটকে রাখে, তাই রক্তে কম পৌঁছায়। আয়রন কম থাকলে চা খান দুটো খাবারের মাঝে।' }
      : { a: 'A meal without tea', b: 'A meal with tea', g: 'gut', bl: 'blood', cap: 'Substances in tea (brown) hold on to the iron in food (red), so less of it reaches the blood. If your iron is low, drink tea between meals.' };
    const fe = `<circle r="7" fill="${C.red}"/>`;
    const row = (y, tea) => `<rect x="14" y="${y - 28}" width="166" height="56" rx="12" fill="${C.amberBg}"/><rect x="190" y="${y - 28}" width="156" height="56" rx="12" fill="${C.vessel}"/><path d="M185 ${y - 28}v56" stroke="${C.rose}" stroke-width="7" stroke-dasharray="9 7"/>` +
      [[38, -12], [70, 10], [104, -10], [136, 12]].map(([x, d], i) => `<g transform="translate(${x},${y + d})"><g class="${!tea || i === 3 ? 'te-g' : 'te-n'}" style="--dx:${(tea ? 110 : 90) + (3 - i) * 32 + 20}px;animation-delay:-${(i * 1.1).toFixed(1)}s">${fe}${tea && i !== 3 ? `<path d="M-11 2a11 11 0 0 1 11-13M11-2a11 11 0 0 1-11 13" fill="none" stroke="#8A5A2B" stroke-width="5" stroke-linecap="round"/>` : ''}</g></g>`).join('');
    return {
      cap: t.cap,
      svg: svg('te', 360, 214, t.cap,
        '.te-g{animation:teg 5s ease-in-out infinite}@keyframes teg{0%,10%{transform:none;opacity:1}70%{transform:translateX(var(--dx));opacity:1}90%,100%{transform:translateX(var(--dx));opacity:0}}.te-n{animation:ten 5s ease-in-out infinite}@keyframes ten{0%,100%{transform:none}50%{transform:translate(5px,-3px)}}',
        T(14, 20, t.a, { a: 'start', size: 13, w: 700, fill: C.teal }) + row(60, false) + T(14, 114, t.b, { a: 'start', size: 13, w: 700, fill: '#B3202C' }) + row(154, true) +
        T(97, 204, t.g, { size: 13, w: 600, fill: C.muted }) + T(268, 204, t.bl, { size: 13, w: 600, fill: C.muted })),
    };
  },
  // 9: dengue. The trials counted platelets; the water leaking out of the vessel is where the danger is.
  'supp-leak'(l) {
    const t = l === 'bn'
      ? { a: 'গোনা হয়েছে: প্লেটলেট', b: 'দেখা হয়নি: চুঁইয়ে বেরোনো জলীয় অংশ', v: 'রক্তনালী', cap: 'গবেষণাগুলোয় প্লেটলেট (বেগুনি) গোনা হয়েছিল। ডেঙ্গুর বড় বিপদ আসে রক্তনালী থেকে রক্তের জলীয় অংশ (নীল) বেরিয়ে গেলে, সেটা দেখা হয়নি। ছবিতে কোনো আসল মাপ নেই।' }
      : { a: 'Counted: platelets', b: 'Not studied: the watery part leaking out', v: 'blood vessel', cap: 'The trials counted platelets (purple). The main danger in dengue comes when the watery part of the blood (blue) leaks out of the vessel, and that was not studied. The drawing has no real measurements.' };
    const gaps = [70, 150, 230, 310];
    let wall = '', x0 = 14;
    gaps.forEach((g) => { wall += `M${x0} 104H${g - 9}`; x0 = g + 9; });
    wall += `M${x0} 104H346`;
    return {
      cap: t.cap,
      svg: svg('lk', 360, 194, t.cap,
        '.lk-p{animation:lkp 9s linear infinite}@keyframes lkp{0%{transform:translateX(0);opacity:0}8%,90%{opacity:1}100%{transform:translateX(296px);opacity:0}}.lk-w{animation:lkw 3.2s ease-in infinite}@keyframes lkw{0%{transform:translateY(-22px);opacity:0}25%{opacity:1}80%{opacity:1}100%{transform:translateY(44px);opacity:0}}',
        T(14, 22, t.a, { a: 'start', size: 14, w: 700, fill: '#5E3FB8' }) +
        `<rect x="14" y="40" width="332" height="64" fill="${C.vessel}"/><path d="M14 40H346" stroke="${C.rose}" stroke-width="7" stroke-linecap="round"/><path d="${wall}" stroke="${C.rose}" stroke-width="7" stroke-linecap="round" fill="none"/>` +
        T(346, 22, t.v, { a: 'end', size: 12.5, w: 600, fill: C.muted }) +
        [58, 76, 68, 84, 62, 80].map((y, i) => `<g transform="translate(34,${y})"><g class="lk-p" style="animation-delay:-${(i * 1.5).toFixed(1)}s"><ellipse rx="10" ry="6.500" fill="#7A5AD1"/></g></g>`).join('') +
        gaps.map((g, i) => `<g transform="translate(${g},112)"><g class="lk-w" style="animation-delay:-${(i * 0.8).toFixed(1)}s"><path d="M0-9c5 7 7 10 7 13a7 7 0 0 1-14 0c0-3 2-6 7-13z" fill="${C.o2}"/></g></g>`).join('') +
        T(14, 186, t.b, { a: 'start', size: 14, w: 700, fill: '#2F55B5' })),
    };
  },
  // 10: the liver makes the clotting proteins; a badly hurt liver sends out few.
  'supp-livclot'(l) {
    const t = l === 'bn'
      ? { a: 'সুস্থ লিভার', b: 'খুব ক্ষতি হওয়া লিভার', p: 'অনেক প্রোটিন', q: 'প্রোটিন কম', cap: 'রক্ত জমাট বাঁধার বেশিরভাগ প্রোটিন (সবুজ) তৈরি হয় লিভারে। লিভারের খুব ক্ষতি হলে রক্তে আসে কম, তখন সহজে রক্ত পড়ে। ছবিতে কোনো আসল মাপ নেই।' }
      : { a: 'Healthy liver', b: 'Badly hurt liver', p: 'plenty of proteins', q: 'few proteins', cap: 'The liver makes most of the proteins that help blood clot (green). A badly hurt liver sends out few, and a person bleeds easily. The drawing has no real measurements.' };
    const side = (ox, hurt) => T(ox + 90, 20, hurt ? t.b : t.a, { size: 13, w: 700, fill: hurt ? '#B3202C' : C.teal }) +
      `<path d="M${ox + 38} 62c4-26 56-32 96-21 9 3 7 18-7 28-16 13-38 15-52 26-13 10-39-4-37-33z" fill="${hurt ? '#C9A06A' : '#A9553F'}"/>` +
      (hurt ? [[62, 60], [88, 52], [76, 78], [108, 58]].map(([x, y]) => `<circle cx="${ox + x}" cy="${y}" r="5" fill="#8A5A2B" opacity=".55"/>`).join('') : '') +
      `<rect x="${ox + 14}" y="124" width="152" height="38" rx="19" fill="${C.vessel}"/>` +
      (hurt ? [[60, 0], [120, 1.6]] : [[34, 0], [56, 0.5], [78, 1], [100, 1.5], [122, 2], [146, 2.5]]).map(([x, d], i) => `<g transform="translate(${ox + x},${i % 2 ? 150 : 138})"><g class="lc-p" style="animation-delay:-${d}s"><rect x="-6" y="-6" width="12" height="12" rx="3.500" fill="#2E9E6B"/></g></g>`).join('') +
      T(ox + 90, 182, hurt ? t.q : t.p, { size: 13, w: 600 });
    return {
      cap: t.cap,
      svg: svg('lc', 360, 194, t.cap,
        '.lc-p{animation:lcp 3s ease-in-out infinite}@keyframes lcp{0%{transform:translateY(-50px);opacity:0}30%{opacity:1}55%,90%{transform:none;opacity:1}100%{transform:none;opacity:0}}',
        side(0, false) + `<path d="M180 30v150" stroke="${C.mintLine}" stroke-width="2" stroke-dasharray="4 5"/>` + side(180, true)),
    };
  },
  // 11: iron goes into hemoglobin and a red cell is made; lead stands in the way.
  'supp-lead'(l) {
    const t = l === 'bn'
      ? { a: 'সীসা নেই', b: 'সীসা আছে', fe: 'আয়রন', h: 'হিমোগ্লোবিন তৈরি', r: 'লোহিত কণিকা', cap: 'আয়রন (খয়েরি) হিমোগ্লোবিন তৈরিতে লাগে। সীসা (ধূসর) পথ আটকে দেয়, তাই লোহিত কণিকা হয় কম আর ফ্যাকাশে। ছবিতে কোনো আসল মাপ নেই।' }
      : { a: 'No lead', b: 'With lead', fe: 'iron', h: 'making hemoglobin', r: 'red cells', cap: 'Iron (brown) is needed to make hemoglobin. Lead (grey) stands in the way, so the red cells are fewer and paler. The drawing has no real measurements.' };
    const row = (y, lead) => `<rect x="14" y="${y - 28}" width="332" height="56" rx="14" fill="${lead ? C.roseBg : C.mint}"/>` +
      `<rect x="136" y="${y - 22}" width="72" height="44" rx="10" fill="#fff" stroke="${C.teal2}" stroke-width="2"/><g transform="translate(172,${y})"><g class="${lead ? '' : 'ld-s'}"><path d="M0-13l4 5 7-1 0 7 5 4-5 5 1 7-7 0-5 5-5-5-7 0 1-7-5-5 5-4 0-7 7 1z" transform="translate(0,-1)" fill="${lead ? C.muted : C.teal2}"/><circle r="4.500" fill="#fff"/></g></g>` +
      [0, 1, 2].map((i) => `<g transform="translate(34,${y + [-10, 8, -2][i]})"><g class="${lead ? 'ld-n' : 'ld-g'}" style="animation-delay:-${(i * 1.4).toFixed(1)}s${lead ? `;--h:${i * 24}px` : ''}"><circle r="7" fill="#8A5A2B"/></g></g>`).join('') +
      (lead ? `<path d="M112 ${y - 21}h18v42h-18z" fill="#6E7B82" stroke="#4B565C" stroke-width="2"/>` : '') +
      (lead ? [[262, -4]] : [[236, -8], [272, 9], [308, -7]]).map(([x, d], i) => `<g transform="translate(${x},${y + d})"><g class="ld-c" style="animation-delay:-${(i * 1.4).toFixed(1)}s">${lead ? `<circle r="11" fill="${C.rose}"/><circle r="5" fill="#fff" opacity=".7"/>` : cell(12, false)}</g></g>`).join('');
    return {
      cap: t.cap,
      svg: svg('ld', 360, 222, t.cap,
        '.ld-g{animation:ldg 4.2s ease-in-out infinite}@keyframes ldg{0%{transform:none;opacity:0}15%{opacity:1}80%{transform:translateX(96px);opacity:1}100%{transform:translateX(104px);opacity:0}}.ld-n{animation:ldn 3s ease-in-out infinite}@keyframes ldn{0%,100%{transform:translateX(var(--h))}50%{transform:translateX(calc(var(--h) + 6px))}}.ld-s{animation:lds 6s linear infinite}@keyframes lds{to{transform:rotate(360deg)}}.ld-c{animation:ldc 4.2s ease-in-out infinite}@keyframes ldc{0%,100%{opacity:.55;transform:translateX(-5px)}50%{opacity:1;transform:none}}',
        T(14, 18, t.a, { a: 'start', size: 13.5, w: 700, fill: C.teal }) + row(56, false) + T(14, 112, t.b, { a: 'start', size: 13.5, w: 700, fill: '#B3202C' }) + row(150, true) +
        T(58, 204, t.fe, { size: 13, w: 600, fill: C.muted }) + T(172, 204, t.h, { size: 13, w: 600, fill: C.muted }) + T(292, 204, t.r, { size: 13, w: 600, fill: C.muted })),
    };
  },
  // 8: the liver clears a medicine; with St John's wort it works faster and less medicine is left.
  'supp-liver'(l) {
    const t = l === 'bn'
      ? { a: 'শুধু ওষুধ', b: 'সঙ্গে সেন্ট জন্স ওয়ার্ট', lv: 'লিভার', m: 'রক্তে ওষুধ', cap: 'সেন্ট জন্স ওয়ার্টে লিভার তাড়াতাড়ি কাজ করে, তাই রক্তে ওষুধ থাকে কম। ছবিতে কোনো আসল মাপ নেই।' }
      : { a: 'Medicine alone', b: 'With St John\'s wort', lv: 'liver', m: 'medicine in blood', cap: 'St John\'s wort makes the liver work faster, so less medicine stays in the blood. The drawing has no real measurements.' };
    const pill = `<rect x="-8" y="-4.500" width="16" height="9" rx="4.500" fill="${C.amber}"/><rect x="-8" y="-4.500" width="8" height="9" rx="4" fill="#fff" opacity=".65"/>`;
    const side = (ox, fast) => T(ox + 90, 20, fast ? t.b : t.a, { size: 13, w: 700, fill: fast ? '#B3202C' : C.teal }) +
      `<path d="M${ox + 18} 66c4-24 50-30 84-20 8 3 6 16-6 26-14 12-34 14-46 24-12 9-34-4-32-30z" fill="#A9553F"/>` + T(ox + 56, 74, t.lv, { size: 13, w: 700, fill: '#fff' }) +
      Array.from({ length: fast ? 5 : 2 }, (_, i) => `<g transform="translate(${ox + 38 + i * 9},104)"><g class="sl-p" style="animation-duration:${fast ? 2.2 : 5}s;animation-delay:-${(i * (fast ? 0.44 : 2.5)).toFixed(2)}s">${pill}</g></g>`).join('') +
      `<rect x="${ox + 122}" y="38" width="34" height="112" rx="8" fill="#fff" stroke="${C.muted}" stroke-width="2"/><rect class="${fast ? 'sl-b' : ''}" x="${ox + 125}" y="${fast ? 104 : 58}" width="28" height="${fast ? 43 : 89}" rx="5" fill="${C.amber}"/>` +
      T(ox + 112, 172, t.m, { size: 12.5, w: 600 });
    return {
      cap: t.cap,
      svg: svg('sl', 360, 184, t.cap,
        '.sl-p{animation:slp linear infinite}@keyframes slp{0%{transform:none;opacity:0}20%{opacity:1}100%{transform:translateY(46px);opacity:0}}.sl-b{transform-box:fill-box;transform-origin:50% 100%;animation:slb 6s ease-in-out infinite}@keyframes slb{0%,8%{transform:scaleY(2.05)}45%,100%{transform:none}}',
        side(0, false) + `<path d="M180 30v126" stroke="${C.mintLine}" stroke-width="2" stroke-dasharray="4 5"/>` + side(180, true)),
    };
  },
  // Von Willebrand: a small vessel with a gap in its wall. Top: strands of the sticky protein hold the platelets over the gap.
  // Bottom: too few strands, so the platelets slide past and red cells slip out. No numbers.
  'vwd-glue'(l) {
    const P = '#7A5AD1';
    const t = l === 'bn'
      ? { a: 'আঠা আছে: তাপ্পি টিকে থাকে', b: 'আঠা কম: তাপ্পি টেকে না', cap: 'ওপরে: ভন উইলিব্র্যান্ড ফ্যাক্টর (সবুজ সুতো) আঠার মতো প্লেটলেটকে (বেগুনি) কাটা জায়গায় ধরে রাখে, রক্ত পড়া থামে। নিচে: এই প্রোটিন কম থাকলে প্লেটলেট সরে যায়, রক্ত অনেকক্ষণ পড়ে।' }
      : { a: 'Enough glue: the patch holds', b: 'Too little glue: it slips away', cap: 'Top: von Willebrand factor (green strands) works like glue and holds the platelets (purple) over a cut, so the bleeding stops. Bottom: with too little of it, the platelets slip past and the bleeding goes on for longer.' };
    const plt = (x, y, c = '', d = 0) => `<g transform="translate(${x},${y})"><ellipse${c ? ` class="${c}" style="animation-delay:-${d}s"` : ''} rx="8" ry="5.6" fill="${P}"/></g>`;
    const lane = (y, ok) => T(14, y - 40, ok ? t.a : t.b, { a: 'start', size: 13, w: 700, fill: ok ? C.teal : '#B3202C' }) +
      `<rect x="14" y="${y - 26}" width="332" height="50" fill="${C.vessel}"/><path d="M14 ${y - 26}h332M14 ${y + 24}h136M210 ${y + 24}h136" stroke="${C.rose}" stroke-width="5" stroke-linecap="round"/>` +
      [30, 78, 126, 236, 284, 326].map((x, i) => `<g transform="translate(${x},${y - 10 + (i % 2) * 12})">${cell(7, false)}</g>`).join('') +
      (ok
        ? `<g class="vg-s"><path d="M152 ${y + 22}q8-10 16 0t16 0t16 0t10 0M154 ${y + 14}q8-10 16 0t16 0t16 0" fill="none" stroke="${C.teal2}" stroke-width="2.6" stroke-linecap="round"/></g>` +
          [[158, 17], [174, 19], [190, 17], [204, 19], [166, 7], [183, 8], [198, 7]].map(([x, d], i) => `<g class="vg-p" style="animation-delay:${(i * 0.35).toFixed(2)}s">${plt(x, y + d)}</g>`).join('')
        : `<path d="M152 ${y + 22}q8-10 16 0" fill="none" stroke="${C.teal2}" stroke-width="2.6" stroke-linecap="round"/>` + plt(162, y + 14) +
          [0, 1, 2].map((i) => plt(176, y + 8, 'vg-f', i * 1.4)).join('') +
          [0, 1, 2].map((i) => `<g transform="translate(${180 + (i - 1) * 9},${y + 26})"><g class="vg-d" style="animation-delay:-${(i * 0.9).toFixed(1)}s">${cell(5.5, false)}</g></g>`).join(''));
    return {
      cap: t.cap,
      svg: svg('vg', 360, 222, t.cap,
        '.vg-p{animation:vgp 7s ease-out infinite}@keyframes vgp{0%{opacity:0;transform:translate(-40px,-14px)}14%,92%{opacity:1;transform:none}100%{opacity:0;transform:none}}' +
        '.vg-f{animation:vgf 4.2s linear infinite}@keyframes vgf{0%{transform:translateX(-120px);opacity:0}15%,80%{opacity:1}100%{transform:translateX(130px);opacity:0}}' +
        '.vg-d{animation:vgd 2.7s ease-in infinite}@keyframes vgd{0%{transform:none;opacity:0}20%{opacity:1}100%{transform:translateY(24px);opacity:0}}',
        lane(62, true) + lane(166, false)),
    };
  },
  // Clots: a simple outline of a leg and the lungs joined by a vein. A small clot sits in the calf; a piece breaks off and
  // travels up the vein to the lungs, where a red mark lights up. No faces, no numbers.
  'clot-travel'(l) {
    const t = l === 'bn'
      ? { dvt: 'পায়ে জমাট (ডিভিটি)', pe: 'ফুসফুসে পৌঁছলে (পিই)',
          cap: 'পায়ের গভীরের শিরায় জমাট বাঁধে (ডিভিটি)। তার একটা টুকরো শিরা দিয়ে ফুসফুসে চলে গেলে হয় পালমোনারি এমবোলিজম, যাতে সঙ্গে সঙ্গে হাসপাতাল দরকার।' }
      : { dvt: 'clot in the leg (DVT)', pe: 'reaches the lungs (PE)',
          cap: 'A clot forms in a deep vein of the leg (DVT). If a piece travels up the vein to the lungs, it becomes a pulmonary embolism, which needs a hospital at once.' };
    let body = `<path d="M120 60c-30 0-44 20-44 52s10 50 30 50c14 0 18-12 18-30V72c0-8-2-12-4-12z" fill="${C.mint}" stroke="${C.teal2}" stroke-width="2"/>` +
      `<path d="M140 60c30 0 44 20 44 52s-10 50-30 50c-14 0-18-12-18-30V72c0-8 2-12 4-12z" fill="${C.mint}" stroke="${C.teal2}" stroke-width="2"/>` +
      `<g class="ct-hit"><circle cx="160" cy="112" r="9" fill="${C.red}" opacity=".85"/></g>`;
    body += `<path d="M252 196c-6 30-8 60-6 90" stroke="#f3d9c4" stroke-width="34" stroke-linecap="round" fill="none"/>` +
      `<path d="M252 300V196C252 150 232 120 196 112" stroke="${C.rose}" stroke-width="5" fill="none"/>` +
      `<ellipse cx="252" cy="262" rx="7" ry="12" fill="#8b1e2d"/>`;
    body += `<circle r="5" fill="#8b1e2d"><animateMotion dur="4s" repeatCount="indefinite" path="M252 250V196C252 150 232 120 166 112"/></circle>`;
    body += T(226, 266, t.dvt, { a: 'end', size: 12, fill: C.red, w: 700 }) + T(130, 186, t.pe, { a: 'middle', size: 12, fill: C.red, w: 700 });
    return {
      cap: t.cap,
      svg: svg('ct', 360, 320, t.cap,
        '.ct-hit{animation:cth 4s linear infinite}@keyframes cth{0%,80%{opacity:.15}90%,100%{opacity:1}}' +
        '@media (prefers-reduced-motion:reduce){.ct-hit{animation:none}}',
        body),
    };
  },
  // Sickle cell: two small blood vessels side by side. In the top one, round soft red cells flow through. In the
  // bottom one, stiff curved sickle cells pile up at a narrow point and the flow stops. No faces, no numbers.
  'sickle-block'(l) {
    const t = l === 'bn'
      ? { ok: 'গোল নরম কণিকা সহজে চলে', bad: 'কাস্তের মতো শক্ত কণিকা আটকে যায়',
          cap: 'সাধারণত লোহিত কণিকা গোল আর নরম, সরু রক্তনালি দিয়ে সহজে চলে যায়। সিকল সেল ডিজিজে কণিকা শক্ত হয়ে বেঁকে যায়, সরু জায়গায় আটকে রক্ত চলাচল বন্ধ করে, তাতে ব্যথা হয়।' }
      : { ok: 'round, soft cells flow through', bad: 'stiff sickle cells get stuck',
          cap: 'Red blood cells are usually round and soft, and slip through narrow vessels. In sickle cell disease they become stiff and curved, get stuck at narrow points and block the blood flow, which causes pain.' };
    const vessel = y => `<path d="M20 ${y - 22}H200C240 ${y - 22} 260 ${y - 10} 290 ${y - 10}H340M20 ${y + 22}H200C240 ${y + 22} 260 ${y + 10} 290 ${y + 10}H340" stroke="${C.rose}" stroke-width="4" fill="none"/>` +
      `<path d="M20 ${y - 20}H200C240 ${y - 20} 260 ${y - 8} 290 ${y - 8}H340V${y + 8}H290C260 ${y + 8} 240 ${y + 20} 200 ${y + 20}H20z" fill="${C.roseBg}"/>`;
    let body = vessel(60) + vessel(170);
    body += '<g class="sb-flow">' + [40, 100, 160, 220, 280, 340, 400].map(x =>
      `<ellipse cx="${x}" cy="60" rx="11" ry="9" fill="${C.red}" opacity=".85"/>`).join('') + '</g>';
    const sickle = (x, y, r) => `<path transform="translate(${x} ${y}) rotate(${r})" d="M-14 4C-8 -10 8 -10 14 4C8 -3 -8 -3 -14 4z" fill="#8b1e2d"/>`;
    body += sickle(250, 168, 10) + sickle(236, 174, -20) + sickle(222, 165, 25) + sickle(206, 176, -5) + sickle(190, 166, 15) + sickle(172, 174, -25) +
      `<ellipse cx="140" cy="170" rx="11" ry="9" fill="${C.red}" opacity=".6"/><ellipse cx="110" cy="166" rx="11" ry="9" fill="${C.red}" opacity=".6"/>` +
      `<g class="sb-pain"><circle cx="276" cy="170" r="14" fill="none" stroke="${C.amber}" stroke-width="3"/></g>`;
    body += T(20, 24, t.ok, { a: 'start', size: 12, fill: C.teal, w: 700 }) + T(20, 134, t.bad, { a: 'start', size: 12, fill: C.red, w: 700 });
    return {
      cap: t.cap,
      svg: svg('sb', 360, 210, t.cap,
        '.sb-flow{animation:sbf 4s linear infinite}@keyframes sbf{from{transform:translateX(-60px)}to{transform:translateX(0)}}' +
        '.sb-pain{animation:sbp 2s ease-in-out infinite}@keyframes sbp{0%,100%{opacity:.2}50%{opacity:1}}' +
        '@media (prefers-reduced-motion:reduce){.sb-flow,.sb-pain{animation:none}}',
        body),
    };
  },
  // Pregnancy: a simple line across the months of pregnancy with four check-up dots. A drop at each dot is a
  // haemoglobin test; a small tag near the start is the carrier test; a band from the fourth month is iron tablets.
  'pregnancy-checks'(l) {
    const t = l === 'bn'
      ? { hb: 'প্রতিটা চেকআপে হিমোগ্লোবিন পরীক্ষা', carrier: 'শুরুতেই বাহক পরীক্ষা', iron: 'দ্বিতীয় তিন মাস থেকে আয়রন-ফলিক অ্যাসিড', start: 'শুরু', birth: 'প্রসব',
          cap: 'অ্যানিমিয়া মুক্ত ভারত কর্মসূচিতে গর্ভাবস্থার প্রতিটা চেকআপে, অন্তত চারবার, হিমোগ্লোবিন পরীক্ষা হয়। বাহক পরীক্ষা শুরুতেই করানো ভালো, আর দ্বিতীয় তিন মাস থেকে আয়রন-ফলিক অ্যাসিড ট্যাবলেট দেওয়া হয়।' }
      : { hb: 'haemoglobin test at every check-up', carrier: 'carrier test early', iron: 'iron and folic acid from the second three months', start: 'start', birth: 'birth',
          cap: 'Under the Anemia Mukt Bharat programme, haemoglobin is tested at every pregnancy check-up, at least four times. The carrier test is best done early, and iron and folic acid tablets are given from the second three months.' };
    const drop = x => `<path d="M${x} 64c-6 9-9 13-9 17a9 9 0 0 0 18 0c0-4-3-8-9-17z" fill="${C.red}" opacity=".85"/>`;
    let body = `<path d="M30 110H330" stroke="${C.teal2}" stroke-width="4" stroke-linecap="round"/>` +
      `<rect x="120" y="128" width="210" height="14" rx="7" fill="${C.mint}" stroke="${C.mintLine}" stroke-width="1.5"/>` +
      `<rect x="38" y="132" width="40" height="30" rx="6" fill="${C.amberBg}" stroke="${C.amber}" stroke-width="1.5"/>`;
    body += [70, 160, 240, 300].map((x, i) => `<g class="pc-d pc-d${i}">${drop(x)}<circle cx="${x}" cy="110" r="7" fill="#fff" stroke="${C.teal}" stroke-width="3"/></g>`).join('');
    body += T(30, 30, t.hb, { a: 'start', size: 12.5, fill: C.red, w: 700 }) +
      T(30, 182, t.carrier, { a: 'start', size: 12.5, fill: C.amber, w: 700 }) +
      T(330, 160, t.iron, { a: 'end', size: 12.5, fill: C.teal, w: 700 }) +
      T(30, 100, t.start, { a: 'start', size: 12.5, fill: C.muted }) + T(330, 100, t.birth, { a: 'end', size: 12.5, fill: C.muted });
    return {
      cap: t.cap,
      svg: svg('pc', 360, 200, t.cap,
        '.pc-d{animation:pcd 6s ease-in-out infinite;opacity:.25}.pc-d1{animation-delay:1.5s}.pc-d2{animation-delay:3s}.pc-d3{animation-delay:4.5s}' +
        '@keyframes pcd{0%,10%{opacity:.25}20%,60%{opacity:1}80%,100%{opacity:.25}}' +
        '@media (prefers-reduced-motion:reduce){.pc-d{animation:none;opacity:1}}',
        body),
    };
  },
  // Transplant: four steps in a two-by-two grid, lit one after another. Collect the stem cells, conditioning,
  // the cells go in through a thin tube like a transfusion, the new marrow grows over weeks. No faces, no numbers.
  'transplant-steps'(l) {
    const t = l === 'bn'
      ? { s: [['এক', 'স্টেম সেল সংগ্রহ', 'নিজের বা দাতার রক্ত থেকে'], ['দুই', 'কন্ডিশনিং', 'কেমো বা রেডিওথেরাপি'], ['তিন', 'নল দিয়ে কোষ', 'রক্ত দেওয়ার মতো, ব্যথা নেই'], ['চার', 'নতুন ম্যারো', 'কয়েক সপ্তাহে বাড়ে']],
          cap: 'ট্রান্সপ্লান্টের চার ধাপ: স্টেম সেল সংগ্রহ, কেমোথেরাপি বা রেডিওথেরাপি দিয়ে কন্ডিশনিং, সরু নল দিয়ে রক্তে কোষ দেওয়া, আর কয়েক সপ্তাহ ধরে নতুন ম্যারো বেড়ে ওঠা। পুরো সেরে উঠতে এক বছর পর্যন্ত লাগতে পারে।' }
      : { s: [['1', 'Collect the stem cells', "from own or donor's blood"], ['2', 'Conditioning', 'chemo or radiotherapy'], ['3', 'Cells through a tube', 'like a transfusion, no pain'], ['4', 'New marrow grows', 'over several weeks']],
          cap: 'The four steps of a transplant: collecting the stem cells, conditioning with chemotherapy or radiotherapy, giving the cells into the blood through a thin tube, and the new marrow growing over several weeks. Full recovery can take up to a year.' };
    const icon = [
      (x, y) => `<path d="M${x} ${y - 12}c-6 9-9 13-9 17a9 9 0 0 0 18 0c0-4-3-8-9-17z" fill="${C.red}" opacity=".85"/>`,
      (x, y) => `<circle cx="${x}" cy="${y}" r="11" fill="${C.amberBg}" stroke="${C.amber}" stroke-width="2.5"/><path d="M${x - 6} ${y}h12M${x} ${y - 6}v12" stroke="${C.amber}" stroke-width="2.5"/>`,
      (x, y) => `<rect x="${x - 7}" y="${y - 14}" width="14" height="18" rx="3" fill="${C.mint}" stroke="${C.teal2}" stroke-width="2"/><path d="M${x} ${y + 4}v10" stroke="${C.teal2}" stroke-width="2.5"/>`,
      (x, y) => [[-7, -4], [6, -6], [0, 6], [-9, 8], [9, 6]].map(([a, b]) => `<circle cx="${x + a}" cy="${y + b}" r="4.5" fill="${C.red}" opacity=".8"/>`).join(''),
    ];
    let body = '';
    t.s.forEach(([n, h, sub], i) => {
      const x = 14 + (i % 2) * 172, y = 12 + Math.floor(i / 2) * 104;
      body += `<g class="tp-s tp-s${i}"><rect x="${x}" y="${y}" width="160" height="92" rx="12" fill="#fff" stroke="${C.teal2}" stroke-width="2"/>` +
        `<rect x="${x + 8}" y="${y + 8}" width="${l === 'bn' ? 36 : 24}" height="24" rx="12" fill="${C.teal}"/>` + T(x + (l === 'bn' ? 26 : 20), y + 24.5, n, { a: 'middle', size: 12.5, fill: '#fff', w: 700 }) +
        icon[i](x + 134, y + 26) + T(x + 12, y + 58, h, { a: 'start', size: 12.5, fill: C.ink, w: 700 }) + T(x + 12, y + 78, sub, { a: 'start', size: 12.5, fill: C.muted }) + '</g>';
    });
    return {
      cap: t.cap,
      svg: svg('tp', 360, 220, t.cap,
        '.tp-s{animation:tps 8s ease-in-out infinite;opacity:.35}.tp-s1{animation-delay:2s}.tp-s2{animation-delay:4s}.tp-s3{animation-delay:6s}' +
        '@keyframes tps{0%,5%{opacity:.35}12%,40%{opacity:1}50%,100%{opacity:.35}}' +
        '@media (prefers-reduced-motion:reduce){.tp-s{animation:none;opacity:1}}',
        body),
    };
  },
  // Donating stem cells: blood leaves the donor along the top tube, the machine keeps the stem cells (amber) in a bag,
  // and the rest goes back along the bottom tube. No needles, no numbers.
  'donor-loop'(l) {
    const t = l === 'bn'
      ? { d: 'দাতা', m: 'মেশিন', b: 'স্টেম সেল', o: 'রক্ত মেশিনে যায়', r: 'বাকি রক্ত ফিরে আসে', cap: 'দাতার রক্ত মেশিনে যায়। মেশিন স্টেম সেলগুলো (কমলা) আলাদা করে ব্যাগে রাখে, আর বাকি রক্ত শরীরে ফিরিয়ে দেয়।' }
      : { d: 'Donor', m: 'Machine', b: 'Stem cells', o: 'blood goes out', r: 'the rest comes back', cap: 'Blood goes from the donor to the machine. The machine keeps the stem cells (orange) in a bag and returns the rest of the blood to the donor.' };
    const stem = `<circle r="7" fill="${C.amber}"/><circle r="3" fill="#9A5A0C"/>`;
    const lane = (y, cls, kinds) => `<rect x="84" y="${y - 13}" width="132" height="26" rx="13" fill="${C.vessel}"/>` +
      kinds.map((k, i) => `<g transform="translate(92,${y})"><g class="${cls}" style="transform:translateX(${12 + i * 23}px);animation-delay:-${(6 / kinds.length * i).toFixed(2)}s">${k ? stem : cell(7.5, false)}</g></g>`).join('');
    return {
      cap: t.cap,
      svg: svg('dl', 360, 200, t.cap,
        '.dl-o{animation:dlo 6s linear infinite}.dl-r{animation:dlr 6s linear infinite}.dl-k{animation:dlk 3s ease-in infinite}' +
        '@keyframes dlo{0%{transform:translateX(0);opacity:0}10%,88%{opacity:1}100%{transform:translateX(118px);opacity:0}}' +
        '@keyframes dlr{0%{transform:translateX(118px);opacity:0}10%,88%{opacity:1}100%{transform:translateX(0);opacity:0}}' +
        '@keyframes dlk{0%{transform:translateX(-26px);opacity:0}25%{opacity:1}100%{transform:translateX(0)}}',
        person(46, 100, 1.7) + T(46, 158, t.d, { size: 13, w: 700 }) +
        lane(72, 'dl-o', [0, 1, 0, 0, 1]) + lane(130, 'dl-r', [0, 0, 0, 0, 0]) +
        T(150, 46, t.o, { size: 12.5, fill: C.muted }) + T(150, 164, t.r, { size: 12.5, fill: C.muted }) +
        `<rect x="212" y="44" width="62" height="112" rx="14" fill="${C.mint}" stroke="${C.teal2}" stroke-width="2"/><circle cx="243" cy="84" r="17" fill="#fff" stroke="${C.teal2}" stroke-width="2"/><path d="M243 73a11 11 0 1 1-10 6" fill="none" stroke="${C.teal2}" stroke-width="2.4" stroke-linecap="round"/><rect x="226" y="116" width="34" height="8" rx="4" fill="${C.mintLine}"/><rect x="226" y="130" width="22" height="8" rx="4" fill="${C.mintLine}"/>` +
        T(243, 178, t.m, { size: 13, w: 700 }) + `<path d="M274 100h20" stroke="${C.teal2}" stroke-width="3"/>` +
        `<path d="M300 66h40a6 6 0 0 1 6 6v52a14 14 0 0 1-14 14h-24a14 14 0 0 1-14-14V72a6 6 0 0 1 6-6z" fill="${C.amberBg}" stroke="${C.amber}" stroke-width="2"/><path d="M314 66v-8h12v8" fill="none" stroke="${C.amber}" stroke-width="2"/>` +
        [[309, 122], [325, 125], [334, 110], [316, 108]].map(([x, y]) => `<g transform="translate(${x},${y})">${stem}</g>`).join('') +
        `<g transform="translate(312,92)"><g class="dl-k">${stem}</g></g>` + T(318, 158, t.b, { size: 12.5, w: 700, fill: '#9A5A0C' })),
    };
  },
  // Transfusion: a drip bag on a stand with a line to an arm. Three checks light up in turn beside it: the blood
  // sample that matches the group, the signature, and pulse, temperature and blood pressure. No numbers.
  'transfusion-steps'(l) {
    const t = l === 'bn'
      ? { s: ['রক্তের নমুনায় গ্রুপ মেলানো', 'সম্মতিপত্রে সই', 'পালস, টেম্পারেচার, প্রেশার দেখা', 'খারাপ লাগলে তখনই নার্সকে বলুন'],
          cap: 'রক্ত দেওয়ার আগে নমুনা নিয়ে গ্রুপ মেলানো হয় আর সাধারণত সম্মতিপত্রে সই নেওয়া হয়। আগে, মাঝে আর পরে পালস, টেম্পারেচার আর ব্লাড প্রেশার দেখা হয়। খারাপ লাগলে তখনই নার্সকে বলুন।' }
      : { s: ['a blood sample to match the group', 'a consent form', 'pulse, temperature, blood pressure', 'feel unwell? tell the nurse at once'],
          cap: 'Before a transfusion, a blood sample is taken to match the group, and a consent form is usually signed. Pulse, temperature and blood pressure are checked before, during and after. If you feel unwell, tell the nurse at once.' };
    let body = `<path d="M70 20V200M50 200h40M70 24h30" stroke="${C.muted}" stroke-width="3" fill="none"/>` +
      `<rect x="86" y="28" width="30" height="46" rx="8" fill="${C.roseBg}" stroke="${C.red}" stroke-width="2.5"/><rect x="90" y="44" width="22" height="26" rx="5" fill="${C.red}" opacity=".85"/>` +
      `<path d="M101 74v20c0 30-10 50-40 60" stroke="${C.red}" stroke-width="2.5" fill="none"/>` +
      `<path d="M20 160c20-6 30-6 46-4l40 8" stroke="#f3d9c4" stroke-width="22" stroke-linecap="round" fill="none"/>` +
      `<circle class="tf-drop" cx="101" cy="80" r="3.5" fill="${C.red}"/>`;
    t.s.forEach((x, i) => {
      const y = 40 + i * 44, warn = i === 3;
      body += `<g class="tf-c tf-c${i}"><circle cx="150" cy="${y}" r="10" fill="${warn ? C.amberBg : C.mint}" stroke="${warn ? C.amber : C.teal}" stroke-width="2.5"/>` +
        (warn ? T(150, y + 4.5, '!', { a: 'middle', size: 12.5, fill: C.amber, w: 700 }) : `<path d="M145 ${y}l4 4 7-8" stroke="${C.teal}" stroke-width="2.5" fill="none"/>`) +
        T(168, y + 4.5, x, { a: 'start', size: 12.5, fill: warn ? C.amber : C.ink, w: warn ? 700 : 400 }) + '</g>';
    });
    return {
      cap: t.cap,
      svg: svg('tf', 360, 220, t.cap,
        '.tf-drop{animation:tfd 2s ease-in infinite}@keyframes tfd{0%{transform:translateY(0);opacity:1}100%{transform:translateY(16px);opacity:0}}' +
        '.tf-c{animation:tfc 8s ease-in-out infinite;opacity:.35}.tf-c1{animation-delay:2s}.tf-c2{animation-delay:4s}.tf-c3{animation-delay:6s}' +
        '@keyframes tfc{0%,5%{opacity:.35}12%,45%{opacity:1}55%,100%{opacity:.35}}' +
        '@media (prefers-reduced-motion:reduce){.tf-drop,.tf-c{animation:none;opacity:1}}',
        body),
    };
  },
  // Donation: four steps in a row of rounded cards, lit one after another: the questions, the quick check (a drop
  // from the fingertip), about ten minutes in the chair with a sealed needle, then rest and a drink. No numbers.
  'donation-steps'(l) {
    const t = l === 'bn'
      ? { s: [['প্রশ্ন', 'শরীর, ওষুধ, যাতায়াত'], ['ছোট পরীক্ষা', 'প্রেশার, ওজন, এক ফোঁটা রক্ত'], ['রক্ত দেওয়া', 'মিনিট দশেক, নতুন সুচ'], ['বিশ্রাম', 'একটু খাবার আর জল']],
          cap: 'রক্ত দেওয়ার চার ধাপ: শরীর নিয়ে প্রশ্ন, প্রেশার, ওজন আর এক ফোঁটা রক্তের ছোট পরীক্ষা, মিনিট দশেক রক্ত দেওয়া নতুন জীবাণুমুক্ত সুচে, তারপর একটু বিশ্রাম আর খাবার-জল।' }
      : { s: [['Questions', 'health, medicines, travel'], ['A quick check', 'pressure, weight, a drop'], ['Giving blood', 'ten minutes, new needle'], ['Rest', 'a drink and a snack']],
          cap: 'The four steps of giving blood: questions about your health, a quick check of blood pressure, weight and a drop of blood, about ten minutes giving blood with a new sterile needle, then a short rest with a drink and a snack.' };
    const icon = [
      (x, y) => `<rect x="${x - 9}" y="${y - 12}" width="18" height="24" rx="3" fill="#fff" stroke="${C.teal2}" stroke-width="2"/><path d="M${x - 5} ${y - 5}h10M${x - 5} ${y}h10M${x - 5} ${y + 5}h6" stroke="${C.teal2}" stroke-width="1.8"/>`,
      (x, y) => `<path d="M${x} ${y - 12}c-6 9-9 13-9 17a9 9 0 0 0 18 0c0-4-3-8-9-17z" fill="${C.red}" opacity=".85"/>`,
      (x, y) => `<rect x="${x - 8}" y="${y - 12}" width="16" height="22" rx="4" fill="${C.roseBg}" stroke="${C.red}" stroke-width="2"/><rect x="${x - 5}" y="${y - 3}" width="10" height="10" rx="2" fill="${C.red}" opacity=".85"/>`,
      (x, y) => `<path d="M${x - 9} ${y - 8}h16v14a6 6 0 0 1-6 6h-4a6 6 0 0 1-6-6z" fill="${C.mint}" stroke="${C.teal2}" stroke-width="2"/><path d="M${x + 7} ${y - 4}h3a3 3 0 0 1 0 6h-3" fill="none" stroke="${C.teal2}" stroke-width="2"/>`,
    ];
    let body = '';
    t.s.forEach(([h, sub], i) => {
      const x = 14 + (i % 2) * 172, y = 12 + Math.floor(i / 2) * 92;
      body += `<g class="dn-s dn-s${i}"><rect x="${x}" y="${y}" width="160" height="80" rx="12" fill="#fff" stroke="${C.teal2}" stroke-width="2"/>` +
        icon[i](x + 26, y + 30) + T(x + 48, y + 30, h, { a: 'start', size: 12.5, fill: C.ink, w: 700 }) + T(x + 12, y + 64, sub, { a: 'start', size: 12.5, fill: C.muted }) + '</g>';
    });
    return {
      cap: t.cap,
      svg: svg('dn', 360, 196, t.cap,
        '.dn-s{animation:dns 8s ease-in-out infinite;opacity:.35}.dn-s1{animation-delay:2s}.dn-s2{animation-delay:4s}.dn-s3{animation-delay:6s}' +
        '@keyframes dns{0%,5%{opacity:.35}12%,45%{opacity:1}55%,100%{opacity:.35}}' +
        '@media (prefers-reduced-motion:reduce){.dn-s{animation:none;opacity:1}}',
        body),
    };
  },
  // Clotting tests: four situations in a two-by-two grid, each with the tests usually asked for, lit in turn.
  // Before an operation; on warfarin; bleeding easily; a clot suspected. No ranges, no numbers, no meanings.
  'coag-tests'(l) {
    const t = l === 'bn'
      ? { s: [['অপারেশনের আগে', 'পিটি, আইএনআর, এপিটিটি', 'সঙ্গে সিবিসি'], ['ওয়ারফারিন খেলে', 'আইএনআর', 'ডাক্তার ঠিক করেন কবে'], ['সহজে রক্ত পড়লে', 'পিটি, এপিটিটি', 'দরকারে ফ্যাক্টর পরীক্ষা'], ['জমাট সন্দেহ হলে', 'ডি-ডাইমার', 'তারপর স্ক্যান']],
          cap: 'কোন অবস্থায় সাধারণত কোন জমাট বাঁধার পরীক্ষা করতে বলা হয়। প্রতিটা রিপোর্ট যিনি পরীক্ষা করতে বলেছেন সেই ডাক্তারকে দেখান, আর রিপোর্ট দেখে নিজে ওষুধ বদলাবেন না।' }
      : { s: [['Before an operation', 'PT, INR, APTT', 'with a blood count'], ['On warfarin', 'INR', 'the doctor decides when'], ['Bleeding easily', 'PT, APTT', 'then factor tests if needed'], ['A clot suspected', 'D-dimer', 'then a scan']],
          cap: 'Which clotting tests are usually asked for in each situation. Show every report to the doctor who asked for it, and never change a medicine because of a report.' };
    const icon = [
      (x, y) => `<path d="M${x - 9} ${y + 8}l14 -14l4 4l-14 14z" fill="${C.mint}" stroke="${C.teal2}" stroke-width="2"/><path d="M${x + 5} ${y - 6}l4 -4" stroke="${C.teal2}" stroke-width="2.5"/>`,
      (x, y) => `<rect x="${x - 10}" y="${y - 5}" width="20" height="10" rx="5" fill="${C.mint}" stroke="${C.teal2}" stroke-width="2"/><path d="M${x} ${y - 5}v10" stroke="${C.teal2}" stroke-width="2"/>`,
      (x, y) => `<path d="M${x} ${y - 11}c-6 9-9 13-9 17a9 9 0 0 0 18 0c0-4-3-8-9-17z" fill="${C.red}" opacity=".85"/>`,
      (x, y) => `<ellipse cx="${x}" cy="${y}" rx="7" ry="11" fill="#8b1e2d"/>`,
    ];
    let body = '';
    t.s.forEach(([h, tests, sub], i) => {
      const x = 14 + (i % 2) * 172, y = 12 + Math.floor(i / 2) * 104;
      body += `<g class="cg-s cg-s${i}"><rect x="${x}" y="${y}" width="160" height="92" rx="12" fill="#fff" stroke="${C.teal2}" stroke-width="2"/>` +
        icon[i](x + 136, y + 24) + T(x + 12, y + 26, h, { a: 'start', size: 12.5, fill: C.ink, w: 700 }) +
        T(x + 12, y + 56, tests, { a: 'start', size: 12.5, fill: C.teal, w: 700 }) + T(x + 12, y + 78, sub, { a: 'start', size: 12.5, fill: C.muted }) + '</g>';
    });
    return {
      cap: t.cap,
      svg: svg('cg', 360, 220, t.cap,
        '.cg-s{animation:cgs 8s ease-in-out infinite;opacity:.35}.cg-s1{animation-delay:2s}.cg-s2{animation-delay:4s}.cg-s3{animation-delay:6s}' +
        '@keyframes cgs{0%,5%{opacity:.35}12%,45%{opacity:1}55%,100%{opacity:.35}}' +
        '@media (prefers-reduced-motion:reduce){.cg-s{animation:none;opacity:1}}',
        body),
    };
  },
  // High white cells: the marrow keeps a store; on an ordinary day a few white cells are in the blood, in an infection
  // it sends out many more (Riley 2015). No numbers.
  'wbc-send'(l) {
    const t = l === 'bn'
      ? { a: 'সাধারণ দিনে', b: 'সংক্রমণ হলে', m: 'বোন ম্যারো', cap: 'বোন ম্যারোতে শ্বেতকণিকা জমা থাকে। জীবাণু (কমলা) ঢুকলে সেখান থেকে রক্তে অনেক বেশি শ্বেতকণিকা আসে, তাই রিপোর্টে সংখ্যা বেশি দেখায়।' }
      : { a: 'On an ordinary day', b: 'During an infection', m: 'Bone marrow', cap: 'The bone marrow keeps a store of white cells. When germs (orange) get in, it sends many more into the blood, so the count on the report goes up.' };
    const wc = (r) => `<circle r="${r}" fill="#fff" stroke="${C.teal}" stroke-width="2.4"/><circle r="${r * 0.4}" fill="${C.teal2}"/>`;
    const germ = (x, y) => `<g transform="translate(${x},${y})"><g class="wsd-g"><path d="M-8 0h16M0-8v16M-6-6l12 12M6-6l-12 12" stroke="${C.amber}" stroke-width="1.6"/><circle r="5" fill="${C.amber}"/></g></g>`;
    const lane = (y, title, n, dur) => {
      let g = T(14, y - 32, title, { a: 'start', size: 13, w: 700, fill: C.teal }) +
        `<rect x="100" y="${y - 21}" width="246" height="42" rx="21" fill="${C.vessel}"/>`;
      for (let i = 0; i < n; i++) g += `<g transform="translate(106,${y + (n > 2 ? (i % 2 ? 7 : -7) : 0)})"><g class="wsd-c" style="transform:translateX(${Math.round(20 + (200 / n) * i)}px);animation-duration:${dur}s;animation-delay:-${((dur / n) * i).toFixed(2)}s">${wc(9)}</g></g>`;
      g += `<rect x="14" y="${y - 24}" width="96" height="48" rx="16" fill="${C.amberBg}" stroke="${C.amber}" stroke-width="2"/>` +
        [[34, -8], [56, 8], [78, -8], [92, 9], [32, 11]].map(([x, dy]) => `<g transform="translate(${x},${y + dy})">${wc(6.5)}</g>`).join('');
      return g + T(62, y + 40, t.m, { size: 12.5, fill: C.muted });
    };
    return {
      cap: t.cap,
      svg: svg('wsd', 360, 236, t.cap,
        '.wsd-c{animation:wsdm linear infinite}@keyframes wsdm{0%{transform:translateX(0);opacity:0}8%,90%{opacity:1}100%{transform:translateX(226px);opacity:0}}.wsd-g{animation:wsdg 2.4s ease-in-out infinite}@keyframes wsdg{50%{transform:rotate(25deg)}}',
        lane(62, t.a, 2, 9) + lane(172, t.b, 9, 9) + germ(326, 146) + germ(300, 206) + germ(210, 206)),
    };
  },
  // High platelets: two ways the count goes up (NHLBI). Top: something else (low iron, infection) pushes the marrow;
  // bottom: the marrow makes too many by itself (ET). Same number of platelets in both. No numbers.
  'plt-two'(l) {
    const P = '#7A5AD1';
    const t = l === 'bn'
      ? { a: 'অন্য কারণে বাড়ছে', b: 'বোন ম্যারো নিজেই বাড়াচ্ছে', c: ['আয়রন কম,', 'সংক্রমণ'], m: 'বোন ম্যারো', cap: 'ওপরে: আয়রন কম থাকা বা সংক্রমণের মতো অন্য কারণ বোন ম্যারোকে দিয়ে বেশি প্লেটলেট (বেগুনি) তৈরি করায়। এটাই বেশি দেখা যায়। নিচে: বোন ম্যারোর কিছু খারাপ কোষ (কমলা) নিজেরাই বেশি তৈরি করে। কোনটা হচ্ছে, ডাক্তার খুঁজে দেখেন।' }
      : { a: 'Something else is pushing', b: 'The marrow does it by itself', c: ['Low iron,', 'infection'], m: 'Bone marrow', cap: 'Top: something else, such as low iron or an infection, pushes the marrow to make more platelets (purple). This is more common. Bottom: faulty cells in the marrow (orange) make too many by themselves. A doctor finds out which it is.' };
    const plt = (r) => `<ellipse rx="${r}" ry="${r * 0.7}" fill="${P}"/>`;
    const lane = (y, title, own) => {
      let g = T(14, y - 34, title, { a: 'start', size: 13, w: 700, fill: own ? '#9A5A0C' : C.teal }) +
        `<rect x="196" y="${y - 21}" width="150" height="42" rx="21" fill="${C.vessel}"/>`;
      for (let i = 0; i < 9; i++) g += `<g transform="translate(202,${y + [-9, 3, 11][i % 3]})"><g class="p2-c" style="transform:translateX(${14 + i * 14}px);animation-delay:-${((7 / 9) * i).toFixed(2)}s">${plt(5.6)}</g></g>`;
      g += `<rect x="116" y="${y - 24}" width="92" height="48" rx="16" fill="${C.amberBg}" stroke="${C.amber}" stroke-width="2"/>` +
        [[134, -9], [190, -8], [136, 11], [188, 11]].map(([x, d]) => `<g transform="translate(${x},${y + d})">${plt(4.6)}</g>`).join('') +
        (own ? `<g class="p2-f">${[[152, -3], [172, 3], [161, 14]].map(([x, d]) => `<circle cx="${x}" cy="${y + d}" r="7" fill="${C.amber}"/><circle cx="${x}" cy="${y + d}" r="2.8" fill="#9A5A0C"/>`).join('')}</g>`
          : [[153, 0], [171, 0]].map(([x, d]) => `<circle cx="${x}" cy="${y + d}" r="7" fill="#fff" stroke="${C.teal2}" stroke-width="2"/>`).join('')) +
        T(162, y + 40, t.m, { size: 12.5, fill: C.muted });
      if (!own) g += `<rect x="8" y="${y - 22}" width="80" height="44" rx="12" fill="${C.mint}" stroke="${C.teal2}" stroke-width="2"/>` +
        T(48, y - 3, t.c[0], { size: 12.5, w: 600 }) + T(48, y + 14, t.c[1], { size: 12.5, w: 600 }) +
        `<path class="p2-p" d="M90 ${y}h16m-6-6l6 6-6 6" fill="none" stroke="${C.teal2}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`;
      return g;
    };
    return {
      cap: t.cap,
      svg: svg('p2', 360, 240, t.cap,
        '.p2-c{animation:p2m 7s linear infinite}@keyframes p2m{0%{transform:translateX(0);opacity:0}10%,88%{opacity:1}100%{transform:translateX(134px);opacity:0}}' +
        '.p2-p{animation:p2p 1.8s ease-in-out infinite}@keyframes p2p{50%{transform:translateX(5px)}}.p2-f{animation:p2f 2.4s ease-in-out infinite}@keyframes p2f{50%{opacity:.55}}',
        lane(66, t.a, false) + lane(184, t.b, true)),
    };
  },
  // Low white cells: a row of guard circles (white cells) in front of a shield; germs (small spiky dots) drift in.
  // With many guards, the germs are stopped; with few, they get through. No numbers.
  'wbc-guard'(l) {
    const t = l === 'bn'
      ? { many: 'শ্বেতকণিকা যথেষ্ট', few: 'শ্বেতকণিকা কম', cap: 'শ্বেতকণিকা শরীরকে জীবাণু থেকে পাহারা দেয়। সংখ্যায় কম হলে জীবাণু সহজে ঢুকে পড়ে, তাই সংক্রমণ সহজে হয় আর তাড়াতাড়ি গুরুতর হতে পারে। শ্বেতকণিকা কম থাকলে জ্বর এলে সঙ্গে সঙ্গে হাসপাতালে যান।' }
      : { many: 'enough white cells', few: 'too few white cells', cap: 'White cells guard the body against germs. When there are too few, germs get through more easily, so infections come more easily and can turn serious quickly. With a low count, a fever needs a hospital at once.' };
    const germ = (x, y, c) => `<g class="${c}"><circle cx="${x}" cy="${y}" r="5" fill="${C.amber}"/><path d="M${x - 8} ${y}h16M${x} ${y - 8}v16M${x - 6} ${y - 6}l12 12M${x + 6} ${y - 6}l-12 12" stroke="${C.amber}" stroke-width="1.5"/></g>`;
    const guard = (x, y) => `<circle cx="${x}" cy="${y}" r="11" fill="#fff" stroke="${C.teal}" stroke-width="2.5"/><circle cx="${x}" cy="${y}" r="4" fill="${C.teal2}"/>`;
    let body = '';
    [0, 1].forEach((row) => {
      const y0 = 30 + row * 100, n = row === 0 ? 6 : 2;
      body += `<rect x="14" y="${y0 - 16}" width="332" height="80" rx="12" fill="${row === 0 ? C.mint : C.roseBg}"/>`;
      body += T(24, y0 + 2, row === 0 ? t.many : t.few, { a: 'start', size: 12.5, fill: row === 0 ? C.teal : C.red, w: 700 });
      const xs = row === 0 ? [150, 180, 210, 240, 270, 300] : [180, 280];
      xs.slice(0, n).forEach((x) => { body += guard(x, y0 + 30); });
      body += germ(40, y0 + 30, row === 0 ? 'wg-stop' : 'wg-go');
    });
    body += `<path d="M330 40v60M330 140v60" stroke="${C.muted}" stroke-width="3" stroke-dasharray="4 4"/>`;
    return {
      cap: t.cap,
      svg: svg('wg', 360, 214, t.cap,
        '.wg-stop{animation:wgs 4s ease-in-out infinite}@keyframes wgs{0%{transform:translateX(0)}50%,100%{transform:translateX(80px)}}' +
        '.wg-go{animation:wgg 4s ease-in-out infinite}@keyframes wgg{0%{transform:translateX(0)}100%{transform:translateX(300px)}}' +
        '@media (prefers-reduced-motion:reduce){.wg-stop,.wg-go{animation:none}}',
        body),
    };
  },
  // Enlarged spleen: a simple outline of the belly with the ribs; the spleen sits under the left ribs (the reader's
  // right). It grows from a small shape tucked under the ribs to a large one reaching down past them. No numbers.
  'spleen-map'(l) {
    const t = l === 'bn'
      ? { small: 'সাধারণ মাপের পিলে', big: 'বড় পিলে', left: 'শরীরের বাঁ দিক', cap: 'পিলে থাকে পেটের ওপরের বাঁ দিকে, বাঁ পাঁজরের পিছনে। বড় হলে পাঁজর ছাড়িয়ে নিচে নেমে আসে, তখন ডাক্তার পেটে চাপ দিয়ে বুঝতে পারেন। বড় পিলে চোটে ফেটে যেতে পারে।' }
      : { small: 'usual size', big: 'enlarged', left: 'body\'s left', cap: 'The spleen sits in the upper left of the belly, behind the left ribs. When it is enlarged it reaches down below the ribs, where a doctor can feel it. An enlarged spleen can burst after a blow.' };
    const torso = (x) => `<path d="M${x} 30c-30 0-50 20-50 60v90c0 20 20 30 50 30s50-10 50-30V90c0-40-20-60-50-60z" fill="#fff" stroke="${C.teal2}" stroke-width="2"/>` +
      [0, 1, 2].map((i) => `<path d="M${x - 44} ${70 + i * 12}q44 ${18} 88 0" stroke="${C.muted}" stroke-width="1.5" fill="none" opacity=".6"/>`).join('');
    let body = torso(90) + torso(270);
    body += `<ellipse cx="116" cy="88" rx="14" ry="9" fill="${C.red}" opacity=".8" transform="rotate(-25 116 88)"/>`;
    body += `<g class="sm-grow"><path d="M300 74c18 2 22 30 14 60s-30 50-46 40c-12-8 0-30 6-50s8-52 26-50z" fill="${C.red}" opacity=".8"/></g>`;
    body += T(90, 236, t.small, { a: 'middle', size: 12.5, fill: C.ink }) + T(270, 236, t.big, { a: 'middle', size: 12.5, fill: C.red, w: 700 }) +
      T(128, 26, t.left, { a: 'middle', size: 12.5, fill: C.muted }) + T(308, 26, t.left, { a: 'middle', size: 12.5, fill: C.muted });
    return {
      cap: t.cap,
      svg: svg('sm', 360, 250, t.cap,
        '.sm-grow{transform-origin:300px 80px;animation:smg 4s ease-in-out infinite}@keyframes smg{0%,10%{transform:scale(.45)}60%,100%{transform:scale(1)}}' +
        '@media (prefers-reduced-motion:reduce){.sm-grow{animation:none}}',
        body),
    };
  },
  // Jaundice with anaemia: red cells drift along; some break apart early; the broken pieces turn into a yellow wash
  // that reaches an eye, which turns yellow. Fewer red cells means paleness. No numbers.
  'jaundice-path'(l) {
    const t = l === 'bn'
      ? { a: 'লোহিত কণিকা তাড়াতাড়ি ভাঙে', b: 'বিলিরুবিন জমে', c: 'চোখ হলুদ, শরীর ফ্যাকাশে', cap: 'হিমোলাইটিক অ্যানিমিয়ায় লোহিত কণিকা সময়ের আগে ভেঙে যায়। কণিকা কমে বলে শরীর ফ্যাকাশে আর ক্লান্ত হয়, আর ভাঙা কণিকা থেকে বিলিরুবিন জমে চোখ হলুদ হয়। জন্ডিস লিভার থেকেও হতে পারে, তাই ডাক্তার কারণ খোঁজেন।' }
      : { a: 'red cells break down early', b: 'bilirubin builds up', c: 'yellow eyes, pale body', cap: 'In haemolytic anaemia red cells break down too early. With fewer red cells the body turns pale and tired, and as the broken cells are cleared, bilirubin builds up and the eyes turn yellow. Jaundice can also come from the liver, so the doctor looks for the cause.' };
    let body = '';
    [40, 80, 120].forEach((x, i) => { body += `<ellipse cx="${x}" cy="70" rx="13" ry="10" fill="${C.red}" opacity=".85"/>`; });
    body += `<g class="jp-break"><path d="M150 62l8 6-6 4 7 6" stroke="${C.red}" stroke-width="3" fill="none"/><circle cx="168" cy="64" r="4" fill="${C.red}" opacity=".7"/><circle cx="166" cy="78" r="3" fill="${C.red}" opacity=".6"/></g>`;
    body += `<g class="jp-yel"><circle cx="210" cy="70" r="16" fill="${C.amberBg}" stroke="${C.amber}" stroke-width="2"/><circle cx="236" cy="64" r="9" fill="${C.amberBg}" stroke="${C.amber}" stroke-width="2"/></g>`;
    body += `<path d="M262 70h18" stroke="${C.muted}" stroke-width="2.5"/><path d="M276 64l6 6-6 6" stroke="${C.muted}" stroke-width="2.5" fill="none"/>`;
    body += `<ellipse cx="318" cy="70" rx="26" ry="15" fill="#fff" stroke="${C.ink}" stroke-width="2"/><ellipse class="jp-eye" cx="318" cy="70" rx="24" ry="13" fill="#f3d56b" opacity=".0"/><circle cx="318" cy="70" r="8" fill="${C.ink}"/>`;
    body += T(80, 112, t.a, { a: 'middle', size: 12.5, fill: C.red, w: 700 }) + T(222, 112, t.b, { a: 'middle', size: 12.5, fill: C.amber, w: 700 }) + T(346, 140, t.c, { a: 'end', size: 12.5, fill: C.ink, w: 700 });
    return {
      cap: t.cap,
      svg: svg('jp', 360, 160, t.cap,
        '.jp-break{animation:jpb 4s ease-in-out infinite}@keyframes jpb{0%,20%{opacity:0}40%,100%{opacity:1}}' +
        '.jp-yel{animation:jpy 4s ease-in-out infinite}@keyframes jpy{0%,40%{opacity:0}60%,100%{opacity:1}}' +
        '.jp-eye{animation:jpe 4s ease-in-out infinite}@keyframes jpe{0%,60%{opacity:0}80%,100%{opacity:.7}}' +
        '@media (prefers-reduced-motion:reduce){.jp-break,.jp-yel{animation:none;opacity:1}.jp-eye{animation:none;opacity:.7}}',
        body),
    };
  },
  // Chemotherapy: two cycles. A drip bag marks each treatment; the line is the white cells, which dip to their lowest
  // in each cycle (a rose band marks those days) and climb back during the rest. A dot travels along the line. No numbers.
  'chemo-cycle'(l) {
    const t = l === 'bn'
      ? { chemo: 'কেমো', rest: 'বিশ্রাম, নতুন কোষ তৈরি হয়', low: 'এই দিনগুলোয় সংক্রমণের ভয় সবচেয়ে বেশি', cap: 'কেমো দেওয়া হয় সাইকেলে: কয়েক দিন ওষুধ, তারপর বিরতি, যাতে শরীর নতুন সুস্থ কোষ তৈরি করতে পারে। রেখাটা শ্বেতকণিকা: প্রতিটা সাইকেলে কয়েকটা দিন এরা সবচেয়ে কম থাকে, তখন সংক্রমণ সবচেয়ে বিপজ্জনক। কেমো চলার সময় যেকোনো দিন জ্বর এলে সঙ্গে সঙ্গে হাসপাতালে যান।' }
      : { chemo: 'chemo', rest: 'rest: new cells grow', low: 'Low days: infection is most dangerous', cap: 'Chemotherapy is given in cycles: a few days of treatment, then a rest so the body can make new healthy cells. The line shows the white cells: in each cycle there are days when they are lowest, and an infection is most dangerous then. A fever on any day of chemotherapy needs a hospital at once.' };
    const P = 'M30 62C60 62 70 124 105 124S150 62 180 62S220 124 255 124S300 62 330 62';
    const bag = (x) => `<rect x="${x - 7}" y="18" width="14" height="20" rx="4" fill="#EFE9FC" stroke="#8D74D8" stroke-width="1.5"/><rect x="${x - 7}" y="28" width="14" height="10" rx="3" fill="#8D74D8"/><path d="M${x} 38v18" stroke="#C9B6F2" stroke-width="2"/>`;
    let body = `<rect x="14" y="108" width="332" height="30" rx="10" fill="${C.roseBg}"/>`;
    body += `<path d="${P}" fill="none" stroke="${C.teal2}" stroke-width="3.5" stroke-linecap="round"/>`;
    body += bag(30) + bag(180);
    body += `<circle class="cc-dot" r="7" fill="#fff" stroke="${C.teal}" stroke-width="3"/>`;
    body += T(42, 32, t.chemo, { a: 'start', size: 12.5, fill: '#5B3F8C', w: 700 }) + T(262, 34, t.rest, { a: 'middle', size: 12.5, fill: C.teal, w: 700 }) +
      T(180, 160, t.low, { a: 'middle', size: 12.5, fill: C.red, w: 700 });
    return {
      cap: t.cap,
      svg: svg('cc', 360, 176, t.cap,
        `.cc-dot{offset-path:path('${P}');animation:ccm 8s linear infinite}@keyframes ccm{from{offset-distance:0%}to{offset-distance:100%}}` +
        '@media (prefers-reduced-motion:reduce){.cc-dot{animation:none;offset-distance:16%}}',
        body),
    };
  },
  // Intensive chemotherapy: three phases as boxes. Each lights in turn; after the first, a "remission" flag appears.
  // The third (tablets at home) is dashed: only in acute lymphoblastic leukaemia. No numbers in digits.
  'intensive-phases'(l) {
    const t = l === 'bn'
      ? { b: [['প্রথম ধাপ', 'লিউকেমিয়া', 'সাফ করা'], ['দ্বিতীয় ধাপ', 'লুকোনো কোষ', 'মারা'], ['তৃতীয় ধাপ', 'বাড়িতে', 'ট্যাবলেট']], hosp: 'হাসপাতালে', all: 'লিম্ফোব্লাস্টিকে', rem: 'রেমিশন',
          cap: 'প্রথম ধাপ সাধারণত হাসপাতালে, লক্ষ্য লিউকেমিয়া সাফ করে রেমিশনে পৌঁছনো। দ্বিতীয় ধাপে লুকিয়ে থাকা কোষ মারা হয়। অ্যাকিউট লিম্ফোব্লাস্টিক লিউকেমিয়ায় এরপর লম্বা সময় বাড়িতে ট্যাবলেট চলে। রেমিশনের পরেও পুরো পরিকল্পনা মেনে চলতে হয়।' }
      : { b: [['Phase one', 'clear the', 'leukaemia'], ['Phase two', 'kill hidden', 'cells'], ['Phase three', 'tablets', 'at home']], hosp: 'in hospital', all: 'in ALL', rem: 'remission',
          cap: 'The first phase is usually in hospital and aims to clear the leukaemia into remission. The second kills cells that may be hiding. In acute lymphoblastic leukaemia a long third phase of tablets at home follows. The plan goes on after remission.' };
    let body = '';
    const xs = [14, 130, 246];
    xs.forEach((x, i) => {
      body += `<g class="ip-b ip-b${i}"><rect x="${x}" y="44" width="100" height="78" rx="14" fill="${i === 0 ? C.roseBg : C.mint}" stroke="${i === 0 ? C.red : C.teal2}" stroke-width="2"${i === 2 ? ' stroke-dasharray="5 4"' : ''}/>` +
        T(x + 50, 66, t.b[i][0], { size: 12.5, w: 700, fill: i === 0 ? C.red : C.teal }) + T(x + 50, 88, t.b[i][1], { size: 12.5 }) + T(x + 50, 106, t.b[i][2], { size: 12.5 }) + '</g>';
      if (i < 2) body += `<path d="M${x + 104} 83h10" stroke="${C.muted}" stroke-width="2.5"/><path d="M${x + 110} 78l5 5-5 5" stroke="${C.muted}" stroke-width="2.5" fill="none"/>`;
    });
    body += `<rect x="24" y="132" width="80" height="22" rx="11" fill="${C.roseBg}"/>` + T(64, 147, t.hosp, { size: 12.5, fill: C.red, w: 700 });
    body += `<rect x="256" y="132" width="80" height="22" rx="11" fill="${C.mint}"/>` + T(296, 147, t.all, { size: 12.5, fill: C.teal, w: 700 });
    body += `<g class="ip-rem"><path d="M122 38V12" stroke="${C.teal}" stroke-width="2"/><path d="M122 12h30l-6 6 6 6h-30z" fill="${C.amber}"/>` + T(158, 22, t.rem, { a: 'start', size: 12.5, fill: C.teal, w: 700 }) + '</g>';
    return {
      cap: t.cap,
      svg: svg('ip', 360, 164, t.cap,
        '.ip-b{animation:ipb 9s ease-in-out infinite;opacity:.45}.ip-b1{animation-delay:3s}.ip-b2{animation-delay:6s}' +
        '@keyframes ipb{0%,5%{opacity:.45}10%,30%{opacity:1}36%,100%{opacity:.45}}' +
        '.ip-rem{animation:ipr 9s ease-in-out infinite}@keyframes ipr{0%,28%{opacity:0}34%,100%{opacity:1}}' +
        '@media (prefers-reduced-motion:reduce){.ip-b,.ip-rem{animation:none;opacity:1}}',
        body),
    };
  },
  // Palliative care: the person in the middle; four helpers around (hematologist, palliative care team,
  // nurse, family). Small dots travel from each helper to the middle in turn. No numbers.
  'pall-team'(l) {
    const t = l === 'bn'
      ? { n: ['হেমাটোলজিস্ট', 'প্যালিয়েটিভ টিম', 'নার্স', 'পরিবার'], mid: 'রোগী', cap: 'কম তীব্রতার চিকিৎসা চালান হেমাটোলজিস্ট, আর তার পাশাপাশি প্যালিয়েটিভ কেয়ার টিম দেখে ব্যথা, শ্বাসকষ্ট, দুশ্চিন্তা আর পরিবারের প্রয়োজন। এটা অসুখের যেকোনো পর্যায়ে শুরু করা যায়।' }
      : { n: ['hematologist', 'palliative team', 'nurse', 'family'], mid: 'patient', cap: 'The hematologist runs the lower-intensity treatment, and the palliative care team works alongside, looking after pain, breathlessness, worry and the family’s needs. It can begin at any stage of the illness.' };
    const pos = [[70, 44], [290, 44], [70, 156], [290, 156]];
    let body = `<circle cx="180" cy="100" r="40" fill="${C.mint}" stroke="${C.teal2}" stroke-width="2"/>` + person(180, 96, 1.1);
    pos.forEach(([x, y], i) => {
      const sx = x < 180 ? x + 52 : x - 52, ex = x < 180 ? 148 : 212, ey = y < 100 ? 80 : 120;
      body += `<path d="M${sx} ${y}L${ex} ${ey}" stroke="${C.mintLine}" stroke-width="2" stroke-dasharray="4 4"/>`;
      body += `<rect x="${x - 60}" y="${y - 15}" width="120" height="30" rx="15" fill="${i === 1 ? C.roseBg : '#fff'}" stroke="${i === 1 ? C.red : C.teal2}" stroke-width="1.5"/>` +
        T(x, y + 4.5, t.n[i], { size: 12.5, w: 700, fill: i === 1 ? C.red : C.teal });
      body += `<circle class="pt-d pt-d${i}" cx="${sx}" cy="${y}" r="5" fill="${C.red}" style="--dx:${ex - sx}px;--dy:${ey - y}px"/>`;
    });
    body += T(180, 192, t.mid, { size: 12.5, w: 700, fill: C.teal });
    return {
      cap: t.cap,
      svg: svg('pt', 360, 200, t.cap,
        '.pt-d{opacity:0;animation:ptd 8s ease-in-out infinite}.pt-d1{animation-delay:2s}.pt-d2{animation-delay:4s}.pt-d3{animation-delay:6s}' +
        '@keyframes ptd{0%{opacity:0;transform:none}5%{opacity:1}22%{opacity:1;transform:translate(var(--dx),var(--dy))}26%,100%{opacity:0;transform:translate(var(--dx),var(--dy))}}' +
        '@media (prefers-reduced-motion:reduce){.pt-d{animation:none;opacity:0}}',
        body),
    };
  },
  // Heavy periods: two signs. Left, a clock whose hand turns while pads pile up beside it ("a new pad every hour or
  // two"). Right, a strip of day boxes: the first seven are rose, the extra days fill in red ("more than seven days").
  'hmb-signs'(l) {
    const t = l === 'bn'
      ? { a: 'এক-দু ঘণ্টায় নতুন প্যাড', b: 'সাত দিনের বেশি', c: 'প্রতিটা ঘর একদিন', cap: 'এক-দু ঘণ্টা অন্তর প্যাড বদলাতে হলে, বা মাসিক সাত দিনের বেশি চললে, রক্ত বেশি যাচ্ছে। মুখ বুজে সহ্য না করে ডাক্তার দেখান।' }
      : { a: 'a new pad every hour or two', b: 'more than seven days', c: 'each box is one day', cap: 'Changing a pad every hour or two, or bleeding for more than seven days, means the bleeding is heavy. See a doctor rather than putting up with it.' };
    let body = `<circle cx="62" cy="70" r="40" fill="#fff" stroke="${C.teal2}" stroke-width="3"/><circle cx="62" cy="70" r="4" fill="${C.teal}"/>` +
      `<path class="hs-hand" d="M62 70V40" stroke="${C.teal}" stroke-width="3.5" stroke-linecap="round"/>`;
    [0, 1, 2].forEach((i) => { body += `<rect class="hs-pad hs-p${i}" x="116" y="${92 - i * 18}" width="38" height="14" rx="7" fill="${C.roseBg}" stroke="${C.red}" stroke-width="1.5"/>`; });
    body += T(90, 138, t.a, { size: 12.5, w: 700, fill: C.teal });
    for (let i = 0; i < 10; i++) {
      const x = 184 + (i % 5) * 34, y = i < 5 ? 40 : 76;
      body += `<rect class="${i >= 7 ? `hs-x hs-x${i - 7}` : ''}" x="${x}" y="${y}" width="28" height="28" rx="6" fill="${i < 7 ? C.roseBg : C.red}" stroke="${C.red}" stroke-width="1.5"/>`;
    }
    body += T(184, 28, t.c, { a: 'start', size: 12.5, fill: C.muted }) + T(266, 138, t.b, { size: 12.5, w: 700, fill: C.red });
    return {
      cap: t.cap,
      svg: svg('hs', 360, 150, t.cap,
        '.hs-hand{transform-origin:62px 70px;animation:hsh 6s linear infinite}@keyframes hsh{to{transform:rotate(360deg)}}' +
        '.hs-pad{opacity:0;animation:hsp 6s ease-in-out infinite}.hs-p1{animation-delay:1.5s}.hs-p2{animation-delay:3s}@keyframes hsp{0%{opacity:0}10%,80%{opacity:1}95%,100%{opacity:0}}' +
        '.hs-x{opacity:.15;animation:hsx 6s ease-in-out infinite}.hs-x1{animation-delay:.6s}.hs-x2{animation-delay:1.2s}@keyframes hsx{0%,30%{opacity:.15}45%,85%{opacity:1}100%{opacity:.15}}' +
        '@media (prefers-reduced-motion:reduce){.hs-hand{animation:none}.hs-pad,.hs-x{animation:none;opacity:1}}',
        body),
    };
  },
  // Bruises: two rows, each a blood vessel with a small leak. Top: many platelets drift to the leak and seal it; the
  // bruise under the skin stays small. Bottom: only two platelets come; the bruise spreads wider. No numbers.
  'bruise-seal'(l) {
    const t = l === 'bn'
      ? { a: 'প্লেটলেট যথেষ্ট: ছোট কালশিটে', b: 'প্লেটলেট কম: বড় কালশিটে', cap: 'চোট লাগলে ছোট রক্তনালী থেকে রক্ত বেরোয়। প্লেটলেট আর ক্লটিং ফ্যাক্টর ফুটো বন্ধ করে, তাই কালশিটে ছোট থাকে। এরা কম থাকলে রক্ত বেরোতেই থাকে, কালশিটে বড় হয় বা চোট ছাড়াই দেখা দেয়।' }
      : { a: 'enough platelets: a small bruise', b: 'too few platelets: a large bruise', cap: 'A knock makes a small blood vessel leak. Platelets and clotting factors seal the leak, so the bruise stays small. When they are too few, the leak goes on, and bruises grow large or appear without a knock.' };
    let body = '';
    [0, 1].forEach((row) => {
      const y = 40 + row * 92;
      body += T(14, y - 16, row ? t.b : t.a, { a: 'start', size: 12.5, w: 700, fill: row ? C.red : C.teal });
      body += `<rect x="14" y="${y}" width="332" height="22" rx="11" fill="${C.vessel}" stroke="${C.rose}" stroke-width="1.5"/>`;
      body += `<ellipse class="bs-bruise${row}" cx="180" cy="${y + 40}" rx="20" ry="10" fill="#6B4C9A" opacity=".55"/>`;
      body += `<path d="M176 ${y + 22}l4 6 4-6" fill="${C.red}"/>`;
      const xs = row ? [60, 300] : [40, 80, 120, 240, 280, 320];
      xs.forEach((x, i) => { body += `<circle class="bs-p bs-p${row}" cx="${x}" cy="${y + 11}" r="5" fill="#8D74D8" style="--dx:${(180 - x) * (row ? 0.35 : 0.9)}px"/>`; });
    });
    return {
      cap: t.cap,
      svg: svg('bs', 360, 196, t.cap,
        '.bs-p{animation:bsp 6s ease-in-out infinite}@keyframes bsp{0%,10%{transform:none}50%,100%{transform:translateX(var(--dx))}}' +
        '.bs-bruise0{transform-origin:180px 80px;animation:bsb0 6s ease-in-out infinite}@keyframes bsb0{0%{transform:scale(.4)}40%,100%{transform:scale(.7)}}' +
        '.bs-bruise1{transform-origin:180px 172px;animation:bsb1 6s ease-in-out infinite}@keyframes bsb1{0%{transform:scale(.4)}70%,100%{transform:scale(2.4,1.6)}}' +
        '@media (prefers-reduced-motion:reduce){.bs-p{animation:none}.bs-bruise0{animation:none;transform:scale(.7)}.bs-bruise1{animation:none;transform:scale(2.4,1.6)}}',
        body),
    };
  },
  // Genetic tests: four panels that light up in turn. Karyotyping: pairs of chromosomes, one pair with a swapped
  // piece. FISH: a cell nucleus with glowing dots, two of them joined. PCR: one strand that copies into many.
  // NGS: a strip of DNA letters read one by one, with one changed letter. No numbers.
  'gene-zoom'(l) {
    const t = l === 'bn'
      ? { k: 'ক্যারিওটাইপিং', kk: 'সব ক্রোমোজোম দেখে', f: 'ফিশ', ff: 'একটা জিনে আলো', p: 'পিসিআর', pp: 'অল্প থেকে অনেকগুণ', n: 'এনজিএস', nn: 'অনেক জিন অক্ষরে অক্ষরে', cap: 'চারটে পরীক্ষা চারভাবে দেখে: ক্যারিওটাইপিং সব ক্রোমোজোম, ফিশ একটা বাছাই করা জিন বা ক্রোমোজোমে আলো জ্বেলে, পিসিআর একটা জেনেটিক অংশকে অনেকগুণ বাড়িয়ে, এনজিএস একসঙ্গে অনেক জিন অক্ষরে অক্ষরে পড়ে। প্রায়ই একটার বেশি পরীক্ষা লাগে।' }
      : { k: 'karyotyping', kk: 'all the chromosomes', f: 'FISH', ff: 'one gene lights up', p: 'PCR', pp: 'a little becomes a lot', n: 'NGS', nn: 'many genes, letter by letter', cap: 'Four tests, four ways of looking: karyotyping sees all the chromosomes, FISH lights up one chosen gene or chromosome, PCR copies one piece of genetic material many times, and NGS reads many genes letter by letter. Often more than one is needed.' };
    const box = (x, y, i, a, b) => `<g class="gz gz${i}"><rect x="${x}" y="${y}" width="168" height="118" rx="14" fill="${C.mint}" stroke="${C.mintLine}" stroke-width="1.5"/>` +
      T(x + 12, y + 22, a, { a: 'start', size: 12.5, w: 700, fill: C.teal }) + T(x + 12, y + 110, b, { a: 'start', size: 12.5, fill: C.ink }) + '</g>';
    let body = box(8, 8, 0, t.k, t.kk) + box(184, 8, 1, t.f, t.ff) + box(8, 134, 2, t.p, t.pp) + box(184, 134, 3, t.n, t.nn);
    // karyotype: four pairs, the third pair has a swapped red piece
    [0, 1, 2, 3].forEach((i) => {
      const x = 28 + i * 36, h = 44 - i * 6;
      [0, 1].forEach((j) => {
        body += `<rect x="${x + j * 11}" y="${40}" width="8" height="${h}" rx="4" fill="#8D74D8"/>`;
        // a swap between two different chromosomes: each carries the other's piece
        if (i === 0 && j === 1) body += `<rect x="${x + j * 11}" y="${40}" width="8" height="12" rx="4" fill="${C.amber}"/>`;
        if (i === 2 && j === 1) body += `<rect x="${x + j * 11}" y="${40}" width="8" height="12" rx="4" fill="${C.red}"/>`;
      });
    });
    // FISH: nucleus with glowing dots
    body += `<circle cx="268" cy="64" r="30" fill="#fff" stroke="${C.teal2}" stroke-width="2"/>`;
    body += `<circle class="gz-glow" cx="254" cy="58" r="5" fill="${C.red}"/><circle class="gz-glow" cx="280" cy="72" r="5" fill="#4C74D9"/><circle class="gz-glow" cx="270" cy="54" r="5" fill="${C.red}"/><circle class="gz-glow" cx="276" cy="56" r="5" fill="#4C74D9"/>`;
    // PCR: one strand, then two, then four
    [[0, 1], [1, 2], [2, 4]].forEach(([c, n]) => {
      for (let k = 0; k < n; k++) body += `<rect class="gz-c gz-c${c}" x="${30 + c * 46}" y="${168 + k * 10}" width="34" height="5" rx="2.5" fill="${C.teal2}"/>`;
    });
    // NGS: letters strip with one changed letter
    const L = 'ACGTTAGC';
    L.split('').forEach((ch, k) => {
      const x = 198 + k * 18, bad = k === 5;
      body += `<rect x="${x}" y="${168}" width="15" height="22" rx="4" fill="${bad ? C.roseBg : '#fff'}" stroke="${bad ? C.red : C.mintLine}" stroke-width="1.5"/>`;
      body += `<text x="${x + 7.5}" y="${184}" text-anchor="middle" font-size="12.5" font-weight="700" fill="${bad ? C.red : C.teal}">${ch}</text>`;
    });
    body += `<rect class="gz-read" x="196" y="164" width="19" height="30" rx="5" fill="none" stroke="${C.amber}" stroke-width="2.5"/>`;
    return {
      cap: t.cap,
      svg: svg('gz', 360, 260, t.cap,
        '.gz{opacity:.55;animation:gzb 12s ease-in-out infinite}.gz1{animation-delay:3s}.gz2{animation-delay:6s}.gz3{animation-delay:9s}' +
        '@keyframes gzb{0%,3%{opacity:.55}8%,22%{opacity:1}28%,100%{opacity:.55}}' +
        '.gz-glow{animation:gzg 2s ease-in-out infinite alternate}@keyframes gzg{from{opacity:.35}to{opacity:1}}' +
        '.gz-c1{opacity:0;animation:gzc 4s ease-in-out infinite}.gz-c2{opacity:0;animation:gzc 4s ease-in-out infinite 1s}@keyframes gzc{0%,20%{opacity:0}40%,100%{opacity:1}}' +
        '.gz-read{animation:gzr 6s steps(8) infinite}@keyframes gzr{from{transform:translateX(0)}to{transform:translateX(144px)}}' +
        '@media (prefers-reduced-motion:reduce){.gz,.gz-glow,.gz-c1,.gz-c2,.gz-read{animation:none;opacity:1}}',
        body),
    };
  },
  // Karyotyping: chromosome pairs laid out in a row (a karyogram). Two of them (labelled 9 and 22) swap a piece,
  // shown by coloured tips that blink; below, the report code appears piece by piece: 46,XY,t(9;22).
  'karyo-read'(l) {
    const t = l === 'bn'
      ? { a: 'জোড়ায় জোড়ায় সাজানো ক্রোমোজোম', b: 'রিপোর্টের সংকেত', cap: 'ক্যারিওটাইপে সব ক্রোমোজোম জোড়া ধরে সাজানো হয়। এখানে নয় আর বাইশ নম্বর ক্রোমোজোম একটা করে টুকরো বদল করেছে, এটাই ফিলাডেলফিয়া ক্রোমোজোম। রিপোর্টে লেখা হয় t(9;22)।' }
      : { a: 'chromosomes laid out in pairs', b: 'the report code', cap: 'A karyotype lays out all the chromosomes in pairs. Here chromosomes 9 and 22 have swapped a piece each: this is the Philadelphia chromosome, written t(9;22) on the report.' };
    let body = T(14, 22, t.a, { a: 'start', size: 12.5, w: 700, fill: C.teal });
    const pairs = [[1, 56], [5, 50], [9, 42], [15, 34], [17, 30], [22, 22]];
    pairs.forEach(([n, h], i) => {
      const x = 22 + i * 56, y = 40;
      [0, 1].forEach((j) => {
        const cx = x + j * 14;
        body += `<rect x="${cx}" y="${y}" width="10" height="${h}" rx="5" fill="#8D74D8"/><rect x="${cx}" y="${y + h * 0.35}" width="10" height="3" fill="#EFE9FC"/>`;
        if (n === 9 && j === 0) body += `<rect x="${cx}" y="${y + h - 10}" width="10" height="10" rx="5" fill="${C.amber}"/>`;
        if (n === 22 && j === 0) body += `<rect x="${cx}" y="${y + h - 10}" width="10" height="10" rx="5" fill="${C.red}"/>`;
        if (n === 9 && j === 1) body += `<rect class="kr-sw" x="${cx}" y="${y + h - 10}" width="10" height="10" rx="5" fill="${C.red}"/>`;
        if (n === 22 && j === 1) body += `<rect class="kr-sw" x="${cx}" y="${y + h - 10}" width="10" height="10" rx="5" fill="${C.amber}"/>`;
      });
      body += `<text x="${x + 12}" y="${118}" text-anchor="middle" font-size="12.5" font-weight="700" fill="${n === 9 || n === 22 ? C.red : C.muted}">${n}</text>`;
    });
    body += T(14, 150, t.b, { a: 'start', size: 12.5, w: 700, fill: C.teal });
    body += `<rect x="14" y="160" width="332" height="34" rx="10" fill="#fff" stroke="${C.mintLine}" stroke-width="1.5"/>`;
    body += `<text x="30" y="183" font-size="15" font-weight="700" font-family="monospace"><tspan class="kr-c kr-c0" fill="${C.ink}">46,</tspan><tspan class="kr-c kr-c1" fill="${C.ink}">XY,</tspan><tspan class="kr-c kr-c2" fill="${C.red}">t(9;22)</tspan></text>`;
    return {
      cap: t.cap,
      svg: svg('kr', 360, 204, t.cap,
        '.kr-sw{animation:krs 2.4s ease-in-out infinite alternate}@keyframes krs{from{opacity:.35}to{opacity:1}}' +
                '.kr-c{opacity:0;animation:krc 6s ease-in-out infinite}.kr-c1{animation-delay:.8s}.kr-c2{animation-delay:1.6s}@keyframes krc{0%{opacity:0}12%,85%{opacity:1}100%{opacity:0}}' +
        '@media (prefers-reduced-motion:reduce){.kr-sw{animation:none;opacity:1}.kr-c{animation:none;opacity:1}}',
        body),
    };
  },
  // IHC: the same cells three times. The usual stain leaves them alike; CD20 colours most; CD3 colours the few others.
  // Blood clotting tests, the five parts. A small test tube: x,y is the middle of the top edge.
  'pt-threads'(l) {
    const t = l === 'bn'
      ? { r: [['প্লেটলেট কাটা জায়গা বন্ধ করে', 'সিবিসি গোনে, কত আছে'], ['ক্লটিং ফ্যাক্টর কাজ এগিয়ে দেয়', 'পিটি আর এপিটিটি সময় মাপে'], ['সুতো জমাটটাকে ধরে রাখে', 'ফাইব্রিনোজেন পরীক্ষা মাপে']],
          cap: 'কেটে গেলে আগে প্লেটলেট আসে, তারপর ক্লটিং ফ্যাক্টর একটার পর একটা কাজ করে, শেষে ফাইব্রিনোজেন থেকে সুতো তৈরি হয়। তিনটে পরীক্ষা এই কাজের আলাদা আলাদা অংশ দেখে।' }
      : { r: [['Platelets plug the cut', 'a blood count counts them'], ['Clotting factors pass it on', 'PT and APTT time this'], ['Threads hold the plug', 'the fibrinogen test measures this']],
          cap: 'After a cut, platelets come first, then the clotting factors work one after another, and at the end fibrinogen is made into threads. The tests look at different parts of this work.' };
    const P = '#7A5AD1';
    const wall = (y) => `<rect x="14" y="${y + 6}" width="104" height="56" rx="12" fill="${C.vessel}"/><path d="M14 ${y + 14}h34M84 ${y + 14}h34M14 ${y + 58}h104" stroke="${C.red}" stroke-width="5" stroke-linecap="round" opacity=".75"/>`;
    const plug = (y) => [[52, 14], [61, 9], [70, 9], [79, 14], [57, 20], [66, 18], [75, 21]].map(([x, d]) => `<ellipse cx="${x}" cy="${y + d + 2}" rx="7" ry="5" fill="${P}"/>`).join('');
    let body = '';
    t.r.forEach(([h, s], i) => {
      const y = 8 + i * 76;
      body += `<g class="pth-r" style="animation-delay:${i * 2}s">` + wall(y);
      if (i === 0) body += plug(y);
      if (i === 1) body += plug(y) + [28, 47, 66, 85, 104].map((x, k) => `<g class="pth-f" style="animation-delay:${(2 + k * 0.35).toFixed(2)}s"><circle cx="${x}" cy="${y + 42}" r="8" fill="${C.amber}"/>` + (k < 4 ? `<path d="M${x + 9} ${y + 42}h1" stroke="${C.ink}" stroke-width="3" stroke-linecap="round"/>` : '') + '</g>').join('');
      if (i === 2) body += plug(y) + `<path class="pth-t" d="M44 ${y + 6}C56 ${y + 28} 70 ${y + 2} 88 ${y + 24}M44 ${y + 22}C58 ${y + 4} 74 ${y + 32} 88 ${y + 8}M50 ${y + 30}C60 ${y + 12} 72 ${y + 12} 82 ${y + 30}" fill="none" stroke="${C.ink}" stroke-width="2.2" stroke-linecap="round"/>`;
      body += T(132, y + 30, h, { a: 'start', size: 13.5, w: 700, fill: C.teal }) + T(132, y + 50, s, { a: 'start', size: 12.5, fill: C.muted }) + '</g>';
    });
    return {
      cap: t.cap,
      svg: svg('pth', 360, 236, t.cap,
        '.pth-r{animation:pthr 8s ease-in-out infinite}@keyframes pthr{0%,3%{opacity:.4}10%,60%{opacity:1}80%,100%{opacity:.4}}' +
        '.pth-f{animation:pthf 8s ease-in-out infinite}@keyframes pthf{0%,3%{opacity:.15}10%,80%{opacity:1}100%{opacity:.15}}' +
        '.pth-t{stroke-dasharray:120;animation:ptht 8s ease-in-out 4s infinite}@keyframes ptht{0%,4%{stroke-dashoffset:120}30%,85%{stroke-dashoffset:0}100%{stroke-dashoffset:120}}' +
        '@media (prefers-reduced-motion:reduce){.pth-r,.pth-f{opacity:1}.pth-t{stroke-dashoffset:0}}',
        body),
    };
  },
  'mix-tubes'(l) {
    const t = l === 'bn'
      ? { you: 'আপনার', ok: 'সুস্থ', mix: 'মেশানোর পরে', r: [['কিছু কম আছে', 'সময়ে জমল'], ['কিছু বাধা দিচ্ছে', 'এখনো দেরি']],
          cap: 'উপরে আপনার প্লাজমায় একটা ক্লটিং ফ্যাক্টর (হলুদ) কম, সুস্থ প্লাজমা মেশাতে জমাট বাঁধল। নিচে একটা অ্যান্টিবডি (লাল) বাধা দিচ্ছে, তাই মেশানোর পরেও দেরি হচ্ছে।' }
      : { you: 'yours', ok: 'ordinary', mix: 'after mixing', r: [['Something is missing', 'clots on time'], ['Something is blocking', 'still slow']],
          cap: 'At the top, your plasma is short of a clotting factor (yellow), and ordinary plasma supplies it, so the mixture clots. Below, an antibody (red) is blocking, so the mixture is still slow.' };
    const LIQ = '#F6E3B4';
    const tube = (x, y, fill) => `<path d="M${x - 19} ${y}v52a19 19 0 0 0 38 0v-52" fill="#fff" stroke="${C.teal2}" stroke-width="2.2"/><path d="M${x - 17} ${y + 14}v38a17 17 0 0 0 34 0v-38z" fill="${fill}"/>`;
    const dot = (x, y) => `<circle cx="${x}" cy="${y}" r="3.8" fill="${C.amber}" stroke="#B8741B"/>`;
    const Y = (x, y) => `<path d="M${x} ${y + 6}v-6l-5 -6M${x} ${y}l5 -6" fill="none" stroke="${C.red}" stroke-width="2.6" stroke-linecap="round"/>`;
    let body = T(66, 18, t.you, { size: 12.5, fill: C.muted }) + T(146, 18, t.ok, { size: 12.5, fill: C.muted }) + T(270, 18, t.mix, { size: 12.5, fill: C.muted });
    t.r.forEach(([h, out], i) => {
      const y = 28 + i * 124;
      body += tube(66, y, LIQ) + tube(146, y, LIQ) + tube(270, y, LIQ);
      body += T(106, y + 44, '+', { size: 22, w: 700, fill: C.teal2 }) + `<path class="mxt-a" d="M182 ${y + 38}h44m-9 -8l9 8l-9 8" fill="none" stroke="${C.teal2}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`;
      body += [[138, 26], [153, 30], [141, 41], [152, 46], [145, 57]].map(([x, d]) => dot(x, y + d)).join('');
      if (i === 0) {
        body += `<g class="mxt-c"><path d="M255 ${y + 24}c5 -5 10 2 15 -2s10 -3 15 2v28a15 15 0 0 1 -30 0z" fill="#E3AE55"/><path d="M257 ${y + 30}c9 10 16 -6 26 6M257 ${y + 44}c8 -9 17 8 26 -3M262 ${y + 58}c6 -6 10 4 16 -2" fill="none" stroke="${C.ink}" stroke-width="1.8" opacity=".75"/></g>`;
      } else {
        body += Y(59, y + 30) + Y(73, y + 38) + Y(61, y + 52);
        body += [[260, 26], [280, 31], [262, 46], [277, 53]].map(([x, d]) => dot(x, y + d)).join('') + `<g class="mxt-y">${Y(261, y + 34)}${Y(280, y + 39)}${Y(269, y + 56)}</g>`;
      }
      body += T(106, y + 92, h, { size: 13.5, w: 700, fill: C.teal }) + T(270, y + 92, out, { size: 13.5, w: 700, fill: i ? C.red : C.teal2 });
    });
    return {
      cap: t.cap,
      svg: svg('mxt', 360, 258, t.cap,
        '.mxt-a{animation:mxta 3s ease-in-out infinite}@keyframes mxta{0%,100%{transform:translateX(-4px)}50%{transform:translateX(4px)}}' +
        '.mxt-c{animation:mxtc 7s ease-in-out infinite}@keyframes mxtc{0%,12%{opacity:0}40%,90%{opacity:1}100%{opacity:0}}' +
        '.mxt-y{animation:mxty 3.5s ease-in-out infinite}@keyframes mxty{0%,100%{transform:translateY(-2px)}50%{transform:translateY(3px)}}' +
        '@media (prefers-reduced-motion:reduce){.mxt-c{opacity:1}}',
        body),
    };
  },
  'plt-light'(l) {
    const t = l === 'bn'
      ? { r: [['আগে: ঘোলাটে', 'আলো কম পেরোয়'], ['পরে: জোট বেঁধেছে', 'আলো বেশি পেরোয়']],
          cap: 'প্লেটলেট (বেগুনি) ভেসে থাকলে তরলটা ঘোলা, আলো কম পেরোয়। জাগানোর জিনিস মেশালে সুস্থ প্লেটলেট জোট বাঁধে, আলো বেশি পেরোয়। যন্ত্র আলোটাই মাপে।' }
      : { r: [['Before: cloudy', 'little light gets through'], ['After: clumped', 'more light gets through']],
          cap: 'While the platelets (purple) are floating, the liquid is cloudy and little light gets through. When a substance that wakes them is added, healthy platelets clump and more light passes. The machine measures the light.' };
    const P = '#7A5AD1', L = '#FFD978';
    const at = [[-20, -22], [-7, -27], [9, -21], [21, -26], [-23, -7], [-10, -11], [5, -6], [19, -9], [-18, 8], [-3, 6], [12, 9], [24, 5], [-22, 23], [-8, 21], [7, 25], [21, 21]];
    const to = [[-12, 14], [14, 18]];
    let body = '';
    t.r.forEach(([h, s], i) => {
      const y = 62 + i * 116, cx = 180;
      body += `<circle cx="34" cy="${y}" r="17" fill="${L}" stroke="${C.amber}" stroke-width="2.4"/><path d="M28 ${y + 21}h12M30 ${y + 26}h8" stroke="${C.muted}" stroke-width="3" stroke-linecap="round"/>` +
        `<rect x="56" y="${y - 11}" width="82" height="22" fill="${L}" opacity=".95"/>` +
        `<rect${i ? ' class="plt-b"' : ''} x="222" y="${y - 11}" width="100" height="22" fill="${L}" opacity="${i ? 0.95 : 0.18}"/>` +
        `<rect x="324" y="${y - 24}" width="16" height="48" rx="5" fill="${C.teal2}"/>` +
        `<rect x="138" y="${y - 40}" width="84" height="80" rx="12" fill="#FBF3DD" stroke="${C.teal2}" stroke-width="2.4"/>`;
      at.forEach(([dx, dy], k) => {
        const [a, b] = to[k % 2], j = [[0, 0], [9, -3], [-9, -2], [3, -9], [-4, 8], [7, 7], [-12, 6], [12, 4]][k >> 1];
        const x = i ? a + j[0] : dx * 1.35, q = i ? b + j[1] : dy;
        body += `<ellipse${i ? ` class="plt-p" style="--dx:${(dx * 1.35 - x).toFixed(1)}px;--dy:${(dy - q).toFixed(1)}px"` : ''} cx="${(cx + x).toFixed(1)}" cy="${(y + q).toFixed(1)}" rx="5.4" ry="4.2" fill="${P}"/>`;
      });
      body += T(20, y + 58, h, { a: 'start', size: 13.5, w: 700, fill: C.teal }) + T(340, y + 58, s, { a: 'end', size: 12.5, fill: C.muted });
    });
    return {
      cap: t.cap,
      svg: svg('plt', 360, 244, t.cap,
        '.plt-p{animation:pltp 8s ease-in-out infinite}@keyframes pltp{0%,12%{transform:translate(var(--dx),var(--dy))}45%,88%{transform:none}100%{transform:translate(var(--dx),var(--dy))}}' +
        '.plt-b{animation:pltb 8s ease-in-out infinite}@keyframes pltb{0%,12%{opacity:.18}45%,88%{opacity:.95}100%{opacity:.18}}',
        body),
    };
  },
  'factor-level'(l) {
    const t = l === 'bn'
      ? { c: [['সিভিয়ার', 'প্রায় নেই'], ['মডারেট', 'অল্প একটু'], ['মাইল্ড', 'আর একটু বেশি'], ['সাধারণত', 'যথেষ্ট']],
          cap: 'হিমোফিলিয়ায় রক্তে একটা ক্লটিং ফ্যাক্টর (হলুদ) কম থাকে। যত কম, তত সহজে রক্তক্ষরণ হয়। ছবিটা শুধু বোঝানোর জন্য, মাপ মিলিয়ে আঁকা নয়।' }
      : { c: [['Severe', 'hardly any'], ['Moderate', 'a little'], ['Mild', 'some more'], ['Most people', 'enough']],
          cap: 'In haemophilia the blood is short of one clotting factor (yellow). The less there is, the more easily a person bleeds. The drawing only shows the idea and is not to scale.' };
    const fillH = [5, 18, 42, 96];
    let body = '';
    t.c.forEach(([h, s], i) => {
      const x = 48 + i * 88, top = 16, hh = fillH[i];
      body += `<clipPath id="fcl${l}${i}"><path d="M${x - 19} ${top}v92a19 19 0 0 0 38 0v-92z"/></clipPath>` +
        `<path d="M${x - 21} ${top}v92a21 21 0 0 0 42 0v-92" fill="#fff" stroke="${C.teal2}" stroke-width="2.4"/>` +
        `<g clip-path="url(#fcl${l}${i})"><rect class="fcl-f" style="animation-delay:${i * 0.4}s" x="${x - 19}" y="${top + 111 - hh}" width="38" height="${hh + 4}" fill="${C.amber}"/></g>` +
        `<path d="M${x - 26} ${top}h52" stroke="${C.teal2}" stroke-width="3.4" stroke-linecap="round"/>` +
        T(x, 156, h, { size: 13.5, w: 700, fill: i < 3 ? C.teal : C.muted }) + T(x, 175, s, { size: 12.5, fill: C.muted });
    });
    return {
      cap: t.cap,
      svg: svg('fcl', 360, 188, t.cap,
        '.fcl-f{animation:fclf 7s ease-in-out infinite}@keyframes fclf{0%{transform:translateY(112px)}35%,92%{transform:none}100%{transform:translateY(112px)}}',
        body),
    };
  },
  'inhib-tube'(l) {
    const t = l === 'bn'
      ? { a: 'মেশানোর সময়', b: 'দু ঘণ্টা গরম রাখার পরে', r: [['ইনহিবিটর নেই', 'ফ্যাক্টর এখনো কাজ করছে'], ['ইনহিবিটর আছে', 'অল্পই বাকি']],
          cap: 'বেথেসডা অ্যাসেতে সুস্থ প্লাজমার ফ্যাক্টর (হলুদ) রোগীর প্লাজমার সঙ্গে মিশিয়ে গরম রাখা হয়। ইনহিবিটর (লাল) থাকলে ফ্যাক্টর আটকা পড়ে। যত কম বাকি, ইনহিবিটর তত জোরালো।' }
      : { a: 'when mixed', b: 'after two warm hours', r: [['No inhibitor', 'the factor still works'], ['With an inhibitor', 'only a little is left']],
          cap: 'In the Bethesda assay, the factor in ordinary plasma (yellow) is mixed with the patient\'s plasma and kept warm. An inhibitor (red) blocks the factor. The less there is left, the stronger the inhibitor.' };
    const LIQ = '#FBF3DD';
    const box = (x, y) => `<rect x="${x - 52}" y="${y}" width="104" height="58" rx="14" fill="${LIQ}" stroke="${C.teal2}" stroke-width="2.2"/>`;
    const pts = [[-36, 17], [-14, 13], [9, 19], [33, 15], [-30, 40], [-8, 37], [14, 42], [37, 38]];
    const dot = (x, y, dead) => dead
      ? `<g><circle cx="${x}" cy="${y}" r="6" fill="#E9E2CF" stroke="${C.muted}" stroke-width="1.4"/><path d="M${x} ${y + 13}v-5l-5 -6M${x} ${y + 8}l5 -6" fill="none" stroke="${C.red}" stroke-width="2.6" stroke-linecap="round"/></g>`
      : `<circle cx="${x}" cy="${y}" r="6" fill="${C.amber}" stroke="#B8741B"/>`;
    const Y = (x, y) => `<path d="M${x} ${y + 6}v-6l-5 -6M${x} ${y}l5 -6" fill="none" stroke="${C.red}" stroke-width="2.6" stroke-linecap="round"/>`;
    let body = T(84, 18, t.a, { size: 12.5, fill: C.muted }) + T(262, 18, t.b, { size: 12.5, fill: C.muted });
    t.r.forEach(([h, s], i) => {
      const y = 28 + i * 102;
      body += box(84, y) + box(262, y) + `<path class="inh-a" d="M152 ${y + 29}h36m-9 -8l9 8l-9 8" fill="none" stroke="${C.teal2}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`;
      body += pts.map(([dx, dy]) => dot(84 + dx, y + dy)).join('');
      if (i) body += [[-25, 28], [-2, 27], [22, 29], [44, 27]].map(([dx, dy]) => Y(84 + dx, y + dy)).join('');
      body += pts.map(([dx, dy], k) => {
        const dead = i && k !== 2 && k !== 4;
        return dead ? `${dot(262 + dx, y + dy - 3, 1)}<g class="inh-d" style="animation-delay:${(k * 0.25).toFixed(2)}s">${dot(262 + dx, y + dy - 3)}</g>` : dot(262 + dx, y + dy);
      }).join('');
      body += T(84, y + 78, h, { size: 13.5, w: 700, fill: C.teal }) + T(262, y + 78, s, { size: 12.5, w: 700, fill: i ? C.red : C.teal2 });
    });
    return {
      cap: t.cap,
      svg: svg('inh', 360, 218, t.cap,
        '.inh-a{animation:inha 3s ease-in-out infinite}@keyframes inha{0%,100%{transform:translateX(-4px)}50%{transform:translateX(4px)}}' +
        '.inh-d{opacity:0;animation:inhd 8s ease-in-out infinite}@keyframes inhd{0%,15%{opacity:1}40%,92%{opacity:0}100%{opacity:1}}',
        body),
    };
  },
  'dd-bits'(l) {
    const t = l === 'bn'
      ? { a: ['সুতোয় বাঁধা জমাট'], b: ['কাটা টুকরো, ডি-ডাইমার'],
          cap: 'জমাটকে ধরে রাখে ফাইব্রিনের সুতো। কাজ ফুরোলে শরীর সুতো কেটে জমাট খোলে, আর কাটা টুকরো (বেগুনি) রক্তে ভেসে যায়। ল্যাবরেটরি এই টুকরোই মাপে।' }
      : { a: ['The clot, tied by threads'], b: ['Cut pieces, D-dimer'],
          cap: 'Threads of fibrin hold a clot together. When its work is done the body cuts the threads, and the cut pieces (purple) float away in the blood. The laboratory measures these pieces.' };
    const P = '#7A5AD1';
    const bit = `<path d="M-6 0h12" stroke="${P}" stroke-width="3"/><circle cx="-7" r="5" fill="${P}"/><circle cx="7" r="5" fill="${P}"/>`;
    let body = `<rect x="6" y="16" width="348" height="118" rx="26" fill="${C.vessel}"/><path d="M20 16h320M20 134h320" stroke="${C.red}" stroke-width="5" stroke-linecap="round" opacity=".7"/>`;
    body += [[44, 48], [72, 40], [100, 52], [52, 78], [82, 72], [112, 82], [44, 106], [74, 104], [104, 110]].map(([x, y]) => `<g transform="translate(${x},${y})">${cell(13, false)}</g>`).join('');
    body += `<path d="M26 40C54 66 84 26 126 58M24 74C56 52 88 100 130 74M26 108C58 84 90 124 128 100M38 28C50 60 40 90 58 122M76 26C66 60 98 84 82 124M110 34C98 66 122 90 112 122" fill="none" stroke="${C.ink}" stroke-width="2.2" stroke-linecap="round" opacity=".85"/>`;
    body += `<g class="ddb-k"><path d="M136 62l14 -10M136 62l14 10" stroke="${C.teal2}" stroke-width="3.2" stroke-linecap="round"/><circle cx="133" cy="54" r="4.500" fill="none" stroke="${C.teal2}" stroke-width="2.6"/><circle cx="133" cy="70" r="4.500" fill="none" stroke="${C.teal2}" stroke-width="2.6"/></g>`;
    body += [[176, 44, -20], [204, 88, 30], [236, 56, 10], [262, 104, -35], [288, 46, 40], [318, 82, -10], [186, 112, 5]].map(([x, y, r], i) => `<g class="ddb-b" style="animation-delay:-${(i * 1.1).toFixed(1)}s"><g transform="translate(${x},${y}) rotate(${r})">${bit}</g></g>`).join('');
    body += T(80, 160, t.a[0], { size: 13.5, w: 700, fill: C.teal }) + T(256, 160, t.b[0], { size: 13.5, w: 700, fill: P });
    return {
      cap: t.cap,
      svg: svg('ddb', 360, 172, t.cap,
        '.ddb-b{animation:ddbb 7.7s linear infinite}@keyframes ddbb{0%{transform:translateX(-34px);opacity:0}18%,80%{opacity:1}100%{transform:translateX(26px);opacity:0}}' +
        '.ddb-k{animation:ddbk 2.6s ease-in-out infinite}@keyframes ddbk{0%,100%{transform:translateX(3px)}50%{transform:translateX(-5px)}}',
        body),
    };
  },
  'inr-dial'(l) {
    const t = l === 'bn'
      ? { a: 'সহজে জমাট', b: 'আপনার ঠিক জায়গা', c: 'সহজে রক্ত পড়া',
          cap: 'আইএনআর দেখায় কাঁটা কোথায় আছে। শাক কমবেশি হলে, নতুন ওষুধ খেলে বা ট্যাবলেট বাদ গেলে কাঁটা সরে যেতে পারে। তখন দরকার হলে ডাক্তারবাবু ওয়ারফারিন বদলে কাঁটা মাঝখানে ফেরান।' }
      : { a: 'clots easily', b: 'right for you', c: 'bleeds easily',
          cap: 'INR shows where the needle stands. A change in greens, a new medicine or a missed tablet can move it. The doctor may then change the warfarin to bring it back to the middle.' };
    const P = (d, r) => `${(180 + r * Math.cos(d * Math.PI / 180)).toFixed(1)} ${(152 - r * Math.sin(d * Math.PI / 180)).toFixed(1)}`;
    const arc = (d1, d2, col) => `<path d="M${P(d1, 104)}A104 104 0 0 1 ${P(d2, 104)}" fill="none" stroke="${col}" stroke-width="26"/>`;
    const body = arc(178, 124, C.rose) + arc(121, 59, C.teal2) + arc(56, 2, C.amber) +
      `<g class="ind-n"><path d="M180 152V62" stroke="${C.ink}" stroke-width="5" stroke-linecap="round"/></g><circle cx="180" cy="152" r="11" fill="${C.ink}"/><circle cx="180" cy="152" r="4" fill="#fff"/>` +
      T(180, 24, t.b, { size: 14.5, w: 700, fill: C.teal2 }) + T(76, 178, t.a, { size: 14, w: 700, fill: C.red }) + T(284, 178, t.c, { size: 14, w: 700, fill: '#8A5A12' });
    return {
      cap: t.cap,
      svg: svg('ind', 360, 192, t.cap,
        '.ind-n{transform-origin:180px 152px;animation:indn 11s ease-in-out infinite}@keyframes indn{0%,12%{transform:rotate(0)}26%,38%{transform:rotate(-52deg)}52%,64%{transform:rotate(0)}76%,86%{transform:rotate(50deg)}100%{transform:rotate(0)}}',
        body),
    };
  },
  'three-low'(l) {
    const t = l === 'bn'
      ? { p: [['ম্যারো কম', 'তৈরি করছে'], ['কণিকা নষ্ট', 'হচ্ছে'], ['বড় প্লীহা', 'আটকে রাখছে']],
          cap: 'লোহিত কণিকা (লাল), শ্বেতকণিকা (নীল) আর প্লেটলেট (বেগুনি) একসঙ্গে কমে মূলত তিনভাবে। কোনটা হচ্ছে, পরীক্ষায় বোঝা যায়।' }
      : { p: [['Marrow makes', 'too few'], ['Cells are', 'destroyed'], ['A large spleen', 'holds them back']],
          cap: 'Red cells (red), white cells (blue) and platelets (purple) mostly fall together in one of three ways. The tests show which.' };
    const r = cell(9, false), w = `<circle r="9" fill="#fff" stroke="#2D6E8E" stroke-width="2.2"/><circle r="4" fill="#2D6E8E"/>`, p = `<ellipse rx="6" ry="4.200" fill="#7A5AD1"/>`;
    const at = (x, y, g, c = '', d = 0) => `<g transform="translate(${x},${y})"><g${c ? ` class="${c}" style="animation-delay:-${d}s"` : ''}>${g}</g></g>`;
    let body = [2, 122, 242].map((x) => `<rect x="${x}" y="4" width="116" height="138" rx="16" fill="${C.mint}"/>`).join('');
    body += `<path d="M22 26a11 11 0 0 1 20-4 11 11 0 0 1 19 9v44a11 11 0 0 1-19 9 11 11 0 0 1-20-4z" fill="#fff" stroke="${C.muted}" stroke-width="2.4"/><rect x="31" y="34" width="21" height="40" rx="9" fill="${C.rose}" opacity=".55"/>`;
    body += at(80, 34, r, 'tlw-m', 0) + at(80, 62, w, 'tlw-m', 1.6) + at(82, 88, p, 'tlw-m', 3.2) + `<path d="M20 116h80" stroke="${C.mintLine}" stroke-width="16" stroke-linecap="round"/>` + at(44, 116, r) + at(78, 116, p);
    const x0 = 180, crack = `<path d="M-4-12l3 7-4 5 5 6-2 7" fill="none" stroke="${C.ink}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>`;
    body += at(x0 - 28, 36, r + crack, 'tlw-x', 0) + at(x0 + 24, 48, w + crack, 'tlw-x', 1.2) + at(x0 - 22, 80, p + `<path d="M-7-6L7 6M7-6L-7 6" stroke="${C.ink}" stroke-width="2.200" stroke-linecap="round"/>`, 'tlw-x', 2.4) + at(x0 + 28, 88, r + crack, 'tlw-x', 3.2) + `<path d="M140 116h80" stroke="${C.mintLine}" stroke-width="16" stroke-linecap="round"/>` + at(166, 116, w) + at(202, 116, p);
    body += `<path d="M272 20c26-8 54 8 58 38 4 26-14 44-32 42-14-2-8-16-16-26-10-12-30-10-30-30 0-14 8-20 20-24z" fill="#A9553F" opacity=".85"/>` +
      at(290, 40, r, 'tlw-s', 0) + at(312, 58, w, 'tlw-s', 1) + at(286, 62, p, 'tlw-s', 2) + at(306, 82, r, 'tlw-s', 3) + at(268, 44, p, 'tlw-s', 1.5) + `<path d="M260 116h80" stroke="${C.mintLine}" stroke-width="16" stroke-linecap="round"/>` + at(284, 116, r) + at(320, 116, p);
    [60, 180, 300].forEach((x, i) => { body += T(x, 163, t.p[i][0], { size: 13.5, w: 700, fill: C.teal }) + T(x, 181, t.p[i][1], { size: 13.5, w: 700, fill: C.teal }); });
    return {
      cap: t.cap,
      svg: svg('tlw', 360, 192, t.cap,
        '.tlw-m{animation:tlwm 4.8s ease-in-out infinite}@keyframes tlwm{0%{transform:translateX(-32px);opacity:0}35%,70%{transform:none;opacity:1}100%{transform:translateX(12px);opacity:0}}' +
        '.tlw-x{animation:tlwx 4.8s ease-in-out infinite}@keyframes tlwx{0%,45%{opacity:1;transform:none}80%,92%{opacity:.12;transform:scale(1.25)}100%{opacity:1}}' +
        '.tlw-s{animation:tlws 4s ease-in-out infinite}@keyframes tlws{0%,100%{transform:translate(-2px,1px)}50%{transform:translate(3px,-3px)}}',
        body),
    };
  },
  'iron-drip'(l) {
    const t = l === 'bn'
      ? { a: 'আয়রনের ড্রিপ', b: 'বোন ম্যারো', c: 'নতুন লোহিত কণিকা', d: 'রক্তনালি',
          cap: 'আয়রনের কণা (বাদামি) শিরা দিয়ে বোন ম্যারোয় যায়। ম্যারো তাই দিয়ে নতুন লোহিত কণিকা বানায়। তাই হিমোগ্লোবিন বাড়ে কয়েক সপ্তাহ ধরে।' }
      : { a: 'iron drip', b: 'bone marrow', c: 'new red cells', d: 'vein',
          cap: 'Grains of iron (brown) travel through the vein to the bone marrow. The marrow uses them to make new red cells, which is why the count climbs over weeks.' };
    const grain = `<circle r="6" fill="#F1D9B8" stroke="#B4692F" stroke-width="1.5"/><circle r="3" fill="#7A4320"/>`;
    let body = `<path d="M56 78v20c0 16 8 24 22 24" fill="none" stroke="${C.teal2}" stroke-width="3.2"/><rect x="32" y="14" width="48" height="52" rx="11" fill="#fff" stroke="${C.teal2}" stroke-width="2.6"/><path d="M34 32h44v23a10 10 0 0 1-10 10H44a10 10 0 0 1-10-10z" fill="#A8642F" opacity=".8"/><path d="M56 6v8" stroke="${C.muted}" stroke-width="3" stroke-linecap="round"/><rect x="50" y="66" width="12" height="14" rx="4" fill="${C.mint}" stroke="${C.teal2}" stroke-width="2"/><circle class="ird-d" cx="56" cy="72" r="2.600" fill="#A8642F"/>`;
    body += `<rect x="76" y="106" width="284" height="34" fill="${C.vessel}"/><path d="M76 106h284M76 140h284" stroke="${C.red}" stroke-width="4" opacity=".65"/>`;
    body += [0, 1, 2, 3].map((k) => `<g class="ird-i" style="animation-delay:-${(k * 1.75).toFixed(2)}s"><g transform="translate(86,${118 + (k % 2) * 11})">${grain}</g></g>`).join('');
    body += `<rect x="168" y="36" width="76" height="104" rx="20" fill="#fff" stroke="${C.muted}" stroke-width="2.6"/><rect x="178" y="46" width="56" height="84" rx="14" fill="${C.rose}" opacity=".5"/>` +
      [[192, 62], [216, 72], [198, 92], [222, 104], [196, 116]].map(([x, y], i) => `<g transform="translate(${x},${y})">${i % 2 ? cell(7, false) : grain}</g>`).join('');
    body += [0, 1, 2].map((k) => `<g class="ird-r" style="animation-delay:-${(k * 2.33).toFixed(2)}s"><g transform="translate(256,${120 + (k % 2) * 7})">${cell(9, false)}</g></g>`).join('');
    body += T(92, 38, t.a, { a: 'start', size: 13, w: 700, fill: '#8A4A1C' }) + T(206, 160, t.b, { size: 13.5, w: 700, fill: C.teal }) + T(302, 94, t.c, { size: 13, w: 700, fill: C.red }) + T(114, 160, t.d, { size: 13, fill: C.muted });
    return {
      cap: t.cap,
      svg: svg('ird', 360, 172, t.cap,
        '.ird-d{animation:irdd 1.6s ease-in infinite}@keyframes irdd{0%{transform:none;opacity:1}100%{transform:translateY(22px);opacity:0}}' +
        '.ird-i{animation:irdi 7s linear infinite}@keyframes irdi{0%{transform:none;opacity:0}10%,80%{opacity:1}100%{transform:translateX(78px);opacity:0}}' +
        '.ird-r{animation:irdr 7s linear infinite}@keyframes irdr{0%{transform:none;opacity:0}12%,85%{opacity:1}100%{transform:translateX(90px);opacity:0}}',
        body),
    };
  },
  'ttp-scissors'(l) {
    const t = l === 'bn'
      ? { a: 'সাধারণ অবস্থা: কাঁচি সুতো ছেঁটে রাখে', b: 'টিটিপি: সুতো লম্বা, প্লেটলেট আটকে যায়',
          cap: 'ADAMTS13 প্রোটিন কাঁচির মতো আঠালো সুতো ছেঁটে রাখে। টিটিপিতে কাঁচি কাজ করে না, সুতোয় প্লেটলেট (বেগুনি) আটকে সরু রক্তনালি বন্ধ হয়ে যায়, আর লোহিত কণিকা ছিঁড়ে যায়।' }
      : { a: 'Usually: the scissors trim the strands', b: 'TTP: long strands catch platelets',
          cap: 'The ADAMTS13 protein trims the sticky strands like scissors. In TTP the scissors do not work, platelets (purple) stick to the strands and block the small vessel, and red cells tear.' };
    const pl = `<ellipse rx="7" ry="5" fill="#7A5AD1"/>`;
    const tube = (y) => `<rect x="6" y="${y}" width="348" height="70" rx="20" fill="${C.vessel}"/><path d="M20 ${y}h320M20 ${y + 70}h320" stroke="${C.red}" stroke-width="5" stroke-linecap="round" opacity=".7"/>`;
    let body = T(180, 18, t.a, { size: 14, w: 700, fill: C.teal2 }) + tube(30);
    body += [60, 110, 230, 285].map((x) => `<path d="M${x} 98c3-8-5-12 0-20" fill="none" stroke="#8A5A12" stroke-width="3.2" stroke-linecap="round"/>`).join('');
    body += [0, 1, 2].map((k) => `<g class="tts-f" style="animation-delay:-${k * 3}s"><g transform="translate(30,${48 + k * 6})">${k === 1 ? pl : cell(10, false)}</g></g>`).join('');
    body += `<path d="M170 98c4-10-6-16 0-26" fill="none" stroke="#8A5A12" stroke-width="3.2" stroke-linecap="round"/><g transform="translate(176,70)"><g class="tts-u"><path d="M-14 0L20-9" stroke="${C.teal}" stroke-width="4" stroke-linecap="round"/><circle cx="26" cy="-11" r="6" fill="none" stroke="${C.teal}" stroke-width="3.4"/></g><g class="tts-l"><path d="M-14 0L20 9" stroke="${C.teal}" stroke-width="4" stroke-linecap="round"/><circle cx="26" cy="11" r="6" fill="none" stroke="${C.teal}" stroke-width="3.4"/></g></g>`;
    body += T(180, 130, t.b, { size: 14, w: 700, fill: C.red }) + tube(142);
    body += `<g class="tts-w"><path d="M150 209c-8-22 18-24 8-44M176 209c10-20-14-28 4-52M204 209c-10-18 14-26 4-50" fill="none" stroke="#8A5A12" stroke-width="3.2" stroke-linecap="round"/>` +
      [[150, 194], [158, 180], [162, 164], [176, 196], [174, 178], [182, 160], [202, 194], [206, 176], [209, 160], [190, 186], [192, 168]].map(([x, y], i) => `<g transform="translate(${x},${y}) rotate(${(i * 37) % 60 - 30})">${pl}</g>`).join('') + '</g>';
    body += [[42, 164], [74, 190], [106, 168]].map(([x, y], i) => `<g transform="translate(${x},${y})"><g class="tts-j" style="animation-delay:-${i * 0.7}s">${cell(10, false)}</g></g>`).join('');
    body += [[246, 168, 10], [286, 190, 120], [322, 166, 230]].map(([x, y, r]) => `<path transform="translate(${x},${y}) rotate(${r})" d="M-10 2a10 10 0 0 1 18-7l-6 3 5 6-7-1-3 6a10 10 0 0 1-7-7z" fill="${C.red}"/>`).join('');
    return {
      cap: t.cap,
      svg: svg('tts', 360, 222, t.cap,
        '.tts-f{animation:ttsf 9s linear infinite}@keyframes ttsf{0%{transform:none;opacity:0}8%,92%{opacity:1}100%{transform:translateX(300px);opacity:0}}' +
        '.tts-u{animation:ttsu 1.8s ease-in-out infinite}@keyframes ttsu{0%,100%{transform:rotate(-9deg)}50%{transform:rotate(9deg)}}.tts-l{animation:ttsl 1.8s ease-in-out infinite}@keyframes ttsl{0%,100%{transform:rotate(9deg)}50%{transform:rotate(-9deg)}}' +
        '.tts-w{animation:ttsw 5s ease-in-out infinite}@keyframes ttsw{0%,100%{transform:translateX(-1.5px)}50%{transform:translateX(1.5px)}}' +
        '.tts-j{animation:ttsj 2.4s ease-in-out infinite}@keyframes ttsj{0%,100%{transform:none}50%{transform:translateX(5px)}}',
        body),
    };
  },
  'thr-scale'(l) {
    const t = l === 'bn'
      ? { h: ['বেশিরভাগ মানুষ', 'থ্রম্বোফিলিয়া'], k: ['জমাট', 'ব্রেক'],
          cap: 'রক্তের কিছু প্রোটিন জমাট বাঁধায় (হলুদ), কিছু প্রোটিন ব্রেকের মতো রাশ টানে (সবুজ)। থ্রম্বোফিলিয়ায় পাল্লাটা জমাটের দিকে ঝুঁকে থাকে।' }
      : { h: ['Most people', 'Thrombophilia'], k: ['clotting', 'brakes'],
          cap: 'Some proteins in the blood make it clot (yellow), and others work like brakes (green). In thrombophilia the balance leans towards clotting.' };
    const pan = (x, y, items, kind) => `<path d="M${x} ${y - 36}l-26 36M${x} ${y - 36}l26 36" stroke="${C.muted}" stroke-width="1.8"/><path d="M${x - 30} ${y}h60a30 16 0 0 1 -60 0z" fill="${C.mint}" stroke="${C.teal2}" stroke-width="2.2"/>` +
      items.map(([dx, dy]) => kind ? `<rect x="${x + dx - 6}" y="${y + dy - 12}" width="12" height="12" rx="3" fill="${C.teal2}"/>` : `<circle cx="${x + dx}" cy="${y + dy - 6}" r="6" fill="${C.amber}" stroke="#B8741B"/>`).join('');
    const full = [[-15, 0], [0, 0], [15, 0], [-7, -12], [8, -12]], few = [[-7, 0], [8, 0]];
    let body = '';
    [92, 268].forEach((cx, i) => {
      body += `<path d="M${cx} 52v112M${cx - 28} 166h56" stroke="${C.teal}" stroke-width="5" stroke-linecap="round"/>`;
      const d = i ? 15 : 0, L = 50;
      const arm = `<path d="M${cx - L} ${52 + d}L${cx + L} ${52 - d}" stroke="${C.teal}" stroke-width="5" stroke-linecap="round"/><circle cx="${cx}" cy="52" r="7" fill="${C.teal}"/>`;
      body += arm + `<g class="${i ? 'ths-d' : 'ths-a'}">${pan(cx - L + (i ? 2 : 0), 90 + d, full, 0)}</g><g class="${i ? 'ths-u' : 'ths-b'}">${pan(cx + L - (i ? 2 : 0), 90 - d, i ? few : full, 1)}</g>`;
      body += T(cx - L, 130 + d, t.k[0], { size: 12.5, fill: '#8A5A12' }) + T(cx + L, 130 - d, t.k[1], { size: 12.5, fill: C.teal2 }) + T(cx, 22, t.h[i], { size: 14, w: 700, fill: i ? C.red : C.teal });
    });
    return {
      cap: t.cap,
      svg: svg('ths', 360, 178, t.cap,
        '.ths-a{animation:thsa 4s ease-in-out infinite}.ths-b{animation:thsa 4s ease-in-out -2s infinite}@keyframes thsa{0%,100%{transform:translateY(-2px)}50%{transform:translateY(2px)}}' +
        '.ths-d{animation:thsd 4s ease-in-out infinite}@keyframes thsd{0%,100%{transform:translateY(-3px)}50%{transform:translateY(3px)}}.ths-u{animation:thsd 4s ease-in-out -2s infinite}',
        body),
    };
  },
  'coombs-clump'(l) {
    const t = l === 'bn'
      ? { a: 'ধোয়া লোহিত কণিকা', b: 'তরলটা মেশানোর পরে', r: [['গায়ে অ্যান্টিবডি আছে', 'দলা পাকাল: পজিটিভ'], ['গায়ে কিছু নেই', 'আলাদা রইল: নেগেটিভ']],
          cap: 'ডাইরেক্ট কুম্বস টেস্টে ধোয়া লোহিত কণিকায় একটা তরল মেশানো হয়। কণিকার গায়ে অ্যান্টিবডি (বেগুনি) থাকলে তরলটা কণিকাগুলোকে একসঙ্গে বেঁধে ফেলে।' }
      : { a: 'washed red cells', b: 'after the liquid is added', r: [['Antibodies on the cells', 'they clump: positive'], ['Nothing on the cells', 'they stay apart: negative']],
          cap: 'In a direct Coombs test, a liquid is added to washed red cells. If there are antibodies (purple) on the cells, the liquid ties the cells together.' };
    const P = '#7A5AD1';
    const ab = (n) => Array.from({ length: n }, (_, k) => `<path transform="rotate(${k * 360 / n + 20})" d="M0 -11v-5l-4 -4M0 -16l4 -4" fill="none" stroke="${P}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>`).join('');
    const box = (x, y, w) => `<rect x="${x - w / 2}" y="${y}" width="${w}" height="88" rx="16" fill="#FFF9F2" stroke="${C.teal2}" stroke-width="2.2"/>`;
    const A = [[-44, 22], [-6, 24], [36, 26], [-28, 62], [14, 64], [50, 62]];
    const G = [[-26, 28], [0, 22], [26, 30], [-15, 53], [12, 52], [0, 74 - 4]];
    let body = T(86, 16, t.a, { size: 12.5, fill: C.muted }) + T(266, 16, t.b, { size: 12.5, fill: C.muted });
    t.r.forEach(([h, o], i) => {
      const y = 26 + i * 122;
      body += box(86, y, 146) + box(270, y, 146) + `<path class="cmb-a" d="M166 ${y + 44}h22m-8 -8l8 8l-8 8" fill="none" stroke="${C.teal2}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`;
      body += A.map(([x, q]) => `<g transform="translate(${86 + x},${y + q})">${i ? '' : ab(5)}${cell(11, false)}</g>`).join('');
      if (i) body += A.map(([x, q], k) => `<g transform="translate(${270 + x},${y + q})"><g class="cmb-f" style="animation-delay:-${k * 0.6}s">${cell(11, false)}</g></g>`).join('');
      else body += G.map(([x, q], k) => `<g transform="translate(${270 + x},${y + q})"><g class="cmb-g" style="--dx:${A[k][0] - x}px;--dy:${A[k][1] - q}px">${ab(5)}${cell(11, false)}</g></g>`).join('');
      body += T(86, y + 106, h, { size: 13, w: 700, fill: C.teal }) + T(270, y + 106, o, { size: 13, w: 700, fill: i ? C.teal2 : P });
    });
    return {
      cap: t.cap,
      svg: svg('cmb', 360, 262, t.cap,
        '.cmb-a{animation:cmba 3s ease-in-out infinite}@keyframes cmba{0%,100%{transform:translateX(-3px)}50%{transform:translateX(3px)}}' +
        '.cmb-g{animation:cmbg 7s ease-in-out infinite}@keyframes cmbg{0%,10%{transform:translate(var(--dx),var(--dy))}40%,90%{transform:none}100%{transform:translate(var(--dx),var(--dy))}}' +
        '.cmb-f{animation:cmbf 3.6s ease-in-out infinite}@keyframes cmbf{0%,100%{transform:translateY(-2px)}50%{transform:translateY(3px)}}',
        body),
    };
  },
  'smear-slide'(l) {
    const t = l === 'bn'
      ? { a: ['এক ফোঁটা রক্ত', 'পাতলা করে টানা'], b: 'মাইক্রোস্কোপে', k: ['লোহিত', 'শ্বেত', 'প্লেটলেট'],
          cap: 'কাচের স্লাইডে এক ফোঁটা রক্ত পাতলা করে টেনে রং করা হয়। তারপর মাইক্রোস্কোপে লোহিত কণিকা, শ্বেত কণিকা আর প্লেটলেট একটা একটা করে দেখা যায়।' }
      : { a: ['One drop of blood', 'drawn out thin'], b: 'Under the microscope', k: ['red cell', 'white cell', 'platelets'],
          cap: 'One drop of blood is drawn out thin on a glass slide and coloured. Under the microscope the red cells, white cells and platelets can then be seen one by one.' };
    const P = '#7A5AD1';
    let body = `<rect x="12" y="66" width="142" height="44" rx="4" fill="#F3FAF8" stroke="${C.teal2}" stroke-width="2.2"/><rect x="12" y="66" width="22" height="44" rx="4" fill="${C.mintLine}"/>` +
      `<g class="sms-f"><path d="M46 76C72 72 118 78 140 88C118 98 72 104 46 100z" fill="${C.red}" opacity=".6"/></g><circle cx="46" cy="88" r="9" fill="${C.red}"/>` +
      `<g class="sms-p"><path d="M56 62l16 0l22 -36l-16 0z" fill="#fff" opacity=".92" stroke="${C.teal2}" stroke-width="2.2" stroke-linejoin="round"/><path d="M55 62v44" stroke="${C.teal2}" stroke-width="3" stroke-linecap="round" opacity=".55"/></g>` +
      T(83, 134, t.a[0], { size: 13.5, w: 700, fill: C.teal }) + T(83, 152, t.a[1], { size: 12.5, fill: C.muted }) +
      `<path d="M162 88h18m-7 -7l7 7l-7 7" fill="none" stroke="${C.teal2}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`;
    body += `<clipPath id="smsc${l}"><circle cx="268" cy="96" r="72"/></clipPath><circle cx="268" cy="96" r="76" fill="#FFFBF4" stroke="${C.teal}" stroke-width="6"/><g clip-path="url(#smsc${l})"><g class="sms-v">`;
    body += [[222, 62], [250, 46], [292, 44], [318, 66], [212, 96], [236, 88], [330, 100], [222, 128], [250, 140], [286, 150], [314, 134], [200, 70], [344, 78], [266, 28], [270, 168], [306, 160]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="12" fill="#E8808A"/><circle cx="${x}" cy="${y}" r="5" fill="#F8D3D6"/>`).join('');
    body += `<circle cx="280" cy="98" r="22" fill="#DCD3F5" stroke="#B9A7E8" stroke-width="1.500"/><circle cx="272" cy="92" r="8" fill="${P}"/><circle cx="286" cy="92" r="7.500" fill="${P}"/><circle cx="281" cy="106" r="8" fill="${P}"/><path d="M272 92L286 92L281 106" stroke="${P}" stroke-width="4" fill="none"/>`;
    body += [[250, 112], [256, 118], [308, 116], [262, 66]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="4.500" ry="3.500" fill="${P}"/>`).join('') + '</g></g>';
    body += T(268, 194, t.b, { size: 13.5, w: 700, fill: C.teal });
    [[24, '#E8808A'], [142, '#B9A7E8'], [256, P]].forEach(([x, f], i) => { body += (i === 2 ? `<ellipse cx="${x}" cy="216" rx="6" ry="4.500" fill="${f}"/>` : `<circle cx="${x}" cy="216" r="7" fill="${f}"/>`) + T(x + 13, 221, t.k[i], { a: 'start', size: 12.5, fill: C.ink }); });
    return {
      cap: t.cap,
      svg: svg('sms', 360, 232, t.cap,
        '.sms-f{transform-origin:46px 88px;animation:smsf 6s ease-in-out infinite}@keyframes smsf{0%,12%{transform:scaleX(.05)}45%,94%{transform:none}100%{transform:scaleX(.05)}}' +
        '.sms-p{animation:smsp 6s ease-in-out infinite}@keyframes smsp{0%,12%{transform:none;opacity:1}45%{transform:translateX(84px);opacity:1}58%,92%{transform:translateX(84px);opacity:0}93%{transform:none;opacity:0}100%{transform:none;opacity:1}}' +
        '.sms-v{animation:smsv 9s ease-in-out infinite}@keyframes smsv{0%,100%{transform:translate(-5px,-3px)}50%{transform:translate(6px,4px)}}' +
        '@media (prefers-reduced-motion:reduce){.sms-p{opacity:0}}',
        body),
    };
  },
  'hplc-peaks'(l) {
    const t = l === 'bn'
      ? { r: ['বেশিরভাগ বড় মানুষ', 'বিটা থ্যালাসেমিয়ার বাহক'], up: 'বেড়েছে',
          cap: 'এইচপিএলসি-র ছবিতে প্রত্যেক রকম হিমোগ্লোবিনের একটা করে টিলা। বিটা থ্যালাসেমিয়ার বাহকদের সাধারণত HbA2-র টিলা উঁচু হয়। শুধু বোঝানোর জন্য আঁকা, মাপ মিলিয়ে নয়।' }
      : { r: ['Most grown-up people', 'A beta thalassemia carrier'], up: 'raised',
          cap: 'On an HPLC drawing every kind of hemoglobin makes its own hill. In beta thalassemia carriers the HbA2 hill is usually taller. The drawing only shows the idea and is not to scale.' };
    const hill = (x, base, w, h, f, c) => `<path class="hpl-h ${c}" style="transform-origin:${x}px ${base}px" d="M${x - w} ${base}C${x - w * 0.45} ${base} ${x - w * 0.4} ${base - h} ${x} ${base - h}S${x + w * 0.45} ${base} ${x + w} ${base}z" fill="${f}"/>`;
    let body = '';
    t.r.forEach((h, i) => {
      const base = 116 + i * 140, a2 = i ? 40 : 15;
      body += T(20, base - 90, h, { a: 'start', size: 13.5, w: 700, fill: i ? C.red : C.teal });
      body += hill(76, base, 20, 9, C.amber, 'd0') + hill(180, base, 42, 76, C.red, 'd1') + hill(290, base, 24, a2, '#7A5AD1', 'd2');
      body += `<path d="M20 ${base}h322" stroke="${C.ink}" stroke-width="2.2" stroke-linecap="round"/>`;
      body += T(76, base + 18, 'HbF', { size: 13, w: 700 }) + T(180, base + 18, 'HbA', { size: 13, w: 700 }) + T(290, base + 18, 'HbA2', { size: 13, w: 700 });
      if (i) body += T(290, base - a2 - 10, t.up, { size: 12.5, w: 700, fill: '#7A5AD1' });
    });
    return {
      cap: t.cap,
      svg: svg('hpl', 360, 282, t.cap,
        '.hpl-h{animation:hplh 8s ease-in-out infinite}.hpl-h.d1{animation-delay:.7s}.hpl-h.d2{animation-delay:1.400s}@keyframes hplh{0%,3%{transform:scaleY(.06)}22%,92%{transform:none}100%{transform:scaleY(.06)}}',
        body),
    };
  },
  'ihc-stain'(l) {
    const t = l === 'bn'
      ? { a: 'একই কোষ, তিন রকম রঙে', c: [['সাধারণ রং', 'সব এক রকম'], ['CD20', 'বেশিরভাগ রঙিন'], ['CD3', 'অল্প কটা রঙিন']],
          cap: 'সাধারণ রঙে সব কোষ প্রায় এক রকম লাগে। CD20-র রঙে বেশিরভাগ কোষ রঙিন, CD3-র রঙে মাত্র কয়েকটা। বোঝা গেল, এই টুকরোয় বি কোষই বেশি।' }
      : { a: 'the same cells, stained three ways', c: [['usual stain', 'all look alike'], ['CD20', 'most are coloured'], ['CD3', 'only a few are']],
          cap: 'With the usual stain the cells look almost alike. The CD20 stain colours most of them, and the CD3 stain only a few. So most of the cells in this piece are B cells.' };
    const P = '#7A5AD1', BR = '#9A5B21', PALE = '#DCE4F2';
    const at = [[0, 0], [-19, -8], [19, -9], [-2, -23], [-18, -31], [16, -28], [-31, 8], [-14, 14], [6, 18], [24, 11], [-23, 26], [-4, 33], [16, 32], [-34, -14], [35, -4]];
    const tcell = [3, 7, 14];
    let body = T(14, 22, t.a, { a: 'start', size: 12.5, w: 700, fill: C.teal });
    t.c.forEach(([h, s], i) => {
      const cx = 62 + i * 118, cy = 90;
      body += `<circle cx="${cx}" cy="${cy}" r="50" fill="#fff" stroke="${C.mintLine}" stroke-width="2.4"/>`;
      at.forEach(([dx, dy], k) => {
        const on = i === 1 ? !tcell.includes(k) : i === 2 ? tcell.includes(k) : false;
        body += `<circle cx="${cx + dx}" cy="${cy + dy}" r="7.4" fill="${i ? PALE : P}" opacity="${i ? 1 : 0.55}"/>` +
          (on ? `<circle class="hs hs${i}" cx="${cx + dx}" cy="${cy + dy}" r="7.4" fill="${BR}"/>` : '') +
          `<circle cx="${cx + dx}" cy="${cy + dy}" r="3" fill="${i ? '#8FA3C8' : P}"/>`;
      });
      body += T(cx, 162, h, { size: 13, w: 700, fill: C.teal }) + T(cx, 180, s, { size: 12.5, fill: C.muted });
    });
    return {
      cap: t.cap,
      svg: svg('hs-g', 360, 192, t.cap,
        '.hs{animation:hsf 6s ease-in-out infinite}.hs2{animation-delay:1.2s}@keyframes hsf{0%,8%{opacity:0}30%,88%{opacity:1}100%{opacity:0}}' +
        '@media (prefers-reduced-motion:reduce){.hs{animation:none;opacity:1}}',
        body),
    };
  },
  // Flow cytometry: cells pass one behind another through a beam of light. Those that carry the marker (green dye) glow
  // as they cross it. Below, the machine's tally: 3 of the 5 cells drawn carry it.
  'flow-beam'(l) {
    const t = l === 'bn'
      ? { a: 'কোষগুলো একটার পিছনে একটা', beam: 'আলোর রেখা', yes: 'চিহ্ন আছে, জ্বলল', no: 'চিহ্ন নেই',
          cap: 'সবুজ রং যে কোষে আটকেছে, আলোর রেখা পেরোনোর সময় সেগুলো জ্বলে ওঠে। যন্ত্র প্রতিটা কোষ দেখে আর গোনে, কত কোষে চিহ্নটা আছে।' }
      : { a: 'cells, one behind another', beam: 'beam of light', yes: 'has the marker, it glowed', no: 'does not have it',
          cap: 'Cells that the green dye has stuck to glow as they cross the beam of light. The machine looks at every cell and counts how many carry the marker.' };
    const G = '#3FB27F', PALE = '#B9A7E8', P = '#7A5AD1';
    const mk = [1, 0, 1, 1, 0], N = mk.length, D = 12.5;
    const one = (m) => `<circle r="12" fill="${PALE}"/><circle r="5" fill="${P}"/>` +
      (m ? [[0, -12], [11, -5], [8, 9], [-8, 9], [-11, -5]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.4" fill="${G}"/>`).join('') : '');
    let body = T(14, 22, t.a, { a: 'start', size: 12.5, w: 700, fill: C.teal }) + T(180, 48, t.beam, { size: 12.5, w: 700, fill: C.amber }) +
      `<rect x="8" y="78" width="344" height="48" rx="24" fill="${C.mint}" stroke="${C.mintLine}" stroke-width="2"/>` +
      `<rect class="fb-b" x="173" y="56" width="14" height="92" rx="7" fill="#FFD978"/>`;
    mk.forEach((m, i) => {
      const s = `style="--x:${36 + i * 72}px;animation-delay:-${((D / N) * i).toFixed(2)}s"`;
      body += `<g class="fb-c" ${s}>` +
        (m ? `<circle class="fb-h" style="animation-delay:-${((D / N) * i).toFixed(2)}s${i === 2 ? ';--o:1' : ''}" cy="102" r="21" fill="${G}"/>` : '') +
        `<g transform="translate(0,102)">${one(m)}</g></g>`;
    });
    const row = (y, m, n, s) => { let g = ''; for (let k = 0; k < n; k++) g += `<g transform="translate(${30 + k * 32},${y}) scale(.8)">${one(m)}</g>`; return g + T(122, y + 5, s, { a: 'start', size: 13, w: 700, fill: m ? C.teal2 : C.muted }); };
    body += row(178, 1, 3, t.yes) + row(210, 0, 2, t.no);
    return {
      cap: t.cap,
      svg: svg('fb', 360, 230, t.cap,
        `.fb-c{transform:translateX(var(--x));animation:fbm ${D}s linear infinite}@keyframes fbm{0%{transform:translateX(24px);opacity:0}6%{opacity:1}94%{opacity:1}100%{transform:translateX(336px);opacity:0}}` +
        `.fb-h{opacity:var(--o,0);animation:fbh ${D}s linear infinite}@keyframes fbh{0%,45%{opacity:0}49%,52%{opacity:.75}58%,100%{opacity:0}}` +
        '.fb-b{animation:fbb 2.5s ease-in-out infinite}@keyframes fbb{0%,100%{opacity:.6}50%{opacity:.95}}',
        body),
    };
  },
  // FISH: three cell nuclei under the microscope, as glowing dots. Healthy: two red, two green.
  // One piece missing (as in del(17p)): one red, two green. Two genes joined (as in BCR::ABL1): a yellow dot.
  'fish-dots'(l) {
    const t = l === 'bn'
      ? { a: 'মাইক্রোস্কোপে আলো-জ্বলা বিন্দু', c: [['সুস্থ কোষ', 'প্রতিটার দুটো'], ['একটা টুকরো নেই', 'যেমন del(17p)'], ['দুটো জিন জুড়ে গেছে', 'যেমন BCR::ABL1']],
          cap: 'ফিশে প্রতিটা বেছে নেওয়া জিন রঙিন বিন্দু হয়ে জ্বলে। সুস্থ কোষে প্রতিটার দুটো বিন্দু। একটা কম মানে একটা টুকরো নেই। লাল আর সবুজ জুড়ে হলুদ বিন্দু মানে দুটো জিন জুড়ে গেছে।' }
      : { a: 'glowing dots under the microscope', c: [['healthy cell', 'two of each'], ['a piece missing', 'as in del(17p)'], ['two genes joined', 'as in BCR::ABL1']],
          cap: 'In FISH each chosen gene glows as a coloured dot. A healthy cell shows two of each. One dot fewer means a piece is missing. Red and green joined into one yellow dot means two genes are joined.' };
    const G = '#3FB27F', Y = '#F2C94C', N = '#22304F';
    const dots = [
      [[-18, -14, C.red], [16, 12, C.red], [14, -18, G], [-14, 16, G]],
      [[-6, -16, C.red], [16, -6, G], [-12, 16, G]],
      [[-18, -10, C.red], [16, -16, G], [4, 16, Y]],
    ];
    let body = T(14, 22, t.a, { a: 'start', size: 12.5, w: 700, fill: C.teal });
    dots.forEach((ds, i) => {
      const cx = 62 + i * 118, cy = 88;
      body += `<circle cx="${cx}" cy="${cy}" r="44" fill="${N}"/>`;
      ds.forEach(([dx, dy, f], k) => {
        body += `<circle class="fd fd${(i + k) % 3}" cx="${cx + dx}" cy="${cy + dy}" r="6.5" fill="${f}"/>`;
      });
      body += T(cx, 154, t.c[i][0], { size: 12.5, w: 700, fill: i === 0 ? C.teal : C.red });
      body += T(cx, 172, t.c[i][1], { size: 12.5, fill: C.muted });
    });
    return {
      cap: t.cap,
      svg: svg('fd', 360, 186, t.cap,
        '.fd{animation:fdg 2.4s ease-in-out infinite alternate}.fd1{animation-delay:.6s}.fd2{animation-delay:1.2s}@keyframes fdg{from{opacity:.45}to{opacity:1}}' +
        '@media (prefers-reduced-motion:reduce){.fd{animation:none;opacity:1}}',
        body),
    };
  },
  // PCR: one chosen piece is copied, and each round doubles it: one, two, four, eight, sixteen.
  // The columns appear one after another, left to right.
  'pcr-copy'(l) {
    const t = l === 'bn'
      ? { a: 'প্রতি দফায় কপি দ্বিগুণ', s: 'শুরুতে', e: 'কয়েক ঘণ্টা পরে', f: 'এবার মাপা যায়',
          cap: 'পিসিআরে বেছে নেওয়া টুকরোটা প্রতি দফায় দ্বিগুণ হয়। কয়েক ঘণ্টার মধ্যে এত কপি হয়ে যায় যে খুব অল্প থাকলেও সেটা খুঁজে পাওয়া আর মাপা যায়।' }
      : { a: 'each round doubles the copies', s: 'at the start', e: 'a few hours later', f: 'now it can be measured',
          cap: 'In PCR the chosen piece doubles with every round. Within a few hours there are so many copies that even a tiny amount can be found and measured.' };
    let body = T(14, 22, t.a, { a: 'start', size: 12.5, w: 700, fill: C.teal });
    [1, 2, 4, 8, 16].forEach((n, i) => {
      const x = 22 + i * 66;
      let g = '';
      for (let k = 0; k < n; k++) {
        const col = k % 2, row = Math.floor(k / 2);
        g += `<rect x="${x + col * 24}" y="${136 - row * 12}" width="20" height="7" rx="3.5" fill="${C.red}"/>`;
      }
      body += `<g class="pc pc${i}">${g}</g>`;
      if (i < 4) body += `<path class="pc pc${i}" d="M${x + 48} 122l10 0m-4 -4l4 4l-4 4" stroke="${C.muted}" stroke-width="2" fill="none" stroke-linecap="round"/>`;
    });
    body += T(16, 164, t.s, { a: 'start', size: 12.5, fill: C.muted });
    body += T(346, 164, t.e, { a: 'end', size: 12.5, fill: C.muted });
    body += `<text class="pc pc4" x="346" y="184" text-anchor="end" font-size="12.5" font-weight="700" fill="${C.red}">${esc(t.f)}</text>`;
    return {
      cap: t.cap,
      svg: svg('pc', 360, 196, t.cap,
        '.pc{opacity:0;animation:pcs 7s ease-in-out infinite}.pc1{animation-delay:.9s}.pc2{animation-delay:1.8s}.pc3{animation-delay:2.7s}.pc4{animation-delay:3.6s}' +
        '@keyframes pcs{0%{opacity:0}8%,80%{opacity:1}100%{opacity:0}}' +
        '@media (prefers-reduced-motion:reduce){.pc{animation:none;opacity:1}}',
        body),
    };
  },
  // NGS: a gene as a row of letters; a reading window slides along it, and one letter (a G that became a T)
  // lights up red. Below, a panel: many genes read at the same time.
  'ngs-read'(l) {
    const t = l === 'bn'
      ? { a: 'একটা জিন, অক্ষর ধরে ধরে পড়া', b: 'একটা অক্ষর বদলে গেছে', c: 'প্যানেল: একসঙ্গে অনেকগুলো জিন',
          cap: 'এনজিএস জিনের অক্ষরগুলো একটা একটা করে পড়ে, তাই একটা মাত্র অক্ষরের বদলও ধরা পড়ে। প্যানেলে একসঙ্গে অনেকগুলো জিন পড়া হয়।' }
      : { a: 'one gene, read letter by letter', b: 'one letter has changed', c: 'a panel: many genes at once',
          cap: 'NGS reads the letters of a gene one by one, so even a change in a single letter is found. A panel reads many genes at the same time.' };
    const seq = 'ACGTTAGCCATGGACT', hit = 9;
    let body = T(14, 22, t.a, { a: 'start', size: 12.5, w: 700, fill: C.teal });
    body += `<rect class="nr-win" x="14" y="34" width="40" height="30" rx="6" fill="${C.mint}" stroke="${C.mintLine}"/>`;
    [...seq].forEach((ch, i) => {
      const x = 22 + i * 20.5, red = i === hit;
      body += `<text ${red ? 'class="nr-hit" ' : ''}x="${x}" y="55" text-anchor="middle" font-size="15" font-weight="700" font-family="monospace" fill="${red ? C.red : C.ink}">${red ? 'T' : ch}</text>`;
    });
    body += `<path d="M${22 + hit * 20.5} 66v10" stroke="${C.red}" stroke-width="2"/>`;
    body += T(22 + hit * 20.5, 92, t.b, { size: 12.5, w: 700, fill: C.red });
    body += T(14, 126, t.c, { a: 'start', size: 12.5, w: 700, fill: C.teal });
    ['FLT3', 'NPM1', 'IDH1', 'IDH2', 'TP53', 'RUNX1', 'CEBPA', 'JAK2'].forEach((g, i) => {
      const x = 14 + (i % 4) * 84, y = 138 + Math.floor(i / 4) * 30, on = g === 'IDH1';
      body += `<rect class="nr-g" style="animation-delay:${(i * 0.25).toFixed(2)}s" x="${x}" y="${y}" width="76" height="22" rx="6" fill="${on ? C.roseBg : '#fff'}" stroke="${on ? C.red : C.mintLine}" stroke-width="1.5"/>`;
      body += `<text x="${x + 38}" y="${y + 15.5}" text-anchor="middle" font-size="12.5" font-weight="700" fill="${on ? C.red : C.ink}">${g}</text>`;
    });
    return {
      cap: t.cap,
      svg: svg('nr', 360, 200, t.cap,
        '.nr-win{animation:nrw 6s linear infinite}@keyframes nrw{from{transform:translateX(0)}to{transform:translateX(300px)}}' +
        '.nr-hit{animation:nrh 1.4s ease-in-out infinite alternate}@keyframes nrh{from{opacity:.4}to{opacity:1}}' +
        '.nr-g{animation:nrg 2.4s ease-in-out infinite alternate}@keyframes nrg{from{opacity:.55}to{opacity:1}}' +
        '@media (prefers-reduced-motion:reduce){.nr-win,.nr-hit,.nr-g{animation:none;opacity:1;transform:none}}',
        body),
    };
  },
  // Anaemia, iron: two tanks of body iron. Tablets drip iron into both. In the first, a leak (heavy periods or
  // bleeding) lets it out, so the level hardly rises; in the second the leak is treated and the level slowly rises.
  'iron-tank'(l) {
    const t = l === 'bn'
      ? { a: 'কারণের চিকিৎসা হয়নি', b: 'কারণের চিকিৎসা হয়েছে', drip: 'আয়রন ট্যাবলেট', leak: 'বেশি মাসিক বা রক্তপাত', iron: 'আয়রন',
          cap: 'আয়রন ট্যাবলেট শরীরে আয়রন ভরে। কিন্তু বেশি মাসিক বা অন্য রক্তপাতে আয়রন বেরিয়ে যেতে থাকলে মাপ প্রায় বাড়ে না। কারণের চিকিৎসা হলে সেই ট্যাবলেটেই কয়েক মাসে আয়রন ভরে উঠতে পারে। ছবিতে কোনো আসল মাপ নেই।' }
      : { a: 'leak not treated', b: 'leak treated', drip: 'iron tablets', leak: 'heavy periods or bleeding', iron: 'iron',
          cap: 'Iron tablets put iron in. If iron keeps leaking out, with heavy periods or other bleeding, the level hardly rises. Once the leak is treated, the same tablets can fill the store over some months. The drawing has no real numbers.' };
    const pill = (x) => `<g transform="translate(${x},28)"><rect x="-12" y="-7" width="24" height="14" rx="7" fill="#fff" stroke="${C.red}" stroke-width="2"/><rect x="-12" y="-7" width="12" height="14" rx="7" fill="${C.red}"/></g>`;
    const drops = (x) => [0, 1, 2].map((i) => `<circle class="it-d" cx="${x}" cy="44" r="4" fill="${C.red}" style="animation-delay:${(i * 0.9).toFixed(1)}s"/>`).join('');
    const tank = (x) => `<path d="M${x - 46} 70v84a14 14 0 0 0 14 14h64a14 14 0 0 0 14-14V70" fill="#fff" stroke="${C.mintLine}" stroke-width="2.5"/>`;
    const clip = (x, id) => `<clipPath id="${id}"><path d="M${x - 45} 71v83a13 13 0 0 0 13 13h64a13 13 0 0 0 13-13V71z"/></clipPath>`;
    const A = 92, B = 268;
    const body =
      `<defs>${clip(A, `it-a-${l}`)}${clip(B, `it-b-${l}`)}</defs>` +
      T(180, 14, t.drip, { size: 12.5, fill: C.muted, w: 600 }) +
      pill(A) + pill(B) + drops(A) + drops(B) + tank(A) + tank(B) +
      `<g clip-path="url(#it-a-${l})"><rect x="${A - 50}" y="146" width="100" height="40" fill="${C.roseBg}"/><rect x="${A - 50}" y="146" width="100" height="4" fill="${C.red}" opacity=".55"/></g>` +
      `<g clip-path="url(#it-b-${l})"><g class="it-rise"><rect x="${B - 50}" y="146" width="100" height="140" fill="${C.roseBg}"/><rect x="${B - 50}" y="146" width="100" height="4" fill="${C.red}" opacity=".55"/></g></g>` +
      T(A, 162, t.iron, { size: 12.5, fill: C.red, w: 600 }) + T(B, 162, t.iron, { size: 12.5, fill: C.red, w: 600 }) +
      `<path d="M${A + 46} 156h14v10" fill="none" stroke="${C.muted}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>` +
      [0, 1].map((i) => `<circle class="it-out" cx="${A + 60}" cy="172" r="3.5" fill="${C.red}" style="animation-delay:${(i * 0.9).toFixed(1)}s"/>`).join('') +
      T(A, 194, t.leak, { size: 11.5, fill: C.muted, w: 600 }) +
      `<path d="M${B + 46} 156h14v10" fill="none" stroke="${C.mintLine}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>` +
      `<path d="M${B + 54} 174l8 8M${B + 62} 174l-8 8" stroke="${C.teal2}" stroke-width="2.4" stroke-linecap="round"/>` +
      T(A, 216, t.a, { size: 13.5, fill: C.red, w: 700 }) + T(B, 216, t.b, { size: 13.5, fill: C.teal2, w: 700 });
    return {
      cap: t.cap,
      svg: svg('it', 360, 226, t.cap,
        '.it-d{animation:itdrop 2.7s ease-in infinite;opacity:0}@keyframes itdrop{0%{transform:translateY(0);opacity:0}10%{opacity:1}80%{opacity:1}100%{transform:translateY(96px);opacity:0}}' +
        '.it-out{animation:itout 1.8s ease-in infinite;opacity:0}@keyframes itout{0%{transform:translateY(0);opacity:0}15%{opacity:1}100%{transform:translateY(14px);opacity:0}}' +
        '.it-rise{animation:itrise 10s ease-in-out infinite}@keyframes itrise{0%{transform:translateY(0)}85%,100%{transform:translateY(-58px)}}' +
        '@media (prefers-reduced-motion:reduce){.it-d,.it-out{animation:none;opacity:0}.it-rise{animation:none;transform:translateY(-58px)}}',
        body),
    };
  },
  // Blood report (CBC): twenty healthy people appear one by one against a lab's range; one of them lands just
  // outside it, marked H, to show why one letter on a report is often nothing.
  'cbc-twenty'(l) {
    const t = l === 'bn'
      ? { band: 'ল্যাবের স্বাভাবিক মাত্রা', one: 'সুস্থ, তবু H', heal: 'কুড়িজন সুস্থ মানুষ',
          cap: 'ল্যাব এমনভাবে মাত্রা ঠিক করে যাতে বেশিরভাগ সুস্থ মানুষ তার মধ্যে পড়েন। মোটামুটি কুড়িজনে একজন সুস্থ মানুষ তবু বাইরে পড়েন। তাই একটা H বা L মানেই অসুখ নয়, ডাক্তারবাবু পুরো রিপোর্ট দেখে বলবেন। ছবিতে কোনো আসল মাপ নেই।' }
      : { band: "the lab's normal range", one: 'healthy, still H', heal: 'twenty healthy people',
          cap: 'A lab sets its range so that most healthy people fall inside it. About one healthy person in twenty still falls outside. So one H or L does not by itself mean illness; the doctor reads the whole report. The drawing has no real numbers.' };
    const ys = [104, 88, 120, 96, 112, 80, 126, 100, 92, 116, 84, 108, 122, 90, 102, 118, 86, 110, 98, 50];
    let dots = '';
    ys.forEach((y, i) => {
      const x = 32 + i * 15.5, out = i === ys.length - 1;
      dots += `<circle class="ct-p" cx="${x}" cy="${y}" r="${out ? 6.5 : 5.5}" fill="${out ? C.red : C.teal2}" style="animation-delay:${(i * 0.35).toFixed(2)}s"/>`;
    });
    const xo = 32 + 19 * 15.5;
    const body =
      `<rect x="20" y="70" width="320" height="66" rx="12" fill="${C.mint}" stroke="${C.mintLine}" stroke-width="2"/>` +
      T(26, 154, t.band, { a: 'start', size: 12.5, fill: C.teal2, w: 600 }) +
      T(26, 172, t.heal, { a: 'start', size: 12.5, fill: C.muted, w: 500 }) + dots +
      `<g class="ct-l"><path d="M${xo} 42v-14" stroke="${C.red}" stroke-width="1.6"/>` + T(xo, 22, t.one, { a: 'end', size: 12.5, fill: C.red, w: 700 }) + '</g>';
    return {
      cap: t.cap,
      svg: svg('ct', 360, 182, t.cap,
        '.ct-p{animation:ctin 9s ease-out infinite;opacity:0}@keyframes ctin{0%{opacity:0;transform:translateY(-8px)}6%,92%{opacity:1;transform:none}100%{opacity:0}}' +
        '.ct-l{animation:ctl 9s ease-in-out infinite;opacity:0}@keyframes ctl{0%,74%{opacity:0}80%,92%{opacity:1}100%{opacity:0}}' +
        '@media (prefers-reduced-motion:reduce){.ct-p,.ct-l{animation:none;opacity:1}}',
        body),
    };
  },
  // Anaemia, school and anganwadi test: the programme's four steps (test, iron, talk, retest) light up in turn,
  // and an arrow loops back from the retest, because the child is followed until the anaemia has gone.
  'school-track'(l) {
    const t = l === 'bn'
      ? { h: 'অ্যানিমিয়া মুক্ত ভারতের চারটে ধাপ', s: [['পরীক্ষা', 'আঙুলে এক ফোঁটা'], ['আয়রন', 'যেমন বলেছে'], ['কথা', 'টিচার, কর্মী'], ['আবার পরীক্ষা', 'তারিখ মেনে']], back: 'অ্যানিমিয়া না সারা পর্যন্ত',
          cap: 'আঙুলে এক ফোঁটা রক্তে পরীক্ষা, স্বাস্থ্যকর্মী যেভাবে বলেছেন সেভাবে আয়রন, কোনো অসুবিধা হলে টিচার বা স্বাস্থ্যকর্মীকে জানানো, আর দেওয়া তারিখে আবার পরীক্ষা। ঠিকমতো খেয়েও হিমোগ্লোবিন না বাড়লে কারণ খুঁজতে বাচ্চাকে বড় হাসপাতালে পাঠানো হয়।' }
      : { h: "The programme's four steps", s: [['test', 'finger-prick'], ['iron', 'as advised'], ['talk', 'teacher, worker'], ['retest', 'on the date']], back: 'until the anaemia has gone',
          cap: 'A finger-prick test, iron given the way the health worker explains, telling the teacher or health worker about any trouble, and a retest on the date given. If the hemoglobin has not risen though the iron was taken well, the child is sent to a bigger hospital to find out why.' };
    const X = [52, 140, 228, 316], Y = 80;
    const icon = [
      `<path d="M0-15c6 8 10 13 10 18a10 10 0 0 1-20 0c0-5 4-10 10-18z" fill="${C.red}"/><circle cx="-3" cy="4" r="3" fill="${C.rose}"/>`,
      `<g transform="rotate(-30)"><rect x="-15" y="-7" width="30" height="14" rx="7" fill="#fff" stroke="${C.o2}" stroke-width="2.2"/><rect x="-15" y="-7" width="15" height="14" rx="7" fill="${C.o2}"/></g>`,
      `<rect x="-16" y="-14" width="22" height="15" rx="6" fill="${C.mint}" stroke="${C.teal2}" stroke-width="2"/><rect x="-4" y="-2" width="20" height="14" rx="6" fill="${C.amberBg}" stroke="${C.amber}" stroke-width="2"/>`,
      `<rect x="-14" y="-13" width="28" height="26" rx="4" fill="#fff" stroke="${C.teal2}" stroke-width="2"/><rect x="-14" y="-13" width="28" height="7" rx="3" fill="${C.teal2}"/><circle cx="4" cy="4" r="5.5" fill="none" stroke="${C.red}" stroke-width="2"/>`,
    ];
    let body = T(180, 16, t.h, { size: 13, fill: C.muted, w: 600 }) +
      `<path d="M${X[0]} ${Y}H${X[3]}" stroke="${C.mintLine}" stroke-width="3" stroke-dasharray="2 7" stroke-linecap="round"/>` +
      `<circle class="st-dot" cx="${X[0]}" cy="${Y}" r="5" fill="${C.teal2}"/>`;
    X.forEach((x, i) => {
      body += `<circle class="st-r" cx="${x}" cy="${Y}" r="35" fill="${C.mint}" stroke="${C.teal2}" stroke-width="2.5" opacity="0" style="animation-delay:${i * 2}s"/>` +
        `<circle cx="${x}" cy="${Y}" r="29" fill="#fff" stroke="${C.mintLine}" stroke-width="2"/>` +
        `<g transform="translate(${x},${Y})">${icon[i]}</g>` +
        T(x, 136, t.s[i][0], { size: l === 'bn' ? 13 : 14, w: 700, fill: C.teal }) + T(x, 154, t.s[i][1], { size: 12.5, fill: C.muted });
    });
    body += `<g class="st-back"><path d="M${X[3]} 166c0 22-24 28-50 28H102c-26 0-50-6-50-28" fill="none" stroke="${C.teal2}" stroke-width="2.2" stroke-linecap="round"/>` +
      `<path d="M46 172l6-7 6 7" fill="none" stroke="${C.teal2}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>` +
      T(180, 212, t.back, { size: 12.5, fill: C.teal2, w: 600 }) + '</g>';
    return {
      cap: t.cap,
      svg: svg('st', 360, 222, t.cap,
        '.st-r{animation:str 8s ease-in-out infinite}@keyframes str{0%{opacity:0}4%,20%{opacity:1}26%,100%{opacity:0}}' +
        `.st-dot{animation:stdot 8s ease-in-out infinite}@keyframes stdot{0%,20%{transform:translateX(0)}25%,45%{transform:translateX(88px)}50%,70%{transform:translateX(176px)}75%,100%{transform:translateX(264px)}}` +
        '.st-back{animation:stb 8s ease-in-out infinite}@keyframes stb{0%,74%{opacity:.15}82%,96%{opacity:1}100%{opacity:.15}}',
        body),
    };
  },
};

// Short videos made by Dr. Roy, kept in assets/video/<name>.mp4 with a still picture <name>.jpg.
// Placed in a chapter with a line of its own:  [video: thalassemia-carrier]
// Dr. Roy, 2026-11-19: no download option, and the video starts by itself when the reader scrolls to it.
// Phones only let a video start by itself without sound, so it starts muted, with a speaker button for sound.
// The phone's own video controls (which hold the Download menu) are not used; the page draws its own
// play/pause and sound buttons. It starts only when most of it is on screen and pauses when scrolled away.
// It does not start by itself for readers whose phone asks for less motion or is set to save data.
const VIDEO = {
  'thalassemia-carrier': {
    w: 720, h: 1280,
    bn: { label: 'থ্যালাসেমিয়া বাহক: ৩০ সেকেন্ডের ভিডিও', cap: 'আপনি কি থ্যালাসেমিয়ার বাহক? ৩০ সেকেন্ডে পুরো কথাটা। শব্দ শুনতে স্পিকারের বোতামটা চাপুন।' },
    en: { label: 'Thalassemia carrier: a 30 second video', cap: 'Are you a thalassemia carrier? The whole story in 30 seconds. Tap the speaker button for sound.' },
  },
};
export const VIDEO_NAMES = Object.keys(VIDEO);
export function video(name, l) {
  const v = VIDEO[name];
  if (!v) throw new Error(`[video: ${name}] is not a known video. Known: ${VIDEO_NAMES.join(', ')}`);
  const t = v[l] || v.en;
  const L = l === 'bn'
    ? { play: 'চালান', pause: 'থামান', on: 'শব্দ চালু করুন', off: 'শব্দ বন্ধ করুন' }
    : { play: 'Play', pause: 'Pause', on: 'Turn sound on', off: 'Turn sound off' };
  const I = {
    play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l10.5-6.5z" fill="currentColor"/></svg>',
    replay: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5a7 7 0 1 1-6.6 4.7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><path d="M4.5 4.5v5h5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    muted: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="currentColor"/><path d="M16 9.5l5 5M21 9.5l-5 5" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>',
    sound: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="currentColor"/><path d="M15.5 9a4.5 4.5 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>',
  };
  return `<figure class="vid" data-l-play="${esc(L.play)}" data-l-pause="${esc(L.pause)}" data-l-on="${esc(L.on)}" data-l-off="${esc(L.off)}"><div class="vbox">` +
    `<video muted playsinline preload="none" disablepictureinpicture disableremoteplayback controlslist="nodownload noplaybackrate noremoteplayback nofullscreen" width="${v.w}" height="${v.h}" poster="/assets/video/${name}.jpg" aria-label="${esc(t.label)}">` +
    `<source src="/assets/video/${name}.mp4" type="video/mp4"></video>` +
    `<button type="button" class="vplay" aria-label="${esc(L.play)}"><span class="i-play">${I.play}</span><span class="i-replay">${I.replay}</span></button>` +
    `<button type="button" class="vsnd" aria-label="${esc(L.on)}"><span class="i-muted">${I.muted}</span><span class="i-sound">${I.sound}</span></button>` +
    `<span class="vbar" aria-hidden="true"><i></i></span></div><figcaption>${esc(t.cap)}</figcaption></figure>`;
}

// Pictures the reader can touch. Placed the same way, [figure: name], and drawn here in both languages.
// The page script in tools/build.mjs makes them work; the styles are in index.html ("figures the reader can touch").
// They never show a number and never say what the reader has: each one ends by sending the reader to a doctor.
const bnDigits = (n) => String(n).replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[+d]);
const attr = (s) => esc(s).replace(/"/g, '&quot;');
const btn = (cls, text, extra = '') => `<button type="button" class="${cls}"${extra}>${esc(text)}</button>`;

// Points along a cubic curve, so a shaded area can follow two curves exactly.
function bez(p0, p1, p2, p3, n = 60) {
  const out = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n, u = 1 - t;
    out.push([u * u * u * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t * t * t * p3[0],
      u * u * u * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t * t * t * p3[1]]);
  }
  return out;
}
const yAt = (pts, x) => {
  for (let i = 1; i < pts.length; i++) {
    if (pts[i][0] >= x) { const [a, b] = [pts[i - 1], pts[i]]; return a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0] || 1); }
  }
  return pts[pts.length - 1][1];
};

// One tap list ('tr wg'): a tile per item, each opening what is good to know and what to ask.
const pickList = (t, icon) => ({
  cap: t.cap, cls: 'tr wg',
  html: `<p class="try-h">${esc(t.h)}</p><p class="try-sub">${esc(t.sub)}</p><div class="tr-tabs">` +
    t.p.map((x, i) => `<button type="button" class="tr-b" aria-pressed="false" data-i="${i}"><svg viewBox="0 0 52 52" aria-hidden="true">${icon[i]}</svg><span>${esc(x[0])}</span></button>`).join('') +
    `</div><div class="tr-out" aria-live="polite"><p class="tr-pick">${esc(t.pick)}</p>` +
    t.p.map((x, i) => `<div class="tr-p" data-i="${i}" hidden><dl><dt>${esc(t.rows[0])}</dt><dd>${esc(x[1])}</dd><dt>${esc(t.rows[1])}</dt><dd>${esc(x[2])}</dd></dl></div>`).join('') + '</div>',
});

// Small icons shared by the eight "Food supplements and blood" tap lists.
const SI = {
  cap: `<g transform="rotate(-35 26 26)"><rect x="8" y="18" width="36" height="16" rx="8" fill="#fff" stroke="${C.red}" stroke-width="2.2"/><path d="M26 18h10a8 8 0 0 1 0 16H26z" fill="${C.red}"/></g>`,
  tab: `<circle cx="19" cy="21" r="10" fill="#fff" stroke="${C.teal2}" stroke-width="2.2"/><path d="M12 21h14" stroke="${C.teal2}" stroke-width="2"/><circle cx="34" cy="33" r="10" fill="${C.mint}" stroke="${C.teal2}" stroke-width="2.2"/><path d="M27 33h14" stroke="${C.teal2}" stroke-width="2"/>`,
  bot: `<rect x="17" y="8" width="18" height="7" rx="2" fill="${C.amber}"/><rect x="13" y="16" width="26" height="29" rx="5" fill="${C.amberBg}" stroke="${C.amber}" stroke-width="2"/><path d="M18 27h16M18 34h11" stroke="${C.amber}" stroke-width="2.6" stroke-linecap="round"/>`,
  tub: `<rect x="9" y="10" width="34" height="8" rx="3" fill="${C.teal2}"/><path d="M12 18h28v22a4 4 0 0 1-4 4H16a4 4 0 0 1-4-4z" fill="${C.mint}" stroke="${C.teal2}" stroke-width="2"/><path d="M19 31h14" stroke="${C.teal2}" stroke-width="3" stroke-linecap="round"/>`,
  med: `<path d="M20 7h12v7H20z" fill="${C.muted}"/><rect x="13" y="14" width="26" height="31" rx="5" fill="#fff" stroke="${C.red}" stroke-width="2"/><path d="M26 22v14M19 29h14" stroke="${C.red}" stroke-width="3.4" stroke-linecap="round"/>`,
  drop: `<path d="M26 7c8 11 13 17 13 24a13 13 0 0 1-26 0c0-7 5-13 13-24z" fill="${C.red}"/><path d="M19 32a7 7 0 0 0 6 7" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" opacity=".8"/>`,
  oil: `<path d="M26 7c8 11 13 17 13 24a13 13 0 0 1-26 0c0-7 5-13 13-24z" fill="${C.amber}"/><path d="M19 32a7 7 0 0 0 6 7" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" opacity=".8"/>`,
  leaf: `<path d="M10 40C8 20 22 9 43 10c1 21-11 34-29 31" fill="${C.lung}" stroke="${C.teal2}" stroke-width="2.2" stroke-linejoin="round"/><path d="M9 45c5-12 13-19 24-26" fill="none" stroke="${C.teal2}" stroke-width="2.4" stroke-linecap="round"/>`,
  cup: `<path d="M10 20h26v12a10 10 0 0 1-10 10h-6a10 10 0 0 1-10-10z" fill="#fff" stroke="${C.teal2}" stroke-width="2.2"/><path d="M12 25h22v7a8 8 0 0 1-8 8h-6a8 8 0 0 1-8-8z" fill="${C.lung}"/><path d="M36 23h3a5 5 0 0 1 0 10h-3M18 14c-3-3 2-4 0-7M27 14c-3-3 2-4 0-7" fill="none" stroke="${C.teal2}" stroke-width="2.2" stroke-linecap="round"/>`,
  bone: `<path d="M15 14a5 5 0 0 1 8-3 5 5 0 0 1 3 8l8 8a5 5 0 0 1 8 3 5 5 0 0 1-5 5 5 5 0 0 1-8 3 5 5 0 0 1-3-8l-8-8a5 5 0 0 1-8-3 5 5 0 0 1 5-5z" transform="translate(-1.500,2)" fill="#fff" stroke="${C.muted}" stroke-width="2.2"/>`,
  op: `<rect x="9" y="12" width="34" height="28" rx="6" fill="${C.mint}" stroke="${C.teal2}" stroke-width="2"/><path d="M26 18v16M18 26h16" stroke="${C.teal2}" stroke-width="3.4" stroke-linecap="round"/>`,
  preg: `<circle cx="24" cy="12" r="6" fill="${C.teal}"/><path d="M17 44V28c0-6 3-8 7-8 5 0 6 4 6 6 6 1 8 5 8 9s-3 7-8 7v2z" fill="${C.teal}"/><circle cx="30" cy="34" r="4.500" fill="${C.rose}"/>`,
  plt: [[16, 18], [33, 15], [25, 28], [38, 31], [16, 37], [30, 41]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="6.500" ry="4.500" fill="#7A5AD1"/>`).join(''),
  germ: `<path d="M26 8v7M26 37v7M8 26h7M37 26h7M13 13l5 5M34 34l5 5M39 13l-5 5M18 34l-5 5" stroke="${C.teal2}" stroke-width="2.6" stroke-linecap="round"/><circle cx="26" cy="26" r="11" fill="${C.lung}" stroke="${C.teal2}" stroke-width="2.2"/><circle cx="23" cy="24" r="2" fill="${C.teal}"/><circle cx="29" cy="29" r="2" fill="${C.teal}"/>`,
  grass: `<path d="M12 40C12 26 10 18 7 12M18 40c0-14 0-22-1-32M25 40c0-15 2-22 5-30M31 40c1-12 4-18 9-24M37 40c1-7 3-11 7-15" fill="none" stroke="#3E9A5B" stroke-width="3.2" stroke-linecap="round"/><path d="M6 40h40l-4 6H10z" fill="${C.amber}"/>`,
  beet: `<path d="M26 18c-3-6-8-9-13-10M26 18c0-6 1-10 3-13M26 18c4-5 8-7 13-7" fill="none" stroke="#3E9A5B" stroke-width="3" stroke-linecap="round"/><path d="M26 17c11 0 15 6 14 12-1 8-9 11-14 18-5-7-13-10-14-18-1-6 3-12 14-12z" fill="#A3265A"/>`,
  liv: `<path d="M7 27c2-14 22-18 36-12 5 2 3 10-3 14-7 6-15 6-21 11-6 4-13-2-12-13z" fill="#A9553F"/>`,
  pkt: `<path d="M9 27h34c0 10-7 16-17 16S9 37 9 27z" fill="#8C979C" stroke="${C.muted}" stroke-width="2" stroke-linejoin="round"/><path d="M14 27c3-7 8-10 12-10s9 3 12 10z" fill="#C5CDD0"/><path d="M31 19l9-12" stroke="${C.muted}" stroke-width="4" stroke-linecap="round"/>`,
  moon: `<path d="M34 9a18 18 0 1 0 9 26A15 15 0 0 1 34 9z" fill="#8D74D8"/><circle cx="41" cy="14" r="2" fill="${C.amber}"/><circle cx="46" cy="22" r="1.500" fill="${C.amber}"/>`,
  drip: `<path d="M17 6h18v16a9 9 0 0 1-18 0z" fill="${C.mint}" stroke="${C.teal2}" stroke-width="2.2"/><path d="M26 31v6c0 6 10 2 10 9" fill="none" stroke="${C.teal2}" stroke-width="2.4" stroke-linecap="round"/><path d="M19 18h14v4a7 7 0 0 1-14 0z" fill="${C.amber}"/>`,
  flash: `<path d="M29 6L14 29h10l-3 17 17-25H27z" fill="${C.amber}" stroke="#B4692F" stroke-width="1.8" stroke-linejoin="round"/>`,
  flower: [0, 72, 144, 216, 288].map((a) => `<ellipse cx="26" cy="14" rx="6" ry="9" fill="${C.amber}" transform="rotate(${a} 26 26)"/>`).join('') + `<circle cx="26" cy="26" r="5.500" fill="#B4692F"/>`,
};

const TRY = {
  'steroid-ask'(l) {
    const t = l === 'bn'
      ? { h: 'আজ কী হয়েছে?', sub: 'স্টেরয়েড চলার সময়ের ছ\'টা চেনা দিন', pick: 'একটা বেছে নিন।', rows: ['কী জানা দরকার', 'কী করবেন'],
          p: [['একটা ট্যাবলেট ভুলেছি', 'একটা বাদ গেলে সাধারণত সামলানো যায়।', 'মনে পড়লেই খান। পরেরটার সময় হয়ে এলে ওটা বাদ দিন। দুটো একসঙ্গে নয়। এক দিনের বেশি বাদ পড়লে সেদিনই ডাক্তারবাবুকে ফোন করুন।'],
            ['বমি হচ্ছে', 'শরীর হয়তো ওষুধ একেবারেই পাচ্ছে না।', 'এখনই হাসপাতালে যান। বলুন স্টেরয়েড চলছে।'],
            ['জ্বর এসেছে', 'স্টেরয়েডে সংক্রমণ সহজে হয়, জ্বর চাপাও থাকতে পারে।', 'স্টেরয়েড চালিয়ে যান, সেদিনই ডাক্তারবাবুকে ফোন করুন। কাঁপুনি দিয়ে খুব জ্বর হলে এখনই হাসপাতালে যান। এইচএলএইচ আছে বা আগে হয়েছে, সিএলএল আছে, ট্রান্সপ্লান্ট হয়েছে, ব্লাড ক্যান্সারের চিকিৎসা বা কেমো চলছে, শ্বেত কণিকা কম, বা পিলে (প্লীহা) নেই, এমন হলে যেকোনো জ্বরেই এখনই যান।'],
            ['মুখ গোল হয়ে গেছে', 'এটা ওষুধের জন্য। সাধারণত পরে কমে যায়।', 'নিজে থেকে বন্ধ করবেন না। কতটা কষ্ট হচ্ছে, ডাক্তারবাবুকে বলুন।'],
            ['পাতা শেষ হয়ে এসেছে', 'কোর্স শেষ হয়েছে, নাকি আরও চলবে, পাতা দেখে বোঝা যায় না।', 'শেষ ট্যাবলেটের আগেই ফোন করুন। পুরোনো প্রেসক্রিপশনে কিনবেন না।'],
            ['সামনে অপারেশন', 'তখন শরীরের বেশি স্টেরয়েড লাগে।', 'সময় নেওয়ার দিনেই সার্জেন বা দাঁতের ডাক্তারকে বলুন।']],
          cap: 'যেটা আপনার সঙ্গে মিলছে, সেটায় আঙুল দিন।' }
      : { h: 'What happened today?', sub: 'Six ordinary days while taking a steroid', pick: 'Choose one.', rows: ['What to know', 'What to do'],
          p: [['I forgot a tablet', 'One missed tablet can usually be put right.', 'Take it when you remember. If the next one is nearly due, skip it. Never two together. Missed more than one day? Call your doctor the same day.'],
            ['I am vomiting', 'The body may be getting no medicine at all.', 'Go to a hospital now. Say that you take a steroid.'],
            ['I have a fever', 'Infections come more easily on a steroid, and it can hide a fever.', 'Go on with the steroid and call your doctor the same day. For a high fever with shivering, go to a hospital now. Go now for any fever if you have or had HLH, have CLL, have had a transplant, are on blood cancer treatment or chemotherapy, have low white cells, or have no spleen.'],
            ['My face is round', 'The medicine does this. It usually settles later.', 'Do not stop on your own. Tell your doctor how much it troubles you.'],
            ['The strip is ending', 'The strip cannot tell you if the course is over.', 'Call before the last tablet. Do not buy more on an old prescription.'],
            ['An operation is due', 'The body needs more steroid then.', 'Tell the surgeon or dentist on the day you book.']],
          cap: 'Tap the one that is like your day.' };
    const therm = `<path d="M22 11a4 4 0 0 1 8 0v18a8 8 0 1 1-8 0z" fill="#fff" stroke="${C.red}" stroke-width="2.2"/><path d="M26 18v16" stroke="${C.red}" stroke-width="3" stroke-linecap="round"/><circle cx="26" cy="36" r="4.500" fill="${C.red}"/>`;
    const face = `<circle cx="26" cy="26" r="17" fill="#F6D9C4" stroke="${C.muted}" stroke-width="2"/><path d="M9 24c2-14 32-14 34 0-8-2-10-6-17-6s-9 4-17 6z" fill="${C.ink}"/><circle cx="20" cy="27" r="1.800" fill="${C.ink}"/><circle cx="32" cy="27" r="1.800" fill="${C.ink}"/><path d="M21 34h10" stroke="${C.ink}" stroke-width="2" stroke-linecap="round"/>`;
    const strip = `<rect x="9" y="12" width="34" height="28" rx="4" fill="${C.mint}" stroke="${C.teal2}" stroke-width="2"/>` + [[18, 21], [26, 21], [34, 21], [18, 32], [26, 32]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3" fill="none" stroke="${C.mintLine}" stroke-width="2"/>`).join('') + `<circle cx="34" cy="32" r="3.400" fill="${C.red}"/>`;
    const bowl = `<path d="M10 24h32c0 11-7 17-16 17s-16-6-16-17z" fill="${C.mint}" stroke="${C.teal2}" stroke-width="2.2" stroke-linejoin="round"/><path d="M19 9c-3 4 3 5 0 10M27 9c-3 4 3 5 0 10M35 9c-3 4 3 5 0 10" fill="none" stroke="${C.muted}" stroke-width="2" stroke-linecap="round"/>`;
    return pickList(t, [SI.tab, bowl, therm, face, strip, SI.op]);
  },
  'aiha-ask'(l) {
    const t = l === 'bn'
      ? { h: 'এমন হলে কী করবেন?', sub: 'অটোইমিউন হিমোলাইটিক অ্যানিমিয়া নিয়ে রোজকার ছ\'টা অবস্থা', pick: 'একটা বেছে নিন।', rows: ['কী জানা দরকার', 'কী করবেন'],
          p: [['শরীর এখন ভালো', 'টের পাওয়ার আগেই রক্ত কমতে শুরু করতে পারে।', 'রক্ত পরীক্ষাগুলো বাদ দেবেন না। স্টেরয়েড নিজে থেকে বন্ধ করবেন না।'],
            ['চোখ আবার হলুদ', 'হতে পারে কণিকা আবার ভাঙছে।', 'সেদিনই ডাক্তার দেখান। সঙ্গে হাঁফ, বুকে ব্যথা, কোলার মতো প্রস্রাব, কালশিটে বা লাল ফুটকি থাকলে, বা প্লেটলেট কম থাকলে, এখনই হাসপাতালে যান।'],
            ['জ্বর এসেছে', 'সংক্রমণে অসুখটা আবার বাড়তে পারে।', 'সেদিনই জানান। খুব জ্বর বা কাঁপুনি দিয়ে জ্বর হলে এখনই হাসপাতালে যান। প্লীহা না থাকলে, শ্বেত কণিকা কম থাকলে, সিএলএল থাকলে, ট্রান্সপ্লান্ট হয়ে থাকলে, এইচএলএইচ থাকলে বা আগে হয়ে থাকলে, বা ব্লাড ক্যান্সারের চিকিৎসা চললে, যেকোনো জ্বরেই এখনই যান।'],
            ['খুব ঠান্ডা পড়েছে', 'কোল্ড ধরনে ঠান্ডা লাগলে কণিকা ভাঙে।', 'দস্তানা, মোজা, কান ঢাকা টুপি পরুন। কুসুম গরম জল ব্যবহার করুন। গরম করার পরেও হাত বা পায়ের আঙুল নীল হয়ে থাকলে, অসাড় লাগলে বা ব্যথা করলে এখনই হাসপাতালে যান।'],
            ['রক্ত নিতে হবে', 'ব্যাগ মেলাতে বেশি সময় লাগতে পারে।', 'অসুখের নাম, আগের রক্ত নেওয়া আর গর্ভধারণের কথা ব্লাড ব্যাঙ্ককে জানান।'],
            ['নতুন ওষুধ দিয়েছে', 'কিছু ওষুধ থেকে এই অসুখ শুরু হতে পারে।', 'যিনি ওষুধ দিচ্ছেন, তাঁকে অসুখের নামটা বলুন। হেমাটোলজিস্টকেও জানান।']],
          cap: 'যেটা আপনার সামনে, সেটায় আঙুল দিন।' }
      : { h: 'What if this happens?', sub: 'Six ordinary situations with autoimmune haemolytic anaemia', pick: 'Choose one.', rows: ['What to know', 'What to do'],
          p: [['I feel well now', 'The count can begin to fall before you feel it.', 'Keep going for the blood tests. Do not stop a steroid on your own.'],
            ['Yellow eyes again', 'The red cells may be breaking again.', 'See a doctor the same day. With breathlessness, chest pain, cola-coloured urine, bruises, red dots or low platelets, go to a hospital now.'],
            ['I have a fever', 'An infection can set the illness off again.', 'Tell your doctor the same day. For a high fever, or a fever with shivering, go to a hospital now. Go now for any fever if you have no spleen, low white cells or CLL, have had a transplant, have or had HLH, or are being treated for a blood cancer.'],
            ['It is very cold', 'In the cold kind, a chill makes red cells break.', 'Wear gloves, socks and a cap over the ears. Use warm water. If fingers or toes stay blue, numb or painful after warming, go to a hospital now.'],
            ['I need blood', 'It can take longer to find a bag that suits you.', 'Give the blood bank the name of your illness, past transfusions and pregnancies.'],
            ['A new medicine', 'Some medicines can start this illness.', 'Tell the doctor who prescribes it what you have, and tell your hematologist too.']],
          cap: 'Tap the one that is in front of you.' };
    const therm = `<path d="M22 11a4 4 0 0 1 8 0v18a8 8 0 1 1-8 0z" fill="#fff" stroke="${C.red}" stroke-width="2.2"/><path d="M26 18v16" stroke="${C.red}" stroke-width="3" stroke-linecap="round"/><circle cx="26" cy="36" r="4.500" fill="${C.red}"/>`;
    const eye = `<path d="M6 26c10-15 30-15 40 0-10 15-30 15-40 0z" fill="#F3D56B" stroke="${C.ink}" stroke-width="2.2"/><circle cx="26" cy="26" r="6" fill="${C.ink}"/>`;
    const ok = `<circle cx="26" cy="26" r="17" fill="${C.mint}" stroke="${C.teal2}" stroke-width="2.4"/><path d="M18 27l6 6 11-13" fill="none" stroke="${C.teal2}" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>`;
    const snow = [0, 60, 120].map((a) => `<path d="M26 8v36M20 12l6 5 6-5M20 40l6-5 6 5" fill="none" stroke="${C.o2}" stroke-width="2.4" stroke-linecap="round" transform="rotate(${a} 26 26)"/>`).join('');
    const bag = `<path d="M15 9h22a4 4 0 0 1 4 4v18c0 7-7 10-15 10s-15-3-15-10V13a4 4 0 0 1 4-4z" fill="#fff" stroke="${C.red}" stroke-width="2.2"/><path d="M12 22h28v9c0 6-6 9-14 9s-14-3-14-9z" fill="${C.red}"/><path d="M26 41v6" stroke="${C.red}" stroke-width="2.6" stroke-linecap="round"/>`;
    return pickList(t, [ok, eye, therm, snow, bag, SI.med]);
  },
  'liver-ask'(l) {
    const t = l === 'bn'
      ? { h: 'খাওয়ার আগে একবার দেখে নিন', sub: 'লিভারের অসুখ থাকলে কোনটা নিয়ে সাবধান', pick: 'একটা বেছে নিন।', rows: ['কী জানা দরকার', 'কী করবেন'],
          p: [['ব্যথার ওষুধ', 'আইবুপ্রোফেন জাতের ওষুধে রক্তপাত আর কিডনির ক্ষতি হতে পারে।', 'নিজে থেকে কিনবেন না। কোনটা, কতটা চলবে, ডাক্তারবাবুকে জিজ্ঞেস করুন।'],
            ['ঘুমের ওষুধ', 'দাগ পড়া লিভার এগুলো আস্তে সরায়, সব গুলিয়ে যেতে পারে।', 'আগে জিজ্ঞেস করুন। খুব ঝিমুনি বা ভুল বকা শুরু হলে এখনই হাসপাতাল।'],
            ['জড়িবুটি, লিভার টনিক', 'কিছু কিছু জড়িবুটিতে লিভারের ক্ষতি হয়েছে।', 'প্রথম ডোজের আগে প্যাকেটটা ডাক্তারবাবুকে দেখান।'],
            ['আয়রন', 'কিছু লিভারের অসুখে শরীরে আগেই বাড়তি আয়রন থাকে।', 'আগে রক্ত পরীক্ষা, তারপর ডাক্তারবাবু বললে তবেই।'],
            ['উপোস', 'অনেকক্ষণ পেট খালি থাকলে ওজন আর পেশি কমে।', 'অল্প অল্প করে বারবার খান। উপোসের আগে ডাক্তারবাবুর সঙ্গে কথা বলুন।'],
            ['মদ', 'এতে লিভারের আরও ক্ষতি হয়।', 'রোজ অনেকটা খেয়ে থাকলে ছাড়ার আগে ডাক্তার দেখান, একদিনে ছাড়লে খিঁচুনি হতে পারে। বাকিরা একেবারে ছেড়ে দিন।']],
          cap: 'যেটার কথা ভাবছেন, সেটায় আঙুল দিন।' }
      : { h: 'Check before you take it', sub: 'What needs care when the liver is ill', pick: 'Choose one.', rows: ['What to know', 'What to do'],
          p: [['A painkiller', 'Ibuprofen and similar ones can cause bleeding and harm the kidneys.', 'Do not buy one on your own. Ask which one, and how much, is safe for you.'],
            ['A sleeping tablet', 'A scarred liver clears it slowly, and it can bring confusion.', 'Ask first. For heavy drowsiness or confusion, go to a hospital now.'],
            ['Herbs, liver tonic', 'Some herbal medicines have harmed the liver.', 'Show the packet to your doctor before the first dose.'],
            ['Iron', 'In some liver diseases the body already holds too much iron.', 'A blood test first, and then only if your doctor says so.'],
            ['A fast', 'Long gaps without food cost weight and muscle.', 'Eat small meals often. Talk to your doctor before a fast.'],
            ['Alcohol', 'It harms the liver further.', 'If you drink heavily every day, see a doctor before you stop, because stopping in one day can bring fits. Everyone else: stop completely.']],
          cap: 'Tap the one you are thinking of.' };
    const glass = `<path d="M15 9h22l-3 32a3 3 0 0 1-3 3H21a3 3 0 0 1-3-3z" fill="#fff" stroke="${C.teal2}" stroke-width="2.2"/><path d="M17 22h18l-2 18H19z" fill="${C.amber}"/>`;
    const plate = `<circle cx="26" cy="26" r="17" fill="#fff" stroke="${C.teal2}" stroke-width="2.4"/><circle cx="26" cy="26" r="10" fill="none" stroke="${C.mintLine}" stroke-width="2.400"/>`;
    return pickList(t, [SI.cap, SI.moon, SI.leaf, SI.tab, plate, glass]);
  },
  'dental-ask'(l) {
    const t = l === 'bn'
      ? { h: 'আপনার বেলায় কোনটা?', sub: 'দাঁত তোলা বা অপারেশনের আগে একটা কাজ', pick: 'একটা বেছে নিন।', rows: ['কেন আগে বলতে হবে', 'এখন কী করবেন'],
          p: [['প্লেটলেট কম', 'কাটা জায়গা থেকে রক্ত থামতে দেরি হতে পারে।', 'দিনটার কাছাকাছি রক্ত পরীক্ষা করান, হেমাটোলজিস্টকে তারিখ জানান।'],
            ['হিমোফিলিয়া, ভন উইলিব্র্যান্ড', 'অবশ করার ইঞ্জেকশনের আগেও ওষুধ লাগতে পারে।', 'তারিখ ঠিক করার আগেই চিকিৎসা কেন্দ্রে ফোন করুন।'],
            ['রক্ত পাতলা করার ওষুধ', 'নিজে বন্ধ করলে রক্ত জমাট বাঁধতে পারে।', 'নিজে থেকে বন্ধ করবেন না। যিনি ওষুধটা দিয়েছেন তাঁকে জিজ্ঞেস করুন, কী করবেন লিখিয়ে নিন।'],
            ['সামনে কেমো', 'খারাপ দাঁত থেকে সংক্রমণ হতে পারে।', 'এখনই দাঁত দেখান, পারলে চিকিৎসার এক মাস আগে।'],
            ['হাড়ের ওষুধ', 'দাঁত তোলার পরে চোয়ালের হাড় না-ও সারতে পারে।', 'দাঁত তোলার আগে দাঁতের ডাক্তারকে ওষুধটার কথা বলুন।'],
            ['স্টেরয়েড', 'সেদিন শরীরের বেশি স্টেরয়েড লাগতে পারে।', 'সবাইকে জানান। ডাক্তারবাবু বাদ দিতে না বললে সকালের ট্যাবলেটটা খান।']],
          cap: 'যেটা আপনার সঙ্গে মেলে, সেটায় আঙুল দিন।' }
      : { h: 'Which one is you?', sub: 'One thing to do before a tooth or an operation', pick: 'Choose one.', rows: ['Why say it early', 'What to do now'],
          p: [['Low platelets', 'The wound may take longer to stop bleeding.', 'Have a count close to the day, and give your hematologist the date.'],
            ['A bleeding disease', 'In haemophilia or von Willebrand disease you may need medicine even before the numbing injection.', 'Call your treatment centre before the date is fixed.'],
            ['A blood thinner', 'Stopping it on your own can let a clot form.', 'Do not stop it on your own. Ask the doctor who prescribed it, and get the plan in writing.'],
            ['Chemo ahead', 'A bad tooth can start an infection.', 'See a dentist now, a month before treatment if you can.'],
            ['A bone medicine', 'The jaw bone may not heal after a tooth is pulled.', 'Tell the dentist about it before any tooth comes out.'],
            ['A steroid', 'The body may need more steroid that day.', 'Tell everyone. Do not miss the morning tablet unless told to.']],
          cap: 'Tap the one that fits you.' };
    const pen = `<rect x="11" y="17" width="30" height="18" rx="9" fill="${C.o2}"/><path d="M26 17v18" stroke="#fff" stroke-width="2"/>`;
    return pickList(t, [SI.plt, SI.drop, pen, SI.drip, SI.bone, SI.tab]);
  },
  'injection-ask'(l) {
    const t = l === 'bn'
      ? { h: 'কোন ইঞ্জেকশন?', sub: 'প্লেটলেট কম থাকলে কী জানবেন, কী করবেন', pick: 'একটা বেছে নিন।', rows: ['কী জানা দরকার', 'কী করবেন'],
          p: [['টিকা', 'অনেক টিকা মাংসপেশিতে দেওয়া হয়।', 'নিজে থেকে বাদ দেবেন না। কোনটা, কবে আর কীভাবে, আগে ডাক্তারবাবুর কাছে জেনে নিন।'],
            ['জ্বর বা ব্যথার ইঞ্জেকশন', 'কিছু ইঞ্জেকশন রক্তপাতের ভয় বাড়ায়, আর মাংসপেশিতে যায়।', 'আগে ডাক্তারবাবুকে জিজ্ঞেস করুন। নিজে থেকে ওষুধের দোকানে নেবেন না।'],
            ['ভিটামিন ইঞ্জেকশন', 'এগুলোও অনেক সময় মাংসপেশিতে যায়।', 'ডাক্তারবাবু দিয়ে থাকলে নিজে থেকে বন্ধ করবেন না। প্লেটলেট কমের কথা সেদিনই তাঁকে জানান।'],
            ['ইনসুলিন', 'চামড়ার নিচে যায়। ছোট কালশিটে সাধারণ ব্যাপার।', 'ডাক্তারবাবু যেমন বলেছেন, চালিয়ে যান। জায়গাটা চেপে ধরুন, ডলবেন না।'],
            ['রক্ত পরীক্ষা, স্যালাইন', 'শিরায় যায়। সাধারণত অসুবিধা হয় না।', 'আগে প্লেটলেট কমের কথা বলুন। পরে একটু বেশিক্ষণ চেপে রাখুন।'],
            ['জন্তু কামড়েছে বা আঁচড়েছে', 'জলাতঙ্কের টিকা সময়মতো নিলে তবেই কাজ করে।', 'সাবান-জলে ধুয়ে এখনই হাসপাতালে যান। গিয়ে প্লেটলেট কমের কথা বলুন।']],
          cap: 'যেটা আপনার সামনে, সেটায় আঙুল দিন।' }
      : { h: 'Which injection is it?', sub: 'What to know and what to do when platelets are low', pick: 'Choose one.', rows: ['What to know', 'What to do'],
          p: [['A vaccine', 'Many vaccines go into a muscle.', 'Do not skip it on your own. Ask your doctor first which one, when and how.'],
            ['For fever or pain', 'Some of these make bleeding more likely, and they go into a muscle.', 'Ask your doctor first. Do not take one at a medicine shop on your own.'],
            ['A vitamin injection', 'These often go into a muscle too.', 'If your doctor prescribed it, do not stop it on your own. Tell the doctor about the low count the same day.'],
            ['Insulin', 'It goes under the skin. A small bruise is common.', 'Go on with it as your doctor has told you. Press on the place and do not rub.'],
            ['Blood test or drip', 'It goes into a vein and is usually not a problem.', 'Say first that your platelets are low. Press a little longer afterwards.'],
            ['Animal bite or scratch', 'The rabies vaccine works only if it is given in time.', 'Wash with soap and water and go to a hospital now. Say there that your platelets are low.']],
          cap: 'Tap the one that is in front of you.' };
    const vial = `<rect x="18" y="7" width="16" height="7" rx="2" fill="${C.teal2}"/><rect x="14" y="15" width="24" height="30" rx="5" fill="#fff" stroke="${C.teal2}" stroke-width="2.2"/><path d="M15 29h22v11a4 4 0 0 1-4 4H19a4 4 0 0 1-4-4z" fill="${C.lung}"/>`;
    const therm = `<path d="M22 11a4 4 0 0 1 8 0v18a8 8 0 1 1-8 0z" fill="#fff" stroke="${C.red}" stroke-width="2.2"/><path d="M26 18v16" stroke="${C.red}" stroke-width="3" stroke-linecap="round"/><circle cx="26" cy="36" r="4.500" fill="${C.red}"/>`;
    const paw = `<path d="M26 26c6 0 11 6 11 11 0 4-3 6-6 6-2 0-3-1-5-1s-3 1-5 1c-3 0-6-2-6-6 0-5 5-11 11-11z" fill="${C.amber}"/>` + [[13, 24], [21, 15], [31, 15], [39, 24]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="4" ry="5.500" fill="${C.amber}"/>`).join('');
    return pickList(t, [vial, therm, SI.cap, SI.oil, SI.drop, paw]);
  },
  'llm-cards'(l) {
    const ic = {
      boy: `<circle cx="20" cy="13" r="7" fill="${C.mint}" stroke="${C.teal2}" stroke-width="2"/><path d="M8 34c0-8 5-12 12-12s12 4 12 12" fill="none" stroke="${C.teal2}" stroke-width="2"/>`,
      kin: `<circle cx="13" cy="12" r="5" fill="${C.mint}" stroke="${C.teal2}" stroke-width="2"/><circle cx="27" cy="12" r="5" fill="${C.mint}" stroke="${C.teal2}" stroke-width="2"/><path d="M6 32c0-7 4-11 7-11s7 4 7 11M20 32c0-7 4-11 7-11s7 4 7 11" fill="none" stroke="${C.teal2}" stroke-width="2"/>`,
      form: `<rect x="9" y="6" width="22" height="28" rx="4" fill="#fff" stroke="${C.teal2}" stroke-width="2"/><path d="M14 14h12M14 20h12M14 26h7" stroke="${C.teal2}" stroke-width="2" stroke-linecap="round"/>`,
    };
    const t = l === 'bn'
      ? { h: 'সত্যি, না ভুল ধারণা?', sub: 'কার্ডে চাপ দিলে উল্টে যাবে।', sign: 'ভুল ধারণা',
          c: [["form", "ওয়াচ অ্যান্ড ওয়েট মানে কিছুই করা হচ্ছে না", "সত্যি?", "এটা দলের পরিকল্পনা। নিয়মিত পরীক্ষা চলে, আর কখন চিকিৎসা শুরু হবে তা আপনার ডাক্তার ঠিক করেন।"], ["boy", "চিকিৎসা শেষ হলে আর চেক-আপ লাগে না", "সত্যি?", "চেক-আপে দেখা হয় লিম্ফোমা ফিরল কি না, আর দেরিতে কোনো পার্শ্বপ্রতিক্রিয়া দেখা দিল কি না। চেক-আপের তারিখ রাখুন।"], ["kin", "মন খারাপ হলে একা সামলাতে হয়", "সত্যি?", "দল, পরিবার আর টেলি-মানস (14416) সাহায্য করতে পারে। কয়েক সপ্তাহ থাকলে ডাক্তারকে বলুন।"]],
          cap: "চিকিৎসা চলার সময় যেকোনো জ্বর, অন্য সময় কাঁপুনি দিয়ে খুব জ্বর, শ্বাস নিতে বা গিলতে কষ্ট, মুখ বা গলা হঠাৎ ফুলে যাওয়া, এর কোনোটা হলে, বা গ্রন্থি দ্রুত বাড়লে এখনই হাসপাতালে যান। পুরো তালিকা নিচে আছে।" }
      : { h: 'True, or a myth?', sub: 'Tap a card to turn it over.', sign: 'A myth',
          c: [["form", "Watch and wait means nothing is being done", "True?", "It is the team's plan. You have regular tests, and your doctor decides when treatment starts."], ["boy", "Once treatment ends, check-ups are not needed", "True?", "Check-ups look for lymphoma coming back, and for side effects that show up later. Keep your check-up dates."], ["kin", "Feeling low means you must cope alone", "True?", "Your team, your family and Tele-MANAS (14416) can help. If it lasts for weeks, tell your doctor."]],
          cap: "Any fever during treatment, a high fever with shivering at any time, trouble breathing or swallowing, sudden swelling of the face or neck, or a gland that grows fast needs a hospital now. See the full list below." };
    const html = `<p class="try-h">${esc(t.h)}</p><p class="try-sub">${esc(t.sub)}</p><div class="flips">` +
      t.c.map(([i, front, tag, back]) => `<button type="button" class="flip" aria-pressed="false">` +
        `<span class="fc front"><svg viewBox="0 0 40 40" aria-hidden="true">${ic[i]}</svg><span class="q">${esc(front)}</span><span class="tag">${esc(tag)}</span></span>` +
        `<span class="fc back"><span class="k">${esc(t.sign)}</span><span>${esc(back)}</span></span></button>`).join('') + '</div>';
    return { cap: t.cap, cls: 'flipset', html };
  },
  // Anaemia, heart and nerves: a slider lowers the hemoglobin; red cells thin out and the heart speeds up.
  'heart-pace'(l) {
    const t = l === 'bn'
      ? { lbl: 'স্লাইডার সরিয়ে দেখুন: হিমোগ্লোবিন', lo: 'স্বাভাবিক', hi: 'খুব কম', blood: 'রক্ত', heart: 'হৃৎপিণ্ড',
          s: ['হিমোগ্লোবিন স্বাভাবিক। অনেক লোহিত কণিকা অক্সিজেন বয়ে নিয়ে যায়, হৃৎপিণ্ড চলে নিজের সহজ তালে।',
            'একটু কম। প্রতিটা ধুকপুকে অক্সিজেন কম যায়, তাই হৃৎপিণ্ড একটু তাড়াতাড়ি চলে।',
            'কম। সিঁড়ি ভাঙলেই বুক ধড়ফড় করে, অল্প পরিশ্রমেই হাঁফ ধরে।',
            'খুব কম। বসে থাকলেও বুক ধড়ফড়, বসে থাকলেও শ্বাসকষ্ট। এখনই হাসপাতালে যান।'],
          v: ['স্বাভাবিক', 'একটু কম', 'কম', 'খুব কম'],
          cap: 'স্লাইডার সরিয়ে হিমোগ্লোবিন কমান, আর হৃৎপিণ্ডটা দেখুন। লোহিত কণিকা কম থাকলে শরীরের দরকারি অক্সিজেন পৌঁছাতে হৃৎপিণ্ডকে তাড়াতাড়ি চলতে হয়। ছবিতে কোনো আসল মাপ নেই।' }
      : { lbl: 'Move the slider: hemoglobin', lo: 'Normal', hi: 'Very low', blood: 'blood', heart: 'heart',
          s: ['Normal hemoglobin. Plenty of red cells carry the oxygen, and the heart keeps an easy pace.',
            'A little low. Each beat carries less oxygen, so the heart beats a little faster.',
            'Low. The heart pounds on the stairs, and you get breathless on small effort.',
            'Very low. The heart races and you are breathless even sitting still. Go to a hospital now.'],
          v: ['Normal', 'A little low', 'Low', 'Very low'],
          cap: 'Slide to lower the hemoglobin and watch the heart. With fewer red cells, the heart has to beat faster to deliver the oxygen the body needs. The drawing has no real numbers.' };
    const S = [[8, 1.15, 6], [6, 0.82, 4.6], [4, 0.6, 3.6], [2, 0.42, 2.8]].map(([n, b, f], i) => ({ n, b, f, t: t.s[i], v: t.v[i] }));
    let cells = '';
    const rank = [0, 4, 2, 6, 1, 5, 3, 7]; // cells disappear evenly along the vessel, not from one end
    for (let i = 0; i < 8; i++) cells += `<g class="hp-c" data-r="${rank.indexOf(i)}" transform="translate(34,74)"><g class="hp-mv" style="animation-delay:calc(var(--flow,6s) * -${(i / 8).toFixed(3)})">${cell(10.5)}</g></g>`;
    const heart = 'M300 98c-30-18-40-34-34-46 5-10 21-12 34 2 13-14 29-12 34-2 6 12-4 28-34 46z';
    const body =
      `<rect x="18" y="52" width="232" height="44" rx="22" fill="${C.vessel}"/>${cells}` +
      T(134, 40, t.blood, { size: 13, fill: C.muted, w: 600 }) +
      `<path d="M250 74h14" stroke="${C.vessel}" stroke-width="10" stroke-linecap="round"/>` +
      `<g class="hp-heart"><path d="${heart}" fill="${C.red}"/><path d="M285 62c4-5 10-6 14-3" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="3" stroke-linecap="round"/></g>` +
      T(300, 128, t.heart, { size: 13, fill: C.muted, w: 600 });
    const svgx = `<svg class="figsvg" viewBox="0 0 360 140" role="img" aria-label="${attr(t.cap)}" font-family="inherit">` +
      `<style>.hp-heart{transform-box:fill-box;transform-origin:center;animation:hpbeat var(--beat,1.15s) ease-in-out infinite}@keyframes hpbeat{0%,100%{transform:scale(1)}14%{transform:scale(1.15)}28%{transform:scale(1)}42%{transform:scale(1.08)}58%{transform:scale(1)}}` +
      `.hp-c{transition:opacity .7s}.hp-mv{animation:hpflow var(--flow,6s) linear infinite}@keyframes hpflow{0%{transform:translateX(0);opacity:0}8%{opacity:1}88%{opacity:1}100%{transform:translateX(196px);opacity:0}}` +
      `@media (prefers-reduced-motion:reduce){.hp-heart,.hp-mv{animation:none!important}.hp-mv{transform:translateX(calc(var(--i,0) * 1px))}}</style>${body}</svg>`;
    // Without the page script the cells would all sit at the start; give each a resting place for calm readers.
    const html = svgx.replace(/<g class="hp-mv" style="animation-delay:calc\(var\(--flow,6s\) \* -([0-9.]+)\)">/g,
      (m, k) => `<g class="hp-mv" style="--i:${Math.round(196 * (1 - +k))};animation-delay:calc(var(--flow,6s) * -${k})">`) +
      `<div class="hp-ctl"><label class="lbl" for="hp-${l}">${esc(t.lbl)}</label>` +
      `<input id="hp-${l}" type="range" min="0" max="3" step="1" value="0" aria-valuetext="${attr(t.v[0])}">` +
      `<div class="hp-ends" aria-hidden="true"><span>${esc(t.lo)}</span><span>${esc(t.hi)}</span></div>` +
      `<p class="hp-say" aria-live="polite">${esc(t.s[0])}</p></div>`;
    return { cap: t.cap, cls: 'hp', data: { s: JSON.stringify(S) }, html };
  },

  // Anaemia, heart and nerves: tap the signs you have noticed; the list goes to the doctor, not to a verdict.
  'signs-check'(l) {
    const t = l === 'bn'
      ? { h: 'ডাক্তার দেখানোর আগে', sub: 'যেগুলো টের পেয়েছেন, সেগুলোয় চাপ দিন।',
          g: [['বুক আর শ্বাস', ['বুক ধড়ফড়', 'অল্প পরিশ্রমেই হাঁফ ধরা', 'উঠে দাঁড়ালে মাথা ঘোরা', 'সব সময় ক্লান্ত লাগা']],
            ['নার্ভ', ['হাতে-পায়ে ঝিনঝিন বা অবশ ভাব', 'টলমল করে হাঁটা', 'ভুলে যাওয়া, মন খারাপ থাকা']],
            ['আরও কিছু লক্ষণ', ['ফ্যাকাশে দেখানো', 'কানে ভোঁ ভোঁ শব্দ', 'রাতে পায়ে টান বা পা অস্থির', 'শীত শীত করা, হাত-পা ঠান্ডা', 'জিভে বা ঠোঁটের কোণে ঘা', 'বারবার মাথাব্যথা', 'চুল ওঠা, নখ ভেঙে যাওয়া', 'বরফ, মাটি বা চক খেতে ইচ্ছে', 'খাবার গিলতে অসুবিধা']]],
          red: ['আজ এর কোনোটা হচ্ছে?', ['বুকে ব্যথা', 'বসে থাকলেও শ্বাসকষ্ট', 'অজ্ঞান হয়ে যাওয়া', 'হঠাৎ মুখ, হাত বা শরীরের এক দিক দুর্বল বা অবশ, বা কথা জড়িয়ে যাওয়া, একটু পরে ঠিক হয়ে গেলেও']],
          none: 'এখনও কিছু বাছেননি।',
          many: 'আপনি {n}টা লক্ষণ টের পেয়েছেন। এই তালিকা দেখে অ্যানিমিয়া আছে কিনা বলা যায় না, সেটা বোঝা যায় রক্ত পরীক্ষায়। তালিকাটা ডাক্তারবাবুকে দেখান।',
          warn: 'এখনই হাসপাতালে যান। অ্যাপয়েন্টমেন্টের জন্য অপেক্ষা করবেন না।',
          share: 'তালিকাটা পাঠান (হোয়াটসঅ্যাপ বা অন্য কোথাও)', copied: 'তালিকা কপি হয়েছে',
          head: 'আমি যে লক্ষণগুলো টের পেয়েছি:', ask: 'ডাক্তারবাবুকে জিজ্ঞেস করব: এটা কি অ্যানিমিয়া হতে পারে? একটা রক্ত পরীক্ষা করা যায়?',
          cap: 'তালিকাটা ডাক্তারবাবুর কাছে নিয়ে যান। আপনি নিজে না পাঠালে কিছুই কোথাও জমা থাকে না বা যায় না।' }
      : { h: 'Before you see your doctor', sub: 'Tap the ones you have noticed.',
          g: [['Heart and breath', ['A racing or pounding heart', 'Breathless on small effort', 'Dizzy when you stand up', 'Tired all the time']],
            ['Nerves', ['Pins and needles or numbness', 'Unsteady walking', 'Forgetting things, low mood']],
            ['Other signs', ['Looking pale', 'Ringing in the ears', 'Cramps or restless legs at night', 'Feeling cold, cold hands and feet', 'Sore tongue or mouth corners', 'Headaches that keep coming back', 'Hair fall, nails that break', 'Craving ice, clay or chalk', 'Trouble swallowing']]],
          red: ['Any of these today?', ['Chest pain', 'Breathless even sitting still', 'Fainting', 'Sudden weakness or numbness of the face, an arm or one side, or slurred speech, even if it passes']],
          none: 'Nothing ticked yet.',
          many: 'You have noticed {n}. A list like this cannot tell you whether you have anaemia. A blood count can. Show this list to your doctor.',
          warn: 'Go to a hospital now. Do not wait for an appointment.',
          share: 'Send this list (WhatsApp or anywhere)', copied: 'List copied',
          head: 'Signs I have noticed:', ask: 'I want to ask my doctor: could this be anaemia, and can we do a blood count?',
          cap: 'Take this list to your doctor. Nothing you tap is saved or sent anywhere unless you send it.' };
    const group = (k, items, red) => `<div class="chk-g${red ? ' red' : ''}"><p class="k">${esc(k)}</p><div class="chk-l">` +
      items.map((x) => btn(`chk-i${red ? ' red' : ''}`, x, ' aria-pressed="false"')).join('') + '</div></div>';
    const html = `<p class="try-h">${esc(t.h)}</p><p class="try-sub">${esc(t.sub)}</p>` +
      t.g.map(([k, items]) => group(k, items, false)).join('') + group(t.red[0], t.red[1], true) +
      `<div class="chk-out"><p class="chk-warn" hidden>${esc(t.warn)}</p><p class="chk-msg" aria-live="polite">${esc(t.none)}</p>` +
      `${btn('chk-share', t.share, ' hidden')}</div>`;
    return { cap: t.cap, cls: 'chk', data: { none: t.none, many: t.many, head: t.head, ask: t.ask, copied: t.copied }, html };
  },

  // Anaemia in children: four things families call a bad habit or naughtiness; each card turns over.
  'habit-or-sign'(l) {
    const ic = {
      pot: `<path d="M9 22h22l-3 13H12z" fill="${C.amber}"/><path d="M20 22c-1-6-4-9-9-10 1 6 4 9 9 10zM20 22c1-7 4-11 9-12-1 6-4 10-9 12z" fill="${C.teal2}"/>`,
      tear: `<circle cx="20" cy="21" r="13" fill="${C.amberBg}" stroke="${C.amber}" stroke-width="2"/><path d="M14 18h3M23 18h3" stroke="${C.ink}" stroke-width="2" stroke-linecap="round"/><path d="M15 28c3-3 7-3 10 0" fill="none" stroke="${C.ink}" stroke-width="2" stroke-linecap="round"/><path d="M15 21c0 0-2 3-2 4a2 2 0 0 0 4 0c0-1-2-4-2-4z" fill="${C.o2}"/>`,
      book: `<path d="M6 12c5-2 10-2 14 1 4-3 9-3 14-1v20c-5-2-10-2-14 1-4-3-9-3-14-1z" fill="${C.mint}" stroke="${C.teal2}" stroke-width="2" stroke-linejoin="round"/><path d="M20 13v20" stroke="${C.teal2}" stroke-width="2"/><path d="M27 6c2 1 3 3 2 5M31 4c3 2 4 5 3 8" fill="none" stroke="${C.muted}" stroke-width="1.8" stroke-linecap="round"/>`,
      bolt: `<path d="M23 4L10 22h8l-3 14 14-19h-8z" fill="${C.red}"/>`,
    };
    const t = l === 'bn'
      ? { h: 'অভ্যাস, না লক্ষণ?', sub: 'কার্ডে চাপ দিলে উল্টে যাবে।', sign: 'হতে পারে আয়রনের অভাব',
          c: [['pot', 'মাটি আর পলেস্তারা খায়', 'বদ অভ্যাস?', 'সপ্তাহের পর সপ্তাহ মাটি, চক বা পলেস্তারা খাওয়াকে বলে পাইকা। এর পিছনে আয়রনের অভাব থাকতে পারে।'],
            ['tear', 'সারাদিন ঘ্যানঘ্যান, শুধু কোলে উঠতে চায়', 'আদুরে?', 'আয়রন কম থাকলে বাচ্চা ক্লান্ত আর খিটখিটে থাকতে পারে।'],
            ['book', 'ক্লাসে অন্যমনস্ক থাকে', 'ফাঁকিবাজ?', 'আয়রন কম থাকলে মন বসাতে আর শিখতে অসুবিধা হতে পারে।'],
            ['bolt', 'অল্পেই রেগে যায়', 'দুষ্টু?', 'আয়রন কম থাকলে বাচ্চা খিটখিটে হতে পারে, অল্পেই রেগে যেতে পারে।']],
          cap: 'এগুলোর প্রত্যেকটার অন্য কারণও থাকতে পারে। আয়রনের অভাব তার একটা কিনা, রক্ত পরীক্ষায় বোঝা যায়।' }
      : { h: 'Habit, or a sign?', sub: 'Tap a card to turn it over.', sign: 'It can be low iron',
          c: [['pot', 'She eats mud and plaster', 'A bad habit?', 'Eating mud, chalk or plaster for weeks is called pica. Low iron can be behind it.'],
            ['tear', 'She whines all day and wants to be carried', 'Spoilt?', 'A child short of iron can be tired and irritable.'],
            ['book', 'He drifts off in class', 'Lazy?', 'Low iron can make it hard to pay attention and to learn.'],
            ['bolt', 'He flares up at small things', 'Naughty?', 'Low iron can make a child irritable and quick to anger.']],
          cap: 'Each of these has other causes too. A blood count shows whether low iron is one of them.' };
    const html = `<p class="try-h">${esc(t.h)}</p><p class="try-sub">${esc(t.sub)}</p><div class="flips">` +
      t.c.map(([i, front, tag, back]) => `<button type="button" class="flip" aria-pressed="false">` +
        `<span class="fc front"><svg viewBox="0 0 40 40" aria-hidden="true">${ic[i]}</svg><span class="q">${esc(front)}</span><span class="tag">${esc(tag)}</span></span>` +
        `<span class="fc back"><span class="k">${esc(t.sign)}</span><span>${esc(back)}</span></span></button>`).join('') + '</div>';
    return { cap: t.cap, cls: 'flipset', html };
  },

  // Anaemia in children: the iron a baby is born with runs down while a growing child keeps needing it; food fills the gap.
  'iron-gap'(l) {
    const t = l === 'bn'
      ? { store: 'জন্মের সময় জমানো আয়রন', need: 'বড় হতে যতটা আয়রন লাগে', x: ['জন্ম', 'প্রথম জন্মদিন', 'দ্বিতীয় জন্মদিন'],
          milk: 'শুধু দুধ', food: 'দুধ আর বাড়ির খাবার', short: 'আয়রন কম পড়ছে', fill: 'খাবারে ফাঁক ভরছে',
          cap: 'জন্মের সময়ের জমানো আয়রন বাচ্চা ধীরে ধীরে খরচ করে ফেলে, অথচ বড় হতে আয়রন লেগেই চলে। মাঝের ফাঁকটা ভরাতে হয় খাবার দিয়ে। দুটো বোতাম চেপে দেখুন। ছবিতে কোনো আসল মাপ নেই।' }
      : { store: 'iron stored at birth', need: 'iron a growing child needs', x: ['birth', 'first birthday', 'second birthday'],
          milk: 'Mostly milk', food: 'Milk and family food', short: 'Iron runs short', fill: 'Food fills the gap',
          cap: 'A baby is born with a store of iron that runs down, while a growing child keeps needing more. Food has to fill the gap. Tap the two buttons. The drawing has no real numbers.' };
    const store = bez([40, 62], [95, 70], [135, 150], [200, 182]).concat([[340, 188]]);
    const need = bez([40, 132], [110, 124], [160, 96], [210, 90]).concat([[340, 86]]);
    let x0 = 40; for (let x = 40; x <= 340; x++) { if (yAt(store, x) >= yAt(need, x)) { x0 = x; break; } }
    const xs = []; for (let x = x0; x <= 340; x += 5) xs.push(x);
    const top = xs.map((x) => [x, yAt(need, x)]), bot = xs.map((x) => [x, yAt(store, x)]).reverse();
    const poly = top.concat(bot).map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
    const d = (pts) => 'M' + pts.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L');
    const bowl = (x, y) => `<g transform="translate(${x},${y})"><path d="M-14 0h28a14 12 0 0 1-28 0z" fill="#fff" stroke="${C.teal2}" stroke-width="2"/><path d="M-11 -3c4-5 7-1 11-4s7 2 11-1" fill="none" stroke="${C.amber}" stroke-width="3" stroke-linecap="round"/><circle cx="7" cy="-6" r="3" fill="${C.teal2}"/></g>`;
    const bottle = (x, y) => `<g transform="translate(${x},${y})"><rect x="-7" y="-14" width="14" height="24" rx="5" fill="#fff" stroke="${C.muted}" stroke-width="2"/><rect x="-4" y="-20" width="8" height="7" rx="3" fill="${C.amber}"/><rect x="-5" y="-4" width="10" height="12" rx="3" fill="${C.amberBg}"/></g>`;
    const mid = Math.round((x0 + 340) / 2);
    const body =
      `<path d="M40 204h300" stroke="${C.mintLine}" stroke-width="2"/>` +
      [40, 190, 340].map((x, i) => `<path d="M${x} 200v8" stroke="${C.mintLine}" stroke-width="2"/>` + T(x, 226, t.x[i], { a: i === 0 ? 'start' : i === 2 ? 'end' : 'middle', size: 12.5, fill: C.muted })).join('') +
      `<polygon class="ig-gap ig-short" points="${poly}" fill="${C.roseBg}" stroke="${C.rose}" stroke-width="1.5" stroke-dasharray="5 4"/>` +
      `<polygon class="ig-gap ig-full" points="${poly}" fill="${C.mint}"/>` +
      `<path class="ig-line" pathLength="1" d="${d(store)}" fill="none" stroke="${C.teal}" stroke-width="3.4" stroke-linecap="round"/>` +
      `<path class="ig-line" pathLength="1" d="${d(need)}" fill="none" stroke="${C.red}" stroke-width="3.4" stroke-linecap="round"/>` +
      T(46, 48, t.store, { a: 'start', size: 13, fill: C.teal, w: 600 }) +
      T(340, 72, t.need, { a: 'end', size: 13, fill: C.red, w: 600 }) +
      `<g class="ig-short">${bottle(mid - 12, 122)}${bottle(mid + 10, 124)}${T(mid, 158, t.short, { size: 13, fill: C.red, w: 700 })}</g>` +
      `<g class="ig-full">${bowl(mid - 22, 124)}${bowl(mid + 18, 128)}${bottle(mid, 112)}${T(mid, 158, t.fill, { size: 13, fill: C.teal2, w: 700 })}</g>`;
    const svgx = `<svg class="figsvg" viewBox="0 0 360 236" role="img" aria-label="${attr(t.cap)}" font-family="inherit">` +
      `<style>.ig-line{stroke-dasharray:1;stroke-dashoffset:1;animation:igdraw 2.4s ease-out .3s forwards}@keyframes igdraw{to{stroke-dashoffset:0}}.ig-gap,.ig-short,.ig-full{transition:opacity .6s}` +
      `@media (prefers-reduced-motion:reduce){.ig-line{animation:none;stroke-dashoffset:0}}</style>${body}</svg>`;
    const html = svgx + `<div class="seg" role="group">${btn('gap-b', t.milk, ' data-m="milk" aria-pressed="true"')}${btn('gap-b', t.food, ' data-m="food" aria-pressed="false"')}</div>`;
    return { cap: t.cap, cls: 'gap', data: { mode: 'milk' }, html };
  },

  // Thalassemia, how it runs in families: each tap is one pregnancy; one copy comes from each parent by chance.
  'baby-chance'(l) {
    const t = l === 'bn'
      ? { h: 'এই বাচ্চাটা কী পাবে?', both: 'দুজনেই বাহক', one: 'শুধু মা বাহক', go: 'পরের বাচ্চা', again: 'আবার শুরু',
          mum: 'মা', dad: 'বাবা', kid: 'বাচ্চা', car: 'বাহক', non: 'বাহক নন',
          r: { ok: 'সুস্থ, বাহকও নয়', car: 'বাহক, সুস্থ', maj: 'থ্যালাসেমিয়া মেজর' },
          say: { start: 'প্রতিবার চাপ দেওয়া মানে একটা গর্ভধারণ।',
            ok: 'এই বাচ্চা দুটো ঠিক নকশাই পেয়েছে, তাই সে সুস্থ, বাহকও নয়।',
            car: 'এই বাচ্চা একটা ভুল নকশা পেয়েছে, তাই সে বাহক, কিন্তু সুস্থ।',
            maj: 'এই বাচ্চা মা আর বাবা দুজনের কাছ থেকেই ভুল নকশা পেয়েছে, তাই তার থ্যালাসেমিয়া মেজর। সারা জীবনের জন্য রক্ত নিতে হবে।' },
          nb: 'প্রতিটা গর্ভধারণে ৪ ভাগের ১ ভাগ সম্ভাবনা আবার নতুন করে শুরু হয়, আগে যা-ই হয়ে থাকুক।',
          no: 'বাবার কোনো ভুল নকশা নেই, তাই কোনো বাচ্চা দুটো ভুল নকশা পাবে না।',
          so: 'এ পর্যন্ত',
          cap: 'প্রতিটা বাচ্চা মায়ের কাছ থেকে একটা আর বাবার কাছ থেকে একটা নকশা পায়, পুরোটাই ভাগ্যের উপর। যতবার খুশি চাপুন। একটা পরিবারে বাচ্চা কম, তাই ৪ ভাগের ১ ভাগ হিসেবটা সব সময় মেলে না। পরপর দুটো বাচ্চার থ্যালাসেমিয়া মেজর হতে পারে, আবার একটারও না হতে পারে।' }
      : { h: 'What will this baby get?', both: 'Both are carriers', one: 'Only the mother is a carrier', go: 'Next baby', again: 'Start again',
          mum: 'Mother', dad: 'Father', kid: 'Baby', car: 'carrier', non: 'not a carrier',
          r: { ok: 'Healthy, not a carrier', car: 'Carrier, healthy', maj: 'Thalassemia major' },
          say: { start: 'Each tap is one pregnancy.',
            ok: 'This baby got two working copies, so it is healthy and not a carrier.',
            car: 'This baby got one faulty copy, so it is a carrier, and healthy.',
            maj: 'This baby got the faulty copy from both parents, so it has thalassemia major and will need blood transfusions for life.' },
          nb: 'The 1 in 4 chance starts again with every pregnancy, whatever happened before.',
          no: 'The father has no faulty copy to pass on, so no baby can get two.',
          so: 'So far',
          cap: 'Each baby gets one copy from the mother and one from the father, purely by chance. Tap as many times as you like. A real family has too few children to show 1 in 4 neatly. Two affected children in a row can happen, and so can none.' };
    const s = 1.15;
    const slot = (x, y, side) => `<rect class="bc-empty" x="${x - 11}" y="${y - 17}" width="22" height="34" rx="6" fill="none" stroke="${C.mintLine}" stroke-width="2" stroke-dasharray="4 3"/>` +
      copy(x, y, 'ok', s, `bc-c${side}-ok`) + copy(x, y, 'beta', s, `bc-c${side}-beta`);
    const ring = (x, y, cls) => `<rect class="${cls}" x="${x - 15}" y="${y - 21}" width="30" height="42" rx="9" fill="${C.amberBg}" stroke="${C.amber}" stroke-width="2"/>`;
    const path = (x1, y1, x2, y2, cls) => `<path class="bc-p ${cls}" pathLength="1" d="M${x1} ${y1 + 20}C${x1} ${y1 + 62} ${x2} ${y2 - 62} ${x2} ${y2 - 20}" fill="none" stroke="${C.amber}" stroke-width="2.6" stroke-linecap="round"/>`;
    const M = 95, F = 265, K = 180, PY = 112, KY = 214, d = 13;
    const body =
      person(M, 34, .9) + T(M, 70, t.mum, { size: 13.5, w: 700, fill: C.teal }) + T(M, 85, t.car, { size: 12.5, fill: C.muted }) +
      person(F, 34, .9) + T(F, 70, t.dad, { size: 13.5, w: 700, fill: C.teal }) +
      `<g class="bc-fb">${T(F, 85, t.car, { size: 12.5, fill: C.muted })}</g><g class="bc-fo">${T(F, 85, t.non, { size: 12.5, fill: C.muted })}</g>` +
      ring(M - d, PY, 'bc-r bc-rm0') + ring(M + d, PY, 'bc-r bc-rm1') + ring(F - d, PY, 'bc-r bc-rf0') + ring(F + d, PY, 'bc-r bc-rf1') +
      copy(M - d, PY, 'ok', s) + copy(M + d, PY, 'beta', s) + copy(F - d, PY, 'ok', s) +
      copy(F + d, PY, 'beta', s, 'bc-fb') + copy(F + d, PY, 'ok', s, 'bc-fo') +
      path(M - d, PY, K - d, KY, 'bc-pm0') + path(M + d, PY, K - d, KY, 'bc-pm1') + path(F - d, PY, K + d, KY, 'bc-pf0') + path(F + d, PY, K + d, KY, 'bc-pf1') +
      person(K, 172, .72) +
      slot(K - d, KY, 'l') + slot(K + d, KY, 'r') +
      ['ok', 'car', 'maj'].map((k) => `<g class="bc-t bc-t-${k}">${T(K, 252, t.r[k], { size: 14, w: 700, fill: k === 'maj' ? C.red : C.teal2 })}</g>`).join('');
    const svgx = `<svg class="figsvg" viewBox="0 0 360 262" role="img" aria-label="${attr(t.cap)}" font-family="inherit"><style>` +
      `.bc-r,.bc-p,.bc-cl-ok,.bc-cl-beta,.bc-cr-ok,.bc-cr-beta,.bc-t,.bc-fo{display:none}` +
      `.baby[data-mode=one] .bc-fb{display:none}.baby[data-mode=one] .bc-fo{display:inline}` +
      `.baby[data-pm="0"] .bc-rm0,.baby[data-pm="1"] .bc-rm1,.baby[data-pf="0"] .bc-rf0,.baby[data-pf="1"] .bc-rf1{display:inline;animation:bcin .35s ease-out both}` +
      `.baby[data-pm="0"] .bc-pm0,.baby[data-pm="1"] .bc-pm1,.baby[data-pf="0"] .bc-pf0,.baby[data-pf="1"] .bc-pf1{display:inline;stroke-dasharray:1;stroke-dashoffset:1;animation:bcdraw .7s ease-in-out .25s forwards}` +
      `.baby[data-cl=ok] .bc-cl-ok,.baby[data-cl=beta] .bc-cl-beta,.baby[data-cr=ok] .bc-cr-ok,.baby[data-cr=beta] .bc-cr-beta{display:inline;animation:bcin .4s ease-out both}` +
      `.baby[data-cl] .bc-empty{display:none}.baby[data-kid=ok] .bc-t-ok,.baby[data-kid=car] .bc-t-car,.baby[data-kid=maj] .bc-t-maj{display:inline;animation:bcin .4s ease-out both}` +
      `@keyframes bcin{from{opacity:0}to{opacity:1}}@keyframes bcdraw{to{stroke-dashoffset:0}}` +
      `@media (prefers-reduced-motion:reduce){.baby *{animation:none!important}.baby .bc-p{stroke-dashoffset:0!important}}</style>${body}</svg>`;
    const leg = ['ok', 'car', 'maj'].map((k) => `<span class="bc-leg bc-${k}"><i></i>${esc(t.r[k])}: <b data-k="${k}">${l === 'bn' ? '০' : '0'}</b></span>`).join('');
    const html = `<p class="try-h">${esc(t.h)}</p>` +
      `<div class="seg" role="group">${btn('bc-m', t.both, ' data-m="both" aria-pressed="true"')}${btn('bc-m', t.one, ' data-m="one" aria-pressed="false"')}</div>` +
      svgx +
      `<p class="bc-say" aria-live="polite">${esc(t.say.start)}</p>` +
      `<div class="bc-ctl">${btn('bc-go', t.go)}${btn('bc-again', t.again)}</div>` +
      `<div class="bc-sofar"><span class="k">${esc(t.so)}</span><span class="bc-dots" aria-hidden="true"></span><span class="bc-legs">${leg}</span></div>` +
      `<p class="bc-note bc-nb">${esc(t.nb)}</p><p class="bc-note bc-no">${esc(t.no)}</p>`;
    return { cap: t.cap, cls: 'baby', data: { mode: 'both', start: t.say.start, ok: t.say.ok, car: t.say.car, maj: t.say.maj }, html };
  },

  // Anaemia, the basics: the same low report in three people from the chapter; tap one to see why, and what iron does.
  'three-reasons'(l) {
    const t = l === 'bn'
      ? { h: 'একই রিপোর্ট, তিনটে আলাদা কারণ', sub: 'কার হিমোগ্লোবিন কেন কম, দেখতে একজনের উপর চাপ দিন।', rep: 'রিপোর্ট', hb: 'হিমোগ্লোবিন', low: 'কম',
          rows: ['কেন কম', 'ডাক্তারবাবু কী করেন', 'শুধু আয়রন টনিক খেলে'], pick: 'উপরে একজনকে বেছে নিন।',
          p: [['তিনতলার সেই মহিলা', 'বছরের পর বছর মাসিকে বেশি রক্ত যাওয়া, সবার শেষে অল্প খাওয়া, আর খাওয়ার সঙ্গে চা।', 'মাসিকের কথা জিজ্ঞেস করেন, আয়রন দেন, আর রক্ত যাওয়ার চিকিৎসা করেন।', 'কাজে লাগে, কিন্তু রক্ত যাওয়ারও চিকিৎসা দরকার।', 'part'],
            ['অবসরপ্রাপ্ত ভদ্রলোক', 'চোখের আড়ালে অল্প অল্প রক্ত যাওয়া, সাধারণত পাকস্থলী বা অন্ত্র থেকে, যেমন আলসার, পাইলস, বা বছরের পর বছর খাওয়া ব্যথার ওষুধ। কম ক্ষেত্রে সেটা টিউমার।', 'রক্ত কোথা থেকে যাচ্ছে, খুঁজে বার করতে পরীক্ষা করান।', 'সংখ্যাটা বাড়িয়ে দেয়, আর রক্ত যাওয়াটা আড়াল করে।', 'bad'],
            ['টনিক খাওয়া মেয়েটি', 'হয়তো তিনি থ্যালাসেমিয়া বা হিমোগ্লোবিন ই এর বাহক। লোহিত কণিকা ছোট, হিমোগ্লোবিন বরাবর একটু কম।', 'একটা বিশেষ রক্ত পরীক্ষা করান, যাতে আয়রনের অভাব থেকে এটাকে আলাদা করে চেনা যায়।', 'কোনো কাজ করে না।', 'none']],
          cap: 'তিনজনের রিপোর্টেই একই কথা লেখা। হিমোগ্লোবিন কেন কমল, তার উপরই নির্ভর করে কী কাজে লাগবে। সেটা জানতে লাগে ডাক্তার আর রক্ত পরীক্ষা।' }
      : { h: 'One report, three reasons', sub: 'Tap a person to see why their hemoglobin is low.', rep: 'Report', hb: 'Hemoglobin', low: 'Low',
          rows: ['Why it is low', 'What the doctor does', 'An iron tonic on its own'], pick: 'Choose a person above.',
          p: [['The woman on the third floor', 'Heavy periods for years, meals eaten last and little, and tea with food.', 'Asks about her periods, gives iron, and treats the bleeding.', 'Helps, but the bleeding has to be treated too.', 'part'],
            ['The retired man', 'Slow bleeding he cannot see, usually from the stomach or bowel, such as an ulcer, piles, or years of painkillers. Less often, it is a growth.', 'Sends him for tests to find where the blood is going.', 'Pushes the number up and hides the bleeding.', 'bad'],
            ['The young woman on tonics', 'She may be a carrier of thalassemia or hemoglobin E. Her red cells are small and her hemoglobin runs a little low.', 'Orders one particular blood test that tells it apart from low iron.', 'Does nothing for it.', 'none']],
          cap: 'All three reports say the same word. Why the hemoglobin fell decides what helps, and finding out takes a doctor and a blood test.' };
    const face = [
      `${person(26, 32, .95)}<circle cx="26" cy="5" r="6" fill="${C.teal}"/>`,
      `${person(26, 32, .95)}<g fill="none" stroke="#fff" stroke-width="1.8"><circle cx="21.5" cy="18.5" r="3.4"/><circle cx="30.5" cy="18.5" r="3.4"/><path d="M25 18.5h2"/></g>`,
      `<path d="M13.5 20c0-10 5.5-15 12.5-15s12.5 5 12.5 15v15h-25z" fill="${C.teal2}"/>${person(26, 32, .95)}<rect x="36" y="30" width="9" height="13" rx="2.5" fill="${C.amberBg}" stroke="${C.amber}" stroke-width="1.6"/>`,
    ];
    const report = `<svg class="tr-rep" viewBox="0 0 300 66" aria-hidden="true" font-family="inherit"><rect x="1" y="1" width="298" height="64" rx="14" fill="#fff" stroke="${C.mintLine}" stroke-width="1.5"/>` +
      T(18, 24, t.rep, { a: 'start', size: 12.5, fill: C.muted, w: 600 }) + `<path d="M18 34h120M18 44h90" stroke="${C.mintLine}" stroke-width="3" stroke-linecap="round" opacity=".7"/>` +
      T(160, 42, t.hb, { a: 'start', size: 14, w: 700, fill: C.ink }) +
      `<rect x="232" y="24" width="56" height="26" rx="13" fill="${C.roseBg}" stroke="${C.red}" stroke-width="1.5"/>` + T(252, 42, t.low, { size: 13.5, w: 700, fill: C.red }) +
      `<path d="M272 31v11M268 38l4 4 4-4" fill="none" stroke="${C.red}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
    const tabs = t.p.map((x, i) => `<button type="button" class="tr-b" aria-pressed="false" data-i="${i}"><svg viewBox="0 0 52 52" aria-hidden="true">${face[i]}</svg><span>${esc(x[0])}</span></button>`).join('');
    const panels = t.p.map((x, i) => `<div class="tr-p" data-i="${i}" hidden><dl>` +
      `<dt>${esc(t.rows[0])}</dt><dd>${esc(x[1])}</dd><dt>${esc(t.rows[1])}</dt><dd>${esc(x[2])}</dd>` +
      `<dt>${esc(t.rows[2])}</dt><dd><span class="tr-badge tr-${x[4]}">${esc(x[3])}</span></dd></dl></div>`).join('');
    const html = `<p class="try-h">${esc(t.h)}</p><p class="try-sub">${esc(t.sub)}</p>${report}<div class="tr-tabs">${tabs}</div>` +
      `<div class="tr-out" aria-live="polite"><p class="tr-pick">${esc(t.pick)}</p>${panels}</div>`;
    return { cap: t.cap, cls: 'tr', html };
  },

  // Thalassemia, the basics: "telling the two apart". Eight lines from the chapter; the reader sorts each into carrier or major.
  'trait-or-major'(l) {
    const t = l === 'bn'
      ? { h: 'বাহক, না থ্যালাসেমিয়া মেজর?', sub: 'প্রতিটা কথা কার, চাপ দিয়ে বলুন।', a: 'বাহক (ট্রেট)', b: 'থ্যালাসেমিয়া মেজর',
          right: 'ঠিক', wrong: 'এটা আসলে', next: 'পরেরটা', again: 'আবার খেলুন', of: '{i} / {n}',
          end: '{n}টার মধ্যে {k}টা ঠিক হয়েছে।', endnote: 'যেটাই আপনার গল্পের কাছাকাছি হোক, রিপোর্টগুলো নিয়ে একজন হেমাটোলজিস্টের কাছে যান।',
          q: [['একদম সুস্থ বোধ করেন, কাজে কামাই প্রায় নেই', 'a', 'বাহক আর পাঁচজনের মতোই সুস্থ।'],
            ['কয়েক সপ্তাহ অন্তর রক্ত নিতে হয়', 'b', 'শরীর যে হিমোগ্লোবিন বানাতে পারে না, রক্ত সেটা জুগিয়ে দেয়।'],
            ['এর জন্য কোনো চিকিৎসা লাগে না', 'a', 'আয়রনের ওষুধও লাগে না, যদি না পরীক্ষায় সত্যিই আয়রন কম আসে।'],
            ['রোজ আয়রন বের করার ওষুধ খেতে হয়', 'b', 'প্রতি ব্যাগ রক্ত একটু করে আয়রন রেখে যায়। চিলেশনের ওষুধ সেটা বের করে।'],
            ['দুধ খেতে খেতে ক্লান্ত হয়ে পড়ে, মুখ ফ্যাকাশে, এমন একটা ছোট্ট বাচ্চা', 'b', 'টনিকে কাজ হয় না। দরকার রক্ত পরীক্ষা আর একজন হেমাটোলজিস্ট, দেরি না করে।'],
            ['বিয়ের আগে হবু স্বামী বা স্ত্রীর পরীক্ষা করানো দরকার', 'a', 'দুজনেই বাহক হলে প্রতিবার গর্ভধারণে ৪ ভাগের ১ ভাগ সম্ভাবনা থাকে যে বাচ্চার থ্যালাসেমিয়া মেজর হবে।'],
            ['কিছু বাচ্চা বোন ম্যারো ট্রান্সপ্লান্টে সেরে উঠতে পারে', 'b', 'ছোটবেলাতেই এটা ভেবে দেখা ভালো, তাই রোগ ধরা পড়ার পরই জিজ্ঞেস করুন।'],
            ['পরে কোনোদিন থ্যালাসেমিয়ার রোগী হয়ে যাবেন না', 'a', 'বাহক সারা জীবন বাহকই থাকেন।']],
          cap: 'দুজনের রিপোর্টেই থ্যালাসেমিয়া শব্দটা আছে, অথচ একজন সুস্থ আর অন্যজনের হাতে সময় নেই। এই খেলাটা শুধু চিনতে শেখায়, রোগ ঠিক করে ডাক্তার আর রক্ত পরীক্ষা।' }
      : { h: 'Carrier, or thalassemia major?', sub: 'Tap who each line is about.', a: 'Carrier (trait)', b: 'Thalassemia major',
          right: 'Right', wrong: 'This one is', next: 'Next', again: 'Play again', of: '{i} of {n}',
          end: 'You sorted {k} of {n} correctly.', endnote: 'Whichever story is closer to yours, take your reports to a hematologist.',
          q: [['Feels perfectly well and hardly misses a day of work', 'a', 'A carrier is as healthy as anyone else.'],
            ['Needs a blood transfusion every few weeks', 'b', 'The blood gives the hemoglobin the body cannot make.'],
            ['Needs no treatment for it', 'a', 'Iron tablets are not needed either, unless a test shows iron is truly low.'],
            ['Takes a medicine every day to remove iron', 'b', 'Each bag of blood leaves a little iron behind. Chelation removes it.'],
            ['A baby who tires halfway through a feed and looks pale', 'b', 'Tonics will not help. The baby needs a blood test and a hematologist, without delay.'],
            ['Should get the partner tested before the wedding', 'a', 'If both are carriers, every pregnancy has a 1 in 4 chance that the baby will have thalassemia major.'],
            ['Some children can be cured with a bone marrow transplant', 'b', 'It is best considered early in childhood, so ask soon after the diagnosis.'],
            ['Will not turn into a thalassemia patient later', 'a', 'A carrier stays a carrier for life.']],
          cap: 'Both reports say thalassemia, yet one person is healthy and the other has no time to lose. This game helps you tell them apart; only a doctor and a blood test can say which is yours.' };
    const n = t.q.length, nn = l === 'bn' ? bnDigits(n) : String(n);
    const cards = t.q.map(([line, ans, why], i) => `<div class="tm-card" data-ans="${ans}"${i ? ' hidden' : ''}>` +
      `<p class="tm-n">${esc(t.of.replace('{i}', l === 'bn' ? bnDigits(i + 1) : String(i + 1)).replace('{n}', nn))}</p>` +
      `<p class="tm-q">${esc(line)}</p>` +
      `<div class="tm-ch">${btn('tm-a', t.a, ' data-c="a"')}${btn('tm-b', t.b, ' data-c="b"')}</div>` +
      `<div class="tm-fb" hidden><p class="tm-v"></p><p class="tm-why">${esc(why)}</p>${btn('tm-next', t.next)}</div></div>`).join('');
    const html = `<p class="try-h">${esc(t.h)}</p><p class="try-sub">${esc(t.sub)}</p>` +
      `<div class="tm-dots" aria-hidden="true">${t.q.map(() => '<i></i>').join('')}</div>${cards}` +
      `<div class="tm-end" hidden><p class="tm-score" aria-live="polite"></p><p class="tm-endnote">${esc(t.endnote)}</p>${btn('tm-again', t.again)}</div>`;
    return { cap: t.cap, cls: 'tm', data: { a: t.a, b: t.b, right: t.right, wrong: t.wrong, end: t.end, n: nn }, html };
  },

  // Thalassemia, blood transfusion: the reader makes the father's choices (keep the date or push it back) and the
  // marrow "factory" and the blood level answer. Keeping a date lets the factory rest again; each delay works it harder.
  'keep-the-date'(l) {
    const t = l === 'bn'
      ? { h: 'তারিখ রাখবেন, না পিছোবেন?', sub: 'মেয়েটির বাবার জায়গায় আপনি বেছে নিন, আর হাড়ের ভিতরের কারখানাটা দেখুন।',
          keep: 'তারিখ রাখুন', push: 'পিছিয়ে দিন', next: 'এরপর', again: 'আবার শুরু', blood: 'রক্ত', bone: 'হাড়ের ভিতরের কারখানা',
          st: ['বিশ্রামে', 'বেশি খাটছে', 'পাগলের মতো খাটছে'],
          q: ['মেয়ের পরীক্ষা পড়েছে ঠিক রক্ত নেওয়ার সপ্তাহে, আর তাকে দিব্যি দেখাচ্ছে।', 'তারপর নতুন তারিখেই পড়ল এক আত্মীয়ের বিয়ে।'],
          s: ['রক্ত সময়মতো আসে। হিমোগ্লোবিন থাকে ডাক্তার যেখানে চান সেখানে, আর হাড়ের ভিতরের কারখানা বিশ্রাম পায়।',
            'হিমোগ্লোবিন কমতেই থাকে। মেয়েকে এখনও ঠিকঠাক দেখায়, কিন্তু হাড়ের ভিতরের কারখানা বেশি খাটতে শুরু করেছে।',
            'এবার ফারাকটা অনেক লম্বা। কারখানা পাগলের মতো খাটছে, আর মেয়ে চুপচাপ হয়ে গেছে, সিঁড়ি ভাঙতে ধীর।'],
          none: 'দুটো তারিখই রেখেছেন, তাই হাড়ের ভিতরের কারখানা বিশ্রাম পেয়েছে।',
          some: 'তারিখ বারবার পিছোলে মাসের পর মাস ধরে ম্যারো হাড় চওড়া করে দেয়, প্লীহা বড় হয়, বাড় কমে যায়। পরীক্ষা বা বিয়ের কথা মাথায় রেখে ডাক্তারবাবু আগে থেকেই তারিখ ঠিক করে দিতে পারেন, তাই জিজ্ঞেস করুন।',
          endnote: 'শেষে মেয়েটির বাবা যেমন করেছিলেন, তারিখগুলো রান্নাঘরের ক্যালেন্ডারে লিখে রাখুন।',
          cap: 'ছবিটা এই আলোচনার কথাটাই দেখায়, কোনো আসল মাপ ছাড়া। দুই বারের মাঝে কতদিনের ফারাক, ডাক্তারবাবু প্রত্যেক বাচ্চার জন্য আলাদা করে ঠিক করেন, প্রতিবার রক্ত দেওয়ার আগে একটা রক্ত পরীক্ষা করে।' }
      : { h: 'Keep the date, or push it back?', sub: "Make her father's choices, and watch the factory in her bones.",
          keep: 'Keep the date', push: 'Push it back', next: 'Next', again: 'Start again', blood: 'blood', bone: 'the factory inside the bone',
          st: ['resting', 'working harder', 'in overdrive'],
          q: ['Her exams fall in the week of her transfusion, and she looks well.', "Then a relative's wedding falls on the new date."],
          s: ['The blood comes on time. Her hemoglobin stays where the doctor wants it, and the factory in her bones can rest.',
            'Her hemoglobin keeps falling. She still looks well, but the factory in her bones has started to work harder.',
            'Now the gap is long. The factory is in overdrive, and she is quieter and slower on the stairs.'],
          none: 'You kept both dates, so the factory in her bones could rest.',
          some: 'When dates keep slipping, over months the marrow widens the bones, the spleen grows and growth slows. Her doctor can plan the dates around exams and weddings ahead of time, so ask.',
          endnote: 'Write the dates on the kitchen calendar, as her father did in the end.',
          cap: 'This drawing shows the idea in the chapter, with no real numbers. The doctor works out the gap between transfusions for each child, using a blood test before every one.' };
    const gear = `<g class="kd-gear" transform="translate(70,86)"><circle r="13" fill="${C.teal2}"/>` +
      [0, 45, 90, 135, 180, 225, 270, 315].map((a) => `<rect x="-3.2" y="-19" width="6.4" height="8" rx="1.6" fill="${C.teal2}" transform="rotate(${a})"/>`).join('') +
      `<circle r="5" fill="#FFF6E8"/></g>`;
    const body =
      `<g fill="#FFF6E8" stroke="#E9D7B9" stroke-width="2"><circle cx="36" cy="60" r="18"/><circle cx="36" cy="108" r="18"/><circle cx="184" cy="60" r="18"/><circle cx="184" cy="108" r="18"/></g>` +
      `<rect x="36" y="63" width="148" height="42" fill="#FFF6E8"/><path d="M53.5 64H166.5M53.5 104H166.5" stroke="#E9D7B9" stroke-width="2"/>` +
      `<g class="kd-smoke"><circle cx="133" cy="50" r="5" fill="#C9C2B6"/><circle cx="138" cy="44" r="6" fill="#C9C2B6" style="animation-delay:-.8s"/><circle cx="144" cy="38" r="7" fill="#C9C2B6" style="animation-delay:-1.6s"/></g>` +
      `<rect x="128" y="56" width="8" height="20" fill="${C.teal}"/><path d="M92 100V78l12-7v7l12-7v7l12-7v29z" fill="${C.teal}"/>` +
      `<rect x="98" y="88" width="7" height="7" rx="1.5" fill="${C.amber}"/><rect x="111" y="88" width="7" height="7" rx="1.5" fill="${C.amber}"/>` + gear +
      T(110, 142, t.bone, { size: 12.5, fill: C.muted }) +
      t.st.map((x, i) => `<g class="kd-st kd-st${i}">${T(110, 162, x, { size: 14, w: 700, fill: i === 0 ? C.teal2 : i === 1 ? '#9A5A0C' : C.red })}</g>`).join('') +
      `<clipPath id="kd-clip-${l}"><rect x="262" y="26" width="34" height="114" rx="17"/></clipPath>` +
      `<rect x="262" y="26" width="34" height="114" rx="17" fill="#fff"/><g clip-path="url(#kd-clip-${l})"><rect x="262" y="40" width="34" height="30" fill="${C.mint}"/>` +
      `<rect class="kd-lvl" x="262" y="26" width="34" height="140" fill="${C.red}" opacity=".9"/></g>` +
      `<rect x="262" y="26" width="34" height="114" rx="17" fill="none" stroke="${C.mintLine}" stroke-width="2"/>` +
      T(279, 18, t.blood, { size: 12.5, fill: C.muted, w: 600 }) +
      `<path d="M300 55h5" stroke="${C.teal2}" stroke-width="2"/>` + T(308, 59.5, l === 'bn' ? 'লক্ষ্য' : 'target', { a: 'start', size: 12.5, fill: C.teal2, w: 600 });
    const svgx = `<svg class="figsvg" viewBox="0 0 360 172" role="img" aria-label="${attr(t.cap)}" font-family="inherit"><style>` +
      `.kd-gear{transform-box:fill-box;transform-origin:center;animation:kdspin var(--spin,6s) linear infinite}@keyframes kdspin{to{transform:translate(70px,86px) rotate(360deg)}from{transform:translate(70px,86px) rotate(0)}}` +
      `.kd-smoke{opacity:0;transition:opacity .6s}.kd[data-s="1"] .kd-smoke{opacity:.5}.kd[data-s="2"] .kd-smoke{opacity:1}` +
      `.kd-smoke circle{animation:kdsmoke 2.4s ease-out infinite}@keyframes kdsmoke{0%{transform:translateY(6px);opacity:0}30%{opacity:1}100%{transform:translateY(-10px);opacity:0}}` +
      `.kd-lvl{transform:translateY(var(--drop,22px));transition:transform 1s cubic-bezier(.2,.7,.2,1)}` +
      `.kd-st{display:none}.kd[data-s="0"] .kd-st0,.kd[data-s="1"] .kd-st1,.kd[data-s="2"] .kd-st2{display:inline}` +
      `@media (prefers-reduced-motion:reduce){.kd-gear{animation:none}.kd-smoke circle{animation:none}.kd-lvl{transition:none}}</style>${body}</svg>`;
    const cards = t.q.map((q, i) => `<div class="tm-card"${i ? ' hidden' : ''}><p class="tm-q">${esc(q)}</p>` +
      `<div class="tm-ch">${btn('tm-a', t.keep, ' data-c="keep"')}${btn('tm-b', t.push, ' data-c="push"')}</div>` +
      `<div class="tm-fb" hidden><p class="tm-why"></p>${btn('tm-next', t.next)}</div></div>`).join('');
    const html = `<p class="try-h">${esc(t.h)}</p><p class="try-sub">${esc(t.sub)}</p>${svgx}${cards}` +
      `<div class="tm-end" hidden><p class="tm-score" aria-live="polite"></p><p class="tm-endnote">${esc(t.endnote)}</p>${btn('tm-again', t.again)}</div>`;
    return { cap: t.cap, cls: 'kd', data: { s0: t.s[0], s1: t.s[1], s2: t.s[2], none: t.none, some: t.some }, html };
  },

  // Thalassemia, why regular care matters: the stops on a check-up day; tap one to see what it looks for and why.
  'checkup-day'(l) {
    const t = l === 'bn'
      ? { h: 'চেক-আপের দিন', sub: 'প্রতিটা ধাপে চাপ দিয়ে দেখুন, সেটা কী খোঁজে।', pick: 'উপরে একটা ধাপ বেছে নিন।',
          rows: ['কী খোঁজে', 'বাচ্চা ভালো থাকলেও কেন দরকার'],
          p: [['হার্টের স্ক্যান', 'হৃৎপিণ্ডের পেশিতে আয়রন জমেছে কিনা, আর হৃৎপিণ্ড কতটা ভালো পাম্প করছে।', 'কোনো কষ্ট হওয়ার বহু বছর আগে থেকেই হৃৎপিণ্ডে আয়রন জমতে পারে। গোড়ায় ধরা পড়লে সময় থাকতেই ওষুধ বদলানো যায়।'],
            ['লিভার', 'লিভারে আয়রন কতটা, আর লিভার কেমন কাজ করছে।', 'লিভারেও আয়রন জমে, আর প্রথম কয়েক বছর সেখানকার গোলমাল সাধারণত কোনো জানান দেয় না।'],
            ['উচ্চতা আর বাড়', 'আগের বারের পর বাচ্চা কতটা লম্বা হল, আর বয়ঃসন্ধির লক্ষণ।', 'গ্রন্থিতে আয়রন জমলে বাড় কমে যেতে পারে, বয়ঃসন্ধি পিছিয়ে যেতে পারে। চার্টে একটা ধীর বছরই প্রায়ই প্রথম সংকেত।'],
            ['হরমোনের পরীক্ষা', 'যে গ্রন্থিগুলো বাড়, বয়ঃসন্ধি, রক্তের সুগার আর থাইরয়েড চালায়।', 'আয়রন এই গ্রন্থিগুলোর ক্ষতি করে চুপিচুপি। গোলমাল ধরা পড়লে তার চিকিৎসা আছে।'],
            ['আয়রনের মাত্রা', 'শরীরের আয়রন বাড়ছে, না কমছে।', 'আয়রন বের করার ওষুধ ঠিকঠাক কাজ করছে কিনা, আর কখন সেটা বদলানো দরকার, ডাক্তারবাবু তা বুঝতে পারেন।']],
          cap: 'কোন পরীক্ষা, কতদিন অন্তর, তা আপনার বাচ্চার হেমাটোলজিস্ট ঠিক করেন, আর বয়সের সঙ্গে সেটা বদলায়।' }
      : { h: 'The check-up day', sub: 'Tap each stop to see what it looks for.', pick: 'Choose a stop above.',
          rows: ['What it looks for', 'Why it matters when your child feels fine'],
          p: [['Heart scan', 'Iron in the heart muscle, and how well the heart pumps.', 'Iron can settle in the heart for years before it causes any symptom. Found early, the iron medicine can be changed in time.'],
            ['Liver', 'Iron in the liver, and how well the liver is working.', 'Iron builds up in the liver too, and trouble there usually gives no warning in the early years.'],
            ['Height and growth', 'How much your child has grown since the last visit, and the signs of puberty.', 'Iron in the glands can slow growth and delay puberty. A slow year on the growth chart is often the first sign.'],
            ['Hormone tests', 'The glands that control growth, puberty, blood sugar and the thyroid.', 'Iron harms these glands quietly. When a problem is found, there is treatment for it.'],
            ['Iron level', 'Whether the iron in the body is going up or coming down.', 'It shows the doctor whether the iron medicine is doing its job, and when to change it.']],
          cap: 'Which tests your child needs, and how often, is decided by your hematologist, and it changes with age.' };
    const icon = [
      `<path d="M26 40C12 31 12 19 18 16c3.5-1.6 6.5.5 8 3 1.5-2.5 4.5-4.6 8-3 6 3 6 15-8 24z" fill="${C.red}"/><path d="M14 27h7l3-5 4 10 3-5h7" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`,
      `<path d="M10 22c4-8 22-10 32-4 4 3 2 10-6 13-7 3-15 7-20 5-6-2-9-8-6-14z" fill="${C.rose}"/><circle cx="20" cy="24" r="2.4" fill="${C.amber}"/><circle cx="28" cy="27" r="2" fill="${C.amber}"/><circle cx="33" cy="22" r="1.8" fill="${C.amber}"/>`,
      `<rect x="31" y="8" width="9" height="36" rx="2" fill="${C.amberBg}" stroke="${C.amber}" stroke-width="1.6"/><path d="M31 14h4M31 20h5M31 26h4M31 32h5M31 38h4" stroke="${C.amber}" stroke-width="1.4"/>${person(18, 30, .8)}`,
      `<rect x="20" y="8" width="12" height="34" rx="6" fill="#fff" stroke="${C.teal2}" stroke-width="2"/><rect x="22" y="26" width="8" height="14" rx="4" fill="${C.o2}"/><path d="M17 8h18" stroke="${C.teal2}" stroke-width="2.4" stroke-linecap="round"/>`,
      `<path d="M26 8c7 10 12 16 12 22a12 12 0 0 1-24 0c0-6 5-12 12-22z" fill="${C.red}"/><text x="26" y="35" text-anchor="middle" font-size="11" font-weight="700" fill="#fff">Fe</text>`,
    ];
    const tabs = t.p.map((x, i) => `<button type="button" class="tr-b" aria-pressed="false" data-i="${i}"><svg viewBox="0 0 52 52" aria-hidden="true">${icon[i]}</svg><span>${esc(x[0])}</span></button>`).join('');
    const panels = t.p.map((x, i) => `<div class="tr-p" data-i="${i}" hidden><dl><dt>${esc(t.rows[0])}</dt><dd>${esc(x[1])}</dd><dt>${esc(t.rows[1])}</dt><dd>${esc(x[2])}</dd></dl></div>`).join('');
    const html = `<p class="try-h">${esc(t.h)}</p><p class="try-sub">${esc(t.sub)}</p><div class="tr-tabs">${tabs}</div>` +
      `<div class="tr-out" aria-live="polite"><p class="tr-pick">${esc(t.pick)}</p>${panels}</div>`;
    return { cap: t.cap, cls: 'tr cu', html };
  },

  // Thalassemia, the iron medicine: the common reasons a dose is missed (TIF's own table of barriers); tap one to see
  // what helps and what to ask the doctor.
  'what-gets-in-the-way'(l) {
    const t = l === 'bn'
      ? { h: 'আটকায় কোথায়?', sub: 'আপনার বাড়ির সঙ্গে যেটা মেলে, তাতে চাপ দিন।', pick: 'উপরে একটা বেছে নিন।', rows: ['কী কাজে দেয়', 'ডাক্তারবাবুকে জিজ্ঞেস করুন'],
          p: [['ভুলে যাওয়া', 'রোজ একই সময়, এমন কিছুর সঙ্গে জুড়ে যা রোজ হয়ই, যেমন রাতের খাওয়া বা দাঁত মাজা। ফোনে একটা অ্যালার্ম, আর একটা চার্ট যেখানে প্রতিদিন টিক দেওয়া হয়।', 'আমাদের দিনের সঙ্গে মানায় এমন সময়ে কি ওষুধটা দেওয়া যায়?'],
            ['বিস্বাদ বা পেটে গোলমাল', 'বন্ধ না করে ডাক্তারবাবুকে বলুন। আয়রন বের করার ওষুধ একটাই নয়, আর ডাক্তারবাবু প্রায়ই ওষুধটা বা দেওয়ার ধরনটা বদলে দিতে পারেন।', 'আমার বাচ্চার পক্ষে খাওয়া সহজ, এমন কোনো ওষুধ আছে কি?'],
            ['বন্ধুরা দেখে ফেলবে', 'বাড়িতে খাওয়ার মতো একটা সময়, স্কুলে যাওয়ার আগে বা ফিরে। কিশোর-কিশোরী ধাপে ধাপে দায়িত্ব নিলে, আর বাবা-মা তখনও খেয়াল রাখলে, সবচেয়ে ভালো চলে।', 'বন্ধুরা আশেপাশে থাকে না, এমন সময়ে কি খাওয়া যায়?'],
            ['ছোট বাচ্চা খেতে চায় না', 'প্রতি সন্ধেয় একই মুহূর্ত, প্রশংসা, আর স্টিকারের একটা চার্ট, সপ্তাহ শেষে ছোট্ট পুরস্কার।', 'তবুও রোজ রাতে লড়াই চললে, অন্যভাবে কি দেওয়া যায়?'],
            ['ভালোই তো আছে, কী দরকার', 'আয়রন কোনো জানান দেয় না। প্রতি বছরের চেক-আপে দেখা যায় আয়রন বাড়ছে না কমছে, তাতেই বোঝা যায় ওষুধ কাজ করছে।', 'আয়রন বাড়ছে, না কমছে?']],
          cap: 'যেখানেই আটকাক, হেমাটোলজিস্টকে বলুন। প্রায়ই পরিকল্পনাটা আপনার পরিবারের সুবিধামতো বদলানো যায়।' }
      : { h: 'What gets in the way?', sub: 'Tap the one that sounds like your home.', pick: 'Choose one above.', rows: ['What helps', 'Ask your doctor'],
          p: [['Forgetting', 'The same time every day, tied to something that already happens, like dinner or brushing teeth. An alarm on the phone, and a chart where each day is ticked.', 'Can the medicine fit a time that suits our day?'],
            ['The taste, or an upset stomach', 'Tell the doctor instead of stopping. There is more than one iron medicine, and the doctor can often change it, or the way it is given.', 'Is there an iron medicine my child finds easier to take?'],
            ['Friends might see', 'A time at home, before school or after it. A teenager who takes charge step by step, with a parent still checking, does best.', 'Can it be taken at a time when friends are not around?'],
            ['A small child refuses', 'The same moment every evening, praise, and a sticker chart with a small reward at the end of the week.', 'If it is still a fight every night, is there another way to give it?'],
            ['Feels fine, so why bother', 'Iron gives no warning. The yearly check-ups show whether it is going up or coming down, and that is how you see the medicine working.', 'Is the iron going up or coming down?']],
          cap: 'Whatever gets in the way, tell your hematologist. The plan can often be changed to fit your family.' };
    const icon = [
      `<circle cx="26" cy="28" r="14" fill="#fff" stroke="${C.teal2}" stroke-width="2.4"/><path d="M26 20v8l6 4" fill="none" stroke="${C.teal2}" stroke-width="2.4" stroke-linecap="round"/><path d="M13 14l6-5M39 14l-6-5" stroke="${C.teal2}" stroke-width="2.4" stroke-linecap="round"/>`,
      `<circle cx="26" cy="26" r="15" fill="${C.amberBg}" stroke="${C.amber}" stroke-width="2"/><circle cx="21" cy="23" r="1.6" fill="${C.ink}"/><circle cx="31" cy="23" r="1.6" fill="${C.ink}"/><path d="M19 33c2-3 4 1 7-2s5 1 7-1" fill="none" stroke="${C.ink}" stroke-width="1.8" stroke-linecap="round"/>`,
      `${person(18, 32, .8)}${person(34, 32, .8)}<circle cx="42" cy="12" r="6" fill="#fff" stroke="${C.muted}" stroke-width="1.6"/><circle cx="42" cy="12" r="2" fill="${C.muted}"/>`,
      `${person(18, 36, .72)}<ellipse cx="37" cy="16" rx="6" ry="4.5" fill="#fff" stroke="${C.teal2}" stroke-width="2"/><path d="M37 20.5v16" stroke="${C.teal2}" stroke-width="2.4" stroke-linecap="round"/><path d="M40 34l7 7M47 34l-7 7" stroke="${C.red}" stroke-width="2.4" stroke-linecap="round"/>`,
      `<circle cx="26" cy="26" r="15" fill="${C.mint}" stroke="${C.teal2}" stroke-width="2"/><circle cx="21" cy="23" r="1.6" fill="${C.ink}"/><circle cx="31" cy="23" r="1.6" fill="${C.ink}"/><path d="M20 30c3 3 9 3 12 0" fill="none" stroke="${C.ink}" stroke-width="1.8" stroke-linecap="round"/>`,
    ];
    const tabs = t.p.map((x, i) => `<button type="button" class="tr-b" aria-pressed="false" data-i="${i}"><svg viewBox="0 0 52 52" aria-hidden="true">${icon[i]}</svg><span>${esc(x[0])}</span></button>`).join('');
    const panels = t.p.map((x, i) => `<div class="tr-p" data-i="${i}" hidden><dl><dt>${esc(t.rows[0])}</dt><dd>${esc(x[1])}</dd><dt>${esc(t.rows[1])}</dt><dd>${esc(x[2])}</dd></dl></div>`).join('');
    const html = `<p class="try-h">${esc(t.h)}</p><p class="try-sub">${esc(t.sub)}</p><div class="tr-tabs">${tabs}</div>` +
      `<div class="tr-out" aria-live="polite"><p class="tr-pick">${esc(t.pick)}</p>${panels}</div>`;
    return { cap: t.cap, cls: 'tr wg', html };
  },
  // Thalassemia, everyday life: four things families are told, each turned over to show what is true.
  'myth-or-fact'(l) {
    const ic = {
      bat: `<g transform="rotate(35 22 20)"><rect x="18" y="4" width="8" height="21" rx="3" fill="${C.amberBg}" stroke="${C.amber}" stroke-width="2"/><path d="M22 25v9" stroke="${C.teal2}" stroke-width="3" stroke-linecap="round"/></g><circle cx="9" cy="11" r="4" fill="${C.red}"/>`,
      fish: `<path d="M5 20c5-7 15-8 22 0-7 8-17 7-22 0z" fill="${C.mint}" stroke="${C.teal2}" stroke-width="2" stroke-linejoin="round"/><path d="M27 20l8-6v12z" fill="${C.teal2}"/><circle cx="11" cy="18.5" r="1.7" fill="${C.ink}"/>`,
      friends: `${person(13, 27, .62)}${person(28, 27, .62)}`,
      rings: `<circle cx="15" cy="23" r="8" fill="none" stroke="${C.amber}" stroke-width="3"/><circle cx="26" cy="23" r="8" fill="none" stroke="${C.amber}" stroke-width="3"/><path d="M15 9l3 4-3 3-3-3z" fill="${C.o2}"/>`,
    };
    const t = l === 'bn'
      ? { h: 'সত্যি, না ভুল ধারণা?', sub: 'কার্ডে চাপ দিলে উল্টে যাবে।', sign: 'ভুল ধারণা',
          c: [['bat', 'ওর ক্রিকেট খেলা চলবে না', 'সত্যি?', 'খেলা ওর পক্ষে ভালো। কৈশোরের আগে সাধারণত প্রাণ খুলে খেলতে পারে। পরে সিরিয়াস খেলার আগে ডাক্তারবাবুকে জিজ্ঞেস করুন।'],
            ['fish', 'মাছ, ডিম, মাংস সব বন্ধ', 'সত্যি?', 'নিয়মিত রক্ত নিলে রক্তের আয়রনের তুলনায় খাবারের আয়রন সামান্য।'],
            ['friends', 'ওর সঙ্গে খেললে অন্য বাচ্চারও হবে', 'সত্যি?', 'থ্যালাসেমিয়া কারও কাছ থেকে ছড়ায় না। আসে শুধু বাবা-মায়ের কাছ থেকে সন্তানের মধ্যে।'],
            ['rings', 'ওর কোনোদিন সন্তান হবে না', 'সত্যি?', 'থ্যালাসেমিয়া মেজর নিয়েও অনেকের সন্তান হয়। গর্ভধারণের পরিকল্পনা হয় বিশেষজ্ঞ দলের সঙ্গে।']],
          cap: 'প্রতিটা বাচ্চা আলাদা। আপনার বাচ্চার জন্য ঠিক কী, সেটা হেমাটোলজিস্টকে জিজ্ঞেস করুন।' }
      : { h: 'True, or a myth?', sub: 'Tap a card to turn it over.', sign: 'A myth',
          c: [['bat', 'He must not play cricket', 'True?', 'Play is good for him. Before the teens he can usually play freely. Ask the doctor before serious sport later.'],
            ['fish', 'No fish, no eggs, no meat', 'True?', 'With regular transfusions, the iron in food is small next to the iron in blood.'],
            ['friends', 'Children who play with him can catch it', 'True?', 'Nobody catches thalassemia. It passes only from parents to their children.'],
            ['rings', 'She can never have children', 'True?', 'Many people with thalassemia major have children. The pregnancy is planned with the specialist team.']],
          cap: 'Every child is different. Ask your hematologist what is right for yours.' };
    const html = `<p class="try-h">${esc(t.h)}</p><p class="try-sub">${esc(t.sub)}</p><div class="flips">` +
      t.c.map(([i, front, tag, back]) => `<button type="button" class="flip" aria-pressed="false">` +
        `<span class="fc front"><svg viewBox="0 0 40 40" aria-hidden="true">${ic[i]}</svg><span class="q">${esc(front)}</span><span class="tag">${esc(tag)}</span></span>` +
        `<span class="fc back"><span class="k">${esc(t.sign)}</span><span>${esc(back)}</span></span></button>`).join('') + '</div>';
    return { cap: t.cap, cls: 'flipset', html };
  },
  // Low platelets: tick the signs noticed, to take to the doctor; any red-flag sign shows "go to a hospital today".
  'platelet-signs'(l) {
    const t = l === 'bn'
      ? { h: 'ডাক্তারবাবুকে যা জানাবেন', sub: 'যেগুলো চোখে পড়েছে, সেগুলোয় চাপ দিন।',
          g: [['চামড়ায়', ['ছোট ছোট লাল বিন্দু, প্রায়ই পায়ের সামনে', 'বেগুনি বা বাদামি ছোপ', 'অল্পেই কালশিটে']],
            ['রক্ত পড়া', ['নাক দিয়ে রক্ত', 'ব্রাশ করলে মাড়ি থেকে রক্ত', 'কাটা জায়গা থেকে অনেকক্ষণ রক্ত পড়ে', 'মাসিক অনেক বেশি']],
            ['ডাক্তারবাবু যা জিজ্ঞেস করবেন', ['গত কয়েক সপ্তাহে জ্বর', 'নতুন কোনো ওষুধ বা ব্যথার ওষুধ', 'প্রায় রোজ মদ']]],
          red: ['আজ এর কোনোটা হচ্ছে?', ['মাথায় যেকোনো চোট, শরীর ভালো লাগলেও', 'চেপে ধরলেও রক্ত পড়া থামছে না, বা নাক দিয়ে রক্ত দশ থেকে পনেরো মিনিটের বেশি', 'বমি, প্রস্রাব বা পায়খানায় রক্ত, বা কালো পায়খানা', 'বড় কালশিটে বেড়েই চলেছে, বা চোট ছাড়া কয়েকটা বড় কালশিটে', 'অকারণে মাড়ি থেকে রক্ত পড়া, শুধু ব্রাশ করার সময় নয়', 'অকারণে কালশিটে বা রক্ত পড়া, বা ব্রাশ করলে মাড়ি থেকে রক্ত, এর যেকোনোটার সঙ্গে জ্বর বা খুব ক্লান্তি', 'হঠাৎ খুব মাথাব্যথা, ঝিমুনি, সব গুলিয়ে যাওয়া বা খিঁচুনি', 'হঠাৎ মুখ বেঁকে যাওয়া, হাত বা পা দুর্বল বা অবশ, বা কথা জড়িয়ে যাওয়া, একটু পরে ঠিক হয়ে গেলেও', 'চোখ হলুদ, বা প্রস্রাব চা বা কোলার মতো গাঢ়, সঙ্গে প্লেটলেট কম, কালশিটে বা লাল বিন্দু', 'জ্বরের মধ্যে বা পরে পেটে খুব ব্যথা বা বারবার বমি', 'জ্বরের মধ্যে বা পরে মাড়ি বা নাক দিয়ে রক্ত, অস্থির লাগা, বা ঠান্ডা ফ্যাকাশে চামড়া']],
          none: 'এখনও কিছু বাছেননি।',
          many: 'আপনি {n}টা বেছেছেন। এই তালিকা দেখে প্লেটলেট কেন কম, বলা যায় না। রিপোর্টের সঙ্গে তালিকাটা ডাক্তারবাবুকে দেখান।',
          warn: 'এখনই হাসপাতালে যান। অ্যাপয়েন্টমেন্টের জন্য অপেক্ষা করবেন না।',
          share: 'তালিকাটা পাঠান (হোয়াটসঅ্যাপ বা অন্য কোথাও)', copied: 'তালিকা কপি হয়েছে',
          head: 'যা যা চোখে পড়েছে:', ask: 'ডাক্তারবাবুকে জিজ্ঞেস করব: প্লেটলেট কেন কম, আর আবার কবে পরীক্ষা করাতে হবে?',
          cap: 'তালিকাটা ডাক্তারবাবুর কাছে নিয়ে যান। আপনি নিজে না পাঠালে কিছুই কোথাও জমা থাকে না বা যায় না।' }
      : { h: 'Signs to tell the doctor about', sub: 'Tap the ones you have noticed.',
          g: [['On the skin', ['Tiny red dots, often on the shins', 'Purple or brown patches', 'Bruises that come easily']],
            ['Bleeding', ['Nosebleeds', 'Gums that bleed when you brush', 'A cut that keeps bleeding', 'Periods much heavier than usual']],
            ['The doctor will also ask', ['A fever in the last few weeks', 'A new medicine or painkiller', 'Alcohol most days']]],
          red: ['Any of these today?', ['Any knock to the head, even if you feel well', 'Bleeding that will not stop with pressure, or a nosebleed over ten to fifteen minutes', 'Blood in vomit, urine or stool, or black stool', 'A large bruise that keeps growing, or several large ones without a knock', 'Gums that bleed for no reason, not only when you brush', 'Bruises or bleeding for no reason, or gums that bleed when you brush, with a fever or great tiredness', 'A sudden severe headache, drowsiness, confusion or a fit', 'Suddenly a drooping face, a weak or numb arm or leg, or slurred speech, even if it passes', 'Yellow eyes, or dark urine like tea or cola, with a low count, bruises or red dots', 'Severe stomach pain or vomiting again and again, during or after a fever', 'Bleeding gums or nose, restlessness, or cold pale skin, during or after a fever']],
          none: 'Nothing ticked yet.',
          many: 'You have ticked {n}. A list like this cannot tell you why the count is low. Show it to your doctor with the report.',
          warn: 'Go to a hospital now. Do not wait for an appointment.',
          share: 'Send this list (WhatsApp or anywhere)', copied: 'List copied',
          head: 'Things I have noticed:', ask: 'I want to ask my doctor: why is my platelet count low, and when should it be checked again?',
          cap: 'Take this list to your doctor. Nothing you tap is saved or sent anywhere unless you send it.' };
    const group = (k, items, red) => `<div class="chk-g${red ? ' red' : ''}"><p class="k">${esc(k)}</p><div class="chk-l">` +
      items.map((x) => btn(`chk-i${red ? ' red' : ''}`, x, ' aria-pressed="false"')).join('') + '</div></div>';
    const html = `<p class="try-h">${esc(t.h)}</p><p class="try-sub">${esc(t.sub)}</p>` +
      t.g.map(([k, items]) => group(k, items, false)).join('') + group(t.red[0], t.red[1], true) +
      `<div class="chk-out"><p class="chk-warn" hidden>${esc(t.warn)}</p><p class="chk-msg" aria-live="polite">${esc(t.none)}</p>` +
      `${btn('chk-share', t.share, ' hidden')}</div>`;
    return { cap: t.cap, cls: 'chk', data: { none: t.none, many: t.many, head: t.head, ask: t.ask, copied: t.copied }, html };
  },
  // Dengue: four beliefs families hear, each turned over to show what is true.
  'dengue-myths'(l) {
    const ic = {
      therm: `<rect x="17" y="5" width="7" height="22" rx="3.5" fill="#fff" stroke="${C.red}" stroke-width="2"/><rect x="19" y="14" width="3" height="14" fill="${C.red}"/><circle cx="20.5" cy="30" r="6" fill="${C.red}"/>`,
      plt: `<ellipse cx="14" cy="15" rx="7" ry="4.5" fill="#7A5AD1"/><ellipse cx="26" cy="23" rx="7" ry="4.5" fill="#7A5AD1" opacity=".75"/><ellipse cx="15" cy="30" rx="5" ry="3.4" fill="#7A5AD1" opacity=".5"/>`,
      leaf: `<path d="M20 35c-9-4-13-12-10-23 8 1 15 6 16 15 1 4-1 7-6 8z" fill="${C.teal2}"/><path d="M20 35c-2-8-4-15-9-22" stroke="#fff" stroke-width="1.6" fill="none"/>`,
      pill: `<g transform="rotate(-35 20 20)"><rect x="8" y="14" width="12" height="12" rx="6" fill="${C.amberBg}"/><rect x="8" y="14" width="24" height="12" rx="6" fill="none" stroke="${C.amber}" stroke-width="2"/><path d="M20 14v12" stroke="${C.amber}" stroke-width="2"/></g>`,
    };
    const t = l === 'bn'
      ? { h: 'সত্যি, না ভুল ধারণা?', sub: 'কার্ডে চাপ দিলে উল্টে যাবে।', sign: 'ভুল ধারণা',
          c: [['therm', 'জ্বর ছেড়ে গেছে, মানে বিপদ কেটে গেছে', 'সত্যি?', 'বিপদের সময় প্রায়ই আসে জ্বর ছাড়ার পরে। তখনও লক্ষণগুলোর দিকে নজর রাখুন।'],
            ['plt', 'প্লেটলেট কম হলেই প্লেটলেট দিতে হবে', 'সত্যি?', 'খুব রক্তপাত হলে বা তার জোরালো ঝুঁকি থাকলে প্লেটলেট দেওয়া হয়, শুধু সংখ্যা দেখে নয়।'],
            ['leaf', 'পেঁপে পাতার রসে ডেঙ্গু সারে', 'সত্যি?', 'বিশ্ব স্বাস্থ্য সংস্থা বলছে, ডেঙ্গুর নির্দিষ্ট চিকিৎসা নেই। দেওয়ার আগে ডাক্তারবাবুকে জিজ্ঞেস করুন।'],
            ['pill', 'জ্বরে যেকোনো ব্যথার ওষুধ চলে', 'সত্যি?', 'আইবুপ্রোফেন আর অ্যাসপিরিনে রক্তপাতের সম্ভাবনা বাড়ে। ডাক্তারবাবু যা বলেন, সাধারণত প্যারাসিটামল, সেটাই দিন।']],
          cap: 'প্রতিটা অসুখ আলাদা। যে ডাক্তারবাবু দেখছেন, তাঁকে জিজ্ঞেস করুন।' }
      : { h: 'True, or a myth?', sub: 'Tap a card to turn it over.', sign: 'A myth',
          c: [['therm', 'The fever has gone, so the danger is over', 'True?', 'The risky time often comes after the fever goes. Keep watching for the warning signs.'],
            ['plt', 'A low count always needs a platelet transfusion', 'True?', 'Platelets are given for serious bleeding or a high risk of it, not for the number alone.'],
            ['leaf', 'Papaya leaf juice cures dengue', 'True?', 'WHO says there is no specific treatment for dengue. Ask the doctor before giving it.'],
            ['pill', 'Any painkiller is fine for the fever', 'True?', 'Ibuprofen and aspirin can make bleeding more likely. Give what the doctor advises, usually paracetamol.']],
          cap: 'Every illness is different. Ask the doctor who is looking after your child.' };
    const html = `<p class="try-h">${esc(t.h)}</p><p class="try-sub">${esc(t.sub)}</p><div class="flips">` +
      t.c.map(([i, front, tag, back]) => `<button type="button" class="flip" aria-pressed="false">` +
        `<span class="fc front"><svg viewBox="0 0 40 40" aria-hidden="true">${ic[i]}</svg><span class="q">${esc(front)}</span><span class="tag">${esc(tag)}</span></span>` +
        `<span class="fc back"><span class="k">${esc(t.sign)}</span><span>${esc(back)}</span></span></button>`).join('') + '</div>';
    return { cap: t.cap, cls: 'flipset', html };
  },
  // Low platelets, ITP: four beliefs (the steroid card: Dr. Roy, 2026-11-22) families bring to the clinic; each card turns over to what the chapter says.
  'itp-cards'(l) {
    const ic = {
      plt: `<ellipse cx="14" cy="15" rx="7" ry="4.5" fill="#7A5AD1"/><ellipse cx="26" cy="23" rx="7" ry="4.5" fill="#7A5AD1" opacity=".75"/><ellipse cx="15" cy="30" rx="5" ry="3.4" fill="#7A5AD1" opacity=".5"/>`,
      up: `<path d="M8 32l9-9 6 5 10-14" fill="none" stroke="#7A5AD1" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><path d="M27 13h7v7" fill="none" stroke="#7A5AD1" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`,
      pill: `<g transform="rotate(-35 20 20)"><rect x="8" y="14" width="12" height="12" rx="6" fill="${C.amberBg}"/><rect x="8" y="14" width="24" height="12" rx="6" fill="none" stroke="${C.amber}" stroke-width="2"/><path d="M20 14v12" stroke="${C.amber}" stroke-width="2"/></g>`,
      steroid: `<rect x="11" y="12" width="18" height="24" rx="4" fill="#fff" stroke="${C.red}" stroke-width="2"/><rect x="14" y="6" width="12" height="7" rx="2" fill="${C.red}"/><path d="M16 21l8 8M24 21l-8 8" stroke="${C.red}" stroke-width="2.4" stroke-linecap="round"/>`,
    };
    const t = l === 'bn'
      ? { h: 'সত্যি, না ভুল ধারণা?', sub: 'কার্ডে চাপ দিলে উল্টে যাবে।', sign: 'ভুল ধারণা',
          c: [['plt', 'আইটিপি একরকমের ব্লাড ক্যান্সার', 'সত্যি?', 'আইটিপিতে রোগ প্রতিরোধ ক্ষমতা ভুল করে প্লেটলেট নষ্ট করে। এটা ক্যান্সার নয়।'],
            ['up', 'প্লেটলেট বেড়ে গেছে, এবার ওষুধ বন্ধ করা যায়', 'সত্যি?', 'ওষুধ বন্ধ করলে কারও কারও অসুখটা আবার বেড়ে যায়। কমানো বা বন্ধ করা ডাক্তারবাবুই ঠিক করবেন।'],
            ['steroid', 'প্লেটলেট বাড়াতে দোকান থেকে স্টেরয়েড কিনে খাওয়াই যায়', 'সত্যি?', 'ডাক্তারের নজর ছাড়া স্টেরয়েডে সংক্রমণ, ডায়াবেটিস, হাই প্রেশার আর হাড় দুর্বল হতে পারে, আর হঠাৎ ছাড়াও বিপজ্জনক। আগে হেমাটোলজিস্টকে জিজ্ঞেস করুন।'],
            ['pill', 'জ্বর-ব্যথায় যেকোনো ওষুধ চলে', 'সত্যি?', 'অ্যাসপিরিন আর আইবুপ্রোফেনে রক্ত পড়া বাড়তে পারে। কোনটা নিরাপদ, ডাক্তারবাবুকে জিজ্ঞেস করুন।']],
          cap: 'প্রত্যেকের আইটিপি আলাদা। যে ডাক্তারবাবু দেখছেন, তাঁকে জিজ্ঞেস করুন।' }
      : { h: 'True, or a myth?', sub: 'Tap a card to turn it over.', sign: 'A myth',
          c: [['plt', 'ITP is a kind of blood cancer', 'True?', 'In ITP the immune system destroys platelets by mistake. It is not a cancer.'],
            ['up', 'The count is up, so the medicine can stop', 'True?', 'Some people get worse when a medicine is stopped. Only the doctor lowers or stops it.'],
            ['steroid', 'Steroids from the chemist are a safe way to raise the count', 'True?', 'Without a doctor watching, steroids can cause infections, diabetes, high blood pressure and weak bones, and stopping suddenly is dangerous too. Ask your hematologist first.'],
            ['pill', 'Any medicine is fine for fever or pain', 'True?', 'Aspirin and ibuprofen can make bleeding worse. Ask the doctor which one is safe.']],
          cap: 'Every person’s ITP is different. Ask the doctor who is looking after you.' };
    const html = `<p class="try-h">${esc(t.h)}</p><p class="try-sub">${esc(t.sub)}</p><div class="flips">` +
      t.c.map(([i, front, tag, back]) => `<button type="button" class="flip" aria-pressed="false">` +
        `<span class="fc front"><svg viewBox="0 0 40 40" aria-hidden="true">${ic[i]}</svg><span class="q">${esc(front)}</span><span class="tag">${esc(tag)}</span></span>` +
        `<span class="fc back"><span class="k">${esc(t.sign)}</span><span>${esc(back)}</span></span></button>`).join('') + '</div>';
    return { cap: t.cap, cls: 'flipset', html };
  },
  // Anaemia, B12 and folate: four beliefs; each card turns over to what the chapter says (no doses, no self-treatment).
  'b12-cards'(l) {
    const ic = {
      tonic: `<rect x="13" y="12" width="14" height="22" rx="3" fill="${C.amberBg}" stroke="${C.amber}" stroke-width="2"/><rect x="15" y="6" width="10" height="7" rx="2" fill="${C.amber}"/><path d="M16 22h8M16 27h8" stroke="${C.amber}" stroke-width="1.6" stroke-linecap="round"/>`,
      inj: `<g transform="rotate(-40 20 20)"><rect x="8" y="16" width="20" height="8" rx="2" fill="#fff" stroke="${C.o2}" stroke-width="2"/><path d="M28 20h8M4 20h4M4 16v8" stroke="${C.o2}" stroke-width="2" stroke-linecap="round"/></g>`,
      egg: `<ellipse cx="20" cy="22" rx="10" ry="13" fill="#fff" stroke="${C.amber}" stroke-width="2"/><circle cx="20" cy="24" r="5" fill="${C.amber}"/>`,
      leaf: `<path d="M20 35c-9-4-13-12-10-23 8 1 15 6 16 15 1 4-1 7-6 8z" fill="${C.teal2}"/><path d="M20 35c-2-8-4-15-9-22" stroke="#fff" stroke-width="1.6" fill="none"/>`,
    };
    const t = l === 'bn'
      ? { h: 'সত্যি, না ভুল ধারণা?', sub: 'কার্ডে চাপ দিলে উল্টে যাবে।', sign: 'ভুল ধারণা',
          c: [['tonic', 'হাত-পা ঝিনঝিন করলে দোকানের নার্ভ টনিকেই হবে', 'সত্যি?', 'আগে রক্ত পরীক্ষা। বি১২ সত্যিই কম কিনা আর কেন, সেটা জানা দরকার, টনিকে আসল কারণ ধরা পড়তে দেরি হয়।'],
            ['inj', 'ভালো লাগছে, এবার ইঞ্জেকশন বন্ধ', 'সত্যি?', 'পারনিশাস অ্যানিমিয়ায় সাধারণত সারা জীবন ইঞ্জেকশন লাগে। বন্ধ করার আগে ডাক্তারবাবুকে জিজ্ঞেস করুন।'],
            ['egg', 'বেশি মাছ-ডিম খেলেই সব সময় ঠিক হয়ে যাবে', 'সত্যি?', 'পাকস্থলী যদি বি১২ টানতে না পারে, তাহলে খাবার বাড়িয়ে লাভ হয় না।'],
            ['leaf', 'শুধু ফলিক অ্যাসিড খেলেই চলবে', 'সত্যি?', 'আগে বি১২ দেখা হয়। শুধু ফলিক অ্যাসিডে বি১২-এর ঘাটতি চাপা পড়তে পারে, আর নার্ভের ক্ষতি চলতে থাকে।']],
          cap: 'যা-ই খান বা বন্ধ করুন, আগে ডাক্তারবাবুকে জিজ্ঞেস করুন।' }
      : { h: 'True, or a myth?', sub: 'Tap a card to turn it over.', sign: 'A myth',
          c: [['tonic', 'A nerve tonic from the chemist will fix the tingling', 'True?', 'A blood test comes first. The doctor needs to know whether B12 is really low and why, and a tonic can delay finding the cause.'],
            ['inj', 'I feel better, so the injections can stop', 'True?', 'In pernicious anaemia the injections are usually needed for life. Ask your doctor before stopping.'],
            ['egg', 'More fish and eggs will always put it right', 'True?', 'If the stomach cannot take in B12, eating more does not help.'],
            ['leaf', 'Folic acid on its own is enough', 'True?', 'B12 is checked first. Folic acid alone can hide a B12 shortage while the nerves go on being harmed.']],
          cap: 'Whatever you take or stop, ask your doctor first.' };
    const html = `<p class="try-h">${esc(t.h)}</p><p class="try-sub">${esc(t.sub)}</p><div class="flips">` +
      t.c.map(([i, front, tag, back]) => `<button type="button" class="flip" aria-pressed="false">` +
        `<span class="fc front"><svg viewBox="0 0 40 40" aria-hidden="true">${ic[i]}</svg><span class="q">${esc(front)}</span><span class="tag">${esc(tag)}</span></span>` +
        `<span class="fc back"><span class="k">${esc(t.sign)}</span><span>${esc(back)}</span></span></button>`).join('') + '</div>';
    return { cap: t.cap, cls: 'flipset', html };
  },
  // Thalassemia, Hemoglobin E: tap the name on the report to see what it means and what to ask. No result says what
  // the reader has; each ends with the hematologist.
  'hbe-names'(l) {
    const t = l === 'bn'
      ? { h: 'রিপোর্টে কোনটা লেখা?', sub: 'আপনার রিপোর্টের নামে চাপ দিন।', pick: 'উপরে একটা বেছে নিন।', rows: ['এর মানে', 'ডাক্তারবাবুকে জিজ্ঞেস করুন'],
          p: [['HbE ট্রেট', 'সুস্থ বাহক। কোনো চিকিৎসা লাগে না। ছোট লোহিত কণিকা দেখে আয়রনের অভাব ভেবে নেওয়া হতে পারে।', 'আমার আয়রন সত্যিই কম, না শুধু HbE-এর জন্য এমন দেখাচ্ছে?'],
            ['HbE ডিজিজ', 'দুটো নকশাতেই E। সাধারণত শুধু হালকা অ্যানিমিয়া, স্বাভাবিক জীবন।', 'এটা কি সত্যিই HbE ডিজিজ, না HbE বিটা থ্যালাসেমিয়া?'],
            ['HbE বিটা থ্যালাসেমিয়া', 'থ্যালাসেমিয়ার একটা রূপ। হালকা থেকে গুরুতর হতে পারে, বছরের পর বছর বদলাতেও পারে। রক্ত না লাগলেও নিয়মিত দেখাতে হয়।', 'কত দিন পরপর দেখাব, আর জ্বর এলে কী করব?'],
            ['দুজনের দুরকম ট্রেট', 'একজনের HbE ট্রেট আর অন্যজনের বিটা থ্যালাসেমিয়া ট্রেট হলে সন্তানের HbE বিটা থ্যালাসেমিয়া হতে পারে।', 'সন্তান নেওয়ার আগে আমাদের কী করা উচিত?']],
          cap: 'সব রিপোর্ট একসঙ্গে নিয়ে হেমাটোলজিস্টের কাছে যান। শুধু নাম দেখে কিছু ঠিক করবেন না।' }
      : { h: 'Which one is on your report?', sub: 'Tap the name on your report.', pick: 'Choose one above.', rows: ['What it means', 'Ask your doctor'],
          p: [['HbE trait', 'A healthy carrier. No treatment is needed. Small red cells can be mistaken for a shortage of iron.', 'Is my iron really low, or does HbE only make it look that way?'],
            ['HbE disease', 'E in both copies. Usually only mild anaemia, and a normal life.', 'Are you sure this is HbE disease, and not HbE beta thalassemia?'],
            ['HbE beta thalassemia', 'A form of thalassemia. It can be mild or severe, and can change over the years. Regular checks are needed even without transfusions.', 'How often should we come, and what do we do when a fever comes?'],
            ['Two different traits in a couple', 'If one partner has HbE trait and the other has beta thalassemia trait, a child can be born with HbE beta thalassemia.', 'What should we do before planning a baby?']],
          cap: 'Take all the reports together to a hematologist. Do not decide anything from the name alone.' };
    const icon = [
      `<rect x="15" y="10" width="9" height="30" rx="4" fill="${C.amberBg}" stroke="${C.amber}" stroke-width="2"/><rect x="28" y="10" width="9" height="30" rx="4" fill="${C.mint}" stroke="${C.teal2}" stroke-width="2"/><text x="19.5" y="30" text-anchor="middle" font-size="10" font-weight="700" fill="${C.amber}">E</text>`,
      `<rect x="15" y="10" width="9" height="30" rx="4" fill="${C.amberBg}" stroke="${C.amber}" stroke-width="2"/><rect x="28" y="10" width="9" height="30" rx="4" fill="${C.amberBg}" stroke="${C.amber}" stroke-width="2"/><text x="19.5" y="30" text-anchor="middle" font-size="10" font-weight="700" fill="${C.amber}">E</text><text x="32.5" y="30" text-anchor="middle" font-size="10" font-weight="700" fill="${C.amber}">E</text>`,
      `<rect x="15" y="10" width="9" height="30" rx="4" fill="${C.amberBg}" stroke="${C.amber}" stroke-width="2"/><rect x="28" y="10" width="9" height="30" rx="4" fill="${C.roseBg}" stroke="${C.red}" stroke-width="2"/><text x="19.5" y="30" text-anchor="middle" font-size="10" font-weight="700" fill="${C.amber}">E</text><path d="M29.5 21l6 6M35.5 21l-6 6" stroke="${C.red}" stroke-width="2" stroke-linecap="round"/>`,
      `<circle cx="18" cy="18" r="7" fill="${C.teal}"/><path d="M8 40c0-9 4-13 10-13s10 4 10 13z" fill="${C.teal}"/><circle cx="35" cy="18" r="7" fill="${C.teal2}"/><path d="M25 40c0-9 4-13 10-13s10 4 10 13z" fill="${C.teal2}"/>`,
    ];
    const tabs = t.p.map((x, i) => `<button type="button" class="tr-b" aria-pressed="false" data-i="${i}"><svg viewBox="0 0 52 52" aria-hidden="true">${icon[i]}</svg><span>${esc(x[0])}</span></button>`).join('');
    const panels = t.p.map((x, i) => `<div class="tr-p" data-i="${i}" hidden><dl><dt>${esc(t.rows[0])}</dt><dd>${esc(x[1])}</dd><dt>${esc(t.rows[1])}</dt><dd>${esc(x[2])}</dd></dl></div>`).join('');
    const html = `<p class="try-h">${esc(t.h)}</p><p class="try-sub">${esc(t.sub)}</p><div class="tr-tabs">${tabs}</div>` +
      `<div class="tr-out" aria-live="polite"><p class="tr-pick">${esc(t.pick)}</p>${panels}</div>`;
    return { cap: t.cap, cls: 'tr wg', html };
  },
  // Blood cancers: tap the signs you have noticed; the list goes to the doctor, never to a verdict. A red line for the
  // hospital signs. Nothing is stored or sent unless the reader sends it (same script as signs-check).
  'bc-signs'(l) {
    const t = l === 'bn'
      ? { h: 'ডাক্তার দেখানোর আগে', sub: 'যেগুলো না সারছে, সেগুলোয় চাপ দিন।',
          g: [['শরীর', ['ক্লান্তি আর ফ্যাকাশে ভাব, বিশ্রামেও যায় না', 'অকারণে কালশিটে বা রক্ত পড়া', 'বারবার ফিরে আসা জ্বর আর সংক্রমণ']],
            ['ফোলা আর ওজন', ['গলা, বগল বা কুঁচকিতে ব্যথাহীন ফোলা', 'রাতে ভিজে যাওয়ার মতো ঘাম', 'চেষ্টা ছাড়াই ওজন কমে যাওয়া']],
            ['হাড়', ['হাড় বা কোমরের ব্যথা, যা বেড়েই চলেছে', 'খুব জলতেষ্টা, ঘন ঘন প্রস্রাব']]],
          red: ['আজ এর কোনোটা হচ্ছে?', ['রক্ত পড়া থামছে না', 'অকারণে মাড়ি থেকে রক্ত পড়া, শুধু ব্রাশ করার সময় নয়', 'অকারণে কালশিটে বা রক্ত পড়া, বা ব্রাশ করলে মাড়ি থেকে রক্ত, এর যেকোনোটার সঙ্গে জ্বর বা খুব ক্লান্তি', 'হঠাৎ পা দুর্বল, হাঁটতে পারছেন না', 'হঠাৎ সব গুলিয়ে যাওয়া', 'হঠাৎ মুখ বা গলা ফুলে লাল']],
          none: 'এখনও কিছু বাছেননি।',
          many: 'আপনি {n}টা লক্ষণ টের পেয়েছেন। এই তালিকা দেখে রক্তের ক্যান্সার কিনা বলা যায় না, আর বেশিরভাগ সময় কারণটা অন্য কিছু। প্রথম ধাপ একটা রক্ত পরীক্ষা। তালিকাটা ডাক্তারবাবুকে দেখান।',
          warn: 'এখনই হাসপাতালে যান। অ্যাপয়েন্টমেন্টের জন্য অপেক্ষা করবেন না।',
          share: 'তালিকাটা পাঠান (হোয়াটসঅ্যাপ বা অন্য কোথাও)', copied: 'তালিকা কপি হয়েছে',
          head: 'আমি যে লক্ষণগুলো টের পেয়েছি, যা সারছে না:', ask: 'ডাক্তারবাবুকে জিজ্ঞেস করব: একটা রক্ত পরীক্ষা করা যায়?',
          cap: 'তালিকাটা ডাক্তারবাবুর কাছে নিয়ে যান। আপনি নিজে না পাঠালে কিছুই কোথাও জমা থাকে না বা যায় না।' }
      : { h: 'Before you see your doctor', sub: 'Tap the ones that have not gone away.',
          g: [['Body', ['Tired and pale, and rest does not help', 'Bruises or bleeding for no reason', 'Fevers and infections that keep coming back']],
            ['Lumps and weight', ['A painless lump in the neck, armpit or groin', 'Drenching sweats at night', 'Losing weight without trying']],
            ['Bones', ['Bone or back pain that keeps getting worse', 'Very thirsty, passing urine often']]],
          red: ['Any of these today?', ['Bleeding that will not stop', 'Gums that bleed for no reason, not only when you brush', 'Bruises or bleeding for no reason, or gums that bleed when you brush, with a fever or great tiredness', 'Sudden weakness of the legs, cannot walk', 'Sudden confusion', 'Face or neck suddenly swollen and red']],
          none: 'Nothing ticked yet.',
          many: 'You have noticed {n}. A list like this cannot tell you whether you have a blood cancer, and most of the time the cause is something else. A blood count is the first step. Show this list to your doctor.',
          warn: 'Go to a hospital now. Do not wait for an appointment.',
          share: 'Send this list (WhatsApp or anywhere)', copied: 'List copied',
          head: 'Signs I have noticed that have not gone away:', ask: 'I want to ask my doctor: can we do a blood count?',
          cap: 'Take this list to your doctor. Nothing you tap is saved or sent anywhere unless you send it.' };
    const group = (k, items, red) => `<div class="chk-g${red ? ' red' : ''}"><p class="k">${esc(k)}</p><div class="chk-l">` +
      items.map((x) => btn(`chk-i${red ? ' red' : ''}`, x, ' aria-pressed="false"')).join('') + '</div></div>';
    const html = `<p class="try-h">${esc(t.h)}</p><p class="try-sub">${esc(t.sub)}</p>` +
      t.g.map(([k, items]) => group(k, items, false)).join('') + group(t.red[0], t.red[1], true) +
      `<div class="chk-out"><p class="chk-warn" hidden>${esc(t.warn)}</p><p class="chk-msg" aria-live="polite">${esc(t.none)}</p>` +
      `${btn('chk-share', t.share, ' hidden')}</div>`;
    return { cap: t.cap, cls: 'chk', data: { none: t.none, many: t.many, head: t.head, ask: t.ask, copied: t.copied }, html };
  },
  // Blood cancers, CML: three beliefs from the stories; each card turns over to what the chapter says.
  'cml-cards'(l) {
    const ic = {
      smile: `<circle cx="20" cy="20" r="13" fill="${C.amberBg}" stroke="${C.amber}" stroke-width="2"/><circle cx="15.5" cy="17" r="1.6" fill="${C.ink}"/><circle cx="24.5" cy="17" r="1.6" fill="${C.ink}"/><path d="M14.5 24c3 3.5 8 3.5 11 0" fill="none" stroke="${C.ink}" stroke-width="1.8" stroke-linecap="round"/>`,
      fam: `<circle cx="13" cy="13" r="5" fill="${C.teal}"/><path d="M5 30c0-7 3.5-10 8-10s8 3 8 10z" fill="${C.teal}"/><circle cx="28" cy="18" r="4" fill="${C.teal2}"/><path d="M21.5 32c0-5.5 3-8 6.5-8s6.5 2.5 6.5 8z" fill="${C.teal2}"/>`,
      pill: `<g transform="rotate(-35 20 20)"><rect x="8" y="14" width="12" height="12" rx="6" fill="${C.amberBg}"/><rect x="8" y="14" width="24" height="12" rx="6" fill="none" stroke="${C.amber}" stroke-width="2"/><path d="M20 14v12" stroke="${C.amber}" stroke-width="2"/></g>`,
    };
    const t = l === 'bn'
      ? { h: 'সত্যি, না ভুল ধারণা?', sub: 'কার্ডে চাপ দিলে উল্টে যাবে।', sign: 'ভুল ধারণা',
          c: [['smile', 'ভালো আছি, তাই ট্যাবলেট বন্ধ করা যায়', 'সত্যি?', 'ভালো থাকা দিয়ে বোঝা যায় না সিএমএল আটকে আছে কিনা। সেটা শুধু পরীক্ষা বলে, আর বন্ধ করা যায় কিনা হেমাটোলজিস্ট সেই পরীক্ষা দেখে ঠিক করেন।'],
            ['pill', 'পার্শ্বপ্রতিক্রিয়া হলে ট্যাবলেট বাদ দিতেই হবে', 'সত্যি?', 'বাদ না দিয়ে হেমাটোলজিস্টকে বলুন। অনেক সময় অন্য ট্যাবলেট দিয়ে দেখা যায়।'],
            ['fam', 'সিএমএল ছেলেমেয়ের হবে', 'সত্যি?', 'সিএমএলের জিনের বদল জীবনের কোনো এক সময়ে হয়, বাবা-মা থেকে সন্তানে যায় না।']],
          cap: 'যা-ই হোক, ট্যাবলেট নিয়ে কিছু বদলানোর আগে হেমাটোলজিস্টকে জিজ্ঞেস করুন।' }
      : { h: 'True, or a myth?', sub: 'Tap a card to turn it over.', sign: 'A myth',
          c: [['smile', 'I feel fine, so the tablets can stop', 'True?', 'Feeling fine does not show whether the CML is held back. Only the tests can, and your hematologist decides about stopping from them.'],
            ['pill', 'A side effect means I must stop the tablet', 'True?', 'Tell your hematologist instead of skipping it. A different tablet can often be tried.'],
            ['fam', 'My children will get CML from me', 'True?', 'The gene change in CML happens during a person’s life. It is not passed from parent to child.']],
          cap: 'Whatever it is, ask your hematologist before changing anything about the tablets.' };
    const html = `<p class="try-h">${esc(t.h)}</p><p class="try-sub">${esc(t.sub)}</p><div class="flips">` +
      t.c.map(([i, front, tag, back]) => `<button type="button" class="flip" aria-pressed="false">` +
        `<span class="fc front"><svg viewBox="0 0 40 40" aria-hidden="true">${ic[i]}</svg><span class="q">${esc(front)}</span><span class="tag">${esc(tag)}</span></span>` +
        `<span class="fc back"><span class="k">${esc(t.sign)}</span><span>${esc(back)}</span></span></button>`).join('') + '</div>';
    return { cap: t.cap, cls: 'flipset', html };
  },
  // Blood cancers, myeloma: three beliefs from the stories; each card turns over to what the chapter says.
  'myeloma-cards'(l) {
    const ic = {
      back: `<path d="M20 6v28" stroke="${C.muted}" stroke-width="3" stroke-linecap="round"/><path d="M14 11h12M13 18h14M14 25h12M15 32h10" stroke="${C.muted}" stroke-width="2.4" stroke-linecap="round"/><circle cx="27" cy="22" r="4" fill="${C.red}" opacity=".8"/>`,
      ca: `<circle cx="20" cy="20" r="13" fill="${C.amberBg}" stroke="${C.amber}" stroke-width="2"/><text x="20" y="25" text-anchor="middle" font-size="12" font-weight="700" fill="#9A5A0C">Ca</text>`,
      hand: `<path d="M12 30V17a3 3 0 0 1 6 0v-5a3 3 0 0 1 6 0v6a3 3 0 0 1 6 0v12c0 4-4 6-9 6s-9-2-9-6z" fill="${C.mint}" stroke="${C.teal2}" stroke-width="2"/>`,
    };
    const t = l === 'bn'
      ? { h: 'সত্যি, না ভুল ধারণা?', sub: 'কার্ডে চাপ দিলে উল্টে যাবে।', sign: 'ভুল ধারণা',
          c: [['back', 'এই বয়সে কোমরে ব্যথা তো হবেই', 'সত্যি?', 'বেশিরভাগ কোমরের ব্যথা পেশি বা শিরদাঁড়া থেকে হয়। কিন্তু ব্যথা বেড়েই চললে, সঙ্গে ক্লান্তি থাকলে, ডাক্তার দেখান।'],
            ['ca', 'ক্যালসিয়াম ট্যাবলেটে হাড় শক্ত হবে', 'সত্যি?', 'মায়েলোমায় রক্তে ক্যালসিয়াম আগে থেকেই বেশি থাকতে পারে। ক্যালসিয়াম বা ভিটামিনের ট্যাবলেটের আগে হেমাটোলজিস্টকে জিজ্ঞেস করুন।'],
            ['hand', 'মায়েলোমা মানে আর কিছু করার নেই', 'সত্যি?', 'সাধারণত সারে না, কিন্তু চিকিৎসায় সামলানো যায়, আর ফিরে এলে আবার চিকিৎসা হয়।']],
          cap: 'যা-ই হোক, কোনো ওষুধ বা ট্যাবলেট শুরু বা বন্ধ করার আগে হেমাটোলজিস্টকে জিজ্ঞেস করুন।' }
      : { h: 'True, or a myth?', sub: 'Tap a card to turn it over.', sign: 'A myth',
          c: [['back', 'Back pain at this age is only age', 'True?', 'Most back pain comes from the muscles or the spine. But pain that keeps getting worse, with tiredness, needs a doctor.'],
            ['ca', 'Calcium tablets will make the bones strong', 'True?', 'In myeloma, the calcium in the blood can already be high. Ask the hematologist before any calcium or vitamin tablet.'],
            ['hand', 'Myeloma means nothing can be done', 'True?', 'It usually cannot be cured, but it can be managed with treatment, and treated again if it comes back.']],
          cap: 'Whatever it is, ask your hematologist before starting or stopping any medicine or tablet.' };
    const html = `<p class="try-h">${esc(t.h)}</p><p class="try-sub">${esc(t.sub)}</p><div class="flips">` +
      t.c.map(([i, front, tag, back]) => `<button type="button" class="flip" aria-pressed="false">` +
        `<span class="fc front"><svg viewBox="0 0 40 40" aria-hidden="true">${ic[i]}</svg><span class="q">${esc(front)}</span><span class="tag">${esc(tag)}</span></span>` +
        `<span class="fc back"><span class="k">${esc(t.sign)}</span><span>${esc(back)}</span></span></button>`).join('') + '</div>';
    return { cap: t.cap, cls: 'flipset', html };
  },
  // Blood cancers, acute leukaemia: three beliefs from the stories; each card turns over to what the chapter says.
  'leukaemia-cards'(l) {
    const ic = {
      leg: `<path d="M17 6v16l-3 12h8l1-12 3-16z" fill="${C.mint}" stroke="${C.teal2}" stroke-width="2" stroke-linejoin="round"/>`,
      cal: `<rect x="8" y="10" width="24" height="22" rx="3" fill="#fff" stroke="${C.amber}" stroke-width="2"/><rect x="8" y="10" width="24" height="6" fill="${C.amber}"/><path d="M14 22h4M22 22h4M14 27h4" stroke="${C.amber}" stroke-width="2" stroke-linecap="round"/>`,
      therm: `<rect x="17" y="5" width="7" height="22" rx="3.5" fill="#fff" stroke="${C.red}" stroke-width="2"/><rect x="19" y="14" width="3" height="14" fill="${C.red}"/><circle cx="20.5" cy="30" r="6" fill="${C.red}"/>`,
    };
    const t = l === 'bn'
      ? { h: 'সত্যি, না ভুল ধারণা?', sub: 'কার্ডে চাপ দিলে উল্টে যাবে।', sign: 'ভুল ধারণা',
          c: [['leg', 'কিশোরের পায়ে ব্যথা মানেই বাড়ন্ত বয়সের ব্যথা', 'সত্যি?', 'বেশিরভাগ সময় তাই। কিন্তু সঙ্গে ফ্যাকাশে ভাব, ক্লান্তি আর অকারণ কালশিটে থাকলে সেই সপ্তাহেই রক্ত পরীক্ষা। সঙ্গে জ্বর বা খুব ক্লান্তি থাকলে এখনই হাসপাতালে যান।'],
            ['cal', 'বিয়ে বা পুজোর পরে চিকিৎসা শুরু করলেও চলবে', 'সত্যি?', 'অ্যাকিউট লিউকেমিয়া কয়েক সপ্তাহে বাড়ে। চিকিৎসা সাধারণত সঙ্গে সঙ্গে শুরু করতে হয়।'],
            ['therm', 'চিকিৎসার মধ্যে জ্বর এলে বাড়িতে দেখা যায়', 'সত্যি?', 'চিকিৎসার সময় শরীর সংক্রমণ সামলাতে পারে না। যেকোনো জ্বরে এখনই হাসপাতালে যান, দিনে হোক বা রাতে।']],
          cap: 'যা-ই হোক, হেমাটোলজিস্টের দলকে জিজ্ঞেস করুন, আর হাসপাতালের নম্বর হাতের কাছে রাখুন।' }
      : { h: 'True, or a myth?', sub: 'Tap a card to turn it over.', sign: 'A myth',
          c: [['leg', 'Leg pain in a teenager is always growing pains', 'True?', 'Usually it is. But with paleness, tiredness and unexplained bruises, it needs a blood count the same week. With a fever or great tiredness too, go to a hospital now.'],
            ['cal', 'Treatment can wait until after the wedding or the puja', 'True?', 'Acute leukaemia grows over weeks. Treatment usually needs to start straight away.'],
            ['therm', 'A fever during treatment can be watched at home', 'True?', 'During treatment the body fights infection poorly. Any fever means going to a hospital now, day or night.']],
          cap: 'Whatever it is, ask the hematology team, and keep the hospital number close.' };
    const html = `<p class="try-h">${esc(t.h)}</p><p class="try-sub">${esc(t.sub)}</p><div class="flips">` +
      t.c.map(([i, front, tag, back]) => `<button type="button" class="flip" aria-pressed="false">` +
        `<span class="fc front"><svg viewBox="0 0 40 40" aria-hidden="true">${ic[i]}</svg><span class="q">${esc(front)}</span><span class="tag">${esc(tag)}</span></span>` +
        `<span class="fc back"><span class="k">${esc(t.sign)}</span><span>${esc(back)}</span></span></button>`).join('') + '</div>';
    return { cap: t.cap, cls: 'flipset', html };
  },
  // Blood cancers, CLL: three beliefs; each card turns over to what the chapter says.
  'cll-cards'(l) {
    const ic = {
      clock: `<circle cx="20" cy="20" r="14" fill="${C.mint}" stroke="${C.teal2}" stroke-width="2"/><path d="M20 11v9l6 4" stroke="${C.teal2}" stroke-width="2.4" fill="none" stroke-linecap="round"/>`,
      eye: `<path d="M5 20c5-8 25-8 30 0c-5 8-25 8-30 0z" fill="${C.mint}" stroke="${C.teal2}" stroke-width="2"/><circle cx="20" cy="20" r="5" fill="${C.teal}"/>`,
      therm: `<rect x="16" y="6" width="8" height="22" rx="4" fill="${C.mint}" stroke="${C.teal2}" stroke-width="2"/><circle cx="20" cy="31" r="6" fill="${C.red}"/>`,
    };
    const t = l === 'bn'
      ? { h: 'সত্যি, না ভুল ধারণা?', sub: 'কার্ডে চাপ দিলে উল্টে যাবে।', sign: 'ভুল ধারণা',
          c: [['clock', 'লিউকেমিয়া মানেই সঙ্গে সঙ্গে চিকিৎসা', 'সত্যি?', 'সিএলএল সাধারণত খুব ধীরে বাড়ে। অনেকের প্রথমে নিয়মিত চেকআপ হয়, দরকার হলে চিকিৎসা।'],
            ['eye', 'চিকিৎসা হচ্ছে না, মানে ডাক্তার হাল ছেড়ে দিয়েছেন', 'সত্যি?', 'নজরে রেখে অপেক্ষা একটা পরিকল্পনা। নিয়মিত পরীক্ষা হয়, আর দরকার বোঝা গেলেই চিকিৎসা শুরু হয়।'],
            ['therm', 'সিএলএল-এ বারবার জ্বর এমনিই হয়, ডাক্তারকে বলার কিছু নেই', 'সত্যি?', 'সিএলএল-এ সংক্রমণ বেশি হয়। যেকোনো জ্বর বা কাঁপুনিতে এখনই হাসপাতালে যান, চিকিৎসা চলুক বা না চলুক।']],
          cap: 'নতুন কোনো লক্ষণ হলে পরের চেকআপের জন্য বসে থাকবেন না।' }
      : { h: 'True, or a myth?', sub: 'Tap a card to turn it over.', sign: 'A myth',
          c: [['clock', 'Leukaemia always needs treatment at once', 'True?', 'CLL usually grows very slowly. Many people first have regular check-ups, and treatment when needed.'],
            ['eye', 'No treatment means the doctor has given up', 'True?', 'Watch and wait is a plan. Regular tests are done, and treatment starts as soon as it is needed.'],
            ['therm', 'Fevers just happen with CLL, no need to tell the doctor', 'True?', 'Infections are more common with CLL. Any fever or shivering needs a hospital now, whether you are on treatment or not.']],
          cap: 'New signs do not need to wait for the next check-up.' };
    const html = `<p class="try-h">${esc(t.h)}</p><p class="try-sub">${esc(t.sub)}</p><div class="flips">` +
      t.c.map(([i, front, tag, back]) => `<button type="button" class="flip" aria-pressed="false">` +
        `<span class="fc front"><svg viewBox="0 0 40 40" aria-hidden="true">${ic[i]}</svg><span class="q">${esc(front)}</span><span class="tag">${esc(tag)}</span></span>` +
        `<span class="fc back"><span class="k">${esc(t.sign)}</span><span>${esc(back)}</span></span></button>`).join('') + '</div>';
    return { cap: t.cap, cls: 'flipset', html };
  },
  // The bone marrow test: three beliefs; each card turns over to what the chapter says.
  'marrow-cards'(l) {
    const ic = {
      spine: `<rect x="16" y="4" width="8" height="7" rx="2" fill="#d8d8e0"/><rect x="16" y="14" width="8" height="7" rx="2" fill="#d8d8e0"/><rect x="16" y="24" width="8" height="7" rx="2" fill="#d8d8e0"/><path d="M6 34c4-6 10-6 12-2M34 34c-4-6-10-6-12-2" stroke="${C.teal2}" stroke-width="2.4" fill="none" stroke-linecap="round"/>`,
      bolt: `<path d="M22 4L10 22h9l-3 14 14-20h-9z" fill="${C.amber}" stroke="${C.teal2}" stroke-width="1.6" stroke-linejoin="round"/>`,
      drop: `<path d="M20 6c-6 9-10 15-10 20a10 10 0 0 0 20 0c0-5-4-11-10-20z" fill="${C.red}" opacity=".8"/>`,
    };
    const t = l === 'bn'
      ? { h: 'সত্যি, না ভুল ধারণা?', sub: 'কার্ডে চাপ দিলে উল্টে যাবে।', sign: 'ভুল ধারণা',
          c: [['spine', 'এই পরীক্ষায় শিরদাঁড়া থেকে রস টেনে নেয়', 'সত্যি?', 'নমুনা নেওয়া হয় কোমরের হাড়ের পেছন দিক থেকে। শিরদাঁড়ায় হাত দেওয়া হয় না।'],
            ['bolt', 'পরীক্ষার পর মানুষ সারাজীবনের মতো দুর্বল হয়ে যায়', 'সত্যি?', 'নমুনাটা অল্প, আর শরীর নতুন মজ্জা তৈরি করতেই থাকে।'],
            ['drop', 'রক্তের রিপোর্টেই সব জানা যায়, ম্যারো পরীক্ষা বাড়তি', 'সত্যি?', 'রিপোর্টে কণিকা কম-বেশি বোঝা যায়। কেন, সেটা অনেক সময় ম্যারো পরীক্ষায় জানা যায়।']],
          cap: 'যা জানতে চান, পরীক্ষার আগে হেমাটোলজিস্টকে জিজ্ঞেস করে নিন।' }
      : { h: 'True, or a myth?', sub: 'Tap a card to turn it over.', sign: 'A myth',
          c: [['spine', 'The test draws fluid out of the spine', 'True?', 'The sample is taken from the back of the hip bone. The spine is not touched.'],
            ['bolt', 'After the test a person stays weak for life', 'True?', 'The sample is small, and the body keeps making new marrow.'],
            ['drop', 'The blood report tells everything, the marrow test is extra', 'True?', 'The report shows which counts are low or high. The marrow test often shows why.']],
          cap: 'Ask the hematologist anything you want to know before the test.' };
    const html = `<p class="try-h">${esc(t.h)}</p><p class="try-sub">${esc(t.sub)}</p><div class="flips">` +
      t.c.map(([i, front, tag, back]) => `<button type="button" class="flip" aria-pressed="false">` +
        `<span class="fc front"><svg viewBox="0 0 40 40" aria-hidden="true">${ic[i]}</svg><span class="q">${esc(front)}</span><span class="tag">${esc(tag)}</span></span>` +
        `<span class="fc back"><span class="k">${esc(t.sign)}</span><span>${esc(back)}</span></span></button>`).join('') + '</div>';
    return { cap: t.cap, cls: 'flipset', html };
  },
  // Bone marrow aspiration: tap a moment of the test to see what it may feel like and what the reader can do.
  'asp-moments'(l) {
    const t = l === 'bn'
      ? { h: 'কোন সময়টায় কেমন লাগে?', sub: 'একটা মুহূর্তে চাপ দিন।', pick: 'উপরে একটা বেছে নিন।', rows: ['কেমন লাগতে পারে', 'আপনি কী করতে পারেন'],
          p: [['অবশ করা', 'ইনজেকশনের সময় একটু জ্বালা করতে পারে। তারপর চামড়া আর হাড়ের ওপরটা অবশ হয়ে আসে।', 'আগে কখনো অবশ করার ইনজেকশনে অসুবিধা হয়ে থাকলে ডাক্তারবাবুকে জানান।'],
            ['সুচ ঢোকা', 'চাপ লাগে। কারও কারও একবার তীক্ষ্ণ ব্যথা হয়।', 'স্থির হয়ে থাকুন। বেশি ব্যথা লাগলে মুখে বলুন।'],
            ['মজ্জা টানা', 'কোমরে হঠাৎ জোরে টান ধরতে বা কনকন করতে পারে। তাড়াতাড়ি কেটে যায়।', 'টানার ঠিক আগে জানিয়ে দিতে বলুন, আর আস্তে আস্তে শ্বাস নিন।'],
            ['হয়ে যাওয়ার পরে', 'জায়গাটায় কয়েক দিন ব্যথা থাকতে পারে।', 'বাড়ি যাওয়ার আগে জেনে নিন ব্যথা হলে কী করবেন, আর কাকে ফোন করবেন।']],
          cap: 'ভয় করলে পরীক্ষার আগেই ডাক্তারবাবুকে বলুন। রক্ত না থামলে, জ্বর এলে, কোমর, পাছা বা উরু ক্রমশ ফুললে বা ব্যথা তাড়াতাড়ি বাড়লে, বা মাথা ঘুরে পড়ে যাওয়ার মতো বা হঠাৎ খুব দুর্বল লাগলে এখনই হাসপাতালে যান। পুরো তালিকা নিচে আছে।' }
      : { h: 'What does each moment feel like?', sub: 'Tap a moment of the test.', pick: 'Choose one above.', rows: ['What you may feel', 'What you can do'],
          p: [['Numbing', 'The injection can sting a little. Then the skin and the surface of the bone go numb.', 'Tell the doctor if a numbing injection has ever caused you trouble.'],
            ['The needle', 'Pressure. Some people feel one sharp pain.', 'Stay still. If it hurts a lot, say so aloud.'],
            ['The pull', 'A sudden, strong pull or ache in the hip. It passes quickly.', 'Ask to be told just before the pull, and breathe slowly.'],
            ['Afterwards', 'The spot may be sore for a few days.', 'Before you go home, ask what to do for pain and whom to call.']],
          cap: 'If you are afraid, tell the doctor before the test. Go to a hospital now if bleeding does not stop, a fever comes, the hip, buttock or thigh keeps swelling, the pain builds up quickly, or you feel faint or suddenly very weak. The full list is below.' };
    const icon = [
      `<path d="M26 10c-8 11-12 17-12 23a12 12 0 0 0 24 0c0-6-4-12-12-23z" fill="${C.lung}" stroke="${C.teal2}" stroke-width="2"/>`,
      `<path d="M26 8v22M17 22l9 9 9-9" fill="none" stroke="${C.teal2}" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M12 40h28" stroke="#b8b8c4" stroke-width="6" stroke-linecap="round"/>`,
      `<path d="M26 32V10M17 18l9-9 9 9" fill="none" stroke="${C.red}" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M12 40h28" stroke="#b8b8c4" stroke-width="6" stroke-linecap="round"/>`,
      `<path d="M10 27L26 12l16 15" fill="none" stroke="${C.teal2}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/><path d="M15 25v16h22V25" fill="${C.mint}" stroke="${C.teal2}" stroke-width="2.4" stroke-linejoin="round"/>`,
    ];
    const tabs = t.p.map((x, i) => `<button type="button" class="tr-b" aria-pressed="false" data-i="${i}"><svg viewBox="0 0 52 52" aria-hidden="true">${icon[i]}</svg><span>${esc(x[0])}</span></button>`).join('');
    const panels = t.p.map((x, i) => `<div class="tr-p" data-i="${i}" hidden><dl><dt>${esc(t.rows[0])}</dt><dd>${esc(x[1])}</dd><dt>${esc(t.rows[1])}</dt><dd>${esc(x[2])}</dd></dl></div>`).join('');
    const html = `<p class="try-h">${esc(t.h)}</p><p class="try-sub">${esc(t.sub)}</p><div class="tr-tabs">${tabs}</div>` +
      `<div class="tr-out" aria-live="polite"><p class="tr-pick">${esc(t.pick)}</p>${panels}</div>`;
    return { cap: t.cap, cls: 'tr wg', html };
  },
  // Bone marrow biopsy: three worries; each card turns over to what the chapter says.
  'biopsy-cards'(l) {
    const ic = {
      form: `<rect x="9" y="5" width="22" height="30" rx="3" fill="#fff" stroke="${C.teal2}" stroke-width="2"/><path d="M14 13h12M14 19h12M14 25h7" stroke="${C.muted}" stroke-width="2" stroke-linecap="round"/>`,
      clock: `<circle cx="20" cy="20" r="14" fill="${C.amberBg}" stroke="${C.amber}" stroke-width="2.4"/><path d="M20 12v8l6 4" fill="none" stroke="${C.ink}" stroke-width="2.2" stroke-linecap="round"/>`,
      two: `<path d="M12 8c-5 7-8 11-8 15a8 8 0 0 0 16 0c0-4-3-8-8-15z" fill="${C.red}" opacity=".8"/><rect x="25" y="8" width="8" height="24" rx="4" fill="#7A5AD1" opacity=".8"/>`,
    };
    const t = l === 'bn'
      ? { h: 'সত্যি, না ভুল ধারণা?', sub: 'কার্ডে চাপ দিলে উল্টে যাবে।', sign: 'ভুল ধারণা',
          c: [['form', 'বায়োপসি মানেই ক্যান্সার', 'সত্যি?', 'বায়োপসি হল নমুনা নেওয়ার একটা উপায়। ক্যান্সার ধরা পড়তে পারে, আবার অন্য অনেক কারণও।'],
            ['clock', 'রিপোর্ট আসতে দেরি মানেই খারাপ খবর', 'সত্যি?', 'হাড় নরম করে, কেটে, রং করতে সময় লাগে। আরও কয়েক রকম রং করতে হলে আরও বেশি।'],
            ['two', 'তরল মজ্জা নিয়েছে, তাহলে টুকরোটা বাড়তি', 'সত্যি?', 'একটায় যা বাদ পড়ে, অন্যটায় তা ধরা পড়তে পারে। কোনটা লাগবে, হেমাটোলজিস্ট ঠিক করেন।']],
          cap: 'আপনার বায়োপসি কেন করা হচ্ছে আর রিপোর্ট কবে আসবে, হেমাটোলজিস্টকে জিজ্ঞেস করে নিন।' }
      : { h: 'True, or a myth?', sub: 'Tap a card to turn it over.', sign: 'A myth',
          c: [['form', 'Biopsy means cancer', 'True?', 'A biopsy is a way of taking a sample. It can find a cancer, or many other causes.'],
            ['clock', 'A late report means bad news', 'True?', 'The bone has to be softened, cut and stained first. Extra stains take longer.'],
            ['two', 'They took the liquid, so the core is extra', 'True?', 'Each can show what the other misses. The hematologist decides which you need.']],
          cap: 'Ask the hematologist why you need the biopsy and when the report will come.' };
    const html = `<p class="try-h">${esc(t.h)}</p><p class="try-sub">${esc(t.sub)}</p><div class="flips">` +
      t.c.map(([i, front, tag, back]) => `<button type="button" class="flip" aria-pressed="false">` +
        `<span class="fc front"><svg viewBox="0 0 40 40" aria-hidden="true">${ic[i]}</svg><span class="q">${esc(front)}</span><span class="tag">${esc(tag)}</span></span>` +
        `<span class="fc back"><span class="k">${esc(t.sign)}</span><span>${esc(back)}</span></span></button>`).join('') + '</div>';
    return { cap: t.cap, cls: 'flipset', html };
  },
  // Blood cancers, MDS: three beliefs; each card turns over to what the chapter says.
  'mds-cards'(l) {
    const ic = {
      tired: `<circle cx="20" cy="13" r="7" fill="${C.teal}"/><path d="M8 36c0-10 5-15 12-15s12 5 12 15z" fill="${C.teal}"/><path d="M26 6h6l-6 6h6" stroke="${C.teal2}" stroke-width="1.8" fill="none"/>`,
      pill: `<rect x="8" y="14" width="24" height="12" rx="6" fill="${C.mint}" stroke="${C.teal2}" stroke-width="2"/><path d="M20 14v12" stroke="${C.teal2}" stroke-width="2"/>`,
      cal: `<rect x="7" y="9" width="26" height="24" rx="4" fill="${C.mint}" stroke="${C.teal2}" stroke-width="2"/><path d="M7 16h26M14 5v8M26 5v8" stroke="${C.teal2}" stroke-width="2"/><circle cx="20" cy="24" r="3" fill="#7A5AD1"/>`,
    };
    const t = l === 'bn'
      ? { h: 'সত্যি, না ভুল ধারণা?', sub: 'কার্ডে চাপ দিলে উল্টে যাবে।', sign: 'ভুল ধারণা',
          c: [['tired', 'এই বয়সে ক্লান্তি তো বয়সেরই দোষ', 'সত্যি?', 'ক্লান্তি যদি বাড়তেই থাকে, সঙ্গে ফ্যাকাশে ভাব বা কালশিটে, তাহলে রক্ত পরীক্ষা আর ডাক্তার দরকার।'],
            ['pill', 'আয়রন বা টনিকেই রক্ত বাড়বে', 'সত্যি?', 'এমডিএস-এ সমস্যাটা মজ্জার ভেতরে। হেমাটোলজিস্টকে না দেখিয়ে আয়রন বা টনিক শুরু করবেন না।'],
            ['cal', 'এখনই চিকিৎসা নেই, মানে কিছু করার নেই', 'সত্যি?', 'কম ঝুঁকির এমডিএস-এ প্রথমে নিয়মিত চেকআপ হয়, বাড়লে চিকিৎসা শুরু হয়।']],
          cap: 'রিপোর্ট নিয়ে প্রশ্ন থাকলে হেমাটোলজিস্টকে জিজ্ঞেস করুন।' }
      : { h: 'True, or a myth?', sub: 'Tap a card to turn it over.', sign: 'A myth',
          c: [['tired', 'Tiredness at this age is just old age', 'True?', 'Tiredness that keeps getting worse, with paleness or bruising, needs a blood test and a doctor.'],
            ['pill', 'Iron or tonics will build up the blood', 'True?', 'In MDS the problem is in the marrow. Do not start iron or tonics without the hematologist.'],
            ['cal', 'No treatment yet means nothing can be done', 'True?', 'Low-risk MDS is often checked regularly first, and treatment starts if it gets worse.']],
          cap: 'Take any question about the report to the hematologist.' };
    const html = `<p class="try-h">${esc(t.h)}</p><p class="try-sub">${esc(t.sub)}</p><div class="flips">` +
      t.c.map(([i, front, tag, back]) => `<button type="button" class="flip" aria-pressed="false">` +
        `<span class="fc front"><svg viewBox="0 0 40 40" aria-hidden="true">${ic[i]}</svg><span class="q">${esc(front)}</span><span class="tag">${esc(tag)}</span></span>` +
        `<span class="fc back"><span class="k">${esc(t.sign)}</span><span>${esc(back)}</span></span></button>`).join('') + '</div>';
    return { cap: t.cap, cls: 'flipset', html };
  },
  // Blood cancers, MPN: three beliefs; each card turns over to what the chapter says.
  'mpn-cards'(l) {
    const ic = {
      drop: `<path d="M20 5c-7 10-11 16-11 21a11 11 0 0 0 22 0c0-5-4-11-11-21z" fill="${C.red}"/><path d="M14 27a6 6 0 0 0 6 6" stroke="#fff" stroke-width="2" fill="none"/>`,
      glass: `<path d="M11 8h18l-3 26H14z" fill="${C.mint}" stroke="${C.teal2}" stroke-width="2"/><path d="M13 16h14" stroke="${C.teal}" stroke-width="2"/>`,
      plt: `<circle cx="14" cy="16" r="5" fill="#b9a7e8"/><circle cx="25" cy="14" r="5" fill="#b9a7e8"/><circle cx="20" cy="24" r="5" fill="#b9a7e8"/><circle cx="28" cy="26" r="4" fill="#b9a7e8"/>`,
    };
    const t = l === 'bn'
      ? { h: 'সত্যি, না ভুল ধারণা?', sub: 'কার্ডে চাপ দিলে উল্টে যাবে।', sign: 'ভুল ধারণা',
          c: [['drop', 'রক্ত ঘন মানে শরীর ভালো', 'সত্যি?', 'ঘন রক্ত ধীরে চলে আর জমাট বাঁধার ঝুঁকি বাড়ায়।'],
            ['glass', 'জল বেশি খেলেই হিমোগ্লোবিন কমে যাবে', 'সত্যি?', 'জল কাজে লাগে শুধু শরীরে জল কম থাকলে। পলিসাইথেমিয়া ভেরায় মজ্জা নিজেই বেশি লোহিত কণিকা তৈরি করে।'],
            ['plt', 'কষ্ট না থাকলে প্লেটলেট বেশি নিয়ে ভাবার কিছু নেই', 'সত্যি?', 'বেশি প্লেটলেট দলা পাকিয়ে রক্ত জমাট বাঁধাতে পারে। বেশিই থেকে গেলে হেমাটোলজিস্ট দেখান।']],
          cap: 'রিপোর্ট দেখে নিজে কোনো ওষুধ শুরু বা বন্ধ করবেন না।' }
      : { h: 'True, or a myth?', sub: 'Tap a card to turn it over.', sign: 'A myth',
          c: [['drop', 'Thick blood means strong blood', 'True?', 'Thick blood flows slowly and raises the risk of a clot.'],
            ['glass', 'Drinking more water will bring a high hemoglobin down', 'True?', 'Water helps only when the body is short of water. In polycythaemia vera, the marrow itself makes too many red cells.'],
            ['plt', 'A high platelet count is nothing to worry about if you feel well', 'True?', 'Too many platelets can clump and cause clots. A count that stays high needs a hematologist.']],
          cap: 'Do not start or stop any medicine because of a report.' };
    const html = `<p class="try-h">${esc(t.h)}</p><p class="try-sub">${esc(t.sub)}</p><div class="flips">` +
      t.c.map(([i, front, tag, back]) => `<button type="button" class="flip" aria-pressed="false">` +
        `<span class="fc front"><svg viewBox="0 0 40 40" aria-hidden="true">${ic[i]}</svg><span class="q">${esc(front)}</span><span class="tag">${esc(tag)}</span></span>` +
        `<span class="fc back"><span class="k">${esc(t.sign)}</span><span>${esc(back)}</span></span></button>`).join('') + '</div>';
    return { cap: t.cap, cls: 'flipset', html };
  },
  // Blood cancers, infection: three beliefs; each card turns over to what the chapter says.
  'infection-cards'(l) {
    const ic = {
      moon: `<path d="M26 6a14 14 0 1 0 8 24A11 11 0 0 1 26 6z" fill="${C.amber}"/>`,
      therm: `<rect x="16" y="6" width="8" height="22" rx="4" fill="${C.mint}" stroke="${C.teal2}" stroke-width="2"/><circle cx="20" cy="31" r="6" fill="${C.red}"/>`,
      door: `<rect x="11" y="5" width="18" height="30" rx="2" fill="${C.mint}" stroke="${C.teal2}" stroke-width="2"/><circle cx="24" cy="21" r="1.8" fill="${C.teal2}"/>`,
    };
    const t = l === 'bn'
      ? { h: 'সত্যি, না ভুল ধারণা?', sub: 'কার্ডে চাপ দিলে উল্টে যাবে।', sign: 'ভুল ধারণা',
          c: [['moon', 'রাতের জ্বর সকাল পর্যন্ত অপেক্ষা করতে পারে', 'সত্যি?', 'কেমোথেরাপির মধ্যে জ্বর হলে দিনে হোক বা রাতে, এখনই হাসপাতালে যান।'],
            ['therm', 'জ্বরের ওষুধ খেয়ে শুয়ে থাকলেই হবে', 'সত্যি?', 'এখনই হাসপাতালে যান, আর জ্বরের কোনো ওষুধ খাওয়ার আগে টিমকে জিজ্ঞেস করুন।'],
            ['door', 'চিকিৎসার সময় কারও আসা চলবে না', 'সত্যি?', 'সুস্থ অতিথি, যাঁরা হাত ধুয়ে নেন, আসতে পারেন। সর্দি-কাশি থাকলে ফোন করাই ভালো।']],
          cap: 'থার্মোমিটার আর হাসপাতালের নম্বর হাতের কাছে রাখুন।' }
      : { h: 'True, or a myth?', sub: 'Tap a card to turn it over.', sign: 'A myth',
          c: [['moon', 'A fever at night can wait until morning', 'True?', 'During chemotherapy, a fever means a hospital now, day or night.'],
            ['therm', 'A fever tablet and rest are enough', 'True?', 'Go to a hospital now, and ask the team before taking any fever medicine.'],
            ['door', 'No one should visit during treatment', 'True?', 'Visitors who are well and wash their hands can come. Anyone with a cold can phone instead.']],
          cap: 'Keep a thermometer and the hospital number close.' };
    const html = `<p class="try-h">${esc(t.h)}</p><p class="try-sub">${esc(t.sub)}</p><div class="flips">` +
      t.c.map(([i, front, tag, back]) => `<button type="button" class="flip" aria-pressed="false">` +
        `<span class="fc front"><svg viewBox="0 0 40 40" aria-hidden="true">${ic[i]}</svg><span class="q">${esc(front)}</span><span class="tag">${esc(tag)}</span></span>` +
        `<span class="fc back"><span class="k">${esc(t.sign)}</span><span>${esc(back)}</span></span></button>`).join('') + '</div>';
    return { cap: t.cap, cls: 'flipset', html };
  },
  // Anaemia, aplastic: three beliefs; each card turns over to what the chapter says.
  'aplastic-cards'(l) {
    const ic = {
      pill: `<rect x="8" y="14" width="24" height="12" rx="6" fill="${C.mint}" stroke="${C.teal2}" stroke-width="2"/><path d="M20 14v12" stroke="${C.teal2}" stroke-width="2"/>`,
      three: `<circle cx="12" cy="20" r="5" fill="${C.red}"/><circle cx="20" cy="20" r="5" fill="#7A5AD1"/><circle cx="28" cy="20" r="5" fill="#b9a7e8"/>`,
      hand: `<path d="M12 30V17a3 3 0 0 1 6 0v-5a3 3 0 0 1 6 0v6a3 3 0 0 1 6 0v12c0 4-4 6-9 6s-9-2-9-6z" fill="${C.mint}" stroke="${C.teal2}" stroke-width="2"/>`,
    };
    const t = l === 'bn'
      ? { h: 'সত্যি, না ভুল ধারণা?', sub: 'কার্ডে চাপ দিলে উল্টে যাবে।', sign: 'ভুল ধারণা',
          c: [['pill', 'অ্যানিমিয়া মানেই আয়রন ট্যাবলেট', 'সত্যি?', 'অ্যাপ্লাস্টিক অ্যানিমিয়ায় মজ্জা নিজেই কণিকা তৈরি করতে পারে না, তাই আয়রনে সারে না।'],
            ['three', 'তিনটে কণিকাই কম মানে নিশ্চয়ই ক্যান্সার', 'সত্যি?', 'রিপোর্টে শুধু দেখা যায় কণিকা কম, কেন কম তা নয়। কারণ জানতে হেমাটোলজিস্ট ম্যারো পরীক্ষা করাতে পারেন।'],
            ['hand', 'ট্রান্সপ্লান্ট ছাড়া কোনো চিকিৎসা নেই', 'সত্যি?', 'প্রতিরোধ ক্ষমতা শান্ত করার ওষুধ আরেকটা প্রধান চিকিৎসা।']],
          cap: 'রিপোর্ট দেখে নিজে কোনো ওষুধ শুরু বা বন্ধ করবেন না।' }
      : { h: 'True, or a myth?', sub: 'Tap a card to turn it over.', sign: 'A myth',
          c: [['pill', 'Anaemia always means iron tablets', 'True?', 'In aplastic anaemia the marrow itself cannot make enough cells, so iron cannot fix it.'],
            ['three', 'All three counts low must mean cancer', 'True?', 'A report shows that the counts are low, not why. The hematologist may need a marrow test to find the cause.'],
            ['hand', 'A transplant is the only treatment', 'True?', 'Medicines that calm the defence system are the other main treatment.']],
          cap: 'Do not start or stop any medicine because of a report.' };
    const html = `<p class="try-h">${esc(t.h)}</p><p class="try-sub">${esc(t.sub)}</p><div class="flips">` +
      t.c.map(([i, front, tag, back]) => `<button type="button" class="flip" aria-pressed="false">` +
        `<span class="fc front"><svg viewBox="0 0 40 40" aria-hidden="true">${ic[i]}</svg><span class="q">${esc(front)}</span><span class="tag">${esc(tag)}</span></span>` +
        `<span class="fc back"><span class="k">${esc(t.sign)}</span><span>${esc(back)}</span></span></button>`).join('') + '</div>';
    return { cap: t.cap, cls: 'flipset', html };
  },
  // Haemophilia: three beliefs; each card turns over to what the chapter says.
  'haemophilia-cards'(l) {
    const ic = {
      girl: `<circle cx="20" cy="12" r="7" fill="${C.teal}"/><path d="M9 36l5-15h12l5 15z" fill="${C.teal}"/>`,
      ball: `<circle cx="20" cy="20" r="13" fill="${C.mint}" stroke="${C.teal2}" stroke-width="2"/><path d="M8 18c8 3 16 3 24 0M10 26c7 2 13 2 20 0" stroke="${C.teal2}" stroke-width="1.6" fill="none"/>`,
      vial: `<rect x="14" y="8" width="12" height="26" rx="3" fill="${C.mint}" stroke="${C.teal2}" stroke-width="2"/><rect x="14" y="20" width="12" height="14" rx="3" fill="${C.red}" opacity=".7"/>`,
    };
    const t = l === 'bn'
      ? { h: 'সত্যি, না ভুল ধারণা?', sub: 'কার্ডে চাপ দিলে উল্টে যাবে।', sign: 'ভুল ধারণা',
          c: [['girl', 'মেয়েদের কখনো কিছু হয় না', 'সত্যি?', 'যে মেয়েরা জিনটা বহন করেন, তাঁদেরও লক্ষণ হতে পারে, তবে কম আর হালকা।'],
            ['ball', 'হিমোফিলিয়া থাকলে খেলাধুলো বারণ', 'সত্যি?', 'সাঁতার, সাইকেল, ব্যাডমিন্টনের মতো খেলা ভালো। ধাক্কাধাক্কির খেলার আগে টিমকে জিজ্ঞেস করুন।'],
            ['vial', 'ফ্যাক্টর নিলেই রক্তবাহিত সংক্রমণ হবে', 'সত্যি?', 'এখনকার ফ্যাক্টর খুবই নিরাপদ, আর সংক্রমণের ঝুঁকি খুব কম।']],
          cap: 'হিমোফিলিয়া টিমের ফোন নম্বর সবসময় সঙ্গে রাখুন।' }
      : { h: 'True, or a myth?', sub: 'Tap a card to turn it over.', sign: 'A myth',
          c: [['girl', 'Girls never have any problem', 'True?', 'Girls who carry the gene can have symptoms too, though less often and milder.'],
            ['ball', 'A child with haemophilia must not play sport', 'True?', 'Swimming, cycling and badminton are encouraged. Ask the team before contact sports.'],
            ['vial', 'Clotting factor will give you an infection from blood', 'True?', 'The factor used today is very safe, and the risk of infection is very low.']],
          cap: 'Keep the haemophilia team\'s number with you at all times.' };
    const html = `<p class="try-h">${esc(t.h)}</p><p class="try-sub">${esc(t.sub)}</p><div class="flips">` +
      t.c.map(([i, front, tag, back]) => `<button type="button" class="flip" aria-pressed="false">` +
        `<span class="fc front"><svg viewBox="0 0 40 40" aria-hidden="true">${ic[i]}</svg><span class="q">${esc(front)}</span><span class="tag">${esc(tag)}</span></span>` +
        `<span class="fc back"><span class="k">${esc(t.sign)}</span><span>${esc(back)}</span></span></button>`).join('') + '</div>';
    return { cap: t.cap, cls: 'flipset', html };
  },
  // Clots: three beliefs; each card turns over to what the chapter says.
  'clot-cards'(l) {
    const ic = {
      leg: `<path d="M15 3h9v20c0 4 2 7 6 9v4H15c-2 0-3-2-3-4V12c0-5 1-9 3-9z" fill="${C.mint}" stroke="${C.teal2}" stroke-width="2"/><circle cx="19" cy="20" r="3.5" fill="${C.red}"/>`,
      pill: `<rect x="8" y="14" width="24" height="12" rx="6" fill="${C.mint}" stroke="${C.teal2}" stroke-width="2"/><path d="M20 14v12" stroke="${C.teal2}" stroke-width="2"/>`,
      drop: `<path d="M20 6c-6 9-10 15-10 20a10 10 0 0 0 20 0c0-5-4-11-10-20z" fill="${C.red}" opacity=".8"/>`,
    };
    const t = l === 'bn'
      ? { h: 'সত্যি, না ভুল ধারণা?', sub: 'কার্ডে চাপ দিলে উল্টে যাবে।', sign: 'ভুল ধারণা',
          c: [['leg', 'বাচ্চা হওয়ার পর পা ফোলা নিয়ে ভাবার কিছু নেই', 'সত্যি?', 'এক পায়ে ব্যথা আর ফোলা জমাট হতে পারে। এখনই হাসপাতালে যান।'],
            ['pill', 'শরীর ভালো লাগলে রক্ত পাতলা করার ওষুধ বন্ধ করা যায়', 'সত্যি?', 'শুধু ডাক্তারের পরামর্শেই বন্ধ করুন। তাড়াতাড়ি বন্ধ করলে আবার জমাট বাঁধতে পারে।'],
            ['drop', 'রক্ত পাতলা করার ওষুধ রক্তকে জলের মতো করে দেয়', 'সত্যি?', 'এরা রক্ত জমাট বাঁধার গতি কমায়। তাই রক্ত পড়াই প্রধান সাইড এফেক্ট।']],
          cap: 'অন্য যেকোনো ওষুধ খাওয়ার আগে ডাক্তার বা ফার্মাসিস্টকে জিজ্ঞেস করুন। রক্ত পাতলা করার ওষুধ খেলে, আর তার মধ্যে রক্ত না থামলে, অকারণে মাড়ি থেকে রক্ত পড়লে, চোট ছাড়া কয়েকটা বড় কালশিটে পড়লে, একটা বাড়তেই থাকলে, বা মাথায় যেকোনো চোট লাগলে এখনই হাসপাতালে যান।' }
      : { h: 'True, or a myth?', sub: 'Tap a card to turn it over.', sign: 'A myth',
          c: [['leg', 'A swollen leg after a baby is nothing to worry about', 'True?', 'Pain and swelling in one leg can be a clot. Go to a hospital now.'],
            ['pill', 'Feeling well means the blood thinner can stop', 'True?', 'Only stop on your doctor\'s advice. Stopping early can let a clot form again.'],
            ['drop', 'Blood thinners make the blood watery', 'True?', 'They slow down clotting, which is why bleeding is the main side effect.']],
          cap: 'Ask your doctor or pharmacist before taking any other medicine. If you take a blood thinner, go to a hospital now for bleeding that will not stop, gums that bleed for no reason, several large bruises without a knock, one that keeps growing, or any knock to the head.' };
    const html = `<p class="try-h">${esc(t.h)}</p><p class="try-sub">${esc(t.sub)}</p><div class="flips">` +
      t.c.map(([i, front, tag, back]) => `<button type="button" class="flip" aria-pressed="false">` +
        `<span class="fc front"><svg viewBox="0 0 40 40" aria-hidden="true">${ic[i]}</svg><span class="q">${esc(front)}</span><span class="tag">${esc(tag)}</span></span>` +
        `<span class="fc back"><span class="k">${esc(t.sign)}</span><span>${esc(back)}</span></span></button>`).join('') + '</div>';
    return { cap: t.cap, cls: 'flipset', html };
  },
  'cancer-blood-cards'(l) {
    const ic = {
      tired: `<rect x="7" y="13" width="24" height="14" rx="3" fill="${C.mint}" stroke="${C.teal2}" stroke-width="2"/><rect x="31" y="17" width="3" height="6" rx="1" fill="${C.teal2}"/><rect x="10" y="16" width="6" height="8" rx="1.5" fill="${C.red}"/>`,
      therm: `<rect x="17" y="5" width="6" height="22" rx="3" fill="#fff" stroke="${C.red}" stroke-width="2"/><circle cx="20" cy="30" r="6" fill="${C.red}"/><rect x="19" y="12" width="2" height="16" fill="${C.red}"/>`,
      leg: `<path d="M15 3h9v20c0 4 2 7 6 9v4H15c-2 0-3-2-3-4V12c0-5 1-9 3-9z" fill="${C.mint}" stroke="${C.teal2}" stroke-width="2"/><circle cx="19" cy="20" r="3.5" fill="${C.red}"/>`,
    };
    const t = l === 'bn'
      ? { h: 'সত্যি, না ভুল ধারণা?', sub: 'কার্ডে চাপ দিলে উল্টে যাবে।', sign: 'ভুল ধারণা',
          c: [['tired', 'কেমোর সময় ক্লান্তি তো হবেই, বলার দরকার নেই', 'সত্যি?', 'ডাক্তারবাবুকে বলুন। অ্যানিমিয়া হতে পারে, আর এমন চিকিৎসা আছে যাতে উপকার হতে পারে।'],
            ['therm', 'আগে জ্বরের ট্যাবলেট, পরে ডাক্তার', 'সত্যি?', 'চিকিৎসার মধ্যে জ্বর হলে তখনই ক্যান্সারের টিম বা হাসপাতালে যোগাযোগ করুন। ট্যাবলেটে ইনফেকশন চাপা পড়তে পারে।'],
            ['leg', 'লম্বা অপেক্ষার পর পা ফোলা তেল মালিশে সেরে যাবে', 'সত্যি?', 'এক পায়ে ব্যথা, ফোলা আর গরম ভাব জমাট বাঁধা হতে পারে। এখনই হাসপাতালে যান।']],
          cap: 'জ্বর, পা বা হাত ফুলে ব্যথা, হঠাৎ শ্বাসকষ্ট, না থামা রক্ত পড়া বা অকারণে মাড়ি থেকে রক্ত পড়া, এর কোনোটা হলে তখনই হাসপাতালে যান।' }
      : { h: 'True, or a myth?', sub: 'Tap a card to turn it over.', sign: 'A myth',
          c: [['tired', 'Tiredness during chemo is normal, no need to mention it', 'True?', 'Tell your doctor. It can be anaemia, and there are treatments that may help.'],
            ['therm', 'A fever tablet first, the doctor later', 'True?', 'A fever during treatment needs your cancer team or a hospital at once. The tablet can hide an infection.'],
            ['leg', 'A leg swollen after a long wait will settle with oil', 'True?', 'Pain, swelling and warmth in one leg can be a clot. Go to a hospital now.']],
          cap: 'Fever, a painful swollen leg or arm, sudden breathlessness, bleeding that will not stop or gums that bleed for no reason need a hospital at once.' };
    const html = `<p class="try-h">${esc(t.h)}</p><p class="try-sub">${esc(t.sub)}</p><div class="flips">` +
      t.c.map(([i, front, tag, back]) => `<button type="button" class="flip" aria-pressed="false">` +
        `<span class="fc front"><svg viewBox="0 0 40 40" aria-hidden="true">${ic[i]}</svg><span class="q">${esc(front)}</span><span class="tag">${esc(tag)}</span></span>` +
        `<span class="fc back"><span class="k">${esc(t.sign)}</span><span>${esc(back)}</span></span></button>`).join('') + '</div>';
    return { cap: t.cap, cls: 'flipset', html };
  },
  'cb-anaemia-cards'(l) {
    const ic = {
      bottle: `<rect x="14" y="12" width="12" height="22" rx="3" fill="${C.amberBg}" stroke="${C.amber}" stroke-width="2"/><rect x="16" y="5" width="8" height="7" rx="1.5" fill="${C.amber}"/>`,
      pill: `<rect x="8" y="14" width="24" height="12" rx="6" fill="${C.roseBg}" stroke="${C.red}" stroke-width="2"/><path d="M20 14v12" stroke="${C.red}" stroke-width="2"/>`,
      drop: `<path d="M20 6c-6 9-10 15-10 20a10 10 0 0 0 20 0c0-5-4-11-10-20z" fill="${C.red}" opacity=".8"/>`,
    };
    const t = l === 'bn'
      ? { h: 'সত্যি, না ভুল ধারণা?', sub: 'কার্ডে চাপ দিলে উল্টে যাবে।', sign: 'ভুল ধারণা',
          c: [['bottle', 'দোকানের টনিকেই হিমোগ্লোবিন বেড়ে যাবে', 'সত্যি?', 'টনিক বলে না হিমোগ্লোবিন কেন কমল। ক্যান্সারের ডাক্তারকে জানান, নিজে থেকে টনিক বা আয়রন শুরু করবেন না।'],
            ['pill', 'আলকাতরার মতো কালো পায়খানা? ও তো আয়রনের জন্য', 'সত্যি?', 'আয়রনে পায়খানা কালচে হয়, কিন্তু আলকাতরার মতো কালো হলে রক্ত পড়তে পারে। এখনই হাসপাতালে যান।'],
            ['drop', 'এক বোতল রক্ত নিলেই সব ঠিক', 'সত্যি?', 'রক্ত জরুরি অবস্থা সামলায়, কারণের চিকিৎসা করে না। কারণটা খুঁজে তার চিকিৎসা করতেই হবে।']],
          cap: 'আলকাতরার মতো কালো বা রক্তমাখা পায়খানা, রক্তবমি বা অজ্ঞান হয়ে গেলে এখনই হাসপাতালে যান।' }
      : { h: 'True, or a myth?', sub: 'Tap a card to turn it over.', sign: 'A myth',
          c: [['bottle', 'A tonic from the shop will bring the hemoglobin up', 'True?', 'A tonic does not tell anyone why it fell. Tell your cancer doctor, and do not start a tonic or iron on your own.'],
            ['pill', 'Black, tar-like stools? That is only the iron', 'True?', 'Iron makes stools darker, but black and tar-like can be bleeding. Go to a hospital now.'],
            ['drop', 'A bottle of blood will set it right', 'True?', 'Blood tides over an emergency. It does not treat the cause, and the cause still has to be found and treated.']],
          cap: 'Black tar-like or bloody stools, vomiting blood, or fainting needs a hospital now.' };
    const html = `<p class="try-h">${esc(t.h)}</p><p class="try-sub">${esc(t.sub)}</p><div class="flips">` +
      t.c.map(([i, front, tag, back]) => `<button type="button" class="flip" aria-pressed="false">` +
        `<span class="fc front"><svg viewBox="0 0 40 40" aria-hidden="true">${ic[i]}</svg><span class="q">${esc(front)}</span><span class="tag">${esc(tag)}</span></span>` +
        `<span class="fc back"><span class="k">${esc(t.sign)}</span><span>${esc(back)}</span></span></button>`).join('') + '</div>';
    return { cap: t.cap, cls: 'flipset', html };
  },
  'cb-clots-cards'(l) {
    const ic = {
      drop: `<path d="M20 6c-6 9-10 15-10 20a10 10 0 0 0 20 0c0-5-4-11-10-20z" fill="${C.o2}" opacity=".7"/>`,
      leg: `<path d="M15 3h9v20c0 4 2 7 6 9v4H15c-2 0-3-2-3-4V12c0-5 1-9 3-9z" fill="${C.mint}" stroke="${C.teal2}" stroke-width="2"/><circle cx="19" cy="20" r="3.5" fill="${C.red}"/>`,
      bed: `<rect x="5" y="20" width="30" height="8" rx="2" fill="${C.mint}" stroke="${C.teal2}" stroke-width="2"/><rect x="7" y="14" width="9" height="6" rx="2" fill="${C.teal2}"/><path d="M5 28v6M35 28v6" stroke="${C.teal2}" stroke-width="2"/>`,
    };
    const t = l === 'bn'
      ? { h: 'সত্যি, না ভুল ধারণা?', sub: 'কার্ডে চাপ দিলে উল্টে যাবে।', sign: 'ভুল ধারণা',
          c: [['drop', 'রক্ত পাতলা করার ওষুধে রক্ত জল হয়ে যায়, কদিন বন্ধ রাখো', 'সত্যি?', 'রক্ত জল হয় না। নিজে বন্ধ করবেন না। রক্ত পড়লে বা কালশিটে হলে আজই ক্যান্সারের টিমকে জানান।'],
            ['leg', 'অপারেশনের পরে পা ফোলা চেক-আপ অবধি রেখে দেওয়া যায়', 'সত্যি?', 'এক পায়ে ফোলা, ব্যথা আর গরম ভাব জমাট রক্ত হতে পারে। এখনই হাসপাতালে যান।'],
            ['bed', 'অপারেশনের পরে শুধু শুয়ে থাকাই বিশ্রাম', 'সত্যি?', 'নড়াচড়াও দরকার। কতটা হাঁটবেন, সার্জেনের কাছে জেনে নিন।']],
          cap: 'এক পা বা হাত ফুলে ব্যথা, হঠাৎ শ্বাসকষ্ট, বুকে ব্যথা বা কাশির সঙ্গে রক্ত হলে এখনই হাসপাতালে যান। রক্ত পাতলা করার ওষুধ খেলে, আর তার মধ্যে রক্ত না থামলে, অকারণে মাড়ি থেকে রক্ত পড়লে, চোট ছাড়া কয়েকটা বড় কালশিটে পড়লে, একটা বাড়তেই থাকলে, বা মাথায় যেকোনো চোট লাগলে এখনই হাসপাতালে যান।' }
      : { h: 'True, or a myth?', sub: 'Tap a card to turn it over.', sign: 'A myth',
          c: [['drop', 'A blood thinner turns the blood to water, so stop it for a few days', 'True?', 'It does not turn the blood to water. Do not stop it yourself. Tell your cancer team today about bleeding or bruises.'],
            ['leg', 'A swollen leg after an operation can wait for the check-up', 'True?', 'Swelling, pain and warmth in one leg can be a clot. Go to a hospital now.'],
            ['bed', 'After an operation, rest means lying in bed all day', 'True?', 'Moving matters too. Ask the surgeon how much to walk.']],
          cap: 'A painful swollen leg or arm, sudden breathlessness, chest pain or coughing up blood needs a hospital now. If you take a blood thinner, also go now for bleeding that will not stop, gums that bleed for no reason, several large bruises without a knock, one that keeps growing, or any knock to the head.' };
    const html = `<p class="try-h">${esc(t.h)}</p><p class="try-sub">${esc(t.sub)}</p><div class="flips">` +
      t.c.map(([i, front, tag, back]) => `<button type="button" class="flip" aria-pressed="false">` +
        `<span class="fc front"><svg viewBox="0 0 40 40" aria-hidden="true">${ic[i]}</svg><span class="q">${esc(front)}</span><span class="tag">${esc(tag)}</span></span>` +
        `<span class="fc back"><span class="k">${esc(t.sign)}</span><span>${esc(back)}</span></span></button>`).join('') + '</div>';
    return { cap: t.cap, cls: 'flipset', html };
  },
  'cb-counts-cards'(l) {
    const ic = {
      leaf: `<path d="M8 32C8 16 18 7 33 7c0 15-9 25-25 25z" fill="${C.mint}" stroke="${C.teal2}" stroke-width="2"/><path d="M8 32L26 14" stroke="${C.teal2}" stroke-width="2"/>`,
      pill: `<rect x="8" y="14" width="24" height="12" rx="6" fill="${C.roseBg}" stroke="${C.red}" stroke-width="2"/><path d="M20 14v12" stroke="${C.red}" stroke-width="2"/>`,
      cal: `<rect x="7" y="9" width="26" height="24" rx="3" fill="#fff" stroke="${C.teal2}" stroke-width="2"/><path d="M7 16h26M13 5v7M27 5v7" stroke="${C.teal2}" stroke-width="2"/><path d="M15 21l10 8M25 21l-10 8" stroke="${C.amber}" stroke-width="2"/>`,
    };
    const t = l === 'bn'
      ? { h: 'সত্যি, না ভুল ধারণা?', sub: 'কার্ডে চাপ দিলে উল্টে যাবে।', sign: 'ভুল ধারণা',
          c: [['cal', 'কেমো পিছিয়েছে মানে ক্যান্সার জিতে যাচ্ছে', 'সত্যি?', 'কাউন্ট কম মানে অস্থিমজ্জার আরও সময় লাগবে। শুধু এটুকু দেখে চিকিৎসা কাজ করছে কিনা বলা যায় না।'],
            ['leaf', 'টিমকে না জিজ্ঞেস করেও পেঁপে পাতার রস খাওয়া যায়', 'সত্যি?', 'কোনো রস, টনিক বা জড়িবুটির আগে ক্যান্সারের টিমকে জিজ্ঞেস করুন। কাউন্ট সাধারণত ফেরে দুই সাইকেলের মাঝের বিরতিতে।'],
            ['pill', 'মুখে ব্যথা? দোকান থেকে একটা ব্যথার ওষুধ কিনে নিলেই হল', 'সত্যি?', 'প্লেটলেট কম থাকলে দোকানের অনেক ব্যথার ওষুধে রক্ত পড়া বাড়ে। কোনটা নিরাপদ, টিমের কাছে জেনে নিন।']],
          cap: 'চিকিৎসার মধ্যে জ্বর, না থামা রক্তপাত, অকারণে মাড়ি থেকে রক্ত পড়া, রক্তবমি বা কালো পায়খানা হলে এখনই হাসপাতালে যান।' }
      : { h: 'True, or a myth?', sub: 'Tap a card to turn it over.', sign: 'A myth',
          c: [['cal', 'Chemo was postponed, so the cancer is winning', 'True?', 'A low count means the marrow needs more time. On its own, it does not tell whether the treatment is working.'],
            ['leaf', 'Papaya leaf juice is fine to take without asking the team', 'True?', 'Ask the cancer team before any juice, tonic or herbal remedy. The counts usually come back in the rest between cycles.'],
            ['pill', 'A sore mouth? Just buy a painkiller from the shop', 'True?', 'With low platelets, many painkillers from the shop make bleeding more likely. Ask the team which one is safe.']],
          cap: 'A fever during treatment, bleeding that will not stop, gums that bleed for no reason, vomiting blood or black stools needs a hospital now.' };
    const html = `<p class="try-h">${esc(t.h)}</p><p class="try-sub">${esc(t.sub)}</p><div class="flips">` +
      t.c.map(([i, front, tag, back]) => `<button type="button" class="flip" aria-pressed="false">` +
        `<span class="fc front"><svg viewBox="0 0 40 40" aria-hidden="true">${ic[i]}</svg><span class="q">${esc(front)}</span><span class="tag">${esc(tag)}</span></span>` +
        `<span class="fc back"><span class="k">${esc(t.sign)}</span><span>${esc(back)}</span></span></button>`).join('') + '</div>';
    return { cap: t.cap, cls: 'flipset', html };
  },
  'cb-marrow-cards'(l) {
    const ic = {
      drop: `<path d="M20 6c-6 9-10 15-10 20a10 10 0 0 0 20 0c0-5-4-11-10-20z" fill="${C.red}" opacity=".8"/>`,
      scan: `<rect x="6" y="8" width="28" height="22" rx="3" fill="#fff" stroke="${C.teal2}" stroke-width="2"/><path d="M14 26V12M20 26V12M26 26V12" stroke="${C.mintLine}" stroke-width="3"/><path d="M14 34h12" stroke="${C.teal2}" stroke-width="2"/>`,
      hand: `<circle cx="20" cy="20" r="13" fill="${C.mint}" stroke="${C.teal2}" stroke-width="2"/><path d="M13 20l5 5 9-10" fill="none" stroke="${C.teal2}" stroke-width="2.4" stroke-linecap="round"/>`,
    };
    const t = l === 'bn'
      ? { h: 'সত্যি, না ভুল ধারণা?', sub: 'কার্ডে চাপ দিলে উল্টে যাবে।', sign: 'ভুল ধারণা',
          c: [['drop', 'স্তন ক্যান্সারের পরে কাউন্ট কম মানে নতুন রক্তের ক্যান্সার', 'সত্যি?', 'ক্যান্সারের পরে কাউন্ট কমার কয়েকটা কারণ থাকতে পারে। কোনটা, ডাক্তারবাবু খুঁজে বের করেন, প্রায়ই বোন ম্যারো পরীক্ষা করে।'],
            ['scan', 'স্ক্যানে হাড় দেখা হয়ে গেছে, ম্যারো পরীক্ষার আর দরকার নেই', 'সত্যি?', 'স্ক্যান দেখায় হাড়। ক্যান্সার ম্যারোর ভেতরে আছে কিনা, দেখায় ম্যারো পরীক্ষা।'],
            ['hand', 'ম্যারোতে ক্যান্সার মানে আর কিছু করার নেই', 'সত্যি?', 'চিকিৎসার লক্ষ্য প্রায়ই ক্যান্সার নিয়ন্ত্রণে রাখা, আর কষ্ট কমানোর যত্ন যেকোনো পর্যায়ে দেওয়া যায়। ক্যান্সারের টিমকে জিজ্ঞেস করুন।']],
          cap: 'জ্বর, না থামা রক্তপাত, অকারণে মাড়ি থেকে রক্ত পড়া, হঠাৎ শ্বাসকষ্ট বা বুকে ব্যথা হলে এখনই হাসপাতালে যান।' }
      : { h: 'True, or a myth?', sub: 'Tap a card to turn it over.', sign: 'A myth',
          c: [['drop', 'Low counts after breast cancer mean a new blood cancer', 'True?', 'Low counts after cancer have several causes. The doctor finds which one, often with a bone marrow test.'],
            ['scan', 'The scan has looked at the bones, so the marrow test adds nothing', 'True?', 'A scan shows the bones. The marrow test shows whether the cancer is inside the marrow.'],
            ['hand', 'Cancer in the marrow means nothing more can be done', 'True?', 'Treatment often aims to control it, and care for symptoms can be given at any stage. Ask the cancer team.']],
          cap: 'A fever, bleeding that will not stop, gums that bleed for no reason, sudden breathlessness or chest pain needs a hospital now.' };
    const html = `<p class="try-h">${esc(t.h)}</p><p class="try-sub">${esc(t.sub)}</p><div class="flips">` +
      t.c.map(([i, front, tag, back]) => `<button type="button" class="flip" aria-pressed="false">` +
        `<span class="fc front"><svg viewBox="0 0 40 40" aria-hidden="true">${ic[i]}</svg><span class="q">${esc(front)}</span><span class="tag">${esc(tag)}</span></span>` +
        `<span class="fc back"><span class="k">${esc(t.sign)}</span><span>${esc(back)}</span></span></button>`).join('') + '</div>';
    return { cap: t.cap, cls: 'flipset', html };
  },
  'bb-cards'(l) {
    const ic = {
      star: `<circle cx="20" cy="20" r="13" fill="${C.amberBg}" stroke="${C.amber}" stroke-width="2"/><path d="M14 20h12M20 14v12" stroke="${C.amber}" stroke-width="2"/>`,
      drop: `<path d="M20 6c-6 9-10 15-10 20a10 10 0 0 0 20 0c0-5-4-11-10-20z" fill="${C.red}" opacity=".8"/><path d="M15 26h10" stroke="#fff" stroke-width="2.4"/>`,
      tube: `<rect x="16" y="5" width="8" height="28" rx="4" fill="#fff" stroke="${C.teal2}" stroke-width="2"/><rect x="17" y="20" width="6" height="12" rx="3" fill="${C.red}"/>`,
    };
    const t = l === 'bn'
      ? { h: 'সত্যি, না ভুল ধারণা?', sub: 'কার্ডে চাপ দিলে উল্টে যাবে।', sign: 'ভুল ধারণা',
          c: [['star', 'ব্লাড গ্রুপ কপালের লিখন, কিছু করার নেই', 'সত্যি?', 'অ্যান্টি-ডি ইঞ্জেকশন অ্যান্টিবডি আটকাতে সাহায্য করে, স্ক্যানে নজর রাখা যায়, আর দরকারে গর্ভেই শিশুকে রক্ত দেওয়া যায়।'],
            ['drop', 'মায়ের ব্লাড গ্রুপ নেগেটিভ মানেই বাচ্চার অসুখ হবে', 'সত্যি?', 'ঝুঁকি তখনই, যখন বাচ্চা ডি পজিটিভ আর মায়ের শরীরে অ্যান্টিবডি তৈরি হয়েছে। ডাক্তারবাবুকে জিজ্ঞেস করুন।'],
            ['tube', 'গর্ভে বাচ্চার পরীক্ষা মানে ছেলে না মেয়ে দেখা', 'সত্যি?', 'এই পরীক্ষায় শুধু রক্তের অসুখটাই দেখা হয়। বাচ্চা ছেলে না মেয়ে, তা এতে বলা হয় না।']],
          cap: 'বাচ্চা কম নড়লে, নড়াচড়া টের না পেলে, বা নড়ার ধরন বদলালে, মাঝরাত হলেও এখনই যে হাসপাতালে দেখাচ্ছেন সেখানে ফোন করুন।' }
      : { h: 'True, or a myth?', sub: 'Tap a card to turn it over.', sign: 'A myth',
          c: [['star', 'Blood groups are fate, nothing can be done', 'True?', 'The anti-D injection helps prevent antibodies, scans watch the baby, and if needed the baby can be given blood in the womb.'],
            ['drop', "A negative blood group means the baby will be ill", 'True?', 'There is a risk only if the baby is D positive and the mother has made antibodies. Ask your doctor.'],
            ['tube', 'A test of the baby in the womb is to find out boy or girl', 'True?', 'This test looks only for the blood condition. It is not used to tell whether the baby is a boy or a girl.']],
          cap: 'If the baby moves less, you cannot feel it moving, or the pattern changes, call the hospital where you are booked now, even in the middle of the night.' };
    const html = `<p class="try-h">${esc(t.h)}</p><p class="try-sub">${esc(t.sub)}</p><div class="flips">` +
      t.c.map(([i, front, tag, back]) => `<button type="button" class="flip" aria-pressed="false">` +
        `<span class="fc front"><svg viewBox="0 0 40 40" aria-hidden="true">${ic[i]}</svg><span class="q">${esc(front)}</span><span class="tag">${esc(tag)}</span></span>` +
        `<span class="fc back"><span class="k">${esc(t.sign)}</span><span>${esc(back)}</span></span></button>`).join('') + '</div>';
    return { cap: t.cap, cls: 'flipset', html };
  },
  'bbt-cards'(l) {
    const ic = {
      needle: `<path d="M8 32l16-16M22 10l8 8M26 6l8 8" stroke="${C.teal2}" stroke-width="2.4" stroke-linecap="round"/><circle cx="12" cy="28" r="3" fill="${C.o2}"/>`,
      tube: `<rect x="16" y="5" width="8" height="28" rx="4" fill="#fff" stroke="${C.teal2}" stroke-width="2"/><rect x="17" y="20" width="6" height="12" rx="3" fill="${C.red}"/>`,
      clock: `<circle cx="20" cy="20" r="13" fill="${C.amberBg}" stroke="${C.amber}" stroke-width="2"/><path d="M20 12v8l6 4" stroke="${C.amber}" stroke-width="2" stroke-linecap="round" fill="none"/>`,
    };
    const t = l === 'bn'
      ? { h: 'সত্যি, না ভুল ধারণা?', sub: 'কার্ডে চাপ দিলে উল্টে যাবে।', sign: 'ভুল ধারণা',
          c: [['needle', 'সুচ সোজা বাচ্চার গায়ে লাগে', 'সত্যি?', 'পুরো সময়টা স্ক্যান দেখে সুচ চালানো হয়, অ্যামনিওসেন্টেসিসে বাচ্চার থেকে দূরে রাখা হয়। গর্ভপাতের অল্প ঝুঁকি আছে, ডাক্তারবাবু আগে বুঝিয়ে বলবেন।'],
            ['tube', 'এই পরীক্ষা কি ছেলে না মেয়ে দেখার জন্য?', 'সত্যি?', 'এই পরীক্ষায় শুধু রক্তের অসুখটাই দেখা হয়। বাচ্চা ছেলে না মেয়ে, তা এতে বলা হয় না।'],
            ['clock', 'স্বামী বাইরে থাকলে কিছুই করার নেই', 'সত্যি?', 'বাবার পরীক্ষা করানো না গেলেও বাচ্চার পরীক্ষার কথা বলা যায়। এই পরীক্ষায় শুধু রক্তের অসুখটাই দেখা হয়। বাচ্চা ছেলে না মেয়ে, তা এতে বলা হয় না।']],
          cap: 'সিভিএস বা অ্যামনিওসেন্টেসিসের পরে ব্যথা না কমলে, জ্বর এলে, যোনিপথ দিয়ে বেশি রক্ত বা জল বেরোলে, বা থেমে থেমে পেট মোচড়ালে এখনই হাসপাতালে যান।' }
      : { h: 'True, or a myth?', sub: 'Tap a card to turn it over.', sign: 'A myth',
          c: [['needle', 'The needle goes straight into the baby', 'True?', 'The scan guides the needle the whole time, and in amniocentesis it is kept away from the baby. There is a small risk of miscarriage, which the doctor explains first.'],
            ['tube', 'Is this test to find out boy or girl?', 'True?', 'This test looks only for the blood condition. It is not used to tell whether the baby is a boy or a girl.'],
            ['clock', 'If the husband is away, nothing can be done', 'True?', 'If the father cannot be tested, a test of the baby can still be offered. This test looks only for the blood condition. It is not used to tell whether the baby is a boy or a girl.']],
          cap: 'After CVS or amniocentesis, go to a hospital now for pain that does not settle, fever, heavy bleeding or fluid from the vagina, or cramping pains that come and go.' };
    const html = `<p class="try-h">${esc(t.h)}</p><p class="try-sub">${esc(t.sub)}</p><div class="flips">` +
      t.c.map(([i, front, tag, back]) => `<button type="button" class="flip" aria-pressed="false">` +
        `<span class="fc front"><svg viewBox="0 0 40 40" aria-hidden="true">${ic[i]}</svg><span class="q">${esc(front)}</span><span class="tag">${esc(tag)}</span></span>` +
        `<span class="fc back"><span class="k">${esc(t.sign)}</span><span>${esc(back)}</span></span></button>`).join('') + '</div>';
    return { cap: t.cap, cls: 'flipset', html };
  },
  'gc-cards'(l) {
    const ic = {
      ring: `<circle cx="14" cy="20" r="8" fill="none" stroke="${C.red}" stroke-width="2.4"/><circle cx="26" cy="20" r="8" fill="none" stroke="${C.red}" stroke-width="2.4"/>`,
      form: `<rect x="9" y="6" width="22" height="28" rx="4" fill="#fff" stroke="${C.teal2}" stroke-width="2"/><path d="M14 14h12M14 20h12M14 26h7" stroke="${C.teal2}" stroke-width="2" stroke-linecap="round"/>`,
      kin: `<circle cx="13" cy="12" r="5" fill="${C.mint}" stroke="${C.teal2}" stroke-width="2"/><circle cx="27" cy="12" r="5" fill="${C.mint}" stroke="${C.teal2}" stroke-width="2"/><path d="M6 32c0-7 4-11 7-11s7 4 7 11M20 32c0-7 4-11 7-11s7 4 7 11" fill="none" stroke="${C.teal2}" stroke-width="2"/>`,
    };
    const t = l === 'bn'
      ? { h: 'সত্যি, না ভুল ধারণা?', sub: 'কার্ডে চাপ দিলে উল্টে যাবে।', sign: 'ভুল ধারণা',
          c: [['ring', 'কাউন্সেলর বলে দেবেন কাকে বিয়ে করব', 'সত্যি?', 'কাউন্সেলর সম্ভাবনা আর টেস্টের মানে বুঝিয়ে বলেন। সিদ্ধান্ত নেন আপনি আর আপনার পরিবার।'],
            ['form', 'কাউন্সেলিংয়ে গেলেই টেস্ট করাতেই হবে', 'সত্যি?', 'আগে আলোচনা হয়, কনসেন্ট ফর্মে সই করতে হয় টেস্টের আগে। টেস্ট না করালেও চিকিৎসা আর সহায়তা চলতে থাকে।'],
            ['kin', 'থ্যালাসেমিয়া শুধু মায়ের দিক থেকে আসে', 'সত্যি?', 'থ্যালাসেমিয়া মেজর তখনই হয় যখন জিনটা বাবা আর মা দুজনের কাছ থেকে আসে।']],
          cap: 'সিকল সেল ডিজিজে খুব ব্যথা, শ্বাসকষ্ট বা বেশি জ্বর হলে, বা হিমোফিলিয়ায় মাথায় বা অন্য কোথাও গুরুতর চোট লাগলে এখনই হাসপাতালে যান।' }
      : { h: 'True, or a myth?', sub: 'Tap a card to turn it over.', sign: 'A myth',
          c: [['ring', 'The counsellor tells you whom to marry', 'True?', 'The counsellor explains the chances and what a test can show. You and your family decide.'],
            ['form', 'Going to counselling means you must take the test', 'True?', 'You talk first, and sign a consent form before any test. If you decide not to be tested, you still get care and support.'],
            ['kin', 'Thalassemia comes only from the mother', 'True?', 'Thalassemia major comes only when the gene comes from both parents.']],
          cap: 'Go to a hospital now if someone with sickle cell disease has severe pain, trouble breathing or a high temperature, or someone with haemophilia has a head injury or a serious injury.' };
    const html = `<p class="try-h">${esc(t.h)}</p><p class="try-sub">${esc(t.sub)}</p><div class="flips">` +
      t.c.map(([i, front, tag, back]) => `<button type="button" class="flip" aria-pressed="false">` +
        `<span class="fc front"><svg viewBox="0 0 40 40" aria-hidden="true">${ic[i]}</svg><span class="q">${esc(front)}</span><span class="tag">${esc(tag)}</span></span>` +
        `<span class="fc back"><span class="k">${esc(t.sign)}</span><span>${esc(back)}</span></span></button>`).join('') + '</div>';
    return { cap: t.cap, cls: 'flipset', html };
  },
  'gcm-cards'(l) {
    const ic = {
      heart: `<path d="M20 33C8 24 8 12 15 11c3 0 5 2 5 4 0-2 2-4 5-4 7 1 7 13-5 22z" fill="${C.red}" opacity=".85"/>`,
      ring: `<circle cx="14" cy="20" r="8" fill="none" stroke="${C.red}" stroke-width="2.4"/><circle cx="26" cy="20" r="8" fill="none" stroke="${C.red}" stroke-width="2.4"/>`,
      drop: `<path d="M20 6c-6 9-10 15-10 20a10 10 0 0 0 20 0c0-5-4-11-10-20z" fill="${C.red}" opacity=".8"/>`,
    };
    const t = l === 'bn'
      ? { h: 'সত্যি, না ভুল ধারণা?', sub: 'কার্ডে চাপ দিলে উল্টে যাবে।', sign: 'ভুল ধারণা',
          c: [['heart', 'দুজনেই সুস্থ, তাই পরীক্ষার দরকার নেই', 'সত্যি?', 'বাহকেরা সাধারণত সুস্থ থাকেন, তাই শরীর কেমন লাগছে তা দিয়ে বোঝা যায় না। রক্ত পরীক্ষাতেই জানা যায়।'],
            ['ring', 'দুজনেই বাহক হলে বিয়ে করা যায় না', 'সত্যি?', 'বিয়ে আটকায় না। প্রতিটা গর্ভধারণে সম্ভাবনা কতটা, কাউন্সেলর বুঝিয়ে বলেন, আর দুজনে যা ঠিক করেন, ডাক্তারবাবুরা তার পাশে থাকেন।'],
            ['drop', 'দিদির থ্যালাসেমিয়া আছে, তাই আমারও আছে', 'সত্যি?', 'রক্ত পরীক্ষাতেই জানা যায় আপনি বাহক কিনা। সেই রিপোর্ট নিয়ে কাউন্সেলরের সঙ্গে কথা বলুন।']],
          cap: 'সিকল সেল ডিজিজে খুব ব্যথা, শ্বাসকষ্ট বা বেশি জ্বর হলে, বা থ্যালাসেমিয়া মেজরে খুব হাঁফ ধরলে, বুক ধড়ফড় করলে বা বুকে ব্যথা হলে এখনই হাসপাতালে যান।' }
      : { h: 'True, or a myth?', sub: 'Tap a card to turn it over.', sign: 'A myth',
          c: [['heart', 'We are both healthy, so no test is needed', 'True?', 'Carriers are usually well, so how you feel tells you nothing. A blood test is how you find out.'],
            ['ring', 'Two carriers cannot marry', 'True?', 'It does not stop a marriage. The counsellor explains the chance for each pregnancy, and the team supports whatever you decide.'],
            ['drop', 'My sister has thalassemia, so I have it too', 'True?', 'Only a blood test shows whether you are a carrier. Take that report to the counsellor.']],
          cap: 'Go to a hospital now if someone with sickle cell disease has severe pain, trouble breathing or a high temperature, or someone with thalassemia major is very short of breath, has a pounding heartbeat or chest pain.' };
    const html = `<p class="try-h">${esc(t.h)}</p><p class="try-sub">${esc(t.sub)}</p><div class="flips">` +
      t.c.map(([i, front, tag, back]) => `<button type="button" class="flip" aria-pressed="false">` +
        `<span class="fc front"><svg viewBox="0 0 40 40" aria-hidden="true">${ic[i]}</svg><span class="q">${esc(front)}</span><span class="tag">${esc(tag)}</span></span>` +
        `<span class="fc back"><span class="k">${esc(t.sign)}</span><span>${esc(back)}</span></span></button>`).join('') + '</div>';
    return { cap: t.cap, cls: 'flipset', html };
  },
  'gcd-cards'(l) {
    const ic = {
      boy: `<circle cx="20" cy="13" r="7" fill="${C.mint}" stroke="${C.teal2}" stroke-width="2"/><path d="M8 34c0-8 5-12 12-12s12 4 12 12" fill="none" stroke="${C.teal2}" stroke-width="2"/>`,
      kin: `<circle cx="13" cy="12" r="5" fill="${C.mint}" stroke="${C.teal2}" stroke-width="2"/><circle cx="27" cy="12" r="5" fill="${C.mint}" stroke="${C.teal2}" stroke-width="2"/><path d="M6 32c0-7 4-11 7-11s7 4 7 11M20 32c0-7 4-11 7-11s7 4 7 11" fill="none" stroke="${C.teal2}" stroke-width="2"/>`,
      form: `<rect x="9" y="6" width="22" height="28" rx="4" fill="#fff" stroke="${C.teal2}" stroke-width="2"/><path d="M14 14h12M14 20h12M14 26h7" stroke="${C.teal2}" stroke-width="2" stroke-linecap="round"/>`,
    };
    const t = l === 'bn'
      ? { h: 'সত্যি, না ভুল ধারণা?', sub: 'কার্ডে চাপ দিলে উল্টে যাবে।', sign: 'ভুল ধারণা',
          c: [['boy', 'ভাই তো সুস্থ, ওর কিছু জানার দরকার নেই', 'সত্যি?', 'ও বাহক হতে পারে, আর রক্ত পরীক্ষাতেই ধরা পড়ে। বিয়ের আগে ও গর্ভধারণের আগে এটা সবচেয়ে বেশি দরকার।'],
            ['kin', 'হিমোফিলিয়া শুধু ছেলেদের, মেয়েদের জানার দরকার নেই', 'সত্যি?', 'যে মহিলারা জিনটা বহন করেন, তাঁদেরও লক্ষণ হতে পারে, তবে কম আর হালকা।'],
            ['form', 'পরিবারের সবাইকে টেস্ট করাতেই হবে', 'সত্যি?', 'না। প্রত্যেকে নিজের সিদ্ধান্ত নেন। কার উপকার হতে পারে, ডাক্তারবাবু বুঝিয়ে বলেন।']],
          cap: 'হিমোফিলিয়ায় মাথায় বা গুরুতর চোট লাগলে, সিকল সেলে খুব ব্যথা, শ্বাসকষ্ট বা বেশি জ্বর হলে, বা থ্যালাসেমিয়া মেজরে খুব হাঁফ ধরলে বা বুকে ব্যথা হলে এখনই হাসপাতালে যান।' }
      : { h: 'True, or a myth?', sub: 'Tap a card to turn it over.', sign: 'A myth',
          c: [['boy', 'A healthy brother has nothing to learn', 'True?', 'He may be a carrier, and a blood test shows it. It matters most before marriage and before a pregnancy.'],
            ['kin', 'Haemophilia is for boys, so girls need not know', 'True?', 'Women who carry the gene can have symptoms too, but less often, and milder.'],
            ['form', 'The whole family must be tested', 'True?', 'No. Each person decides for themselves. The doctor explains who might benefit.']],
          cap: 'Go to a hospital now if someone with haemophilia has a head or serious injury, someone with sickle cell disease has severe pain, trouble breathing or a high temperature, or someone with thalassemia major is very short of breath or has chest pain.' };
    const html = `<p class="try-h">${esc(t.h)}</p><p class="try-sub">${esc(t.sub)}</p><div class="flips">` +
      t.c.map(([i, front, tag, back]) => `<button type="button" class="flip" aria-pressed="false">` +
        `<span class="fc front"><svg viewBox="0 0 40 40" aria-hidden="true">${ic[i]}</svg><span class="q">${esc(front)}</span><span class="tag">${esc(tag)}</span></span>` +
        `<span class="fc back"><span class="k">${esc(t.sign)}</span><span>${esc(back)}</span></span></button>`).join('') + '</div>';
    return { cap: t.cap, cls: 'flipset', html };
  },
  'gcp-cards'(l) {
    const ic = {
      boy: `<circle cx="20" cy="13" r="7" fill="${C.mint}" stroke="${C.teal2}" stroke-width="2"/><path d="M8 34c0-8 5-12 12-12s12 4 12 12" fill="none" stroke="${C.teal2}" stroke-width="2"/>`,
      kin: `<circle cx="13" cy="12" r="5" fill="${C.mint}" stroke="${C.teal2}" stroke-width="2"/><circle cx="27" cy="12" r="5" fill="${C.mint}" stroke="${C.teal2}" stroke-width="2"/><path d="M6 32c0-7 4-11 7-11s7 4 7 11M20 32c0-7 4-11 7-11s7 4 7 11" fill="none" stroke="${C.teal2}" stroke-width="2"/>`,
      form: `<rect x="9" y="6" width="22" height="28" rx="4" fill="#fff" stroke="${C.teal2}" stroke-width="2"/><path d="M14 14h12M14 20h12M14 26h7" stroke="${C.teal2}" stroke-width="2" stroke-linecap="round"/>`,
    };
    const t = l === 'bn'
      ? { h: 'সত্যি, না ভুল ধারণা?', sub: 'কার্ডে চাপ দিলে উল্টে যাবে।', sign: 'ভুল ধারণা',
          c: [['boy', 'একটা বাচ্চার অসুখ হয়েছে, পরেরটা নিশ্চয়ই ভালো হবে', 'সত্যি?', 'প্রথম বাচ্চা পরের বারের সম্ভাবনা বদলায় না। প্রতিবার গর্ভধারণ নতুন করে শুরু হয়।'],
            ['kin', 'সন্তানসম্ভবা হলে তখন জিজ্ঞেস করলেই চলবে', 'সত্যি?', 'গর্ভধারণের আগে ডাক্তারকে বললে সময় থাকে। সন্তানসম্ভবা হয়ে থাকলে যত তাড়াতাড়ি বলুন, কারণ বাহক টেস্ট দশ সপ্তাহের আগে করানোই ভালো।'],
            ['form', 'শুধু মায়ের টেস্ট করলেই হয়', 'সত্যি?', 'বাচ্চার থ্যালাসেমিয়া মেজর হতে জিনটা দুজনের কাছ থেকেই আসতে হয়, তাই বাবার রিপোর্টও লাগে।']],
          cap: 'বাচ্চা আগের চেয়ে কম নড়লে, মাঝরাতেও, এখনই হাসপাতালে ফোন করুন বা যান।' }
      : { h: 'True, or a myth?', sub: 'Tap a card to turn it over.', sign: 'A myth',
          c: [['boy', 'One child has it, so the next will surely be well', 'True?', 'The first child does not change the chance for the next. Each pregnancy starts again.'],
            ['kin', 'We can ask once I am pregnant', 'True?', 'Telling the doctor before a pregnancy leaves time. If you are already pregnant, tell them as soon as you can, because the carrier test is best before ten weeks.'],
            ['form', 'Testing the mother is enough', 'True?', 'A baby has thalassemia major when the gene comes from both parents, so the father\'s report matters too.']],
          cap: 'If the baby moves less than usual, even in the middle of the night, call or go to the hospital now.' };
    const html = `<p class="try-h">${esc(t.h)}</p><p class="try-sub">${esc(t.sub)}</p><div class="flips">` +
      t.c.map(([i, front, tag, back]) => `<button type="button" class="flip" aria-pressed="false">` +
        `<span class="fc front"><svg viewBox="0 0 40 40" aria-hidden="true">${ic[i]}</svg><span class="q">${esc(front)}</span><span class="tag">${esc(tag)}</span></span>` +
        `<span class="fc back"><span class="k">${esc(t.sign)}</span><span>${esc(back)}</span></span></button>`).join('') + '</div>';
    return { cap: t.cap, cls: 'flipset', html };
  },
  'gcc-cards'(l) {
    const ic = {
      boy: `<circle cx="20" cy="13" r="7" fill="${C.mint}" stroke="${C.teal2}" stroke-width="2"/><path d="M8 34c0-8 5-12 12-12s12 4 12 12" fill="none" stroke="${C.teal2}" stroke-width="2"/>`,
      kin: `<circle cx="13" cy="12" r="5" fill="${C.mint}" stroke="${C.teal2}" stroke-width="2"/><circle cx="27" cy="12" r="5" fill="${C.mint}" stroke="${C.teal2}" stroke-width="2"/><path d="M6 32c0-7 4-11 7-11s7 4 7 11M20 32c0-7 4-11 7-11s7 4 7 11" fill="none" stroke="${C.teal2}" stroke-width="2"/>`,
      form: `<rect x="9" y="6" width="22" height="28" rx="4" fill="#fff" stroke="${C.teal2}" stroke-width="2"/><path d="M14 14h12M14 20h12M14 26h7" stroke="${C.teal2}" stroke-width="2" stroke-linecap="round"/>`,
    };
    const t = l === 'bn'
      ? { h: 'সত্যি, না ভুল ধারণা?', sub: 'কার্ডে চাপ দিলে উল্টে যাবে।', sign: 'ভুল ধারণা',
          c: [['kin', 'বাবার ব্লাড ক্যানসার হলে সন্তানেরও হবেই', 'সত্যি?', 'ক্যানসার নিজে বাবা-মায়ের থেকে সন্তানে যায় না। কোনো কোনো পরিবারে ঝুঁকি বাড়ানো বদল থাকে, তাই একাধিক আত্মীয়ের একই ক্যানসার হলে ডাক্তারবাবুকে বলুন।'],
            ['form', 'রোগীর টেস্টে যা বেরোল, সেটা আমারও আছে', 'সত্যি?', 'ক্যানসারের কোষের টেস্ট কোষের বদল দেখে। আপনি জন্মের সময় কী পেয়েছেন, তা বোঝায় না।'],
            ['boy', 'মিল দেখার টেস্ট করলে ডোনার হতেই হবে', 'সত্যি?', 'ওই টেস্টে শুধু মিল দেখা হয়। ডোনার হতে গেলে কী করতে হয়, কাউকে বলার আগে ট্রান্সপ্লান্ট টিম বুঝিয়ে বলে।']],
          cap: 'ক্যানসারের চিকিৎসার সময় জ্বর, থামছে না এমন রক্ত, বা হঠাৎ শ্বাসকষ্ট হলে এখনই হাসপাতালে যান।' }
      : { h: 'True, or a myth?', sub: 'Tap a card to turn it over.', sign: 'A myth',
          c: [['kin', 'If a parent has blood cancer, the children will too', 'True?', 'Cancer itself is not passed from parent to child. Some families carry a change that raises the risk, so tell the doctor if several relatives had the same cancer.'],
            ['form', 'What shows on the patient\'s test is in me too', 'True?', 'A test on the cancer cells looks at changes in those cells. It does not show what you were born with.'],
            ['boy', 'If I have the match test, I must donate', 'True?', 'That test only checks the match. The transplant team explains what donating involves before anyone is asked to give.']],
          cap: 'During cancer treatment, a fever, bleeding that does not stop, or sudden breathlessness needs a hospital now.' };
    const html = `<p class="try-h">${esc(t.h)}</p><p class="try-sub">${esc(t.sub)}</p><div class="flips">` +
      t.c.map(([i, front, tag, back]) => `<button type="button" class="flip" aria-pressed="false">` +
        `<span class="fc front"><svg viewBox="0 0 40 40" aria-hidden="true">${ic[i]}</svg><span class="q">${esc(front)}</span><span class="tag">${esc(tag)}</span></span>` +
        `<span class="fc back"><span class="k">${esc(t.sign)}</span><span>${esc(back)}</span></span></button>`).join('') + '</div>';
    return { cap: t.cap, cls: 'flipset', html };
  },
  'lbd-cards'(l) {
    const ic = {
      boy: `<circle cx="20" cy="13" r="7" fill="${C.mint}" stroke="${C.teal2}" stroke-width="2"/><path d="M8 34c0-8 5-12 12-12s12 4 12 12" fill="none" stroke="${C.teal2}" stroke-width="2"/>`,
      kin: `<circle cx="13" cy="12" r="5" fill="${C.mint}" stroke="${C.teal2}" stroke-width="2"/><circle cx="27" cy="12" r="5" fill="${C.mint}" stroke="${C.teal2}" stroke-width="2"/><path d="M6 32c0-7 4-11 7-11s7 4 7 11M20 32c0-7 4-11 7-11s7 4 7 11" fill="none" stroke="${C.teal2}" stroke-width="2"/>`,
      form: `<rect x="9" y="6" width="22" height="28" rx="4" fill="#fff" stroke="${C.teal2}" stroke-width="2"/><path d="M14 14h12M14 20h12M14 26h7" stroke="${C.teal2}" stroke-width="2" stroke-linecap="round"/>`,
    };
    const t = l === 'bn'
      ? { h: 'সত্যি, না ভুল ধারণা?', sub: 'কার্ডে চাপ দিলে উল্টে যাবে।', sign: 'ভুল ধারণা',
          c: [['boy', 'মন খারাপ মানে আমি দুর্বল', 'সত্যি?', 'দীর্ঘদিনের অসুখ নিয়ে থাকা কঠিন, আর সাহায্য খোঁজা অসুখের যত্নের অংশ, দুর্বলতা নয়।'],
            ['form', 'ক্লান্তি মানেই রক্তের অসুখ', 'সত্যি?', 'ক্লান্তি রক্তের অসুখ থেকেও আসতে পারে, মন খারাপ থেকেও। ডাক্তারই বলতে পারেন, তাই ইদানীং কেমন লাগছে সেটাও বলুন।'],
            ['kin', 'কয়েক সপ্তাহ ধরে মন খারাপ থাকলে অপেক্ষা করাই ভালো', 'সত্যি?', 'অনেকে অনেকদিন অপেক্ষা করেন। অপেক্ষা না করাই ভালো, ডাক্তারকে বলুন।']],
          cap: 'সিকল সেল ডিজিজে খুব ব্যথা, শ্বাসকষ্ট বা বেশি জ্বর হলে এখনই হাসপাতালে যান।' }
      : { h: 'True, or a myth?', sub: 'Tap a card to turn it over.', sign: 'A myth',
          c: [['boy', 'Feeling low means I am weak', 'True?', 'A long-term condition is hard to live with, and asking for support is part of looking after it, not a weakness.'],
            ['form', 'Tiredness is always the blood condition', 'True?', 'Tiredness can come from the condition or from low mood. Only a doctor can tell, so say how you have been feeling too.'],
            ['kin', 'If I feel low for weeks, I should wait and see', 'True?', 'Many people wait a long time. It is best not to wait: tell your doctor.']],
          cap: 'In sickle cell disease, severe pain, trouble breathing or a high temperature needs a hospital now.' };
    const html = `<p class="try-h">${esc(t.h)}</p><p class="try-sub">${esc(t.sub)}</p><div class="flips">` +
      t.c.map(([i, front, tag, back]) => `<button type="button" class="flip" aria-pressed="false">` +
        `<span class="fc front"><svg viewBox="0 0 40 40" aria-hidden="true">${ic[i]}</svg><span class="q">${esc(front)}</span><span class="tag">${esc(tag)}</span></span>` +
        `<span class="fc back"><span class="k">${esc(t.sign)}</span><span>${esc(back)}</span></span></button>`).join('') + '</div>';
    return { cap: t.cap, cls: 'flipset', html };
  },
  'lcml-cards'(l) {
    const ic = {
      boy: `<circle cx="20" cy="13" r="7" fill="${C.mint}" stroke="${C.teal2}" stroke-width="2"/><path d="M8 34c0-8 5-12 12-12s12 4 12 12" fill="none" stroke="${C.teal2}" stroke-width="2"/>`,
      kin: `<circle cx="13" cy="12" r="5" fill="${C.mint}" stroke="${C.teal2}" stroke-width="2"/><circle cx="27" cy="12" r="5" fill="${C.mint}" stroke="${C.teal2}" stroke-width="2"/><path d="M6 32c0-7 4-11 7-11s7 4 7 11M20 32c0-7 4-11 7-11s7 4 7 11" fill="none" stroke="${C.teal2}" stroke-width="2"/>`,
      form: `<rect x="9" y="6" width="22" height="28" rx="4" fill="#fff" stroke="${C.teal2}" stroke-width="2"/><path d="M14 14h12M14 20h12M14 26h7" stroke="${C.teal2}" stroke-width="2" stroke-linecap="round"/>`,
    };
    const t = l === 'bn'
      ? { h: 'সত্যি, না ভুল ধারণা?', sub: 'কার্ডে চাপ দিলে উল্টে যাবে।', sign: 'ভুল ধারণা',
          c: [['boy', 'শরীর ভালো লাগলে ওষুধ বন্ধ করে দেওয়া যায়', 'সত্যি?', 'চিকিৎসা চালানো, বদলানো না বন্ধ করা, টিম টেস্টের ফল দেখে ঠিক করে। নিজে থেকে কখনও বন্ধ বা বদল করবেন না।'],
            ['form', 'উপসর্গ নেই মানে রিপোর্ট ভুল', 'সত্যি?', 'সিএমএল ধীরে বাড়ে, শুরুতে উপসর্গ নাও থাকতে পারে, তাই রুটিন রক্ত পরীক্ষাতেই ধরা পড়ে।'],
            ['kin', 'মন খারাপ হলে কাউকে বলার দরকার নেই', 'সত্যি?', 'দুই সপ্তাহের বেশি মন খারাপ থাকলে ডাক্তারকে বলুন। চাইলে টেলি-মানসেও কথা বলা যায়: 14416।']],
          cap: 'চিকিৎসার সময় জ্বর, থামছে না এমন রক্ত, অকারণে মাড়ি থেকে রক্ত পড়া বা হঠাৎ শ্বাসকষ্ট হলে এখনই হাসপাতালে যান।' }
      : { h: 'True, or a myth?', sub: 'Tap a card to turn it over.', sign: 'A myth',
          c: [['boy', 'If I feel well, I can stop the medicine', 'True?', 'Only your doctor decides, from your test results, if anything should change. Never stop or change it on your own.'],
            ['form', 'No symptoms means the report is wrong', 'True?', 'CML usually develops slowly and may cause no symptoms early on, so a routine blood test can find it.'],
            ['kin', 'If I feel low, I need not tell anyone', 'True?', 'If low mood lasts more than two weeks, tell your doctor. You can also talk to Tele-MANAS on 14416.']],
          cap: 'During treatment, a fever, bleeding that does not stop, gums that bleed for no reason or sudden breathlessness needs a hospital now.' };
    const html = `<p class="try-h">${esc(t.h)}</p><p class="try-sub">${esc(t.sub)}</p><div class="flips">` +
      t.c.map(([i, front, tag, back]) => `<button type="button" class="flip" aria-pressed="false">` +
        `<span class="fc front"><svg viewBox="0 0 40 40" aria-hidden="true">${ic[i]}</svg><span class="q">${esc(front)}</span><span class="tag">${esc(tag)}</span></span>` +
        `<span class="fc back"><span class="k">${esc(t.sign)}</span><span>${esc(back)}</span></span></button>`).join('') + '</div>';
    return { cap: t.cap, cls: 'flipset', html };
  },
  'lcll-cards'(l) {
    const ic = {
      boy: `<circle cx="20" cy="13" r="7" fill="${C.mint}" stroke="${C.teal2}" stroke-width="2"/><path d="M8 34c0-8 5-12 12-12s12 4 12 12" fill="none" stroke="${C.teal2}" stroke-width="2"/>`,
      kin: `<circle cx="13" cy="12" r="5" fill="${C.mint}" stroke="${C.teal2}" stroke-width="2"/><circle cx="27" cy="12" r="5" fill="${C.mint}" stroke="${C.teal2}" stroke-width="2"/><path d="M6 32c0-7 4-11 7-11s7 4 7 11M20 32c0-7 4-11 7-11s7 4 7 11" fill="none" stroke="${C.teal2}" stroke-width="2"/>`,
      form: `<rect x="9" y="6" width="22" height="28" rx="4" fill="#fff" stroke="${C.teal2}" stroke-width="2"/><path d="M14 14h12M14 20h12M14 26h7" stroke="${C.teal2}" stroke-width="2" stroke-linecap="round"/>`,
    };
    const t = l === 'bn'
      ? { h: 'সত্যি, না ভুল ধারণা?', sub: 'কার্ডে চাপ দিলে উল্টে যাবে।', sign: 'ভুল ধারণা',
          c: [['boy', 'চিকিৎসা শুরু হয়নি মানে কেউ কিছু করছে না', 'সত্যি?', 'নজর রাখার সময় নিয়মিত চেকআপ আর রক্ত পরীক্ষাই চিকিৎসা। উপসর্গ, স্টেজ বা শরীর দেখে ডাক্তার ঠিক করেন কখন চিকিৎসা লাগবে।'],
            ['form', 'চিকিৎসার পর সিএলএল চিরতরে চলে যায়', 'সত্যি?', 'চিকিৎসায় সিএলএল নিয়ন্ত্রণে থাকে, রেমিশন কয়েক বছর চলতে পারে। কিন্তু ফিরে আসতে পারে, আর আবার চিকিৎসা লাগতে পারে।'],
            ['kin', 'সংক্রমণ নিয়ে চিন্তার কিছু নেই', 'সত্যি?', 'সিএলএলে সংক্রমণ ঠেকানো কঠিন হতে পারে। জ্বর বা গরম, ঠান্ডা আর কাঁপুনি লাগলে এখনই হাসপাতালে যান।']],
          cap: 'জ্বর, থামছে না এমন রক্ত, অকারণে মাড়ি থেকে রক্ত পড়া, হাঁপ ধরা বা বুকে ব্যথা হলে এখনই হাসপাতালে যান।' }
      : { h: 'True, or a myth?', sub: 'Tap a card to turn it over.', sign: 'A myth',
          c: [['boy', 'No treatment yet means nobody is doing anything', 'True?', 'While you are watched, regular check-ups and blood tests are the care. Your doctor decides when treatment is needed, from your symptoms, stage and health.'],
            ['form', 'After treatment, CLL is gone for good', 'True?', 'Treatment can control CLL, and remission can last for years. But it can come back, and you may need treatment again.'],
            ['kin', 'Infections are nothing to worry about', 'True?', 'With CLL, infections can be harder to fight. A fever, or feeling hot, cold and shivery, needs a hospital now.']],
          cap: 'A fever, bleeding that does not stop, gums that bleed for no reason, breathlessness or chest pain needs a hospital now.' };
    const html = `<p class="try-h">${esc(t.h)}</p><p class="try-sub">${esc(t.sub)}</p><div class="flips">` +
      t.c.map(([i, front, tag, back]) => `<button type="button" class="flip" aria-pressed="false">` +
        `<span class="fc front"><svg viewBox="0 0 40 40" aria-hidden="true">${ic[i]}</svg><span class="q">${esc(front)}</span><span class="tag">${esc(tag)}</span></span>` +
        `<span class="fc back"><span class="k">${esc(t.sign)}</span><span>${esc(back)}</span></span></button>`).join('') + '</div>';
    return { cap: t.cap, cls: 'flipset', html };
  },
  'lal-cards'(l) {
    const ic = {
      boy: `<circle cx="20" cy="13" r="7" fill="${C.mint}" stroke="${C.teal2}" stroke-width="2"/><path d="M8 34c0-8 5-12 12-12s12 4 12 12" fill="none" stroke="${C.teal2}" stroke-width="2"/>`,
      kin: `<circle cx="13" cy="12" r="5" fill="${C.mint}" stroke="${C.teal2}" stroke-width="2"/><circle cx="27" cy="12" r="5" fill="${C.mint}" stroke="${C.teal2}" stroke-width="2"/><path d="M6 32c0-7 4-11 7-11s7 4 7 11M20 32c0-7 4-11 7-11s7 4 7 11" fill="none" stroke="${C.teal2}" stroke-width="2"/>`,
      form: `<rect x="9" y="6" width="22" height="28" rx="4" fill="#fff" stroke="${C.teal2}" stroke-width="2"/><path d="M14 14h12M14 20h12M14 26h7" stroke="${C.teal2}" stroke-width="2" stroke-linecap="round"/>`,
    };
    const t = l === 'bn'
      ? { h: 'সত্যি, না ভুল ধারণা?', sub: 'কার্ডে চাপ দিলে উল্টে যাবে।', sign: 'ভুল ধারণা',
          c: [['boy', 'জ্বর এলে সকাল পর্যন্ত অপেক্ষা করা যায়', 'সত্যি?', 'চিকিৎসার সময় জ্বর মানে এখনই হাসপাতালে যাওয়া। সকালের জন্য অপেক্ষা করবেন না।'],
            ['form', 'চিকিৎসা শুরু করতে কিছুদিন দেরি করলেও চলে', 'সত্যি?', 'অ্যাকিউট লিউকেমিয়ার চিকিৎসা সাধারণত তাড়াতাড়ি শুরু করতে হয়। কখন শুরু হবে, টিম ঠিক করে।'],
            ['kin', 'বাবা-মা বা পরিবারের সাহায্য লাগে না', 'সত্যি?', 'পরিবারও ক্লান্ত হয়। টিমের কাছে নিজের জন্যও সাহায্য চাওয়া যায়। চাইলে টেলি-মানসেও কথা বলা যায়: 14416।']],
          cap: 'জ্বর, থামছে না এমন রক্ত, অকারণে মাড়ি থেকে রক্ত পড়া, হাঁপ ধরা বা বুকে ব্যথা হলে এখনই হাসপাতালে যান।' }
      : { h: 'True, or a myth?', sub: 'Tap a card to turn it over.', sign: 'A myth',
          c: [['boy', 'If I get a fever, I can wait until morning', 'True?', 'A fever during treatment means going to the hospital now. Do not wait for the morning.'],
            ['form', 'Treatment can wait a few days', 'True?', 'Treatment for acute leukaemia usually needs to start quickly. The team decides when.'],
            ['kin', 'The family does not need help', 'True?', 'Families get tired too. You can ask the team for help for yourself. Tele-MANAS on 14416 can also listen.']],
          cap: 'A fever, bleeding that does not stop, gums that bleed for no reason, breathlessness or chest pain needs a hospital now.' };
    const html = `<p class="try-h">${esc(t.h)}</p><p class="try-sub">${esc(t.sub)}</p><div class="flips">` +
      t.c.map(([i, front, tag, back]) => `<button type="button" class="flip" aria-pressed="false">` +
        `<span class="fc front"><svg viewBox="0 0 40 40" aria-hidden="true">${ic[i]}</svg><span class="q">${esc(front)}</span><span class="tag">${esc(tag)}</span></span>` +
        `<span class="fc back"><span class="k">${esc(t.sign)}</span><span>${esc(back)}</span></span></button>`).join('') + '</div>';
    return { cap: t.cap, cls: 'flipset', html };
  },
  'lat-cards'(l) {
    const ic = {
      boy: `<circle cx="20" cy="13" r="7" fill="${C.mint}" stroke="${C.teal2}" stroke-width="2"/><path d="M8 34c0-8 5-12 12-12s12 4 12 12" fill="none" stroke="${C.teal2}" stroke-width="2"/>`,
      kin: `<circle cx="13" cy="12" r="5" fill="${C.mint}" stroke="${C.teal2}" stroke-width="2"/><circle cx="27" cy="12" r="5" fill="${C.mint}" stroke="${C.teal2}" stroke-width="2"/><path d="M6 32c0-7 4-11 7-11s7 4 7 11M20 32c0-7 4-11 7-11s7 4 7 11" fill="none" stroke="${C.teal2}" stroke-width="2"/>`,
      form: `<rect x="9" y="6" width="22" height="28" rx="4" fill="#fff" stroke="${C.teal2}" stroke-width="2"/><path d="M14 14h12M14 20h12M14 26h7" stroke="${C.teal2}" stroke-width="2" stroke-linecap="round"/>`,
    };
    const t = l === 'bn'
      ? { h: 'সত্যি, না ভুল ধারণা?', sub: 'কার্ডে চাপ দিলে উল্টে যাবে।', sign: 'ভুল ধারণা',
          c: [['boy', 'বাড়ি ফিরলে আর সংক্রমণের ভয় নেই', 'সত্যি?', 'ট্রান্সপ্লান্টের পর সংক্রমণের ঝুঁকি বেশি থাকে। জ্বর হলে এখনই হাসপাতালে যান।'],
            ['form', 'চামড়া শুকনো বা চোখ কিরকির করলে পরের ভিজিটে বললেই হবে', 'সত্যি?', 'দাতার কোষের ট্রান্সপ্লান্টের পর নতুন উপসর্গ হলে তাড়াতাড়ি টিমকে জানান। পরের চেকআপের জন্য অপেক্ষা করবেন না।'],
            ['kin', 'পরিবারের কিছু করার নেই', 'সত্যি?', 'ট্রান্সপ্লান্ট পরিবারের কাছ থেকে অনেক কিছু চায়। রোগীর কী সাহায্য লাগবে, টিমকে জিজ্ঞেস করুন। চাইলে টেলি-মানসেও কথা বলা যায়: 14416।']],
          cap: 'জ্বর, থামছে না এমন রক্ত, অকারণে মাড়ি থেকে রক্ত পড়া, হাঁপ ধরা বা বুকে ব্যথা হলে এখনই হাসপাতালে যান।' }
      : { h: 'True, or a myth?', sub: 'Tap a card to turn it over.', sign: 'A myth',
          c: [['boy', 'Once I am home, there is no more risk of infection', 'True?', 'The risk of infection is higher after a transplant. With a fever, go to a hospital now.'],
            ['form', 'Dry skin or gritty eyes can wait for the next visit', 'True?', 'After a donor transplant, tell the team about new symptoms early. Do not wait for the next check-up.'],
            ['kin', 'There is nothing the family can do', 'True?', 'A transplant asks a lot of a family. Ask the team what help the patient will need. Tele-MANAS on 14416 can also listen.']],
          cap: 'A fever, bleeding that does not stop, gums that bleed for no reason, breathlessness or chest pain needs a hospital now.' };
    const html = `<p class="try-h">${esc(t.h)}</p><p class="try-sub">${esc(t.sub)}</p><div class="flips">` +
      t.c.map(([i, front, tag, back]) => `<button type="button" class="flip" aria-pressed="false">` +
        `<span class="fc front"><svg viewBox="0 0 40 40" aria-hidden="true">${ic[i]}</svg><span class="q">${esc(front)}</span><span class="tag">${esc(tag)}</span></span>` +
        `<span class="fc back"><span class="k">${esc(t.sign)}</span><span>${esc(back)}</span></span></button>`).join('') + '</div>';
    return { cap: t.cap, cls: 'flipset', html };
  },
  'lth-cards'(l) {
    const ic = {
      boy: `<circle cx="20" cy="13" r="7" fill="${C.mint}" stroke="${C.teal2}" stroke-width="2"/><path d="M8 34c0-8 5-12 12-12s12 4 12 12" fill="none" stroke="${C.teal2}" stroke-width="2"/>`,
      kin: `<circle cx="13" cy="12" r="5" fill="${C.mint}" stroke="${C.teal2}" stroke-width="2"/><circle cx="27" cy="12" r="5" fill="${C.mint}" stroke="${C.teal2}" stroke-width="2"/><path d="M6 32c0-7 4-11 7-11s7 4 7 11M20 32c0-7 4-11 7-11s7 4 7 11" fill="none" stroke="${C.teal2}" stroke-width="2"/>`,
      form: `<rect x="9" y="6" width="22" height="28" rx="4" fill="#fff" stroke="${C.teal2}" stroke-width="2"/><path d="M14 14h12M14 20h12M14 26h7" stroke="${C.teal2}" stroke-width="2" stroke-linecap="round"/>`,
    };
    const t = l === 'bn'
      ? { h: 'সত্যি, না ভুল ধারণা?', sub: 'কার্ডে চাপ দিলে উল্টে যাবে।', sign: 'ভুল ধারণা',
          c: [['boy', 'ভালো লাগছে, তাই আজ ওষুধটা বাদ দিলেও চলবে', 'সত্যি?', 'আয়রনের ওষুধ বা রক্ত নেওয়া নিজে থেকে বাদ দেবেন না। ভারী লাগলে টিমকে বলুন।'],
            ['form', 'বড়দের টিমে গেলে সব নতুন করে শুরু', 'সত্যি?', 'সময় আসার আগেই ডাক্তারকে জিজ্ঞেস করুন, বদলটা কীভাবে হবে আর আগে দেখা করা যায় কি না।'],
            ['kin', 'ক্লান্ত লাগার কথা বলা মানে দুর্বলতা', 'সত্যি?', 'সারা জীবনের চিকিৎসায় ক্লান্ত লাগতে পারে। টিমকে বললে সাহায্য মেলে। চাইলে টেলি-মানসেও কথা বলা যায়: 14416।']],
          cap: 'জ্বর, বিশ্রামেও শ্বাসকষ্ট, বুকে ব্যথা বা ধড়ফড় থামছে না হলে এখনই হাসপাতালে যান।' }
      : { h: 'True, or a myth?', sub: 'Tap a card to turn it over.', sign: 'A myth',
          c: [['boy', 'I feel fine, so I can skip the medicine today', 'True?', 'Never stop the iron medicine or skip a transfusion on your own. If it feels too heavy, tell the team.'],
            ['form', 'Moving to the adult team means starting from nothing', 'True?', 'Ask your doctor before the time comes how the move will work, and whether you can meet the team first.'],
            ['kin', 'Saying I am tired of it all is a weakness', 'True?', 'Lifelong treatment can wear anyone down. Telling the team brings support. Tele-MANAS on 14416 can also listen.']],
          cap: 'A fever, breathlessness at rest, chest pain or a racing heartbeat that will not settle needs a hospital now.' };
    const html = `<p class="try-h">${esc(t.h)}</p><p class="try-sub">${esc(t.sub)}</p><div class="flips">` +
      t.c.map(([i, front, tag, back]) => `<button type="button" class="flip" aria-pressed="false">` +
        `<span class="fc front"><svg viewBox="0 0 40 40" aria-hidden="true">${ic[i]}</svg><span class="q">${esc(front)}</span><span class="tag">${esc(tag)}</span></span>` +
        `<span class="fc back"><span class="k">${esc(t.sign)}</span><span>${esc(back)}</span></span></button>`).join('') + '</div>';
    return { cap: t.cap, cls: 'flipset', html };
  },
  'lit-cards'(l) {
    const ic = {
      boy: `<circle cx="20" cy="13" r="7" fill="${C.mint}" stroke="${C.teal2}" stroke-width="2"/><path d="M8 34c0-8 5-12 12-12s12 4 12 12" fill="none" stroke="${C.teal2}" stroke-width="2"/>`,
      kin: `<circle cx="13" cy="12" r="5" fill="${C.mint}" stroke="${C.teal2}" stroke-width="2"/><circle cx="27" cy="12" r="5" fill="${C.mint}" stroke="${C.teal2}" stroke-width="2"/><path d="M6 32c0-7 4-11 7-11s7 4 7 11M20 32c0-7 4-11 7-11s7 4 7 11" fill="none" stroke="${C.teal2}" stroke-width="2"/>`,
      form: `<rect x="9" y="6" width="22" height="28" rx="4" fill="#fff" stroke="${C.teal2}" stroke-width="2"/><path d="M14 14h12M14 20h12M14 26h7" stroke="${C.teal2}" stroke-width="2" stroke-linecap="round"/>`,
    };
    const t = l === 'bn'
      ? { h: 'সত্যি, না ভুল ধারণা?', sub: 'কার্ডে চাপ দিলে উল্টে যাবে।', sign: 'ভুল ধারণা',
          c: [['boy', 'আইটিপি হলে বাচ্চার সব খেলা বন্ধ', 'সত্যি?', 'কোন খেলা নিরাপদ, ডাক্তারকে জিজ্ঞেস করুন। গায়ে গায়ে লাগা খেলা এড়ানোই ভালো। নিজে ঠিক করে সব বন্ধ করবেন না।'],
            ['form', 'দোকানের যেকোনো ব্যথার ওষুধ চলবে', 'সত্যি?', 'কিছু ব্যথার ওষুধ রক্তপাত বাড়াতে পারে। কোনোটা খাওয়ার আগে ডাক্তারকে জিজ্ঞেস করুন।'],
            ['kin', 'প্রতিটা রিপোর্ট নিয়ে চিন্তা করা মানে দুর্বলতা', 'সত্যি?', 'দীর্ঘ অসুখে দুশ্চিন্তা হওয়া স্বাভাবিক। ডাক্তারকে বললে সাহায্য মিলতে পারে। চাইলে টেলি-মানসেও কথা বলা যায়: 14416।']],
          cap: 'রক্ত পড়া না থামলে, অকারণে মাড়ি থেকে রক্ত পড়লে, বমি বা পায়খানায় রক্ত হলে, নতুন কালশিটে বা রক্ত পড়ার সঙ্গে জ্বর বা খুব ক্লান্তি থাকলে, হঠাৎ খুব মাথাব্যথা হলে, বা মাথায় যেকোনো চোট লাগলে এখনই হাসপাতালে যান।' }
      : { h: 'True, or a myth?', sub: 'Tap a card to turn it over.', sign: 'A myth',
          c: [['boy', 'With ITP a child must stop all play', 'True?', 'Ask the doctor which activities are safe. Contact sports are best avoided. Do not decide on your own to stop all play.'],
            ['form', 'Any painkiller from the shop is fine', 'True?', 'Some painkillers can make bleeding worse. Ask your doctor before taking any.'],
            ['kin', 'Worrying about every report means I am weak', 'True?', 'Worry is common in a long illness. Telling the doctor can bring support. Tele-MANAS on 14416 can also listen.']],
          cap: 'Bleeding that will not stop, gums that bleed for no reason, blood in vomit or stool, new bruises or bleeding with a fever or great tiredness, a sudden severe headache, or any knock to the head needs a hospital now.' };
    const html = `<p class="try-h">${esc(t.h)}</p><p class="try-sub">${esc(t.sub)}</p><div class="flips">` +
      t.c.map(([i, front, tag, back]) => `<button type="button" class="flip" aria-pressed="false">` +
        `<span class="fc front"><svg viewBox="0 0 40 40" aria-hidden="true">${ic[i]}</svg><span class="q">${esc(front)}</span><span class="tag">${esc(tag)}</span></span>` +
        `<span class="fc back"><span class="k">${esc(t.sign)}</span><span>${esc(back)}</span></span></button>`).join('') + '</div>';
    return { cap: t.cap, cls: 'flipset', html };
  },
  'lco-cards'(l) {
    const ic = {
      boy: `<circle cx="20" cy="13" r="7" fill="${C.mint}" stroke="${C.teal2}" stroke-width="2"/><path d="M8 34c0-8 5-12 12-12s12 4 12 12" fill="none" stroke="${C.teal2}" stroke-width="2"/>`,
      kin: `<circle cx="13" cy="12" r="5" fill="${C.mint}" stroke="${C.teal2}" stroke-width="2"/><circle cx="27" cy="12" r="5" fill="${C.mint}" stroke="${C.teal2}" stroke-width="2"/><path d="M6 32c0-7 4-11 7-11s7 4 7 11M20 32c0-7 4-11 7-11s7 4 7 11" fill="none" stroke="${C.teal2}" stroke-width="2"/>`,
      form: `<rect x="9" y="6" width="22" height="28" rx="4" fill="#fff" stroke="${C.teal2}" stroke-width="2"/><path d="M14 14h12M14 20h12M14 26h7" stroke="${C.teal2}" stroke-width="2" stroke-linecap="round"/>`,
    };
    const t = l === 'bn'
      ? { h: 'সত্যি, না ভুল ধারণা?', sub: 'কার্ডে চাপ দিলে উল্টে যাবে।', sign: 'ভুল ধারণা',
          c: [['boy', 'ক্যান্সারের রোগীকে আলাদা থালা-গ্লাসে খেতে দিতে হয়', 'সত্যি?', 'সাধারণভাবে ক্যান্সার ছোঁয়াচে রোগ নয়, তাই সাধারণ কাছাকাছি থাকায় তা ছড়ায় না। চিকিৎসার জন্য আলাদা কিছু, যেমন অতিথি নিয়ে, থাকলে টিমকে জিজ্ঞেস করুন।'],
            ['form', 'বন্ধুরা দূরে সরেছে, মানে আমারই কোনো দোষ', 'সত্যি?', 'অনেকে ভালো চান, কিন্তু কী বলবেন জানেন না। ক্যান্সার হওয়া আপনার দোষ নয়।'],
            ['kin', 'কষ্টটা একা সামলাতে হবে', 'সত্যি?', 'কাছের বন্ধু, পরিবার, কাউন্সেলর বা সাপোর্ট গ্রুপের সঙ্গে কথা বলা যায়। চাইলে টেলি-মানসেও: 14416।']],
          cap: 'জ্বর, থামছে না এমন রক্ত, অকারণে মাড়ি থেকে রক্ত পড়া, বিশ্রামেও শ্বাসকষ্ট, বুকে ব্যথা বা অজ্ঞান হয়ে গেলে এখনই হাসপাতালে যান।' }
      : { h: 'True, or a myth?', sub: 'Tap a card to turn it over.', sign: 'A myth',
          c: [['boy', 'A person with cancer needs a separate plate and cup', 'True?', 'In general, cancer is not a contagious disease, so everyday closeness does not spread it. Ask the team about anything particular to the treatment, such as visitors.'],
            ['form', 'My friends stayed away, so it must be my fault', 'True?', 'Many people mean well but do not know what to say. Having cancer is not your fault.'],
            ['kin', 'I have to carry this alone', 'True?', 'You can talk to a close friend, family, a counsellor or a support group. Tele-MANAS on 14416 can also listen.']],
          cap: 'A fever, bleeding that will not stop, gums that bleed for no reason, breathlessness at rest, chest pain or fainting needs a hospital now.' };
    const html = `<p class="try-h">${esc(t.h)}</p><p class="try-sub">${esc(t.sub)}</p><div class="flips">` +
      t.c.map(([i, front, tag, back]) => `<button type="button" class="flip" aria-pressed="false">` +
        `<span class="fc front"><svg viewBox="0 0 40 40" aria-hidden="true">${ic[i]}</svg><span class="q">${esc(front)}</span><span class="tag">${esc(tag)}</span></span>` +
        `<span class="fc back"><span class="k">${esc(t.sign)}</span><span>${esc(back)}</span></span></button>`).join('') + '</div>';
    return { cap: t.cap, cls: 'flipset', html };
  },
  'fnp-cards'(l) {
    const ic = {
      boy: `<circle cx="20" cy="13" r="7" fill="${C.mint}" stroke="${C.teal2}" stroke-width="2"/><path d="M8 34c0-8 5-12 12-12s12 4 12 12" fill="none" stroke="${C.teal2}" stroke-width="2"/>`,
      kin: `<circle cx="13" cy="12" r="5" fill="${C.mint}" stroke="${C.teal2}" stroke-width="2"/><circle cx="27" cy="12" r="5" fill="${C.mint}" stroke="${C.teal2}" stroke-width="2"/><path d="M6 32c0-7 4-11 7-11s7 4 7 11M20 32c0-7 4-11 7-11s7 4 7 11" fill="none" stroke="${C.teal2}" stroke-width="2"/>`,
      form: `<rect x="9" y="6" width="22" height="28" rx="4" fill="#fff" stroke="${C.teal2}" stroke-width="2"/><path d="M14 14h12M14 20h12M14 26h7" stroke="${C.teal2}" stroke-width="2" stroke-linecap="round"/>`,
    };
    const t = l === 'bn'
      ? { h: 'সত্যি, না ভুল ধারণা?', sub: 'কার্ডে চাপ দিলে উল্টে যাবে।', sign: 'ভুল ধারণা',
          c: [['boy', 'নবজাতকের গায়ে লাল ফুটকি মানে সামান্য র‍্যাশ', 'সত্যি?', 'নবজাতকের গায়ে ছোট লাল ফুটকি প্লেটলেট কমার লক্ষণ হতে পারে। সঙ্গে সঙ্গে ডাক্তারকে জানান।'],
            ['form', 'গর্ভাবস্থায় প্লেটলেট কম মানেই এফএনএআইটি', 'সত্যি?', 'গর্ভাবস্থায় প্লেটলেট একটু কমে যাওয়া সাধারণ, আর সাধারণত সমস্যা হয় না। কোনটা হয়েছে, ডাক্তার খুঁজে বের করেন।'],
            ['kin', 'প্রথম বাচ্চার প্লেটলেট কম ছিল, পরেরবার কিছু করার নেই', 'সত্যি?', 'বিশেষজ্ঞ টিম পরের গর্ভাবস্থার যত্নের পরিকল্পনা করতে পারে। আগের বাচ্চার কথা ডাক্তারকে আগেই বলুন।']],
          cap: 'বাচ্চা কম নড়লে, বা নবজাতকের রক্ত পড়লে, ঝিমুনি আর দুধ না খেলে এখনই হাসপাতালে যান।' }
      : { h: 'True, or a myth?', sub: 'Tap a card to turn it over.', sign: 'A myth',
          c: [['boy', 'Red spots on a newborn are just a rash', 'True?', 'Tiny red spots on a newborn can be a sign of low platelets. Tell the doctor straight away.'],
            ['form', 'Low platelets in pregnancy always mean FNAIT', 'True?', 'Slightly low platelets are common in pregnancy and usually cause no problems. The doctor finds out which it is.'],
            ['kin', 'My first baby had low platelets, so nothing can be done next time', 'True?', 'A specialist team can plan the care for the next pregnancy. Tell your doctor about the earlier baby early.']],
          cap: 'A baby moving less, or a newborn who is bleeding, sleepy and not feeding, needs a hospital now.' };
    const html = `<p class="try-h">${esc(t.h)}</p><p class="try-sub">${esc(t.sub)}</p><div class="flips">` +
      t.c.map(([i, front, tag, back]) => `<button type="button" class="flip" aria-pressed="false">` +
        `<span class="fc front"><svg viewBox="0 0 40 40" aria-hidden="true">${ic[i]}</svg><span class="q">${esc(front)}</span><span class="tag">${esc(tag)}</span></span>` +
        `<span class="fc back"><span class="k">${esc(t.sign)}</span><span>${esc(back)}</span></span></button>`).join('') + '</div>';
    return { cap: t.cap, cls: 'flipset', html };
  },
  'ftw-cards'(l) {
    const ic = {
      boy: `<circle cx="20" cy="13" r="7" fill="${C.mint}" stroke="${C.teal2}" stroke-width="2"/><path d="M8 34c0-8 5-12 12-12s12 4 12 12" fill="none" stroke="${C.teal2}" stroke-width="2"/>`,
      kin: `<circle cx="13" cy="12" r="5" fill="${C.mint}" stroke="${C.teal2}" stroke-width="2"/><circle cx="27" cy="12" r="5" fill="${C.mint}" stroke="${C.teal2}" stroke-width="2"/><path d="M6 32c0-7 4-11 7-11s7 4 7 11M20 32c0-7 4-11 7-11s7 4 7 11" fill="none" stroke="${C.teal2}" stroke-width="2"/>`,
      form: `<rect x="9" y="6" width="22" height="28" rx="4" fill="#fff" stroke="${C.teal2}" stroke-width="2"/><path d="M14 14h12M14 20h12M14 26h7" stroke="${C.teal2}" stroke-width="2" stroke-linecap="round"/>`,
    };
    const t = l === 'bn'
      ? { h: 'সত্যি, না ভুল ধারণা?', sub: 'কার্ডে চাপ দিলে উল্টে যাবে।', sign: 'ভুল ধারণা',
          c: [['form', 'ব্লাড গ্রুপ নেগেটিভ মানেই বাচ্চার অসুখ হবে', 'সত্যি?', 'সব সময় নয়। ঝুঁকি মূলত তখনই, যখন বাচ্চা ডি পজিটিভ হয় আর অ্যান্টিবডি তৈরি হয়ে থাকে। ইনজেকশন অ্যান্টিবডি তৈরি হওয়া আটকাতে সাহায্য করে।'],
            ['boy', 'জন্মের আগে বাচ্চার জন্য কিছুই করার নেই', 'সত্যি?', 'বিশেষজ্ঞ কেন্দ্রে নাড়ির মধ্য দিয়ে বাচ্চাকে রক্ত দেওয়া যায়, বা টিম আগে জন্ম করানোর পরামর্শ দিতে পারে।'],
            ['kin', 'অ্যান্টিবডি হয়ে গেলেও ইনজেকশনে ঠিক হয়ে যায়', 'সত্যি?', 'অ্যান্টিবডি একবার তৈরি হয়ে গেলে ইনজেকশন আর কাজ করে না। এটা তৈরি হওয়া আটকাতে দেওয়া হয়, যে গর্ভাবস্থায় দেওয়া হয় তার জন্য। কবে লাগবে, ডাক্তারকে জিজ্ঞেস করুন।']],
          cap: 'বাচ্চা কম নড়লে, বা গর্ভাবস্থায় যোনি থেকে রক্ত পড়লে এখনই হাসপাতালে যান।' }
      : { h: 'True, or a myth?', sub: 'Tap a card to turn it over.', sign: 'A myth',
          c: [['form', 'A negative blood group means the baby will be ill', 'True?', 'Not always. The risk is mainly if the baby is D positive and antibodies have formed. The injection helps stop antibodies forming.'],
            ['boy', 'Nothing can be done for the baby before birth', 'True?', 'A specialist centre can give blood through the umbilical cord, or the team may advise an earlier birth.'],
            ['kin', 'The injection fixes antibodies that have already formed', 'True?', 'Once antibodies have formed, the injection does not help. It is given to stop them forming, in the pregnancy it is given for. Ask your doctor when you need it.']],
          cap: 'A baby moving less, or bleeding from the vagina in pregnancy, needs a hospital now.' };
    const html = `<p class="try-h">${esc(t.h)}</p><p class="try-sub">${esc(t.sub)}</p><div class="flips">` +
      t.c.map(([i, front, tag, back]) => `<button type="button" class="flip" aria-pressed="false">` +
        `<span class="fc front"><svg viewBox="0 0 40 40" aria-hidden="true">${ic[i]}</svg><span class="q">${esc(front)}</span><span class="tag">${esc(tag)}</span></span>` +
        `<span class="fc back"><span class="k">${esc(t.sign)}</span><span>${esc(back)}</span></span></button>`).join('') + '</div>';
    return { cap: t.cap, cls: 'flipset', html };
  },
  'lbp-cards'(l) {
    const ic = {
      boy: `<circle cx="20" cy="13" r="7" fill="${C.mint}" stroke="${C.teal2}" stroke-width="2"/><path d="M8 34c0-8 5-12 12-12s12 4 12 12" fill="none" stroke="${C.teal2}" stroke-width="2"/>`,
      kin: `<circle cx="13" cy="12" r="5" fill="${C.mint}" stroke="${C.teal2}" stroke-width="2"/><circle cx="27" cy="12" r="5" fill="${C.mint}" stroke="${C.teal2}" stroke-width="2"/><path d="M6 32c0-7 4-11 7-11s7 4 7 11M20 32c0-7 4-11 7-11s7 4 7 11" fill="none" stroke="${C.teal2}" stroke-width="2"/>`,
      form: `<rect x="9" y="6" width="22" height="28" rx="4" fill="#fff" stroke="${C.teal2}" stroke-width="2"/><path d="M14 14h12M14 20h12M14 26h7" stroke="${C.teal2}" stroke-width="2" stroke-linecap="round"/>`,
    };
    const t = l === 'bn'
      ? { h: 'সত্যি, না ভুল ধারণা?', sub: 'কার্ডে চাপ দিলে উল্টে যাবে।', sign: 'ভুল ধারণা',
          c: [["form", "কোমরে ব্যথা হলে বেশ কয়েকদিন বিছানায় শুয়ে থাকাই ভালো", "সত্যি?", "না। যতটা পারেন চলাফেরা করুন। অনেকক্ষণ বিছানায় থাকা কাজে দেয় না।"], ["boy", "বয়স হলে রাতের ব্যথা স্বাভাবিক", "সত্যি?", "বিশ্রামে না কমা রাতের ব্যথা ডাক্তারকে দেখানোর কারণ। এর অনেক কারণ থাকে, আর ডাক্তার খুঁজে বের করেন।"], ["kin", "দোকানের ব্যথার ওষুধ রোজ খেলে ক্ষতি নেই", "সত্যি?", "ওষুধ সবার জন্য নিরাপদ নয়। কোনটা ঠিক, ফার্মাসিস্ট বা ডাক্তারকে জিজ্ঞেস করুন।"]],
          cap: "দুই পায়েই দুর্বলতা বা অসাড়তা, বা মল-মূত্র আটকাতে না পারলে এখনই হাসপাতালে যান।" }
      : { h: 'True, or a myth?', sub: 'Tap a card to turn it over.', sign: 'A myth',
          c: [["form", "Best to stay in bed for days with back pain", "True?", "No. Stay as active as you can. Long bed rest does not help."], ["boy", "Night pain is normal as you get older", "True?", "Night pain that rest does not ease is a reason to see a doctor. It has many causes, and the doctor finds out which one."], ["kin", "A chemist painkiller every day does no harm", "True?", "Painkillers are not safe for everyone. Ask a pharmacist or your doctor which one suits you."]],
          cap: "Weakness or numbness in both legs, or not being able to control urine or stool, needs a hospital now." };
    const html = `<p class="try-h">${esc(t.h)}</p><p class="try-sub">${esc(t.sub)}</p><div class="flips">` +
      t.c.map(([i, front, tag, back]) => `<button type="button" class="flip" aria-pressed="false">` +
        `<span class="fc front"><svg viewBox="0 0 40 40" aria-hidden="true">${ic[i]}</svg><span class="q">${esc(front)}</span><span class="tag">${esc(tag)}</span></span>` +
        `<span class="fc back"><span class="k">${esc(t.sign)}</span><span>${esc(back)}</span></span></button>`).join('') + '</div>';
    return { cap: t.cap, cls: 'flipset', html };
  },
  'lba-cards'(l) {
    const ic = {
      boy: `<circle cx="20" cy="13" r="7" fill="${C.mint}" stroke="${C.teal2}" stroke-width="2"/><path d="M8 34c0-8 5-12 12-12s12 4 12 12" fill="none" stroke="${C.teal2}" stroke-width="2"/>`,
      kin: `<circle cx="13" cy="12" r="5" fill="${C.mint}" stroke="${C.teal2}" stroke-width="2"/><circle cx="27" cy="12" r="5" fill="${C.mint}" stroke="${C.teal2}" stroke-width="2"/><path d="M6 32c0-7 4-11 7-11s7 4 7 11M20 32c0-7 4-11 7-11s7 4 7 11" fill="none" stroke="${C.teal2}" stroke-width="2"/>`,
      form: `<rect x="9" y="6" width="22" height="28" rx="4" fill="#fff" stroke="${C.teal2}" stroke-width="2"/><path d="M14 14h12M14 20h12M14 26h7" stroke="${C.teal2}" stroke-width="2" stroke-linecap="round"/>`,
    };
    const t = l === 'bn'
      ? { h: 'সত্যি, না ভুল ধারণা?', sub: 'কার্ডে চাপ দিলে উল্টে যাবে।', sign: 'ভুল ধারণা',
          c: [["form", "পা ফোলা মানে শুধু শরীরে জল, টনিকেই হবে", "সত্যি?", "পা ফোলার অনেক কারণ আছে, কিডনি আর হৃদয়ও তার মধ্যে। ডাক্তার পরীক্ষা করে কারণ খোঁজেন।"], ["boy", "বয়স হলে ক্লান্ত লাগাই স্বাভাবিক", "সত্যি?", "ঘুমিয়েও না কমা ক্লান্তি অ্যানিমিয়ার লক্ষণ হতে পারে। পরীক্ষা লাগবে কি না, ডাক্তারকে জিজ্ঞেস করুন।"], ["kin", "অ্যানিমিয়া মানেই আয়রনের অভাব", "সত্যি?", "আয়রন বা ভিটামিন বি১২-এর অভাব সাধারণ কারণ, কিন্তু একমাত্র নয়। কোনটা, ডাক্তার খুঁজে বের করেন।"]],
          cap: "হঠাৎ হাঁপানি, বুকে ব্যথা, বিভ্রান্তি, বা পায়ে দুর্বলতা এলে এখনই হাসপাতালে যান।" }
      : { h: 'True, or a myth?', sub: 'Tap a card to turn it over.', sign: 'A myth',
          c: [["form", "Swollen feet are only water, and a tonic will fix it", "True?", "Swollen feet have many causes, including the kidneys and the heart. The doctor tests to find out which."], ["boy", "Being tired is normal at my age", "True?", "Tiredness that sleep does not fix can be a sign of anaemia. Ask your doctor whether a test is needed."], ["kin", "Anaemia always means low iron", "True?", "A lack of iron or vitamin B12 is a common cause, but not the only one. The doctor finds out which."]],
          cap: "Sudden breathlessness, chest pain, confusion, or weakness of the legs needs a hospital now." };
    const html = `<p class="try-h">${esc(t.h)}</p><p class="try-sub">${esc(t.sub)}</p><div class="flips">` +
      t.c.map(([i, front, tag, back]) => `<button type="button" class="flip" aria-pressed="false">` +
        `<span class="fc front"><svg viewBox="0 0 40 40" aria-hidden="true">${ic[i]}</svg><span class="q">${esc(front)}</span><span class="tag">${esc(tag)}</span></span>` +
        `<span class="fc back"><span class="k">${esc(t.sign)}</span><span>${esc(back)}</span></span></button>`).join('') + '</div>';
    return { cap: t.cap, cls: 'flipset', html };
  },
  'lbb-cards'(l) {
    const ic = {
      boy: `<circle cx="20" cy="13" r="7" fill="${C.mint}" stroke="${C.teal2}" stroke-width="2"/><path d="M8 34c0-8 5-12 12-12s12 4 12 12" fill="none" stroke="${C.teal2}" stroke-width="2"/>`,
      kin: `<circle cx="13" cy="12" r="5" fill="${C.mint}" stroke="${C.teal2}" stroke-width="2"/><circle cx="27" cy="12" r="5" fill="${C.mint}" stroke="${C.teal2}" stroke-width="2"/><path d="M6 32c0-7 4-11 7-11s7 4 7 11M20 32c0-7 4-11 7-11s7 4 7 11" fill="none" stroke="${C.teal2}" stroke-width="2"/>`,
      form: `<rect x="9" y="6" width="22" height="28" rx="4" fill="#fff" stroke="${C.teal2}" stroke-width="2"/><path d="M14 14h12M14 20h12M14 26h7" stroke="${C.teal2}" stroke-width="2" stroke-linecap="round"/>`,
    };
    const t = l === 'bn'
      ? { h: 'সত্যি, না ভুল ধারণা?', sub: 'কার্ডে চাপ দিলে উল্টে যাবে।', sign: 'ভুল ধারণা',
          c: [["form", "রাতের পিঠের ব্যথা মানে শুধু পুরনো তোশক", "সত্যি?", "রাতে ঘুম ভাঙানো ব্যথা, বিশেষ করে ক্লান্তির সঙ্গে, ডাক্তারকে দেখানো দরকার। এর অনেক কারণ থাকে।"], ["boy", "হাড় ভাঙতে বড় আঘাত লাগে", "সত্যি?", "দুর্বল হাড় হাঁচি, কাশি বা হালকা পড়ে যাওয়াতেও ভাঙতে পারে।"], ["kin", "মায়েলোমা শুধু হাড়ের অসুখ", "সত্যি?", "এটা ম্যারোর প্লাজমা কোষের রক্তের ক্যান্সার। হাড় ছাড়াও রক্তের কাউন্ট আর কিডনিতে প্রভাব পড়তে পারে।"]],
          cap: "হঠাৎ হাত বা পায়ের সাড় চলে গেলে, বা মল-মূত্র আটকাতে না পারলে এখনই হাসপাতালে যান।" }
      : { h: 'True, or a myth?', sub: 'Tap a card to turn it over.', sign: 'A myth',
          c: [["form", "Night back pain is just an old mattress", "True?", "Pain that wakes you at night, especially with tiredness, needs a doctor. It has many causes."], ["boy", "It takes a big blow to break a bone", "True?", "A weakened bone can break after a sneeze, a cough or a light fall."], ["kin", "Myeloma is only a bone disease", "True?", "It is a blood cancer of the plasma cells in the marrow. Besides the bones, it can affect the blood counts and the kidneys."]],
          cap: "Suddenly losing feeling in the arms or legs, or not being able to control urine or stool, needs a hospital now." };
    const html = `<p class="try-h">${esc(t.h)}</p><p class="try-sub">${esc(t.sub)}</p><div class="flips">` +
      t.c.map(([i, front, tag, back]) => `<button type="button" class="flip" aria-pressed="false">` +
        `<span class="fc front"><svg viewBox="0 0 40 40" aria-hidden="true">${ic[i]}</svg><span class="q">${esc(front)}</span><span class="tag">${esc(tag)}</span></span>` +
        `<span class="fc back"><span class="k">${esc(t.sign)}</span><span>${esc(back)}</span></span></button>`).join('') + '</div>';
    return { cap: t.cap, cls: 'flipset', html };
  },
  'ferritin-cards'(l) {
    const ic = {
      form: `<rect x="9" y="6" width="22" height="28" rx="4" fill="#fff" stroke="${C.teal2}" stroke-width="2"/><path d="M14 14h12M14 20h12M14 26h7" stroke="${C.teal2}" stroke-width="2" stroke-linecap="round"/>`,
      kin: `<circle cx="13" cy="12" r="5" fill="${C.mint}" stroke="${C.teal2}" stroke-width="2"/><circle cx="27" cy="12" r="5" fill="${C.mint}" stroke="${C.teal2}" stroke-width="2"/><path d="M6 32c0-7 4-11 7-11s7 4 7 11M20 32c0-7 4-11 7-11s7 4 7 11" fill="none" stroke="${C.teal2}" stroke-width="2"/>`,
      boy: `<circle cx="20" cy="13" r="7" fill="${C.mint}" stroke="${C.teal2}" stroke-width="2"/><path d="M8 34c0-8 5-12 12-12s12 4 12 12" fill="none" stroke="${C.teal2}" stroke-width="2"/>`,
    };
    const t = l === 'bn'
      ? { h: 'সত্যি, না ভুল ধারণা?', sub: 'কার্ডে চাপ দিলে উল্টে যাবে।', sign: 'ভুল ধারণা',
          c: [["form", "রিপোর্টে নরমাল মানে আয়রন ঠিক আছে", "সত্যি?", "নরমাল লেখা হয় ল্যাবের সীমা ধরে। ডাক্তারের ধরা সীমা আলাদা হতে পারে, তাই লক্ষণ মিলিয়ে পড়া হয়।"], ["kin", "দুজনের একই সংখ্যা মানে একই উত্তর", "সত্যি?", "সীমাটা সবার জন্য এক নয়। মাসিকে বেশি রক্তপাত বা অ্যানিমিয়াসহ গর্ভাবস্থায় তা বেশি হতে পারে।"], ["boy", "সংখ্যা দেখে নিজেই আয়রন শুরু করব", "সত্যি?", "আয়রন ট্যাবলেট ডাক্তার ঠিক করেন, কারণ খুঁজে দেখার পর। নিজে শুরু বা বন্ধ করবেন না।"]],
          cap: "বুকে ব্যথা, বিশ্রামেও হাঁপানি বা অজ্ঞান হয়ে গেলে এখনই হাসপাতালে যান।" }
      : { h: 'True, or a myth?', sub: 'Tap a card to turn it over.', sign: 'A myth',
          c: [["form", "Normal on the report means my iron is fine", "True?", "Normal is marked against the lab's range. The line doctors use can differ, so the result is read with your symptoms."], ["kin", "Same number, same answer for everyone", "True?", "The line is not the same for everyone. ASH sets it higher with heavy periods or pregnancy with anaemia."], ["boy", "I will start iron myself from the number", "True?", "Iron tablets are for your doctor to decide, after finding the reason. Do not start or stop them yourself."]],
          cap: "Chest pain, breathlessness at rest or fainting needs a hospital now." };
    const html = `<p class="try-h">${esc(t.h)}</p><p class="try-sub">${esc(t.sub)}</p><div class="flips">` +
      t.c.map(([i, front, tag, back]) => `<button type="button" class="flip" aria-pressed="false">` +
        `<span class="fc front"><svg viewBox="0 0 40 40" aria-hidden="true">${ic[i]}</svg><span class="q">${esc(front)}</span><span class="tag">${esc(tag)}</span></span>` +
        `<span class="fc back"><span class="k">${esc(t.sign)}</span><span>${esc(back)}</span></span></button>`).join('') + '</div>';
    return { cap: t.cap, cls: 'flipset', html };
  },
  // Anaemia from a long illness: three cards a family says at home; each turns over to what the sources say.
  'illness-cards'(l) {
    const ic = {
      plate: `<circle cx="20" cy="22" r="13" fill="#fff" stroke="${C.teal2}" stroke-width="2"/><circle cx="20" cy="22" r="6" fill="${C.mint}"/>`,
      iron: `<rect x="9" y="12" width="22" height="18" rx="5" fill="${C.amberBg}" stroke="${C.amber}" stroke-width="2"/><path d="M14 21h12" stroke="${C.amber}" stroke-width="2.5" stroke-linecap="round"/>`,
      med: `<rect x="11" y="10" width="18" height="24" rx="4" fill="#fff" stroke="${C.teal2}" stroke-width="2"/><path d="M20 17v10M15 22h10" stroke="${C.red}" stroke-width="2.5" stroke-linecap="round"/>`,
    };
    const t = l === 'bn'
      ? { h: 'সত্যি, না ভুল ধারণা?', sub: 'কার্ডে চাপ দিলে উল্টে যাবে।', sign: 'ভুল ধারণা',
          c: [['plate', 'ভালো খাই, তাই অ্যানিমিয়া হতে পারে না', 'সত্যি?', 'দীর্ঘ অসুখে শরীর আয়রন কাজে লাগাতে না-ও পারে। তাই ভালো খেয়েও হিমোগ্লোবিন কমতে পারে।'], ['iron', 'বেশি আয়রন খেলেই ঠিক হয়ে যাবে', 'সত্যি?', 'অভাব থাকলে আয়রন লাগে। সঙ্গে অসুখটারও চিকিৎসা লাগে। আয়রনের কথা ডাক্তার ঠিক করেন।'], ['med', 'ওষুধে হিমোগ্লোবিন কমলে ওষুধ বন্ধ করব', 'সত্যি?', 'নিজে থেকে কোনো ওষুধ বন্ধ করবেন না। ডাক্তারকে জানান, তিনি ঠিক করবেন।']],
          cap: 'বুকে ব্যথা, শ্বাসকষ্ট, অজ্ঞান হওয়া বা আলকাতরার মতো কালো পায়খানা হলে এখনই হাসপাতালে যান।' }
      : { h: 'True, or a myth?', sub: 'Tap a card to turn it over.', sign: 'A myth',
          c: [['plate', 'I eat well, so it cannot be anaemia', 'True?', 'A long illness can stop the body using its iron. Hemoglobin can fall even with good food.'], ['iron', 'More iron will surely fix it', 'True?', 'Iron can help if you are short of it. The illness needs treating too, and your doctor decides about iron.'], ['med', 'If a medicine lowers hemoglobin, I should stop it', 'True?', 'Never stop a medicine on your own. Tell your doctor, who decides what to do.']],
          cap: 'Chest pain, hard breathing, fainting, or black, tar-like stools need a hospital now.' };
    const html = `<p class="try-h">${esc(t.h)}</p><p class="try-sub">${esc(t.sub)}</p><div class="flips">` +
      t.c.map(([i, front, tag, back]) => `<button type="button" class="flip" aria-pressed="false">` +
        `<span class="fc front"><svg viewBox="0 0 40 40" aria-hidden="true">${ic[i]}</svg><span class="q">${esc(front)}</span><span class="tag">${esc(tag)}</span></span>` +
        `<span class="fc back"><span class="k">${esc(t.sign)}</span><span>${esc(back)}</span></span></button>`).join('') + '</div>';
    return { cap: t.cap, cls: 'flipset', html };
  },
  'mtx-cards'(l) {
    const ic = {
      boy: `<circle cx="20" cy="13" r="7" fill="${C.mint}" stroke="${C.teal2}" stroke-width="2"/><path d="M8 34c0-8 5-12 12-12s12 4 12 12" fill="none" stroke="${C.teal2}" stroke-width="2"/>`,
      kin: `<circle cx="13" cy="12" r="5" fill="${C.mint}" stroke="${C.teal2}" stroke-width="2"/><circle cx="27" cy="12" r="5" fill="${C.mint}" stroke="${C.teal2}" stroke-width="2"/><path d="M6 32c0-7 4-11 7-11s7 4 7 11M20 32c0-7 4-11 7-11s7 4 7 11" fill="none" stroke="${C.teal2}" stroke-width="2"/>`,
      form: `<rect x="9" y="6" width="22" height="28" rx="4" fill="#fff" stroke="${C.teal2}" stroke-width="2"/><path d="M14 14h12M14 20h12M14 26h7" stroke="${C.teal2}" stroke-width="2" stroke-linecap="round"/>`,
    };
    const t = l === 'bn'
      ? { h: 'সত্যি, না ভুল ধারণা?', sub: 'কার্ডে চাপ দিলে উল্টে যাবে।', sign: 'ভুল ধারণা',
          c: [["form", "ট্রান্সপ্লান্ট মানেই ডোনার লাগবে", "সত্যি?", "নিজের কোষের ট্রান্সপ্লান্টে ডোনার লাগে না। কোষ আপনার নিজের রক্ত থেকে নেওয়া হয়।"], ["kin", "ট্রান্সপ্লান্ট হলে মায়েলোমা আর ফিরবে না", "সত্যি?", "লক্ষ্য বাকি মায়েলোমা কোষ মারা। মায়েলোমা ফিরবে না, এমন কথা দেওয়া যায় না।"], ["boy", "ট্রান্সপ্লান্ট সবার জন্য", "সত্যি?", "না। বয়স, সাধারণ স্বাস্থ্য আর অন্য বিষয় দেখে ডাক্তার ঠিক করেন। না হলে অন্য চিকিৎসা আছে।"]],
          cap: 'ট্রান্সপ্লান্টের পর জ্বর, বুকে ব্যথা, হঠাৎ হাঁপানি, থামে না এমন রক্তপাত বা অকারণে মাড়ি থেকে রক্ত পড়া, এর কোনোটা হলে এখনই হাসপাতালে যান।' }
      : { h: 'True, or a myth?', sub: 'Tap a card to turn it over.', sign: 'A myth',
          c: [["form", "A transplant always needs a donor", "True?", "A transplant of your own cells needs no donor. The cells come from your own blood."], ["kin", "A transplant means the myeloma will not come back", "True?", "It aims to kill remaining myeloma cells. It cannot promise the myeloma will not return."], ["boy", "A transplant is for everyone", "True?", "No. Your doctor decides from your age, general health and other factors. If not, other treatment is used."]],
          cap: "After a transplant, fever, chest pain, sudden breathlessness, bleeding that does not stop or gums that bleed for no reason need a hospital now." };
    const html = `<p class="try-h">${esc(t.h)}</p><p class="try-sub">${esc(t.sub)}</p><div class="flips">` +
      t.c.map(([i, front, tag, back]) => `<button type="button" class="flip" aria-pressed="false">` +
        `<span class="fc front"><svg viewBox="0 0 40 40" aria-hidden="true">${ic[i]}</svg><span class="q">${esc(front)}</span><span class="tag">${esc(tag)}</span></span>` +
        `<span class="fc back"><span class="k">${esc(t.sign)}</span><span>${esc(back)}</span></span></button>`).join('') + '</div>';
    return { cap: t.cap, cls: 'flipset', html };
  },
  'mca-cards'(l) {
    const ic = {
      boy: `<circle cx="20" cy="13" r="7" fill="${C.mint}" stroke="${C.teal2}" stroke-width="2"/><path d="M8 34c0-8 5-12 12-12s12 4 12 12" fill="none" stroke="${C.teal2}" stroke-width="2"/>`,
      kin: `<circle cx="13" cy="12" r="5" fill="${C.mint}" stroke="${C.teal2}" stroke-width="2"/><circle cx="27" cy="12" r="5" fill="${C.mint}" stroke="${C.teal2}" stroke-width="2"/><path d="M6 32c0-7 4-11 7-11s7 4 7 11M20 32c0-7 4-11 7-11s7 4 7 11" fill="none" stroke="${C.teal2}" stroke-width="2"/>`,
      form: `<rect x="9" y="6" width="22" height="28" rx="4" fill="#fff" stroke="${C.teal2}" stroke-width="2"/><path d="M14 14h12M14 20h12M14 26h7" stroke="${C.teal2}" stroke-width="2" stroke-linecap="round"/>`,
    };
    const t = l === 'bn'
      ? { h: 'সত্যি, না ভুল ধারণা?', sub: 'কার্ডে চাপ দিলে উল্টে যাবে।', sign: 'ভুল ধারণা',
          c: [["boy", "বয়স হলে হঠাৎ সব গুলিয়ে যাওয়া স্বাভাবিক", "সত্যি?", "হঠাৎ গুলিয়ে যাওয়ার অনেক কারণ থাকতে পারে, রক্তে বেশি ক্যালসিয়াম তার একটা। এখনই হাসপাতালে নিয়ে যান।"], ["form", "রক্তে ক্যালসিয়াম বেশি মানে হাড় মজবুত", "সত্যি?", "মায়েলোমায় হাড় ক্ষয়ে ক্যালসিয়াম রক্তে চলে আসতে পারে। তাতে হাড় আরও দুর্বল হয়।"], ["kin", "মায়েলোমা কিডনির কোনো ক্ষতি করে না", "সত্যি?", "মায়েলোমার কোষের বানানো প্রোটিন আর বেশি ক্যালসিয়াম কিডনির ক্ষতি করতে পারে। ডাক্তার রক্ত আর প্রস্রাব পরীক্ষায় তা দেখেন।"]],
          cap: "হঠাৎ সব গুলিয়ে গেলে, প্রস্রাব খুব কমে গেলে, বা পায়ে দুর্বলতা এলে এখনই হাসপাতালে যান।" }
      : { h: 'True, or a myth?', sub: 'Tap a card to turn it over.', sign: 'A myth',
          c: [["boy", "Sudden confusion is normal at an older age", "True?", "Sudden confusion can have many causes, and high calcium in the blood is one. Go to a hospital now."], ["form", "High calcium in the blood means strong bones", "True?", "In myeloma, bone wears away and its calcium can enter the blood. The bone becomes weaker."], ["kin", "Myeloma does not affect the kidneys", "True?", "Protein made by myeloma cells and high calcium can both damage the kidneys. Blood and urine tests show it."]],
          cap: "Sudden confusion, very little urine, or sudden weakness of the legs needs a hospital now." };
    const html = `<p class="try-h">${esc(t.h)}</p><p class="try-sub">${esc(t.sub)}</p><div class="flips">` +
      t.c.map(([i, front, tag, back]) => `<button type="button" class="flip" aria-pressed="false">` +
        `<span class="fc front"><svg viewBox="0 0 40 40" aria-hidden="true">${ic[i]}</svg><span class="q">${esc(front)}</span><span class="tag">${esc(tag)}</span></span>` +
        `<span class="fc back"><span class="k">${esc(t.sign)}</span><span>${esc(back)}</span></span></button>`).join('') + '</div>';
    return { cap: t.cap, cls: 'flipset', html };
  },
  'lmy-cards'(l) {
    const ic = {
      boy: `<circle cx="20" cy="13" r="7" fill="${C.mint}" stroke="${C.teal2}" stroke-width="2"/><path d="M8 34c0-8 5-12 12-12s12 4 12 12" fill="none" stroke="${C.teal2}" stroke-width="2"/>`,
      kin: `<circle cx="13" cy="12" r="5" fill="${C.mint}" stroke="${C.teal2}" stroke-width="2"/><circle cx="27" cy="12" r="5" fill="${C.mint}" stroke="${C.teal2}" stroke-width="2"/><path d="M6 32c0-7 4-11 7-11s7 4 7 11M20 32c0-7 4-11 7-11s7 4 7 11" fill="none" stroke="${C.teal2}" stroke-width="2"/>`,
      form: `<rect x="9" y="6" width="22" height="28" rx="4" fill="#fff" stroke="${C.teal2}" stroke-width="2"/><path d="M14 14h12M14 20h12M14 26h7" stroke="${C.teal2}" stroke-width="2" stroke-linecap="round"/>`,
    };
    const t = l === 'bn'
      ? { h: 'সত্যি, না ভুল ধারণা?', sub: 'কার্ডে চাপ দিলে উল্টে যাবে।', sign: 'ভুল ধারণা',
          c: [["form", "মায়েলোমা ধরা পড়া মানে ডাক্তারের কাছে সব চেপে রাখা", "সত্যি?", "দলকে বলুন আপনি কেমন বোধ করছেন, শারীরিক আর মনের কথাও। তারা পার্শ্বপ্রতিক্রিয়া সামলাতে সাহায্য করে।"], ["boy", "ফিরে এলে আর কিছু করার থাকে না", "সত্যি?", "মায়েলোমা ফিরে আসতে পারে, আর সাধারণত আবার চিকিৎসা দেওয়া যায়। চেক-আপ ওই বদল ধরতে সাহায্য করে।"], ["kin", "ভয় পেলে একা সামলাতে হয়", "সত্যি?", "ভয় স্বাভাবিক। দল, পরিবার আর টেলি-মানস (14416) সাহায্য করতে পারে।"]],
          cap: "চিকিৎসা চলার সময় যেকোনো জ্বর, অন্য সময় কাঁপুনি দিয়ে খুব জ্বর, হঠাৎ গুলিয়ে যাওয়া, বা পায়ে সাড় চলে গেলে এখনই হাসপাতালে যান। পুরো তালিকা নিচে আছে।" }
      : { h: 'True, or a myth?', sub: 'Tap a card to turn it over.', sign: 'A myth',
          c: [["form", "With myeloma you should hide how you feel from the team", "True?", "Tell the team how you feel, in body and in mind. They help you manage side effects."], ["boy", "If it comes back, nothing more can be done", "True?", "Myeloma can come back, and treatment can usually be offered again. Check-ups help catch a change."], ["kin", "Being afraid means you must cope alone", "True?", "Fear is normal. Your team, your family and Tele-MANAS (14416) can help."]],
          cap: "Any fever during treatment, a high fever with shivering at any time, sudden confusion, or sudden loss of feeling in the legs needs a hospital now. See the full list below." };
    const html = `<p class="try-h">${esc(t.h)}</p><p class="try-sub">${esc(t.sub)}</p><div class="flips">` +
      t.c.map(([i, front, tag, back]) => `<button type="button" class="flip" aria-pressed="false">` +
        `<span class="fc front"><svg viewBox="0 0 40 40" aria-hidden="true">${ic[i]}</svg><span class="q">${esc(front)}</span><span class="tag">${esc(tag)}</span></span>` +
        `<span class="fc back"><span class="k">${esc(t.sign)}</span><span>${esc(back)}</span></span></button>`).join('') + '</div>';
    return { cap: t.cap, cls: 'flipset', html };
  },
  'sgl-cards'(l) {
    const ic = {
      boy: `<circle cx="20" cy="13" r="7" fill="${C.mint}" stroke="${C.teal2}" stroke-width="2"/><path d="M8 34c0-8 5-12 12-12s12 4 12 12" fill="none" stroke="${C.teal2}" stroke-width="2"/>`,
      kin: `<circle cx="13" cy="12" r="5" fill="${C.mint}" stroke="${C.teal2}" stroke-width="2"/><circle cx="27" cy="12" r="5" fill="${C.mint}" stroke="${C.teal2}" stroke-width="2"/><path d="M6 32c0-7 4-11 7-11s7 4 7 11M20 32c0-7 4-11 7-11s7 4 7 11" fill="none" stroke="${C.teal2}" stroke-width="2"/>`,
      form: `<rect x="9" y="6" width="22" height="28" rx="4" fill="#fff" stroke="${C.teal2}" stroke-width="2"/><path d="M14 14h12M14 20h12M14 26h7" stroke="${C.teal2}" stroke-width="2" stroke-linecap="round"/>`,
    };
    const t = l === 'bn'
      ? { h: 'সত্যি, না ভুল ধারণা?', sub: 'কার্ডে চাপ দিলে উল্টে যাবে।', sign: 'ভুল ধারণা',
          c: [["boy", "প্রতিটা ফোলা গ্রন্থি যক্ষ্মা", "সত্যি?", "যক্ষ্মা একটা কারণ। সংক্রমণ, লিম্ফোমা আর অন্য অসুখও একই রকম দেখাতে পারে, আর বায়োপসি দেখাতে পারে কোনটা।"], ["form", "ব্যথাহীন ফোলা ফেলে রাখা যায়", "সত্যি?", "ব্যথাহীন ফোলা লিম্ফোমার সবচেয়ে সাধারণ লক্ষণ। এক সপ্তাহে না কমলে ডাক্তার দেখান।"], ["kin", "অ্যান্টিবায়োটিকে সব ফোলা গ্রন্থি সারে", "সত্যি?", "ভাইরাসের সংক্রমণে অ্যান্টিবায়োটিক কাজ করে না। কারণ খুঁজে ডাক্তার চিকিৎসা ঠিক করেন।"]],
          cap: "গ্রন্থি ফোলার সঙ্গে গিলতে বা শ্বাস নিতে খুব কষ্ট হলে এখনই হাসপাতালে যান।" }
      : { h: 'True, or a myth?', sub: 'Tap a card to turn it over.', sign: 'A myth',
          c: [["boy", "Every swollen gland is TB", "True?", "TB is one cause. Infections, lymphoma and other conditions can look the same, and a biopsy can show which."], ["form", "A painless lump can be left alone", "True?", "A painless lump is the most common sign of lymphoma. See a doctor if it has not gone down within a week."], ["kin", "Antibiotics cure every swollen gland", "True?", "Antibiotics do not work on viral infections. The doctor finds the cause and decides the treatment."]],
          cap: "Swollen glands with great difficulty swallowing or breathing need a hospital now." };
    const html = `<p class="try-h">${esc(t.h)}</p><p class="try-sub">${esc(t.sub)}</p><div class="flips">` +
      t.c.map(([i, front, tag, back]) => `<button type="button" class="flip" aria-pressed="false">` +
        `<span class="fc front"><svg viewBox="0 0 40 40" aria-hidden="true">${ic[i]}</svg><span class="q">${esc(front)}</span><span class="tag">${esc(tag)}</span></span>` +
        `<span class="fc back"><span class="k">${esc(t.sign)}</span><span>${esc(back)}</span></span></button>`).join('') + '</div>';
    return { cap: t.cap, cls: 'flipset', html };
  },
  'hdg-cards'(l) {
    const ic = {
      boy: `<circle cx="20" cy="13" r="7" fill="${C.mint}" stroke="${C.teal2}" stroke-width="2"/><path d="M8 34c0-8 5-12 12-12s12 4 12 12" fill="none" stroke="${C.teal2}" stroke-width="2"/>`,
      kin: `<circle cx="13" cy="12" r="5" fill="${C.mint}" stroke="${C.teal2}" stroke-width="2"/><circle cx="27" cy="12" r="5" fill="${C.mint}" stroke="${C.teal2}" stroke-width="2"/><path d="M6 32c0-7 4-11 7-11s7 4 7 11M20 32c0-7 4-11 7-11s7 4 7 11" fill="none" stroke="${C.teal2}" stroke-width="2"/>`,
      form: `<rect x="9" y="6" width="22" height="28" rx="4" fill="#fff" stroke="${C.teal2}" stroke-width="2"/><path d="M14 14h12M14 20h12M14 26h7" stroke="${C.teal2}" stroke-width="2" stroke-linecap="round"/>`,
    };
    const t = l === 'bn'
      ? { h: 'সত্যি, না ভুল ধারণা?', sub: 'কার্ডে চাপ দিলে উল্টে যাবে।', sign: 'ভুল ধারণা',
          c: [["boy", "হজকিন লিম্ফোমার কোনো চিকিৎসা নেই", "সত্যি?", "NHS বলে, বেশির ভাগ মানুষের চিকিৎসায় তা পুরোপুরি সেরে যায়। ফিরে আসতে পারে, আর এলে আবার চিকিৎসা হয়।"], ["form", "ব্যথা না থাকলে ফোলাটা ক্ষতিকর নয়", "সত্যি?", "ব্যথাহীন ফোলাই হজকিন লিম্ফোমার সবচেয়ে সাধারণ লক্ষণ। বায়োপসিতেই নিশ্চিত হয়।"], ["kin", "চিকিৎসা মানেই আর সন্তান হবে না", "সত্যি?", "কিছু চিকিৎসা সন্তান নেওয়ার ক্ষমতায় প্রভাব ফেলতে পারে। চিকিৎসা শুরুর আগে দলকে বলুন।"]],
          cap: "শ্বাস নিতে বা গিলতে কষ্ট, মুখ বা গলা হঠাৎ ফুলে যাওয়া, চিকিৎসা চলার সময় যেকোনো জ্বর, বা অন্য সময় কাঁপুনি দিয়ে খুব জ্বর হলে এখনই হাসপাতালে যান। পুরো তালিকা নিচে আছে।" }
      : { h: 'True, or a myth?', sub: 'Tap a card to turn it over.', sign: 'A myth',
          c: [["boy", "Hodgkin lymphoma cannot be treated", "True?", "The NHS says that for most people treatment gets rid of it completely. It can come back, and then it is treated again."], ["form", "A lump that does not hurt is harmless", "True?", "A painless lump is the most common sign of Hodgkin lymphoma. A biopsy is what confirms it."], ["kin", "Treatment means no children later", "True?", "Some treatment can affect the ability to have children. Tell the team before treatment starts."]],
          cap: "Trouble breathing or swallowing, sudden swelling of the face or neck, any fever during treatment, or a high fever with shivering at any time needs a hospital now. See the full list below." };
    const html = `<p class="try-h">${esc(t.h)}</p><p class="try-sub">${esc(t.sub)}</p><div class="flips">` +
      t.c.map(([i, front, tag, back]) => `<button type="button" class="flip" aria-pressed="false">` +
        `<span class="fc front"><svg viewBox="0 0 40 40" aria-hidden="true">${ic[i]}</svg><span class="q">${esc(front)}</span><span class="tag">${esc(tag)}</span></span>` +
        `<span class="fc back"><span class="k">${esc(t.sign)}</span><span>${esc(back)}</span></span></button>`).join('') + '</div>';
    return { cap: t.cap, cls: 'flipset', html };
  },
  'dlb-cards'(l) {
    const ic = {
      boy: `<circle cx="20" cy="13" r="7" fill="${C.mint}" stroke="${C.teal2}" stroke-width="2"/><path d="M8 34c0-8 5-12 12-12s12 4 12 12" fill="none" stroke="${C.teal2}" stroke-width="2"/>`,
      kin: `<circle cx="13" cy="12" r="5" fill="${C.mint}" stroke="${C.teal2}" stroke-width="2"/><circle cx="27" cy="12" r="5" fill="${C.mint}" stroke="${C.teal2}" stroke-width="2"/><path d="M6 32c0-7 4-11 7-11s7 4 7 11M20 32c0-7 4-11 7-11s7 4 7 11" fill="none" stroke="${C.teal2}" stroke-width="2"/>`,
      form: `<rect x="9" y="6" width="22" height="28" rx="4" fill="#fff" stroke="${C.teal2}" stroke-width="2"/><path d="M14 14h12M14 20h12M14 26h7" stroke="${C.teal2}" stroke-width="2" stroke-linecap="round"/>`,
    };
    const t = l === 'bn'
      ? { h: 'সত্যি, না ভুল ধারণা?', sub: 'কার্ডে চাপ দিলে উল্টে যাবে।', sign: 'ভুল ধারণা',
          c: [["form", "হাই গ্রেড লিম্ফোমায় কয়েক সপ্তাহ অপেক্ষা করা যায়", "সত্যি?", "NHS বলে, হাই গ্রেড নন-হজকিন লিম্ফোমায় সঙ্গে সঙ্গে চিকিৎসা লাগে।"], ["boy", "DLBCL-এর চিকিৎসা নেই", "সত্যি?", "NHS বলে, চিকিৎসায় প্রায়ই তা পুরোপুরি সেরে যায়, যদিও কখনো আরও চিকিৎসা লাগে।"], ["kin", "ফিরে এলে আর কিছু করার নেই", "সত্যি?", "NCI-তে CAR টি-সেল থেরাপি, অন্য অ্যান্টিবডি ওষুধ আর ট্রান্সপ্লান্টের নাম আছে। কোনটা আপনার জন্য, হেমাটোলজিস্ট বলবেন।"]],
          cap: "চিকিৎসা চলার সময় যেকোনো জ্বর, অন্য সময় কাঁপুনি দিয়ে খুব জ্বর, শ্বাস নিতে বা গিলতে কষ্ট, মুখ বা গলা হঠাৎ ফুলে যাওয়া, এর কোনোটা হলে, বা CAR টি-সেল থেরাপির পর মাথাব্যথা আর মাথা গুলিয়ে গেলে এখনই হাসপাতালে যান। পুরো তালিকা নিচে আছে।" }
      : { h: 'True, or a myth?', sub: 'Tap a card to turn it over.', sign: 'A myth',
          c: [["form", "A fast-growing lymphoma can wait a few weeks", "True?", "The NHS says fast-growing non-Hodgkin lymphoma needs to be treated straight away."], ["boy", "DLBCL cannot be treated", "True?", "The NHS says treatment can often get rid of it completely, though sometimes more treatment is needed."], ["kin", "If it comes back, nothing more can be done", "True?", "NCI lists CAR T-cell therapy, other antibody medicines and transplant. Your hematologist explains which may suit you."]],
          cap: "Any fever during treatment, a high fever with shivering at any time, trouble breathing or swallowing, sudden swelling of the face or neck, or a bad headache and confusion after CAR T-cell therapy needs a hospital now. See the full list below." };
    const html = `<p class="try-h">${esc(t.h)}</p><p class="try-sub">${esc(t.sub)}</p><div class="flips">` +
      t.c.map(([i, front, tag, back]) => `<button type="button" class="flip" aria-pressed="false">` +
        `<span class="fc front"><svg viewBox="0 0 40 40" aria-hidden="true">${ic[i]}</svg><span class="q">${esc(front)}</span><span class="tag">${esc(tag)}</span></span>` +
        `<span class="fc back"><span class="k">${esc(t.sign)}</span><span>${esc(back)}</span></span></button>`).join('') + '</div>';
    return { cap: t.cap, cls: 'flipset', html };
  },
  'fol-cards'(l) {
    const ic = {
      boy: `<circle cx="20" cy="13" r="7" fill="${C.mint}" stroke="${C.teal2}" stroke-width="2"/><path d="M8 34c0-8 5-12 12-12s12 4 12 12" fill="none" stroke="${C.teal2}" stroke-width="2"/>`,
      kin: `<circle cx="13" cy="12" r="5" fill="${C.mint}" stroke="${C.teal2}" stroke-width="2"/><circle cx="27" cy="12" r="5" fill="${C.mint}" stroke="${C.teal2}" stroke-width="2"/><path d="M6 32c0-7 4-11 7-11s7 4 7 11M20 32c0-7 4-11 7-11s7 4 7 11" fill="none" stroke="${C.teal2}" stroke-width="2"/>`,
      form: `<rect x="9" y="6" width="22" height="28" rx="4" fill="#fff" stroke="${C.teal2}" stroke-width="2"/><path d="M14 14h12M14 20h12M14 26h7" stroke="${C.teal2}" stroke-width="2" stroke-linecap="round"/>`,
    };
    const t = l === 'bn'
      ? { h: 'সত্যি, না ভুল ধারণা?', sub: 'কার্ডে চাপ দিলে উল্টে যাবে।', sign: 'ভুল ধারণা',
          c: [["form", "ওয়াচ অ্যান্ড ওয়েট মানে ডাক্তার অবহেলা করছেন", "সত্যি?", "NHS বলে, নিয়মিত পরীক্ষা চলে, আর পরীক্ষায় দরকার দেখা দিলে চিকিৎসা শুরু হয়। এটা দলের পরিকল্পনা।"], ["boy", "লো গ্রেড লিম্ফোমা কখনো বদলায় না", "সত্যি?", "NCI বলে, কখনো ফলিকুলার লিম্ফোমা হাই গ্রেড ধরনে বদলে যেতে পারে। গ্রন্থি তাড়াতাড়ি বাড়লে এখনই হাসপাতালে যান।"], ["kin", "চিকিৎসায় এটা চিরতরে সেরে যায়", "সত্যি?", "NHS বলে, চিকিৎসায় তা পুরোপুরি সারে না, কিন্তু অনেক বছর নিয়ন্ত্রণে রাখা যায়।"]],
          cap: "চিকিৎসা চলার সময় যেকোনো জ্বর, অন্য সময় কাঁপুনি দিয়ে খুব জ্বর, শ্বাস নিতে বা গিলতে কষ্ট, মুখ বা গলা হঠাৎ ফুলে যাওয়া, এর কোনোটা হলে, বা গ্রন্থি দ্রুত বাড়লে এখনই হাসপাতালে যান। পুরো তালিকা নিচে আছে।" }
      : { h: 'True, or a myth?', sub: 'Tap a card to turn it over.', sign: 'A myth',
          c: [["form", "Watch and wait means the doctor is ignoring it", "True?", "The NHS says you have regular tests, and treatment starts when tests show you need it. It is the team's plan."], ["boy", "Slow-growing lymphoma never changes", "True?", "NCI says follicular lymphoma can sometimes become a faster-growing type. If a gland grows quickly, go to a hospital now."], ["kin", "Treatment clears it for good", "True?", "The NHS says treatment does not get rid of it, but can keep it under control for many years."]],
          cap: "Any fever during treatment, a high fever with shivering at any time, trouble breathing or swallowing, sudden swelling of the face or neck, or a gland that grows fast needs a hospital now. See the full list below." };
    const html = `<p class="try-h">${esc(t.h)}</p><p class="try-sub">${esc(t.sub)}</p><div class="flips">` +
      t.c.map(([i, front, tag, back]) => `<button type="button" class="flip" aria-pressed="false">` +
        `<span class="fc front"><svg viewBox="0 0 40 40" aria-hidden="true">${ic[i]}</svg><span class="q">${esc(front)}</span><span class="tag">${esc(tag)}</span></span>` +
        `<span class="fc back"><span class="k">${esc(t.sign)}</span><span>${esc(back)}</span></span></button>`).join('') + '</div>';
    return { cap: t.cap, cls: 'flipset', html };
  },
  'thick-cards'(l) {
    const ic = {
      drop: `<path d="M20 6c-6 9-10 15-10 20a10 10 0 0 0 20 0c0-5-4-11-10-20z" fill="${C.red}" opacity=".8"/>`,
      calm: `<circle cx="20" cy="20" r="13" fill="${C.mint}" stroke="${C.teal2}" stroke-width="2"/><circle cx="15" cy="17" r="1.8" fill="${C.teal2}"/><circle cx="25" cy="17" r="1.8" fill="${C.teal2}"/><path d="M14 24h12" stroke="${C.teal2}" stroke-width="2" stroke-linecap="round"/>`,
      glass: `<path d="M11 8h18l-3 26H14z" fill="${C.mint}" stroke="${C.teal2}" stroke-width="2"/><path d="M13 18h14l-2 16H15z" fill="${C.o2}" opacity=".5"/>`,
    };
    const t = l === 'bn'
      ? { h: 'সত্যি, না ভুল ধারণা?', sub: 'কার্ডে চাপ দিলে উল্টে যাবে।', sign: 'ভুল ধারণা',
          c: [['drop', 'হিমোগ্লোবিন বেশি মানে তো রক্ত ভালো', 'সত্যি?', 'লোহিত কণিকা বেশি হলে রক্ত ঘন হয়, আর ঘন রক্তে জমাট বাঁধতে পারে। রিপোর্টটা ডাক্তারকে দেখান।'],
            ['calm', 'কোনো কষ্ট না থাকলে চিন্তার কিছু নেই', 'সত্যি?', 'কারও কারও কোনো কষ্ট থাকে না, রুটিন টেস্টে ধরা পড়ে। তবু রিপোর্ট বেশি এলে ডাক্তারকে দেখান।'],
            ['glass', 'বেশি জল খেলেই সব ঠিক হয়ে যাবে', 'সত্যি?', 'কম জল খাওয়া একটা কারণ হতে পারে, কিন্তু অন্য কারণও থাকে। কেন হয়েছে, ডাক্তার খুঁজে বের করবেন।']],
          cap: 'হঠাৎ শ্বাসকষ্ট, বুকে ব্যথা, বা স্ট্রোকের লক্ষণ (মুখ বেঁকে যাওয়া, এক হাত বা পা অবশ হওয়া বা তাতে জোর না পাওয়া, কথা জড়িয়ে যাওয়া) হলে, একটু পরে ঠিক হয়ে গেলেও, তখনই হাসপাতালে যান।' }
      : { h: 'True, or a myth?', sub: 'Tap a card to turn it over.', sign: 'A myth',
          c: [['drop', 'High hemoglobin means strong blood', 'True?', 'Too many red cells make the blood thicker, and thick blood can lead to a clot. Show the report to a doctor.'],
            ['calm', 'No symptoms means nothing to worry about', 'True?', 'Some people feel nothing and it is found on a routine test. A high report should still go to a doctor.'],
            ['glass', 'Drinking more water will fix it', 'True?', 'Too little water can be one reason, but there are others. A doctor finds out why.']],
          cap: 'Sudden breathlessness, chest pain, or signs of a stroke (a drooping face, a weak or numb arm or leg, or slurred speech) need a hospital at once, even if they pass.' };
    const html = `<p class="try-h">${esc(t.h)}</p><p class="try-sub">${esc(t.sub)}</p><div class="flips">` +
      t.c.map(([i, front, tag, back]) => `<button type="button" class="flip" aria-pressed="false">` +
        `<span class="fc front"><svg viewBox="0 0 40 40" aria-hidden="true">${ic[i]}</svg><span class="q">${esc(front)}</span><span class="tag">${esc(tag)}</span></span>` +
        `<span class="fc back"><span class="k">${esc(t.sign)}</span><span>${esc(back)}</span></span></button>`).join('') + '</div>';
    return { cap: t.cap, cls: 'flipset', html };
  },
  'sickle-cards'(l) {
    const ic = {
      kin: `<circle cx="13" cy="12" r="5" fill="${C.mint}" stroke="${C.teal2}" stroke-width="2"/><circle cx="27" cy="12" r="5" fill="${C.mint}" stroke="${C.teal2}" stroke-width="2"/><path d="M6 32c0-7 4-11 7-11s7 4 7 11M20 32c0-7 4-11 7-11s7 4 7 11" fill="none" stroke="${C.teal2}" stroke-width="2"/>`,
      hand: `<path d="M12 34V18c0-2 3-2 3 0v-8c0-2 3-2 3 0v-2c0-2 3-2 3 0v2c0-2 3-2 3 0v4c0-2 3-2 3 0v14c0 4-3 6-7 6h-3c-3 0-5-2-5-4z" fill="${C.roseBg}" stroke="${C.red}" stroke-width="2"/>`,
      cell: `<path d="M6 24C12 10 28 10 34 24C28 17 12 17 6 24z" fill="#8b1e2d"/>`,
    };
    const t = l === 'bn'
      ? { h: 'সত্যি, না ভুল ধারণা?', sub: 'কার্ডে চাপ দিলে উল্টে যাবে।', sign: 'ভুল ধারণা',
          c: [['kin', 'বাহক মানেই সিকল সেল ডিজিজ', 'সত্যি?', 'বাহক সাধারণত ভালো থাকেন। দুজন বাহকের বাচ্চার অসুখটা হতে পারে, তাই বিয়ের আগে পরীক্ষা কাজে লাগে।'],
            ['hand', 'বাচ্চার হাত-পা ফোলা মানে শুধু চোট', 'সত্যি?', 'ছোট বাচ্চার হাত আর পায়ের পাতা ফুলে ব্যথা সিকল সেল ডিজিজের লক্ষণ হতে পারে। হেমাটোলজিস্ট দেখান।'],
            ['cell', 'সিকল সেল ডিজিজে কিছুই করার নেই', 'সত্যি?', 'জল, গরম থাকা, টিকা, ওষুধ আর নিয়মিত চেকআপে অনেক ক্রাইসিস আর জটিলতা আটকানো যায়।']],
          cap: 'সিকল সেল ডিজিজে যেকোনো জ্বরে এখনই হাসপাতালে যান।' }
      : { h: 'True, or a myth?', sub: 'Tap a card to turn it over.', sign: 'A myth',
          c: [['kin', 'A carrier has sickle cell disease', 'True?', 'Carriers usually stay well. Two carriers can have a child with the disease, so a blood test before marriage helps.'],
            ['hand', 'Swollen hands and feet in a child are only an injury', 'True?', 'Painful swelling of the hands and feet in a small child can be a sign of sickle cell disease. See a hematologist.'],
            ['cell', 'Nothing can be done for sickle cell disease', 'True?', 'Water, warmth, vaccines, medicines and regular check-ups prevent many crises and complications.']],
          cap: 'In sickle cell disease, any fever needs a hospital now.' };
    const html = `<p class="try-h">${esc(t.h)}</p><p class="try-sub">${esc(t.sub)}</p><div class="flips">` +
      t.c.map(([i, front, tag, back]) => `<button type="button" class="flip" aria-pressed="false">` +
        `<span class="fc front"><svg viewBox="0 0 40 40" aria-hidden="true">${ic[i]}</svg><span class="q">${esc(front)}</span><span class="tag">${esc(tag)}</span></span>` +
        `<span class="fc back"><span class="k">${esc(t.sign)}</span><span>${esc(back)}</span></span></button>`).join('') + '</div>';
    return { cap: t.cap, cls: 'flipset', html };
  },
  'pregnancy-cards'(l) {
    const ic = {
      tired: `<circle cx="20" cy="12" r="6" fill="${C.mint}" stroke="${C.teal2}" stroke-width="2"/><path d="M10 34c0-9 4-14 10-14s10 5 10 14" fill="none" stroke="${C.teal2}" stroke-width="2"/><path d="M27 6h6l-6 6h6" fill="none" stroke="${C.muted}" stroke-width="1.5"/>`,
      plt: `<circle cx="13" cy="20" r="5" fill="${C.amberBg}" stroke="${C.amber}" stroke-width="2"/><circle cx="27" cy="14" r="4" fill="${C.amberBg}" stroke="${C.amber}" stroke-width="2"/><circle cx="25" cy="28" r="4" fill="${C.amberBg}" stroke="${C.amber}" stroke-width="2"/>`,
      pill: `<rect x="8" y="14" width="24" height="12" rx="6" fill="${C.red}" opacity=".8"/><path d="M20 14v12" stroke="#fff" stroke-width="2"/>`,
    };
    const t = l === 'bn'
      ? { h: 'সত্যি, না ভুল ধারণা?', sub: 'কার্ডে চাপ দিলে উল্টে যাবে।', sign: 'ভুল ধারণা',
          c: [['tired', 'পোয়াতি হলে সব ক্লান্তিই এমনি', 'সত্যি?', 'ক্লান্তির সঙ্গে হাঁফ ধরা, বুক ধড়ফড় বা মুখ ফ্যাকাশে হলে অ্যানিমিয়া হতে পারে। হিমোগ্লোবিন দেখান।'],
            ['plt', 'গর্ভাবস্থায় প্লেটলেট একটু কম মানেই বিপদ', 'সত্যি?', 'এটা খুব হয়, আর সাধারণত মা বা বাচ্চার ক্ষতি করে না। ডাক্তার কারণ দেখে নজর রাখেন।'],
            ['pill', 'আয়রন ট্যাবলেটে পেট খারাপ হলে চুপচাপ বন্ধ করে দিলেই হল', 'সত্যি?', 'আশাদিদি বা ডাক্তারকে বলুন। ডাক্তার অন্যভাবে আয়রন দিতে পারেন।']],
          cap: 'প্রতিটা চেকআপে যান, আর রিপোর্ট ডাক্তারকে দেখান।' }
      : { h: 'True, or a myth?', sub: 'Tap a card to turn it over.', sign: 'A myth',
          c: [['tired', 'All tiredness in pregnancy is just pregnancy', 'True?', 'Tiredness with breathlessness, a fast heartbeat or a pale face can be anaemia. Ask for your haemoglobin to be checked.'],
            ['plt', 'A slightly low platelet count in pregnancy means danger', 'True?', 'It is common and usually harmless for mother and baby. The doctor checks the cause and keeps an eye on it.'],
            ['pill', 'If iron tablets upset the stomach, quietly stop them', 'True?', 'Tell the ASHA or the doctor. The doctor can give iron another way.']],
          cap: 'Keep every check-up, and show the reports to your doctor.' };
    const html = `<p class="try-h">${esc(t.h)}</p><p class="try-sub">${esc(t.sub)}</p><div class="flips">` +
      t.c.map(([i, front, tag, back]) => `<button type="button" class="flip" aria-pressed="false">` +
        `<span class="fc front"><svg viewBox="0 0 40 40" aria-hidden="true">${ic[i]}</svg><span class="q">${esc(front)}</span><span class="tag">${esc(tag)}</span></span>` +
        `<span class="fc back"><span class="k">${esc(t.sign)}</span><span>${esc(back)}</span></span></button>`).join('') + '</div>';
    return { cap: t.cap, cls: 'flipset', html };
  },
  'transplant-cards'(l) {
    const ic = {
      cut: `<path d="M8 30L32 10M10 10l22 20" stroke="${C.teal2}" stroke-width="3" stroke-linecap="round"/>`,
      kin: `<circle cx="13" cy="12" r="5" fill="${C.mint}" stroke="${C.teal2}" stroke-width="2"/><circle cx="27" cy="14" r="4" fill="${C.mint}" stroke="${C.teal2}" stroke-width="2"/><path d="M6 32c0-7 4-11 7-11s7 4 7 11M21 32c0-6 3-9 6-9s6 3 6 9" fill="none" stroke="${C.teal2}" stroke-width="2"/>`,
      home: `<path d="M6 20L20 8l14 12v14H6z" fill="${C.mint}" stroke="${C.teal2}" stroke-width="2"/><rect x="16" y="24" width="8" height="10" fill="#fff" stroke="${C.teal2}" stroke-width="2"/>`,
    };
    const t = l === 'bn'
      ? { h: 'সত্যি, না ভুল ধারণা?', sub: 'কার্ডে চাপ দিলে উল্টে যাবে।', sign: 'ভুল ধারণা',
          c: [['cut', 'বোন ম্যারো ট্রান্সপ্লান্ট মানে হাড় কেটে অপারেশন', 'সত্যি?', 'নতুন কোষ সরু নল দিয়ে রক্তে দেওয়া হয়, রক্ত দেওয়ার মতো। ব্যথা লাগে না।'],
            ['kin', 'বাবা-মা সবসময় সবচেয়ে ভালো দাতা', 'সত্যি?', 'সবচেয়ে ভালো মিল সাধারণত ভাই বা বোন। এইচএলএ পরীক্ষায় মিল দেখা হয়।'],
            ['home', 'ছুটি পেলেই ট্রান্সপ্লান্ট শেষ', 'সত্যি?', 'পুরো সেরে উঠতে এক বছর পর্যন্ত লাগতে পারে। চেকআপ, সংক্রমণ থেকে সাবধানতা আর ওষুধ চলতে থাকে।']],
          cap: 'ট্রান্সপ্লান্টের পর যেকোনো জ্বরে এখনই হাসপাতালে যান।' }
      : { h: 'True, or a myth?', sub: 'Tap a card to turn it over.', sign: 'A myth',
          c: [['cut', 'A bone marrow transplant is an operation on the bones', 'True?', 'The new cells are given into the blood through a thin tube, like a transfusion. It is not painful.'],
            ['kin', 'Parents are always the best donors', 'True?', 'The best match is usually a brother or sister. HLA typing checks the match.'],
            ['home', 'Going home means the transplant is over', 'True?', 'Full recovery can take up to a year, with check-ups, care against infection and medicines.']],
          cap: 'After a transplant, any fever means going to a hospital now.' };
    const html = `<p class="try-h">${esc(t.h)}</p><p class="try-sub">${esc(t.sub)}</p><div class="flips">` +
      t.c.map(([i, front, tag, back]) => `<button type="button" class="flip" aria-pressed="false">` +
        `<span class="fc front"><svg viewBox="0 0 40 40" aria-hidden="true">${ic[i]}</svg><span class="q">${esc(front)}</span><span class="tag">${esc(tag)}</span></span>` +
        `<span class="fc back"><span class="k">${esc(t.sign)}</span><span>${esc(back)}</span></span></button>`).join('') + '</div>';
    return { cap: t.cap, cls: 'flipset', html };
  },
  'transfusion-cards'(l) {
    const ic = {
      test: `<rect x="15" y="6" width="10" height="26" rx="5" fill="${C.mint}" stroke="${C.teal2}" stroke-width="2"/><rect x="15" y="20" width="10" height="12" rx="5" fill="${C.red}" opacity=".8"/>`,
      shiver: `<circle cx="20" cy="13" r="6" fill="${C.mint}" stroke="${C.teal2}" stroke-width="2"/><path d="M10 34c0-9 4-14 10-14s10 5 10 14M4 16l3 3-3 3M36 16l-3 3 3 3" fill="none" stroke="${C.teal2}" stroke-width="2"/>`,
      bag: `<rect x="12" y="6" width="16" height="26" rx="5" fill="${C.roseBg}" stroke="${C.red}" stroke-width="2"/><path d="M14 30v6M26 30v6" stroke="${C.red}" stroke-width="2"/>`,
    };
    const t = l === 'bn'
      ? { h: 'সত্যি, না ভুল ধারণা?', sub: 'কার্ডে চাপ দিলে উল্টে যাবে।', sign: 'ভুল ধারণা',
          c: [['test', 'দান করা রক্ত পরীক্ষা না করেই দেওয়া হয়', 'সত্যি?', 'প্রতিটা দান এইচআইভি, হেপাটাইটিস বি, সি আর সিফিলিসের জন্য পরীক্ষা করা উচিত, ভারতে ম্যালেরিয়ার জন্যও। সংক্রমণের সম্ভাবনা কম, তবে শূন্য নয়।'],
            ['shiver', 'রক্ত নেওয়ার সময় কাঁপুনি হলে চুপ করে থাকাই ভালো', 'সত্যি?', 'তখনই নার্সকে বলুন। রক্ত আস্তে দিলে বা থামালে সাধারণত কমে যায়।'],
            ['bag', 'অ্যানিমিয়ায় রক্ত দেওয়াই সবচেয়ে ভালো চিকিৎসা', 'সত্যি?', 'রক্ত দেওয়া জরুরি অবস্থা সামলায়, কারণ সারায় না। হিমোগ্লোবিন কেন কম, তা খুঁজে চিকিৎসা করতে হয়।']],
          cap: 'পরে জ্বর, শ্বাসকষ্ট বা গাঢ় প্রস্রাব হলে সঙ্গে সঙ্গে হাসপাতালে যান।' }
      : { h: 'True, or a myth?', sub: 'Tap a card to turn it over.', sign: 'A myth',
          c: [['test', 'Donated blood is given without testing', 'True?', 'Every donation should be screened for HIV, hepatitis B and C and syphilis, and in India for malaria too. The chance of infection is low, but not zero.'],
            ['shiver', 'Shivering during a transfusion is best kept quiet', 'True?', 'Tell the nurse at once. Slowing or stopping the transfusion usually helps.'],
            ['bag', 'A transfusion is the best treatment for anaemia', 'True?', 'A transfusion manages an emergency. It does not treat the cause. Why the haemoglobin is low needs to be found and treated.']],
          cap: 'A fever, breathing trouble or dark urine afterwards needs a hospital at once.' };
    const html = `<p class="try-h">${esc(t.h)}</p><p class="try-sub">${esc(t.sub)}</p><div class="flips">` +
      t.c.map(([i, front, tag, back]) => `<button type="button" class="flip" aria-pressed="false">` +
        `<span class="fc front"><svg viewBox="0 0 40 40" aria-hidden="true">${ic[i]}</svg><span class="q">${esc(front)}</span><span class="tag">${esc(tag)}</span></span>` +
        `<span class="fc back"><span class="k">${esc(t.sign)}</span><span>${esc(back)}</span></span></button>`).join('') + '</div>';
    return { cap: t.cap, cls: 'flipset', html };
  },
  'donation-cards'(l) {
    const ic = {
      weak: `<circle cx="20" cy="12" r="6" fill="${C.mint}" stroke="${C.teal2}" stroke-width="2"/><path d="M10 34c0-9 4-14 10-14s10 5 10 14" fill="none" stroke="${C.teal2}" stroke-width="2"/>`,
      needle: `<rect x="8" y="10" width="24" height="20" rx="4" fill="${C.mint}" stroke="${C.teal2}" stroke-width="2"/><path d="M14 20l4 4 8-8" stroke="${C.teal}" stroke-width="2.5" fill="none"/>`,
      ask: `<rect x="8" y="6" width="24" height="28" rx="3" fill="#fff" stroke="${C.teal2}" stroke-width="2"/><path d="M13 14h14M13 20h14M13 26h9" stroke="${C.teal2}" stroke-width="2"/>`,
    };
    const t = l === 'bn'
      ? { h: 'সত্যি, না ভুল ধারণা?', sub: 'কার্ডে চাপ দিলে উল্টে যাবে।', sign: 'ভুল ধারণা',
          c: [['weak', 'রক্ত দিলে মাসের পর মাস দুর্বল লাগে', 'সত্যি?', 'পরীক্ষায় সুস্থ দেখা গেলে তবেই রক্ত নেওয়া হয়। দেড় দিনের মধ্যে শরীর জল পূরণ করে নেয়।'],
            ['needle', 'রক্ত দিতে গিয়ে সুচ থেকে রোগ হতে পারে', 'সত্যি?', 'সুচ আর ব্যাগ জীবাণুমুক্ত প্যাকেটে আসে আর একবারই ব্যবহার হয়।'],
            ['ask', 'ব্যক্তিগত প্রশ্নের উত্তর এড়িয়ে গেলেও ক্ষতি নেই', 'সত্যি?', 'খুব সাম্প্রতিক সংক্রমণ পরীক্ষায় ধরা না-ও পড়তে পারে। সত্যি উত্তর রোগীকে বাঁচায়, আর ব্লাড সেন্টারের উচিত তা গোপন রাখা।']],
          cap: 'আজ রক্ত দিতে পারবেন কিনা, ব্লাড সেন্টার বলে দেবে। রক্ত দেওয়ার পর অজ্ঞান ভাব না কাটলে, বুকে ব্যথা হলে বা রক্ত না থামলে সঙ্গে সঙ্গে হাসপাতালে যান।' }
      : { h: 'True, or a myth?', sub: 'Tap a card to turn it over.', sign: 'A myth',
          c: [['weak', 'Giving blood leaves you weak for months', 'True?', 'You give blood only if the checks show you are well. The body replaces the fluid within about a day and a half.'],
            ['needle', 'You can catch a disease from the needle when you give blood', 'True?', 'The needle and bag come in a sterile pack and are used only once.'],
            ['ask', 'Skipping the personal questions does no harm', 'True?', 'Tests may miss a very recent infection. Honest answers protect the patient, and the blood centre should keep them confidential.']],
          cap: 'The blood centre tells you whether you can give blood today. Fainting that does not pass, chest pain, or bleeding that will not stop after giving blood needs a hospital at once.' };
    const html = `<p class="try-h">${esc(t.h)}</p><p class="try-sub">${esc(t.sub)}</p><div class="flips">` +
      t.c.map(([i, front, tag, back]) => `<button type="button" class="flip" aria-pressed="false">` +
        `<span class="fc front"><svg viewBox="0 0 40 40" aria-hidden="true">${ic[i]}</svg><span class="q">${esc(front)}</span><span class="tag">${esc(tag)}</span></span>` +
        `<span class="fc back"><span class="k">${esc(t.sign)}</span><span>${esc(back)}</span></span></button>`).join('') + '</div>';
    return { cap: t.cap, cls: 'flipset', html };
  },
  'coag-cards'(l) {
    const ic = {
      report: `<rect x="9" y="5" width="22" height="30" rx="3" fill="#fff" stroke="${C.teal2}" stroke-width="2"/><path d="M14 13h12M14 19h12M14 25h7" stroke="${C.teal2}" stroke-width="2"/><path d="M24 25h4" stroke="${C.red}" stroke-width="3"/>`,
      pill: `<rect x="8" y="14" width="24" height="12" rx="6" fill="${C.mint}" stroke="${C.teal2}" stroke-width="2"/><path d="M20 14v12" stroke="${C.teal2}" stroke-width="2"/>`,
      drop: `<path d="M20 6c-6 9-10 15-10 20a10 10 0 0 0 20 0c0-5-4-11-10-20z" fill="${C.red}" opacity=".8"/>`,
    };
    const t = l === 'bn'
      ? { h: 'সত্যি, না ভুল ধারণা?', sub: 'কার্ডে চাপ দিলে উল্টে যাবে।', sign: 'ভুল ধারণা',
          c: [['report', 'রিপোর্টে একটা মান দাগানো মানেই রোগ', 'সত্যি?', 'একটা ফল দিয়ে রোগ ধরা যায় না। ডাক্তার রক্ত পড়ার ইতিহাস আর ওষুধ মিলিয়ে দেখেন, দরকারে আবার করান।'],
            ['pill', 'আইএনআর দেখে নিজেই ওয়ারফারিন বাড়ানো-কমানো যায়', 'সত্যি?', 'কতটা খাবেন, ঠিক করেন ডাক্তার বা ওয়ারফারিন ক্লিনিক। পরীক্ষাও বাদ দেবেন না।'],
            ['drop', 'পরীক্ষা সীমার মধ্যে এলে রক্ত পড়ার সমস্যা থাকতেই পারে না', 'সত্যি?', 'কিছু অসুখে স্ক্রিনিং পরীক্ষা সীমার মধ্যে আসে। সহজে রক্ত পড়লে ডাক্তারকে বলুন।']],
          cap: 'রক্ত না থামলে, অকারণে মাড়ি থেকে রক্ত পড়লে, চোট ছাড়া কয়েকটা বড় কালশিটে পড়লে বা একটা বাড়তেই থাকলে, বমি বা পায়খানায় রক্ত, হঠাৎ খুব মাথাব্যথা, হঠাৎ শ্বাসকষ্ট, বুকে ব্যথা, বা একটা পা বা হাত ফুলে ব্যথা হলে এখনই হাসপাতালে যান। সহজে রক্ত পড়লে বা রক্ত পাতলা করার ওষুধ খেলে মাথায় যেকোনো চোটেও এখনই যান।' }
      : { h: 'True, or a myth?', sub: 'Tap a card to turn it over.', sign: 'A myth',
          c: [['report', 'A value marked on the report means a disease', 'True?', 'A single result does not make a diagnosis. The doctor reads it with your bleeding history and medicines, and may repeat it.'],
            ['pill', 'You can adjust warfarin yourself from the INR', 'True?', 'The doctor or warfarin clinic decides how much. Do not skip a test either.'],
            ['drop', 'Tests within range mean there can be no bleeding problem', 'True?', 'Screening tests can be within range in some bleeding disorders. Tell the doctor if you bleed easily.']],
          cap: 'Go to a hospital now for bleeding that will not stop, gums that bleed for no reason, several large bruises without a knock or one that keeps growing, blood in vomit or stools, a sudden severe headache, sudden breathlessness, chest pain or a painful swollen leg or arm. If you bleed easily or take a blood thinner, go now for any knock to the head too.' };
    const html = `<p class="try-h">${esc(t.h)}</p><p class="try-sub">${esc(t.sub)}</p><div class="flips">` +
      t.c.map(([i, front, tag, back]) => `<button type="button" class="flip" aria-pressed="false">` +
        `<span class="fc front"><svg viewBox="0 0 40 40" aria-hidden="true">${ic[i]}</svg><span class="q">${esc(front)}</span><span class="tag">${esc(tag)}</span></span>` +
        `<span class="fc back"><span class="k">${esc(t.sign)}</span><span>${esc(back)}</span></span></button>`).join('') + '</div>';
    return { cap: t.cap, cls: 'flipset', html };
  },
  // High white cells: tap what goes with the high report; each says what to do and what to ask. Never says what the reader has.
  'wbc-next'(l) {
    const t = l === 'bn'
      ? { h: 'রিপোর্টের সঙ্গে আর কী আছে?', sub: 'আপনার সঙ্গে যেটা মেলে, তাতে চাপ দিন।', pick: 'উপরে একটা বেছে নিন।', rows: ['কী করবেন', 'জিজ্ঞেস করুন'],
          p: [['জ্বর বা কাশি চলছে', 'যিনি জ্বরের চিকিৎসা করছেন, তাঁকেই রিপোর্টটা দেখান। যে ওষুধ লিখেছেন, সেটা নিয়ম মেনে খান।', 'সেরে ওঠার পর কি আবার রক্ত পরীক্ষা করাব?'],
            ['স্টেরয়েড চলছে', 'ডাক্তারবাবুকে জানান, দোকান থেকে নিজে কেনা হলেও। না জিজ্ঞেস করে বন্ধ করবেন না।', 'এই ওষুধে কি শ্বেতকণিকা বেড়েছে?'],
            ['ধূমপান করি', 'রিপোর্ট দেখানোর সময় সেটাও বলুন। শুধু ধূমপানের জন্যই বেড়েছে, নিজে ধরে নেবেন না।', 'অন্য কারণ আছে কি না, দেখা দরকার?'],
            ['দুবার বেশি এল', 'দুটো রিপোর্টই সঙ্গে নিয়ে ডাক্তার দেখান, শরীর ভালো থাকলেও।', 'এবার কি হেমাটোলজিস্ট দেখাব?'],
            ['গ্রন্থি ফুলে আছে', 'ফোলা না কমলে তাড়াতাড়ি ডাক্তার দেখান। কোথায় ফুলেছে আর কতদিন, বলুন।', 'গ্রন্থিটা পরীক্ষা করানো দরকার?'],
            ['কালশিটে পড়ছে', 'তাড়াতাড়ি ডাক্তার দেখান। সঙ্গে জ্বর বা খুব ক্লান্তি থাকলে, বা রক্ত পড়া না থামলে, এখনই হাসপাতালে যান।', 'প্লেটলেট আর হিমোগ্লোবিন ঠিক আছে?']],
          cap: 'কারণ যা-ই মনে হোক, রিপোর্টটা ডাক্তারকে দেখান। খুব জ্বরের সঙ্গে প্রচণ্ড কাঁপুনি, হঠাৎ মাথা গুলিয়ে যাওয়া বা শ্বাসকষ্ট হলে এখনই হাসপাতালে যান।' }
      : { h: 'What else is there with the report?', sub: 'Tap the one that sounds like yours.', pick: 'Choose one above.', rows: ['What to do', 'Ask'],
          p: [['Fever or cough now', 'Show the report to the doctor treating the fever, and take what was prescribed as written.', 'Should the blood be tested again after I recover?'],
            ['Taking a steroid', 'Tell the doctor, even if you bought it yourself at a shop. Do not stop it without asking.', 'Could this medicine have raised the count?'],
            ['I smoke', 'Say so when you show the report. Do not decide by yourself that smoking is the only reason.', 'Do we need to look for another reason?'],
            ['High twice', 'Take both reports to a doctor, even if you feel well.', 'Should I see a hematologist now?'],
            ['A swollen gland', 'If it is not going down, see a doctor soon. Say where it is and how long it has been there.', 'Does this gland need a test?'],
            ['New bruises', 'See a doctor soon. If there is also a fever or great tiredness, or bleeding does not stop, go to a hospital now.', 'Are my platelets and hemoglobin all right?']],
          cap: 'Whatever you think the reason is, show the report to a doctor. For a high fever with hard shivering, sudden confusion, or trouble breathing, go to a hospital now.' };
    const icon = [
      `<rect x="22" y="8" width="8" height="28" rx="4" fill="#fff" stroke="${C.red}" stroke-width="2"/><circle cx="26" cy="38" r="7" fill="${C.red}"/><rect x="24.5" y="22" width="3" height="14" fill="${C.red}"/>`,
      `<rect x="12" y="16" width="28" height="20" rx="10" fill="${C.amberBg}" stroke="${C.amber}" stroke-width="2"/><path d="M26 16v20" stroke="${C.amber}" stroke-width="2"/>`,
      `<rect x="8" y="29" width="28" height="7" rx="2" fill="#fff" stroke="${C.muted}" stroke-width="2"/><rect x="32" y="29" width="6" height="7" fill="${C.amber}"/><path d="M40 25c-4-4 4-6 0-11" fill="none" stroke="${C.muted}" stroke-width="2" stroke-linecap="round"/>`,
      `<rect x="10" y="10" width="20" height="28" rx="3" fill="#fff" stroke="${C.teal2}" stroke-width="2"/><rect x="20" y="15" width="20" height="28" rx="3" fill="#fff" stroke="${C.teal2}" stroke-width="2"/><path d="M30 37V22M25 27l5-5 5 5" fill="none" stroke="${C.red}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>`,
      `<path d="M18 8v12c0 6-8 8-8 16v8M34 8v12c0 6 8 8 8 16v8" fill="none" stroke="${C.teal2}" stroke-width="2.4" stroke-linecap="round"/><circle cx="33" cy="25" r="6" fill="${C.rose}" stroke="${C.red}" stroke-width="2"/>`,
      `<path d="M14 8c-2 14-2 24 2 36h20c4-12 4-22 2-36" fill="#fff" stroke="${C.teal2}" stroke-width="2"/><ellipse cx="23" cy="22" rx="5" ry="4" fill="#8E7BB5" opacity=".75"/><ellipse cx="31" cy="33" rx="4" ry="3" fill="#8E7BB5" opacity=".6"/>`,
    ];
    const tabs = t.p.map((x, i) => `<button type="button" class="tr-b" aria-pressed="false" data-i="${i}"><svg viewBox="0 0 52 52" aria-hidden="true">${icon[i]}</svg><span>${esc(x[0])}</span></button>`).join('');
    const panels = t.p.map((x, i) => `<div class="tr-p" data-i="${i}" hidden><dl><dt>${esc(t.rows[0])}</dt><dd>${esc(x[1])}</dd><dt>${esc(t.rows[1])}</dt><dd>${esc(x[2])}</dd></dl></div>`).join('');
    const html = `<p class="try-h">${esc(t.h)}</p><p class="try-sub">${esc(t.sub)}</p><div class="tr-tabs">${tabs}</div>` +
      `<div class="tr-out" aria-live="polite"><p class="tr-pick">${esc(t.pick)}</p>${panels}</div>`;
    return { cap: t.cap, cls: 'tr wg', html };
  },
  // High platelets: tap what goes with the high report; each says what to do and what to ask. Never says what the reader has.
  'plt-next'(l) {
    const t = l === 'bn'
      ? { h: 'রিপোর্টের সঙ্গে আর কী আছে?', sub: 'আপনার সঙ্গে যেটা মেলে, তাতে চাপ দিন।', pick: 'উপরে একটা বেছে নিন।', rows: ['কী করবেন', 'জিজ্ঞেস করুন'],
          p: [['হিমোগ্লোবিনও কম', 'রিপোর্টটা ডাক্তারবাবুকে দেখান। মাসিকে বেশি রক্ত গেলে সেটাও বলুন। পায়খানায় রক্ত দেখলে এখনই হাসপাতালে যান। নিজে থেকে আয়রন কিনে খাবেন না।', 'আমার কি আয়রন কম? কম হলে, কেন কম?'],
            ['সদ্য অসুখ থেকে উঠেছি', 'যিনি চিকিৎসা করেছেন, তাঁকেই রিপোর্টটা দেখান। অসুখের জন্যই বেড়েছে, নিজে ধরে নেবেন না।', 'আবার কবে রক্ত পরীক্ষা করাব?'],
            ['দুবার বেশি এল', 'দুটো রিপোর্টই সঙ্গে নিয়ে ডাক্তার দেখান, শরীর ভালো থাকলেও।', 'এবার কি হেমাটোলজিস্ট দেখাব?'],
            ['হাত-পা জ্বালা করে', 'তাড়াতাড়ি ডাক্তার দেখান। কখন হয়, আর লাল হয় কি না, বলুন।', 'প্লেটলেট বেশি বলেই কি এমন হচ্ছে?'],
            ['অ্যাসপিরিন কিনেছি', 'আগে ডাক্তারবাবুকে দেখান, তারপর খাবেন কি না ঠিক হবে। ডাক্তার আগে থেকে দিয়ে থাকলে নিজে বন্ধ করবেন না।', 'এটা কি আমার জন্য নিরাপদ?'],
            ['আগে রক্ত জমাট বেঁধেছে', 'তাড়াতাড়ি ডাক্তার দেখান, আর আগের সব কাগজ সঙ্গে নিন।', 'আমার আবার রক্ত জমাট বাঁধার ঝুঁকি কতটা?']],
          cap: 'কারণ যা-ই মনে হোক, রিপোর্টটা ডাক্তারকে দেখান। হঠাৎ শ্বাসকষ্ট বা বুকে ব্যথা হলে, মুখ বেঁকে গেলে, হঠাৎ এক হাত বা পা অবশ হলে বা জোর না পেলে, বা কথা জড়িয়ে গেলে, একটু পরে ঠিক হয়ে গেলেও, এখনই হাসপাতালে যান।' }
      : { h: 'What else is there with the report?', sub: 'Tap the one that sounds like yours.', pick: 'Choose one above.', rows: ['What to do', 'Ask'],
          p: [['Low hemoglobin too', 'Show the report to a doctor, and mention heavy periods. If there is blood in the stool, go to a hospital now. Do not buy iron on your own.', 'Is my iron low, and if so, why?'],
            ['Just been ill', 'Show it to the doctor who treated you. Do not decide by yourself that the illness is the reason.', 'When should the test be repeated?'],
            ['High twice', 'Take both reports to a doctor, even if you feel well.', 'Should I see a hematologist now?'],
            ['Burning hands or feet', 'See a doctor soon. Say when it comes, and whether the skin turns red.', 'Could the high platelets be causing this?'],
            ['I bought aspirin', 'Ask a doctor before you take it. If a doctor already prescribed it, do not stop it on your own.', 'Is this safe for me?'],
            ['A clot in the past', 'See a doctor soon, and take the old papers with you.', 'What is my risk of another clot?']],
          cap: 'Whatever you think the reason is, show the report to a doctor. Sudden breathlessness, chest pain, a drooping face, a weak or numb arm or leg, or slurred speech need a hospital now, even if they pass.' };
    const icon = [
      `<path d="M26 8c-8 11-12 17-12 23a12 12 0 0 0 24 0c0-6-4-12-12-23z" fill="${C.rose}" stroke="${C.red}" stroke-width="2"/><path d="M26 22v13M21 30l5 5 5-5" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>`,
      `<rect x="22" y="8" width="8" height="28" rx="4" fill="#fff" stroke="${C.red}" stroke-width="2"/><circle cx="26" cy="38" r="7" fill="${C.red}"/><rect x="24.5" y="22" width="3" height="14" fill="${C.red}"/>`,
      `<rect x="10" y="10" width="20" height="28" rx="3" fill="#fff" stroke="${C.teal2}" stroke-width="2"/><rect x="20" y="15" width="20" height="28" rx="3" fill="#fff" stroke="${C.teal2}" stroke-width="2"/><path d="M30 37V22M25 27l5-5 5 5" fill="none" stroke="${C.red}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>`,
      `<path d="M16 44V24M16 26v-9a2.6 2.6 0 0 1 5.200 0V12a2.600 2.600 0 0 1 5.200 0v2a2.600 2.600 0 0 1 5.200 0v5a2.600 2.600 0 0 1 5.200 0v13c0 7-3 9-4 12z" fill="${C.roseBg}" stroke="${C.red}" stroke-width="2" stroke-linejoin="round"/><circle cx="27" cy="31" r="5" fill="${C.rose}"/>`,
      `<rect x="9" y="14" width="34" height="24" rx="4" fill="#fff" stroke="${C.teal2}" stroke-width="2"/>${[[18, 22], [26, 22], [34, 22], [18, 31], [26, 31], [34, 31]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3" fill="${C.mint}" stroke="${C.teal2}" stroke-width="1.6"/>`).join('')}`,
      `<path d="M8 17h36M8 37h36" stroke="${C.rose}" stroke-width="4" stroke-linecap="round"/><rect x="8" y="19" width="36" height="16" fill="${C.vessel}"/><ellipse cx="28" cy="27" rx="9" ry="7" fill="#8b1e2d"/>`,
    ];
    const tabs = t.p.map((x, i) => `<button type="button" class="tr-b" aria-pressed="false" data-i="${i}"><svg viewBox="0 0 52 52" aria-hidden="true">${icon[i]}</svg><span>${esc(x[0])}</span></button>`).join('');
    const panels = t.p.map((x, i) => `<div class="tr-p" data-i="${i}" hidden><dl><dt>${esc(t.rows[0])}</dt><dd>${esc(x[1])}</dd><dt>${esc(t.rows[1])}</dt><dd>${esc(x[2])}</dd></dl></div>`).join('');
    const html = `<p class="try-h">${esc(t.h)}</p><p class="try-sub">${esc(t.sub)}</p><div class="tr-tabs">${tabs}</div>` +
      `<div class="tr-out" aria-live="polite"><p class="tr-pick">${esc(t.pick)}</p>${panels}</div>`;
    return { cap: t.cap, cls: 'tr wg', html };
  },
  'wbc-cards'(l) {
    const ic = {
      throat: `<circle cx="20" cy="14" r="8" fill="${C.mint}" stroke="${C.teal2}" stroke-width="2"/><path d="M14 34c0-6 3-10 6-10s6 4 6 10" fill="none" stroke="${C.teal2}" stroke-width="2"/><circle cx="20" cy="26" r="2.5" fill="${C.red}"/>`,
      report: `<rect x="9" y="5" width="22" height="30" rx="3" fill="#fff" stroke="${C.teal2}" stroke-width="2"/><path d="M14 13h12M14 19h12M14 25h7" stroke="${C.teal2}" stroke-width="2"/><path d="M24 25h4" stroke="${C.red}" stroke-width="3"/>`,
      pill: `<rect x="8" y="14" width="24" height="12" rx="6" fill="${C.mint}" stroke="${C.teal2}" stroke-width="2"/><path d="M20 14v12" stroke="${C.teal2}" stroke-width="2"/>`,
    };
    const t = l === 'bn'
      ? { h: 'সত্যি, না ভুল ধারণা?', sub: 'কার্ডে চাপ দিলে উল্টে যাবে।', sign: 'ভুল ধারণা',
          c: [['throat', 'শ্বেতকণিকা কম থাকলেও জ্বর-গলা ব্যথায় সকাল পর্যন্ত দেখা যায়', 'সত্যি?', 'সংক্রমণ তাড়াতাড়ি গুরুতর হতে পারে। জ্বর এলে সঙ্গে সঙ্গে হাসপাতালে যান।'],
            ['report', 'শ্বেতকণিকা কম মানেই রক্তের ক্যান্সার', 'সত্যি?', 'অনেক কারণে কম হতে পারে, যেমন কিছু ওষুধ বা সংক্রমণ। রিপোর্টটা ডাক্তারকে দেখান।'],
            ['pill', 'রিপোর্টে শ্বেতকণিকা কম দেখে নিজেই ওষুধ বন্ধ করা উচিত', 'সত্যি?', 'নিজে থেকে কোনো ওষুধ বন্ধ করবেন না। বদলানো লাগবে কিনা, ডাক্তার ঠিক করেন।']],
          cap: 'জ্বর, কাঁপুনি, শ্বাসকষ্ট বা খুব কম প্রস্রাব হলে সঙ্গে সঙ্গে হাসপাতালে যান।' }
      : { h: 'True, or a myth?', sub: 'Tap a card to turn it over.', sign: 'A myth',
          c: [['throat', 'With a low count, a fever and sore throat can wait till morning', 'True?', 'Infections can turn serious quickly. With a fever, go to a hospital at once.'],
            ['report', 'A low white cell count means blood cancer', 'True?', 'It has many causes, such as some medicines or infections. Show the report to a doctor.'],
            ['pill', 'If the report shows a low count, stop your medicines yourself', 'True?', 'Do not stop any medicine on your own. The doctor decides whether to change it.']],
          cap: 'A fever, shivering, difficulty breathing or passing very little urine needs a hospital at once.' };
    const html = `<p class="try-h">${esc(t.h)}</p><p class="try-sub">${esc(t.sub)}</p><div class="flips">` +
      t.c.map(([i, front, tag, back]) => `<button type="button" class="flip" aria-pressed="false">` +
        `<span class="fc front"><svg viewBox="0 0 40 40" aria-hidden="true">${ic[i]}</svg><span class="q">${esc(front)}</span><span class="tag">${esc(tag)}</span></span>` +
        `<span class="fc back"><span class="k">${esc(t.sign)}</span><span>${esc(back)}</span></span></button>`).join('') + '</div>';
    return { cap: t.cap, cls: 'flipset', html };
  },
  'spleen-cards'(l) {
    const ic = {
      sp: `<path d="M24 6c8 1 10 13 6 26s-13 8-14 2 2-14 2-20 0-9 6-8z" fill="${C.red}" opacity=".8"/>`,
      knife: `<rect x="9" y="6" width="22" height="28" rx="3" fill="#fff" stroke="${C.teal2}" stroke-width="2"/><path d="M14 16l3 3 6-6M14 26h12" stroke="${C.teal}" stroke-width="2" fill="none"/>`,
      ball: `<circle cx="20" cy="20" r="12" fill="${C.mint}" stroke="${C.teal2}" stroke-width="2"/><path d="M8 20h24M20 8v24" stroke="${C.teal2}" stroke-width="1.5"/>`,
    };
    const t = l === 'bn'
      ? { h: 'সত্যি, না ভুল ধারণা?', sub: 'কার্ডে চাপ দিলে উল্টে যাবে।', sign: 'ভুল ধারণা',
          c: [['sp', 'পিলে বড় হওয়া মানেই ক্যান্সার', 'সত্যি?', 'সংক্রমণ, লিভারের অসুখ, থ্যালাসেমিয়া সমেত অনেক কারণে হয়। ডাক্তার কারণ খোঁজেন।'],
            ['knife', 'বড় পিলে সবসময় কেটে বাদ দিতে হয়', 'সত্যি?', 'সাধারণত কারণের চিকিৎসা হয় আর পিলের ওপর নজর রাখা হয়। বাদ দেওয়া হয় শুধু কিছু ক্ষেত্রে।'],
            ['ball', 'পিলে বড় থাকলেও ফুটবল-কবাডি খেলায় অসুবিধা নেই', 'সত্যি?', 'চোট লাগলে বড় পিলে ফেটে যেতে পারে। ধাক্কাধাক্কির খেলা এড়িয়ে চলুন।']],
          cap: 'চোটের পর বাঁ পাঁজরের নিচে ব্যথা, মাথা ঘোরা বা বুক ধড়ফড় হলে সঙ্গে সঙ্গে হাসপাতালে যান। পিলে না থাকলে যেকোনো জ্বরেও তাই।' }
      : { h: 'True, or a myth?', sub: 'Tap a card to turn it over.', sign: 'A myth',
          c: [['sp', 'An enlarged spleen means cancer', 'True?', 'It has many causes, including infections, liver disease and thalassemia. The doctor looks for the cause.'],
            ['knife', 'An enlarged spleen always has to be removed', 'True?', 'Usually the cause is treated and the spleen is watched. It is removed only in some cases.'],
            ['ball', 'Football or kabaddi is fine with a big spleen', 'True?', 'A blow can make an enlarged spleen burst. Avoid contact sports.']],
          cap: 'Pain behind the left ribs, dizziness or a racing heartbeat after an injury, or any fever without a spleen, needs a hospital at once.' };
    const html = `<p class="try-h">${esc(t.h)}</p><p class="try-sub">${esc(t.sub)}</p><div class="flips">` +
      t.c.map(([i, front, tag, back]) => `<button type="button" class="flip" aria-pressed="false">` +
        `<span class="fc front"><svg viewBox="0 0 40 40" aria-hidden="true">${ic[i]}</svg><span class="q">${esc(front)}</span><span class="tag">${esc(tag)}</span></span>` +
        `<span class="fc back"><span class="k">${esc(t.sign)}</span><span>${esc(back)}</span></span></button>`).join('') + '</div>';
    return { cap: t.cap, cls: 'flipset', html };
  },
  'jaundice-cards'(l) {
    const ic = {
      eye: `<ellipse cx="20" cy="20" rx="15" ry="9" fill="#f3d56b" stroke="${C.ink}" stroke-width="2"/><circle cx="20" cy="20" r="5" fill="${C.ink}"/>`,
      cup: `<path d="M10 12h18v14a6 6 0 0 1-6 6h-6a6 6 0 0 1-6-6z" fill="${C.amberBg}" stroke="${C.amber}" stroke-width="2"/><path d="M28 16h3a3 3 0 0 1 0 6h-3" fill="none" stroke="${C.amber}" stroke-width="2"/>`,
      baby: `<circle cx="20" cy="14" r="7" fill="#f3d56b" stroke="${C.teal2}" stroke-width="2"/><path d="M10 34c0-8 4-12 10-12s10 4 10 12" fill="${C.mint}" stroke="${C.teal2}" stroke-width="2"/>`,
    };
    const t = l === 'bn'
      ? { h: 'সত্যি, না ভুল ধারণা?', sub: 'কার্ডে চাপ দিলে উল্টে যাবে।', sign: 'ভুল ধারণা',
          c: [['eye', 'চোখ হলুদ মানেই লিভারের জন্ডিস', 'সত্যি?', 'লোহিত কণিকা তাড়াতাড়ি ভেঙে গেলেও জন্ডিস হয়। সঙ্গে ফ্যাকাশে ভাব থাকলে ডাক্তারকে বলুন।'],
            ['cup', 'আখের রস আর তেল বন্ধ করলেই কামলা সারে', 'সত্যি?', 'এতে কারণের চিকিৎসা হয় না। ম্যালেরিয়া বা অ্যানিমিয়ার মতো কারণ খুঁজতে ডাক্তার দেখান।'],
            ['baby', 'নবজাতকের যেকোনো জন্ডিস দেরি করে দেখালেও চলে', 'সত্যি?', 'প্রথম দিনেই জন্ডিস, বা সঙ্গে খুব ঘুম, না খাওয়া, জ্বর বা গা ঠান্ডা হলে সঙ্গে সঙ্গে হাসপাতালে যান।']],
          cap: 'জন্ডিসের সঙ্গে গাঢ় প্রস্রাব, শ্বাসকষ্ট বা খুব জ্বর হলে সঙ্গে সঙ্গে হাসপাতালে যান।' }
      : { h: 'True, or a myth?', sub: 'Tap a card to turn it over.', sign: 'A myth',
          c: [['eye', 'Yellow eyes always mean liver jaundice', 'True?', 'Red cells breaking down too fast can also cause jaundice. If there is paleness too, tell the doctor.'],
            ['cup', 'Sugarcane juice and no oil will cure "kamla"', 'True?', 'This does not treat the cause. See a doctor to look for causes such as malaria or anaemia.'],
            ['baby', 'Any newborn jaundice can wait', 'True?', 'Jaundice in the first day, or with sleepiness, poor feeding, fever or a baby who feels cold, needs a hospital at once.']],
          cap: 'Jaundice with dark urine, breathlessness or a high fever needs a hospital at once.' };
    const html = `<p class="try-h">${esc(t.h)}</p><p class="try-sub">${esc(t.sub)}</p><div class="flips">` +
      t.c.map(([i, front, tag, back]) => `<button type="button" class="flip" aria-pressed="false">` +
        `<span class="fc front"><svg viewBox="0 0 40 40" aria-hidden="true">${ic[i]}</svg><span class="q">${esc(front)}</span><span class="tag">${esc(tag)}</span></span>` +
        `<span class="fc back"><span class="k">${esc(t.sign)}</span><span>${esc(back)}</span></span></button>`).join('') + '</div>';
    return { cap: t.cap, cls: 'flipset', html };
  },
  'chemo-cards'(l) {
    const ic = {
      drip: `<rect x="13" y="4" width="14" height="20" rx="4" fill="#EFE9FC" stroke="#8D74D8" stroke-width="2"/><rect x="13" y="14" width="14" height="10" rx="3" fill="#8D74D8"/><path d="M20 24v12" stroke="#8D74D8" stroke-width="2"/>`,
      hair: `<circle cx="20" cy="22" r="10" fill="${C.mint}" stroke="${C.teal2}" stroke-width="2"/><path d="M10 18c2-8 18-10 20 0" fill="none" stroke="${C.teal}" stroke-width="3" stroke-linecap="round"/>`,
      report: `<rect x="9" y="5" width="22" height="30" rx="3" fill="#fff" stroke="${C.teal2}" stroke-width="2"/><path d="M14 13h12M14 19h12M14 25h7" stroke="${C.teal2}" stroke-width="2"/>`,
      leaf: `<path d="M8 32C8 16 18 8 32 8c0 14-8 24-24 24z" fill="${C.mint}" stroke="${C.teal2}" stroke-width="2"/><path d="M10 30L26 14" stroke="${C.teal2}" stroke-width="2"/>`,
    };
    const t = l === 'bn'
      ? { h: 'সত্যি, না ভুল ধারণা?', sub: 'কার্ডে চাপ দিলে উল্টে যাবে।', sign: 'ভুল ধারণা',
          c: [['drip', 'কেমো শরীরটা চিরকালের মতো শেষ করে দেয়', 'সত্যি?', 'কিছুদিন শরীরের ওপর ধকল যায়, কারণ কেমো সুস্থ কোষেও লাগে। বেশিরভাগ পার্শ্বপ্রতিক্রিয়া চিকিৎসা শেষ হলে কমে যায়, তবে দু-একটা প্রভাব, যেমন সন্তান ধারণের ক্ষমতার ওপর, থেকে যেতে পারে, তাই শুরুর আগে টিমকে জিজ্ঞেস করুন।'],
            ['hair', 'কেমোতে চুল গেলে আর ফেরে না', 'সত্যি?', 'সাধারণত চুল আবার গজায়, প্রায়ই চিকিৎসা শেষের দুই থেকে তিন মাসের মধ্যে।'],
            ['report', 'পার্শ্বপ্রতিক্রিয়া কম মানে কেমো কাজ করছে না', 'সত্যি?', 'পার্শ্বপ্রতিক্রিয়া দেখে বোঝা যায় না। ডাক্তার পরীক্ষা আর স্ক্যান করে দেখেন।'],
            ['leaf', 'আগে কবিরাজি করে দেখি, কেমো পরে', 'সত্যি?', 'কিছু ভেষজ ওষুধ ক্ষতি করতে পারে বা কেমোর কাজ কমায়। কিছু খাওয়ার আগে হেমাটোলজিস্টকে বলুন, কেমো পিছোবেন না।']],
          cap: 'কেমো চলার সময় জ্বর, কাঁপুনি, হঠাৎ শ্বাসকষ্ট, বন্ধ না হওয়া রক্তপাত বা অকারণে মাড়ি থেকে রক্ত পড়া, এর কোনোটা হলে সঙ্গে সঙ্গে হাসপাতালে যান।' }
      : { h: 'True, or a myth?', sub: 'Tap a card to turn it over.', sign: 'A myth',
          c: [['drip', 'Chemo ruins the body for good', 'True?', 'It can be hard on the body for a while, because it also hits healthy cells. Most side effects settle after treatment ends, but a few, such as on fertility, can last, so ask the team before you start.'],
            ['hair', 'Hair lost to chemo never comes back', 'True?', 'Hair usually grows back, often within two or three months after treatment ends.'],
            ['report', 'Mild side effects mean chemo is not working', 'True?', 'Side effects do not show that. The doctor checks with tests and scans.'],
            ['leaf', 'Try kabiraji first, chemo later', 'True?', 'Some herbal medicines can harm or stop chemo working. Tell the hematologist first, and do not delay chemo.']],
          cap: 'During chemotherapy, a fever, shivering, sudden breathlessness, bleeding that will not stop or gums that bleed for no reason need a hospital at once.' };
    const html = `<p class="try-h">${esc(t.h)}</p><p class="try-sub">${esc(t.sub)}</p><div class="flips">` +
      t.c.map(([i, front, tag, back]) => `<button type="button" class="flip" aria-pressed="false">` +
        `<span class="fc front"><svg viewBox="0 0 40 40" aria-hidden="true">${ic[i]}</svg><span class="q">${esc(front)}</span><span class="tag">${esc(tag)}</span></span>` +
        `<span class="fc back"><span class="k">${esc(t.sign)}</span><span>${esc(back)}</span></span></button>`).join('') + '</div>';
    return { cap: t.cap, cls: 'flipset', html };
  },
  'intensive-cards'(l) {
    const ic = {
      flag: `<path d="M12 36V6" stroke="${C.teal}" stroke-width="2.5"/><path d="M12 6h18l-5 6 5 6H12z" fill="${C.amber}"/>`,
      bag: `<rect x="12" y="4" width="16" height="22" rx="5" fill="#fff" stroke="${C.red}" stroke-width="2"/><rect x="15" y="12" width="10" height="11" rx="3" fill="${C.red}"/><path d="M20 26v10" stroke="${C.red}" stroke-width="2"/>`,
      door: `<rect x="10" y="4" width="20" height="32" rx="3" fill="${C.mint}" stroke="${C.teal2}" stroke-width="2"/><circle cx="25" cy="21" r="2" fill="${C.teal}"/>`,
    };
    const t = l === 'bn'
      ? { h: 'সত্যি, না ভুল ধারণা?', sub: 'কার্ডে চাপ দিলে উল্টে যাবে।', sign: 'ভুল ধারণা',
          c: [['flag', 'রেমিশন মানেই চিকিৎসা শেষ', 'সত্যি?', 'পরের ধাপগুলো লিউকেমিয়া ফিরে আসার সম্ভাবনা কমায়। পুরো পরিকল্পনা মেনে চলুন।'],
            ['bag', 'বারবার রক্ত লাগছে মানে কেমো কাজ করছে না', 'সত্যি?', 'কিছুদিন ম্যারো যথেষ্ট রক্ত বানাতে পারে না। সেরে না ওঠা পর্যন্ত রক্ত দিয়ে ঘাটতি মেটানো হয়।'],
            ['door', 'দেখতে এলে রোগীর মন ভালো থাকে, সবাই আসুক', 'সত্যি?', 'কণিকা কম থাকার দিনগুলোয় জীবাণু বিপজ্জনক। কে দেখতে আসবেন, টিমকে জিজ্ঞেস করুন। সর্দি-কাশি থাকলে কেউ আসবেন না।']],
          cap: 'জ্বর, কাঁপুনি, শ্বাসকষ্ট, মাথা গুলিয়ে যাওয়া, বন্ধ না হওয়া রক্তপাত বা অকারণে মাড়ি থেকে রক্ত পড়া, এর কোনোটা হলে সঙ্গে সঙ্গে হাসপাতালে যান।' }
      : { h: 'True, or a myth?', sub: 'Tap a card to turn it over.', sign: 'A myth',
          c: [['flag', 'Remission means treatment is over', 'True?', 'The later phases lower the chance of the leukaemia coming back. Keep to the whole plan.'],
            ['bag', 'Needing blood again and again means chemo is failing', 'True?', 'For a while the marrow cannot make enough blood. Transfusions fill the gap until it recovers.'],
            ['door', 'Visitors cheer the patient up, so let everyone come', 'True?', 'On the low days germs are dangerous. Ask the team about visitors, and anyone with a cold or cough stays away.']],
          cap: 'A fever, shivering, difficult breathing, confusion, bleeding that will not stop or gums that bleed for no reason need a hospital at once.' };
    const html = `<p class="try-h">${esc(t.h)}</p><p class="try-sub">${esc(t.sub)}</p><div class="flips">` +
      t.c.map(([i, front, tag, back]) => `<button type="button" class="flip" aria-pressed="false">` +
        `<span class="fc front"><svg viewBox="0 0 40 40" aria-hidden="true">${ic[i]}</svg><span class="q">${esc(front)}</span><span class="tag">${esc(tag)}</span></span>` +
        `<span class="fc back"><span class="k">${esc(t.sign)}</span><span>${esc(back)}</span></span></button>`).join('') + '</div>';
    return { cap: t.cap, cls: 'flipset', html };
  },
  'pall-cards'(l) {
    const ic = {
      hand: `<path d="M8 22c6-2 10 2 16 0s8-6 8-6v10c0 6-6 10-12 10s-12-4-12-8z" fill="${C.mint}" stroke="${C.teal2}" stroke-width="2"/>`,
      drip: `<rect x="13" y="4" width="14" height="20" rx="4" fill="#EFE9FC" stroke="#8D74D8" stroke-width="2"/><rect x="13" y="14" width="14" height="10" rx="3" fill="#8D74D8"/><path d="M20 24v12" stroke="#8D74D8" stroke-width="2"/>`,
      wave: `<path d="M6 20c4-8 8-8 12 0s8 8 12 0" fill="none" stroke="${C.red}" stroke-width="3" stroke-linecap="round"/>`,
    };
    const t = l === 'bn'
      ? { h: 'সত্যি, না ভুল ধারণা?', sub: 'কার্ডে চাপ দিলে উল্টে যাবে।', sign: 'ভুল ধারণা',
          c: [['hand', 'প্যালিয়েটিভ মানে ডাক্তাররা হাল ছেড়ে দিয়েছেন', 'সত্যি?', 'যেকোনো পর্যায়ে, চিকিৎসার পাশাপাশি শুরু করা যায়। লক্ষ্য মানুষটাকে যতটা সম্ভব ভালো রাখা।'],
            ['drip', 'হালকা চিকিৎসায় কোনো লাভ নেই', 'সত্যি?', 'লক্ষ্য যতদিন সম্ভব ক্যান্সারকে আটকে রাখা আর কষ্ট কমানো, পার্শ্বপ্রতিক্রিয়াও কম। আপনার ক্ষেত্রে কী হতে পারে, জিজ্ঞেস করুন।'],
            ['wave', 'এই অসুখে ব্যথা সহ্য করতেই হয়', 'সত্যি?', 'ব্যথা আর শ্বাসকষ্ট কমানো যায়। ওষুধে কাজ না হলে টিমকে বলুন, নিজে বদলাবেন না।']],
          cap: 'জ্বর, বন্ধ না হওয়া রক্তপাত, অকারণে মাড়ি থেকে রক্ত পড়া, হঠাৎ শ্বাসকষ্ট বা হঠাৎ বেড়ে যাওয়া ব্যথা হলে সঙ্গে সঙ্গে হাসপাতালে যান।' }
      : { h: 'True, or a myth?', sub: 'Tap a card to turn it over.', sign: 'A myth',
          c: [['hand', 'Palliative means the doctors have given up', 'True?', 'It can begin at any stage, alongside treatment. It aims to help the person feel as well as possible.'],
            ['drip', 'Gentler treatment is no use', 'True?', 'It aims to keep the cancer under control for as long as possible and ease symptoms, with fewer side effects. Ask what it can do for you.'],
            ['wave', 'Pain has to be borne with this illness', 'True?', 'Pain and breathlessness can be eased. If a medicine is not working, tell the team, and never change it yourself.']],
          cap: 'A fever, bleeding that will not stop, gums that bleed for no reason, sudden breathlessness or pain that suddenly gets much worse needs a hospital at once.' };
    const html = `<p class="try-h">${esc(t.h)}</p><p class="try-sub">${esc(t.sub)}</p><div class="flips">` +
      t.c.map(([i, front, tag, back]) => `<button type="button" class="flip" aria-pressed="false">` +
        `<span class="fc front"><svg viewBox="0 0 40 40" aria-hidden="true">${ic[i]}</svg><span class="q">${esc(front)}</span><span class="tag">${esc(tag)}</span></span>` +
        `<span class="fc back"><span class="k">${esc(t.sign)}</span><span>${esc(back)}</span></span></button>`).join('') + '</div>';
    return { cap: t.cap, cls: 'flipset', html };
  },
  'hmb-cards'(l) {
    const ic = {
      girl: `<circle cx="20" cy="13" r="8" fill="${C.mint}" stroke="${C.teal2}" stroke-width="2"/><path d="M8 36c0-9 5-14 12-14s12 5 12 14z" fill="${C.mint}" stroke="${C.teal2}" stroke-width="2"/>`,
      ring: `<circle cx="20" cy="22" r="10" fill="none" stroke="${C.amber}" stroke-width="3"/><path d="M15 10l5-6 5 6z" fill="${C.amber}"/>`,
      pill: `<rect x="8" y="14" width="24" height="12" rx="6" fill="${C.mint}" stroke="${C.teal2}" stroke-width="2"/><path d="M20 14v12" stroke="${C.teal2}" stroke-width="2"/>`,
      tree: `<circle cx="20" cy="10" r="5" fill="${C.red}"/><circle cx="10" cy="30" r="5" fill="${C.rose}"/><circle cx="30" cy="30" r="5" fill="${C.rose}"/><path d="M20 15v6M20 21L10 25M20 21l10 4" stroke="${C.teal2}" stroke-width="2"/>`,
    };
    const t = l === 'bn'
      ? { h: 'সত্যি, না ভুল ধারণা?', sub: 'কার্ডে চাপ দিলে উল্টে যাবে।', sign: 'ভুল ধারণা',
          c: [['girl', 'প্রথম দিকের মাসিকে এত রক্ত যায়ই, অপেক্ষা করুন', 'সত্যি?', 'এক-দু ঘণ্টায় প্যাড ভিজলে বা সাত দিনের বেশি চললে অপেক্ষা নয়, ডাক্তার দেখান।'],
            ['ring', 'বিয়ের পর সব ঠিক হয়ে যাবে', 'সত্যি?', 'অপেক্ষায় কারণের চিকিৎসা হয় না, রক্তাল্পতা বাড়তে পারে।'],
            ['pill', 'আয়রন খেলেই সব মিটে যাবে', 'সত্যি?', 'আয়রনে রক্তাল্পতা সারাতে পারে, রক্তপাত থামে না। কারণটা খুঁজতে হবে।'],
            ['tree', 'এ বাড়ির মেয়েদের এমনই হয়, কিছু করার নেই', 'সত্যি?', 'বংশে চলা রক্তের অসুখ, যেমন ভন উইলিব্র্যান্ড ডিজিজ, হতে পারে। পরীক্ষা করান।']],
          cap: 'মেয়ে অজ্ঞান হলে, খুব ফ্যাকাশে হলে, হাঁফ ধরলে, অকারণে মাড়ি থেকে রক্ত পড়লে বা অন্য সময়ের চেয়ে বেশি পড়লে, বা রক্ত থামতে না চাইলে সঙ্গে সঙ্গে হাসপাতালে যান।' }
      : { h: 'True, or a myth?', sub: 'Tap a card to turn it over.', sign: 'A myth',
          c: [['girl', 'First periods are always this heavy, just wait', 'True?', 'A pad soaked every hour or two, or bleeding for more than seven days, needs a doctor, not waiting.'],
            ['ring', 'It will settle after marriage', 'True?', 'Waiting does not treat the cause, and the anaemia can grow worse.'],
            ['pill', 'Iron tablets will fix everything', 'True?', 'Iron can treat the anaemia, not the bleeding. The cause has to be found.'],
            ['tree', 'The women in our family are just like this', 'True?', 'An inherited bleeding disorder such as von Willebrand disease is possible. Ask for tests.']],
          cap: 'If she faints, turns very pale, is breathless, her gums bleed for no reason or more than usual for her, or the bleeding will not stop, go to a hospital at once.' };
    const html = `<p class="try-h">${esc(t.h)}</p><p class="try-sub">${esc(t.sub)}</p><div class="flips">` +
      t.c.map(([i, front, tag, back]) => `<button type="button" class="flip" aria-pressed="false">` +
        `<span class="fc front"><svg viewBox="0 0 40 40" aria-hidden="true">${ic[i]}</svg><span class="q">${esc(front)}</span><span class="tag">${esc(tag)}</span></span>` +
        `<span class="fc back"><span class="k">${esc(t.sign)}</span><span>${esc(back)}</span></span></button>`).join('') + '</div>';
    return { cap: t.cap, cls: 'flipset', html };
  },
  'bruise-cards'(l) {
    const ic = {
      ball: `<circle cx="20" cy="20" r="13" fill="#fff" stroke="${C.teal2}" stroke-width="2"/><path d="M20 12l6 5-2 7h-8l-2-7z" fill="${C.teal2}"/>`,
      tube: `<rect x="8" y="16" width="20" height="10" rx="3" fill="${C.mint}" stroke="${C.teal2}" stroke-width="2"/><path d="M28 18h5v6h-5" fill="${C.teal2}"/>`,
      dots: `<circle cx="12" cy="14" r="3" fill="${C.red}"/><circle cx="24" cy="12" r="2.5" fill="${C.red}"/><circle cx="18" cy="24" r="3" fill="${C.red}"/><circle cx="30" cy="26" r="2.5" fill="${C.red}"/><circle cx="10" cy="30" r="2" fill="${C.red}"/>`,
      pill: `<rect x="8" y="14" width="24" height="12" rx="6" fill="${C.mint}" stroke="${C.teal2}" stroke-width="2"/><path d="M20 14v12" stroke="${C.teal2}" stroke-width="2"/>`,
    };
    const t = l === 'bn'
      ? { h: 'সত্যি, না ভুল ধারণা?', sub: 'কার্ডে চাপ দিলে উল্টে যাবে।', sign: 'ভুল ধারণা',
          c: [['ball', 'বাচ্চার সব কালশিটেই খেলতে গিয়ে পড়ে যাওয়ার', 'সত্যি?', 'চোট ছাড়া, পিঠে বা পেটে, বা লাল ফুটকির সঙ্গে কালশিটে হলে ডাক্তার দেখান, উনি রক্ত পরীক্ষা করতে বলতে পারেন।'],
            ['tube', 'যেকোনো ছোপে মলম লাগিয়ে অপেক্ষা করলেই হবে', 'সত্যি?', 'চোট লেগে হওয়া কালশিটে অপেক্ষা করতে পারে। চোট ছাড়া ছোপ বা লাল ফুটকি থাকলে আগে ডাক্তার দেখান। চোট ছাড়া কয়েকটা বড় ছোপ হলে এখনই হাসপাতালে যান।'],
            ['dots', 'পায়ের ছোট লাল ফুটকি ঘামাচি', 'সত্যি?', 'প্লেটলেট কম থাকার দাগ হতে পারে। ডাক্তার দেখান। সঙ্গে জ্বর বা খুব ক্লান্তি থাকলে এখনই হাসপাতালে যান।'],
            ['pill', 'কালশিটের ব্যথায় আইবুপ্রোফেন দেওয়াই যায়', 'সত্যি?', 'প্লেটলেট কম থাকলে এতে রক্তপাত বাড়তে পারে। আগে ডাক্তারকে জিজ্ঞেস করুন।']],
          cap: 'চোট ছাড়া কয়েকটা বড় কালশিটে পড়লে, একটা বাড়তেই থাকলে, চোট ছাড়া কালশিটে বা লাল ফুটকির সঙ্গে জ্বর বা খুব ক্লান্তি থাকলে, বাচ্চা ঝিমিয়ে পড়লে, অকারণে মাড়ি দিয়ে রক্ত পড়লে, বা রক্ত বন্ধ না হলে এখনই হাসপাতালে যান। যে বাচ্চার সহজে রক্ত পড়ে বা যে রক্ত পাতলা করার ওষুধ খায়, তার মাথায় যেকোনো চোট লাগলেও এখনই যান।' }
      : { h: 'True, or a myth?', sub: 'Tap a card to turn it over.', sign: 'A myth',
          c: [['ball', 'Every bruise on a child is from a fall at play', 'True?', 'Bruises without a knock, on the back or tummy, or with red dots, need a doctor, who may ask for a blood test.'],
            ['tube', 'Rub in an ointment and wait for any patch to fade', 'True?', 'A bruise from a clear knock can wait. Patches without a knock, or with red dots, need a doctor first. Several large ones need a hospital now.'],
            ['dots', 'Tiny red dots on the legs are just a heat rash', 'True?', 'They can be bleeding spots from low platelets. Show them to a doctor. With a fever or great tiredness, go to a hospital now.'],
            ['pill', 'Ibuprofen is fine for the pain of a bruise', 'True?', 'With low platelets it can make bleeding worse. Ask the doctor first.']],
          cap: 'Go to a hospital now if there are several large bruises without a knock, if one keeps growing, if red spots, or bruises without a knock, come with a fever or great tiredness, if the child is drowsy, if the gums bleed for no reason, or if bleeding will not stop. Go now too for any knock to the head in a child who bleeds easily or takes a blood thinner.' };
    const html = `<p class="try-h">${esc(t.h)}</p><p class="try-sub">${esc(t.sub)}</p><div class="flips">` +
      t.c.map(([i, front, tag, back]) => `<button type="button" class="flip" aria-pressed="false">` +
        `<span class="fc front"><svg viewBox="0 0 40 40" aria-hidden="true">${ic[i]}</svg><span class="q">${esc(front)}</span><span class="tag">${esc(tag)}</span></span>` +
        `<span class="fc back"><span class="k">${esc(t.sign)}</span><span>${esc(back)}</span></span></button>`).join('') + '</div>';
    return { cap: t.cap, cls: 'flipset', html };
  },
  'gene-cards'(l) {
    const ic = {
      report: `<rect x="9" y="5" width="22" height="30" rx="3" fill="#fff" stroke="${C.teal2}" stroke-width="2"/><path d="M14 13h12M14 19h12M14 25h7" stroke="${C.teal2}" stroke-width="2"/>`,
      family: `<circle cx="13" cy="12" r="5" fill="${C.teal}"/><circle cx="27" cy="12" r="5" fill="${C.teal}"/><circle cx="20" cy="26" r="4" fill="${C.rose}"/><path d="M8 34c0-6 3-9 5-9s5 3 5 9M22 34c0-6 3-9 5-9s5 3 5 9" fill="${C.teal}"/>`,
      clock: `<circle cx="20" cy="20" r="13" fill="#fff" stroke="${C.teal2}" stroke-width="2"/><path d="M20 12v9l6 3" stroke="${C.teal}" stroke-width="2.5" fill="none" stroke-linecap="round"/>`,
      repeat: `<path d="M10 20a10 10 0 0 1 17-7" fill="none" stroke="${C.teal2}" stroke-width="2.5"/><path d="M27 8v6h-6" fill="none" stroke="${C.teal2}" stroke-width="2.5"/><path d="M30 20a10 10 0 0 1-17 7" fill="none" stroke="${C.teal2}" stroke-width="2.5"/><path d="M13 32v-6h6" fill="none" stroke="${C.teal2}" stroke-width="2.5"/>`,
    };
    const t = l === 'bn'
      ? { h: 'সত্যি, না ভুল ধারণা?', sub: 'কার্ডে চাপ দিলে উল্টে যাবে।', sign: 'ভুল ধারণা',
          c: [['report', 'রোগ তো ধরা পড়েছে, আর পরীক্ষা মানে টাকা নষ্ট', 'সত্যি?', 'রোগ ধরা পড়লে নাম জানা যায়। জেনেটিক পরীক্ষা অনেক সময় ঠিক করে কোন ওষুধ কাজ করবে আর চিকিৎসা কতটা জোরালো হবে। কোন পরীক্ষা লাগবে আর তাতে কী বদলাবে, জিজ্ঞেস করুন।'],
            ['family', 'লিউকেমিয়ায় জিনের বদল মানে বাচ্চাদেরও হবে', 'সত্যি?', 'বেশিরভাগ বদল জীবদ্দশায়, শুধু ক্যান্সারের কোষে হয়, সন্তানের মধ্যে যায় না।'],
            ['clock', 'ফল না আসা পর্যন্ত কোনো চিকিৎসাই হবে না', 'সত্যি?', 'যে চিকিৎসা অপেক্ষা করতে পারে না, তা আগে শুরু হয়, ফল এলে পরিকল্পনা ঠিক করা হয়।'],
            ['repeat', 'চিকিৎসা শুরু হলে আর পরীক্ষা লাগে না', 'সত্যি?', 'কিছু পরীক্ষা চিকিৎসার মাঝে আবার হয়, চিকিৎসা কতটা কাজ করছে দেখতে।']],
          cap: 'ফলের অপেক্ষায় থাকার সময় জ্বর, বন্ধ না হওয়া রক্তপাত বা খুব শ্বাসকষ্ট হলে সঙ্গে সঙ্গে হাসপাতালে যান।' }
      : { h: 'True, or a myth?', sub: 'Tap a card to turn it over.', sign: 'A myth',
          c: [['report', 'The diagnosis is made, so more tests waste money', 'True?', 'The diagnosis gives the name. Genetic tests often decide which medicine will work and how strong the plan must be. Ask which tests you need and what each will change.'],
            ['family', 'A gene change in leukaemia means my children will get it', 'True?', 'Most changes happen during life, in the cancer cells only, and are not passed on.'],
            ['clock', 'I must go without any treatment until the results come', 'True?', 'Treatment that cannot wait starts first, and the plan is adjusted when results come.'],
            ['repeat', 'Once treatment starts, no more tests are needed', 'True?', 'Some tests are repeated during treatment to see how well it is working.']],
          cap: 'While waiting for results, a fever, bleeding that will not stop or severe breathlessness needs a hospital at once.' };
    const html = `<p class="try-h">${esc(t.h)}</p><p class="try-sub">${esc(t.sub)}</p><div class="flips">` +
      t.c.map(([i, front, tag, back]) => `<button type="button" class="flip" aria-pressed="false">` +
        `<span class="fc front"><svg viewBox="0 0 40 40" aria-hidden="true">${ic[i]}</svg><span class="q">${esc(front)}</span><span class="tag">${esc(tag)}</span></span>` +
        `<span class="fc back"><span class="k">${esc(t.sign)}</span><span>${esc(back)}</span></span></button>`).join('') + '</div>';
    return { cap: t.cap, cls: 'flipset', html };
  },
  'karyo-cards'(l) {
    const ic = {
      clock: `<circle cx="20" cy="20" r="13" fill="#fff" stroke="${C.teal2}" stroke-width="2"/><path d="M20 12v9l6 3" stroke="${C.teal}" stroke-width="2.5" fill="none" stroke-linecap="round"/>`,
      lens: `<circle cx="17" cy="17" r="10" fill="#fff" stroke="${C.teal2}" stroke-width="2.5"/><path d="M25 25l9 9" stroke="${C.teal2}" stroke-width="3" stroke-linecap="round"/>`,
      report: `<rect x="9" y="5" width="22" height="30" rx="3" fill="#fff" stroke="${C.teal2}" stroke-width="2"/><path d="M14 13h12M14 19h12M14 25h7" stroke="${C.teal2}" stroke-width="2"/>`,
      family: `<circle cx="13" cy="12" r="5" fill="${C.teal}"/><circle cx="27" cy="12" r="5" fill="${C.teal}"/><circle cx="20" cy="26" r="4" fill="${C.rose}"/><path d="M8 34c0-6 3-9 5-9s5 3 5 9M22 34c0-6 3-9 5-9s5 3 5 9" fill="${C.teal}"/>`,
    };
    const t = l === 'bn'
      ? { h: 'সত্যি, না ভুল ধারণা?', sub: 'কার্ডে চাপ দিলে উল্টে যাবে।', sign: 'ভুল ধারণা',
          c: [['clock', 'ক্যারিওটাইপের রিপোর্ট এক-দুদিনেই আসা উচিত', 'সত্যি?', 'কোষ আগে বাড়াতে হয়, তাই সাধারণত প্রায় দু সপ্তাহ লাগে।'],
            ['lens', 'ক্যারিওটাইপে সব জিনের বদল ধরা পড়ে', 'সত্যি?', 'শুধু বড় বদল। ছোট বদলের জন্য ফিশ, পিসিআর বা এনজিএস লাগতে পারে।'],
            ['report', 'ক্যারিওটাইপে বদল নেই মানে ক্যান্সার নেই', 'সত্যি?', 'অনেক রক্তের ক্যান্সারের বদল এত ছোট যে ক্যারিওটাইপে দেখা যায় না। হেমাটোলজিস্টকে জিজ্ঞেস করুন।'],
            ['family', 'লিউকেমিয়ার ক্রোমোজোমের বদল সন্তানের হবে', 'সত্যি?', 'এই বদল সাধারণত জীবদ্দশায় ক্যান্সারের কোষেই হয়, সন্তানের মধ্যে যায় না।']],
          cap: 'ফলের অপেক্ষায় থাকার সময় জ্বর, বন্ধ না হওয়া রক্তপাত বা খুব শ্বাসকষ্ট হলে সঙ্গে সঙ্গে হাসপাতালে যান।' }
      : { h: 'True, or a myth?', sub: 'Tap a card to turn it over.', sign: 'A myth',
          c: [['clock', 'A karyotype report should come in a day or two', 'True?', 'The cells must be grown first, so it usually takes about two weeks.'],
            ['lens', 'A karyotype finds every gene change', 'True?', 'Only large changes. Small ones may need FISH, PCR or NGS.'],
            ['report', 'No change on the karyotype means no cancer', 'True?', 'Many blood cancers have changes too small for a karyotype to see. Ask your hematologist.'],
            ['family', 'A chromosome change in leukaemia will pass to my children', 'True?', 'It usually happened during life in the cancer cells, and is not passed on.']],
          cap: 'While waiting for results, a fever, bleeding that will not stop or severe breathlessness needs a hospital at once.' };
    const html = `<p class="try-h">${esc(t.h)}</p><p class="try-sub">${esc(t.sub)}</p><div class="flips">` +
      t.c.map(([i, front, tag, back]) => `<button type="button" class="flip" aria-pressed="false">` +
        `<span class="fc front"><svg viewBox="0 0 40 40" aria-hidden="true">${ic[i]}</svg><span class="q">${esc(front)}</span><span class="tag">${esc(tag)}</span></span>` +
        `<span class="fc back"><span class="k">${esc(t.sign)}</span><span>${esc(back)}</span></span></button>`).join('') + '</div>';
    return { cap: t.cap, cls: 'flipset', html };
  },
  // IHC: four worries; each card turns over to what the chapter says.
  'ihc-cards'(l) {
    const ic = {
      plus: `<circle cx="20" cy="20" r="14" fill="${C.mint}" stroke="${C.teal2}" stroke-width="2.4"/><path d="M20 13v14M13 20h14" stroke="${C.teal2}" stroke-width="3" stroke-linecap="round"/>`,
      minus: `<circle cx="20" cy="20" r="14" fill="${C.amberBg}" stroke="${C.amber}" stroke-width="2.4"/><path d="M13 20h14" stroke="${C.ink}" stroke-width="3" stroke-linecap="round"/>`,
      block: `<rect x="7" y="13" width="26" height="18" rx="3" fill="#F6E7C8" stroke="${C.amber}" stroke-width="2.4"/><ellipse cx="20" cy="22" rx="7" ry="5" fill="${C.rose}"/>`,
      report: `<rect x="9" y="5" width="22" height="30" rx="3" fill="#fff" stroke="${C.teal2}" stroke-width="2"/><path d="M14 13h12M14 19h12M14 25h7" stroke="${C.muted}" stroke-width="2" stroke-linecap="round"/>`,
    };
    const t = l === 'bn'
      ? { h: 'সত্যি, না ভুল ধারণা?', sub: 'কার্ডে চাপ দিলে উল্টে যাবে।', sign: 'ভুল ধারণা',
          c: [['plus', 'CD20 পজিটিভ মানে ক্যান্সার', 'সত্যি?', 'এর মানে কোষে এই চিহ্নটা আছে। সুস্থ বি কোষে থাকে, লিম্ফোমার কোষেও থাকতে পারে।'],
            ['minus', 'মাইনাস মানে খারাপ খবর', 'সত্যি?', 'শুধু একটা মাইনাস দেখে কিছু বলা যায় না। প্যাথোলজিস্ট সব মিলিয়ে পড়েন।'],
            ['block', 'আইএইচসি মানে আবার অপারেশন', 'সত্যি?', 'সাধারণত আগের মোমের ব্লক থেকেই নতুন ফালি কেটে রং করা হয়।'],
            ['report', 'লিম্ফোমা তো জানাই গেছে, আইএইচসি বাড়তি', 'সত্যি?', 'লিম্ফোমার অনেক ধরন। কোন ধরন জানলে তবেই ঠিক চিকিৎসা বাছা যায়।']],
          cap: 'পুরো রিপোর্ট কবে আসবে জেনে নিন, আর শেষের সিদ্ধান্তটা হেমাটোলজিস্টের কাছে বুঝে নিন।' }
      : { h: 'True, or a myth?', sub: 'Tap a card to turn it over.', sign: 'A myth',
          c: [['plus', 'CD20 positive means cancer', 'True?', 'It means the cells carry this marker. Healthy B cells do, and lymphoma cells can too.'],
            ['minus', 'A minus is bad news', 'True?', 'One minus on its own says little. The pathologist reads them all together.'],
            ['block', 'IHC means another operation', 'True?', 'Usually new slices are cut from the wax block that is already there.'],
            ['report', 'They know it is lymphoma, so IHC is extra', 'True?', 'Lymphoma has many types. The type has to be known to choose the treatment.']],
          cap: 'Ask when the full report will come, and go through the conclusion at the end with your hematologist.' };
    const html = `<p class="try-h">${esc(t.h)}</p><p class="try-sub">${esc(t.sub)}</p><div class="flips">` +
      t.c.map(([i, front, tag, back]) => `<button type="button" class="flip" aria-pressed="false">` +
        `<span class="fc front"><svg viewBox="0 0 40 40" aria-hidden="true">${ic[i]}</svg><span class="q">${esc(front)}</span><span class="tag">${esc(tag)}</span></span>` +
        `<span class="fc back"><span class="k">${esc(t.sign)}</span><span>${esc(back)}</span></span></button>`).join('') + '</div>';
    return { cap: t.cap, cls: 'flipset', html };
  },
  // Flow cytometry: tap a situation to see what the doctor wants to know and what the reader can ask.
  'pt-ask'(l) {
    const t = l === 'bn'
      ? { h: 'আপনার রিপোর্টে কোনটা দাগানো?', sub: 'নামটায় চাপ দিন।', pick: 'উপরে একটা বেছে নিন।', rows: ['এটা কী দেখে', 'আপনি কী জিজ্ঞেস করতে পারেন'],
          p: [['পিটি', 'এক দল ক্লটিং ফ্যাক্টর দিয়ে রক্ত জমাট বাঁধতে কত সময় লাগে।', 'আবার পরীক্ষা লাগবে কি? আমার কোনো ওষুধের জন্য এমন হচ্ছে না তো?'],
            ['এপিটিটি', 'ফ্যাক্টরের আর একটা দল দিয়ে কত সময় লাগে।', 'মিক্সিং টেস্ট বা ফ্যাক্টর পরীক্ষা কি লাগবে?'],
            ['ফাইব্রিনোজেন', 'জমাটের সুতো বানানোর প্রোটিনটা কতটা ভালো কাজ করছে।', 'আবার মাপা হবে কি, আর কবে?'],
            ['আইএনআর', 'পিটি থেকে বের করা, মূলত ওয়ারফারিন কেমন কাজ করছে দেখতে।', 'ওয়ারফারিন কতটা খাব, আর পরের পরীক্ষা কবে?']],
          cap: 'রিপোর্ট দেখে নিজে থেকে কোনো ওষুধ শুরু, বন্ধ বা বদল করবেন না। রক্ত না থামলে, অকারণে মাড়ি থেকে রক্ত পড়লে, মাথায় চোট লাগলে বা পায়খানা কালো হলে সঙ্গে সঙ্গে হাসপাতালে যান।' }
      : { h: 'Which one is marked on your report?', sub: 'Tap the name.', pick: 'Choose one above.', rows: ['What it looks at', 'What you can ask'],
          p: [['PT', 'How long blood takes to clot through one group of clotting factors.', 'Should it be repeated? Could one of my medicines be the reason?'],
            ['APTT', 'How long it takes through another group of factors.', 'Do I need a mixing test or factor tests?'],
            ['Fibrinogen', 'How well the protein that makes the threads of the clot is working.', 'Will it be measured again, and when?'],
            ['INR', 'Worked out from the PT, mostly to see how warfarin is working.', 'How much warfarin should I take, and when is my next test?']],
          cap: 'Do not start, stop or change any medicine because of the report. Bleeding that will not stop, gums that bleed for no reason, a knock to the head or black stools need a hospital at once.' };
    const w = (s) => `<rect x="8" y="10" width="36" height="32" rx="6" fill="#fff" stroke="${C.teal2}" stroke-width="2.4"/><text x="26" y="31" text-anchor="middle" font-size="13" font-weight="700" fill="${C.teal2}">${s}</text>`;
    return pickList(t, [w('PT'), w('aPTT').replace('font-size="13"', 'font-size="12"'),
      `<path d="M10 14c12 12 20-10 32 6M10 28c10-12 22 12 32-2M12 40c10-8 18 4 28-4" fill="none" stroke="${C.amber}" stroke-width="3.4" stroke-linecap="round"/><circle cx="26" cy="26" r="6" fill="#7A5AD1"/>`, w('INR')]);
  },
  'mix-ask'(l) {
    const t = l === 'bn'
      ? { h: 'আপনার রিপোর্টে কী লেখা?', sub: 'যেটা মিলছে, সেটায় চাপ দিন।', pick: 'উপরে একটা বেছে নিন।', rows: ['ডাক্তার এরপর কী খোঁজেন', 'আপনি কী জিজ্ঞেস করতে পারেন'],
          p: [['Corrected', 'কোন ক্লটিং ফ্যাক্টরটা কম।', 'কোন ফ্যাক্টর মাপা হবে, আর কবে?'],
            ['Not corrected', 'কোন অ্যান্টিবডি জমাট বাঁধায় বাধা দিচ্ছে।', 'এটা কি সেই রকম, যাতে রক্ত পড়ে?'],
            ['দুবার মাপা', 'গরম রাখার পরে সময় বদলায় কিনা। কিছু অ্যান্টিবডি ধীরে কাজ করে।', 'দুবারের ফলে কি তফাত ছিল?'],
            ['Lupus anticoagulant', 'কয়েক মাস পরেও এটা থেকে গেছে কিনা।', 'আবার পরীক্ষা কবে, আর আমার জন্য এর মানে কী?']],
          cap: 'রিপোর্ট দেখে নিজে থেকে কোনো ওষুধ বদলাবেন না। চোট ছাড়া বড় বড় কালশিটে পড়লে, অকারণে মাড়ি থেকে রক্ত পড়লে বা রক্ত না থামলে সঙ্গে সঙ্গে হাসপাতালে যান।' }
      : { h: 'What does your report say?', sub: 'Tap the one that matches.', pick: 'Choose one above.', rows: ['What the doctor looks for next', 'What you can ask'],
          p: [['Corrected', 'Which clotting factor is low.', 'Which factors will be measured, and when?'],
            ['Not corrected', 'Which antibody is slowing the clot.', 'Is it the kind that causes bleeding?'],
            ['Two results', 'Whether the time changes after warming. Some antibodies act slowly.', 'Were the two results different?'],
            ['Lupus anticoagulant', 'Whether it is still there some months later.', 'When will it be repeated, and what does it mean for me?']],
          cap: 'Do not change any medicine because of the report. Large bruises that came without a knock, gums that bleed for no reason, or bleeding that will not stop, need a hospital at once.' };
    const tb = (f, x = '') => `<path d="M17 8v26a9 9 0 0 0 18 0V8" fill="#fff" stroke="${C.teal2}" stroke-width="2.4"/><path d="M19 18v16a7 7 0 0 0 14 0V18z" fill="${f}"/><path d="M13 8h26" stroke="${C.teal2}" stroke-width="3" stroke-linecap="round"/>${x}`;
    const yy = `<path d="M26 38v-8l-5-7M26 30l5-7" fill="none" stroke="${C.red}" stroke-width="2.8" stroke-linecap="round"/>`;
    return pickList(t, [tb('#E3AE55', `<path d="M19 24c5 5 9-4 14 2M20 33c4-4 8 3 12-1" fill="none" stroke="${C.ink}" stroke-width="1.8"/>`), tb('#F6E3B4', yy),
      `<circle cx="26" cy="27" r="17" fill="#fff" stroke="${C.teal2}" stroke-width="2.4"/><path d="M26 16v11l8 5" fill="none" stroke="${C.red}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`,
      `<path d="M26 44V29L13 13M26 29l13-16" fill="none" stroke="${C.red}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`]);
  },
  'plt-list'(l) {
    const t = l === 'bn'
      ? { h: 'পরীক্ষার আগে কী জানাবেন?', sub: 'যেটা আপনার বেলায় খাটে, চাপ দিন।', pick: 'উপরে একটা বেছে নিন।', rows: ['কেন জানা দরকার', 'কী করবেন'],
          p: [['হার্ট, স্টেন্ট বা স্ট্রোকের ট্যাবলেট', 'এগুলোর কাজই প্লেটলেটকে জোট বাঁধতে না দেওয়া।', 'বন্ধ করবেন না। যিনি ওষুধ দিয়েছেন আর যিনি পরীক্ষা করতে বলেছেন, দুজনকেই জানান।'],
            ['ব্যথার ওষুধ', 'কয়েকদিন আগে খেলেও কোনো কোনোটা ফল বদলে দিতে পারে।', 'নাম আর তারিখ লিখে রাখুন। কতদিন অপেক্ষা করবেন, ডাক্তারের কাছে জেনে নিন।'],
            ['ভেষজ জিনিস, সাপ্লিমেন্ট', 'কিছু কিছু প্লেটলেটের কাজে প্রভাব ফেলতে পারে।', 'কৌটো বা প্যাকেটটা সঙ্গে নিয়ে গিয়ে দেখান।'],
            ['প্লেটলেটের সংখ্যা কম', 'সংখ্যা কম থাকলে এই পদ্ধতি ভালো কাজ করে না।', 'শেষ সিবিসি রিপোর্ট নিয়ে যান, জেনে নিন অন্য পদ্ধতি লাগবে কিনা।']],
          cap: 'হার্ট, স্টেন্ট বা স্ট্রোকের ওষুধ নিজে থেকে একদিনও বাদ দেবেন না। বুকে ব্যথা হলে, অকারণে মাড়ি থেকে রক্ত পড়লে, বা রক্ত না থামলে সঙ্গে সঙ্গে হাসপাতালে যান।' }
      : { h: 'What should you tell them before the test?', sub: 'Tap the one that fits you.', pick: 'Choose one above.', rows: ['Why it matters', 'What to do'],
          p: [['Tablets for the heart, a stent or a stroke', 'Their job is to keep platelets from sticking.', 'Do not stop them. Tell the doctor who prescribed them and the doctor who asked for the test.'],
            ['Painkillers', 'Some can change the result even days later.', 'Write down the name and the date. Ask the doctor how long to wait.'],
            ['Herbal products and supplements', 'Some may affect how platelets work.', 'Take the bottle or packet with you and show it.'],
            ['A low platelet count', 'This method does not work well when the count is low.', 'Take your last blood count and ask whether another method is needed.']],
          cap: 'Never miss even a day of a heart, stent or stroke medicine on your own. Chest pain, gums that bleed for no reason, or bleeding that will not stop need a hospital at once.' };
    return pickList(t, [
      `<path d="M26 43C12 33 7 26 9 18c2-8 13-9 17-1 4-8 15-7 17 1 2 8-3 15-17 25z" fill="${C.red}"/>`,
      SI.tab, SI.leaf, SI.plt.replace(/<ellipse[^>]*>/g, (m, o, s) => (s.slice(0, o).split('<ellipse').length - 1) % 2 ? m : '')]);
  },
  'factor-cards'(l) {
    const ic = {
      kid: `<circle cx="20" cy="11" r="6" fill="${C.teal}"/><path d="M10 35c0-10 4-15 10-15s10 5 10 15z" fill="${C.teal}"/>`,
      girl: `<circle cx="20" cy="10" r="6" fill="${C.red}"/><path d="M20 17l11 18H9z" fill="${C.red}"/>`,
      drop: `<path d="M20 6c-6 9-10 15-10 20a10 10 0 0 0 20 0c0-5-4-11-10-20z" fill="${C.red}" opacity=".8"/>`,
      report: `<rect x="9" y="5" width="22" height="30" rx="3" fill="#fff" stroke="${C.teal2}" stroke-width="2"/><path d="M14 13h12M14 19h12M14 25h7" stroke="${C.teal2}" stroke-width="2"/>`,
    };
    const t = l === 'bn'
      ? { h: 'সত্যি, না ভুল ধারণা?', sub: 'কার্ডে চাপ দিলে উল্টে যাবে।', sign: 'ভুল ধারণা',
          c: [['drop', 'মাইল্ড হিমোফিলিয়ায় ভয়ের কিছু নেই', 'মাথায় চোট লাগলে বা অপারেশনে মাইল্ডেও বিপজ্জনক রক্তক্ষরণ হতে পারে। আগেই ডাক্তারকে জানান।'],
            ['girl', 'মেয়েদের ফ্যাক্টর কম হয় না', 'যে মহিলা জিনটা বহন করেন, তাঁরও কম হতে পারে। অপারেশন বা প্রসবের আগে মাপা যায়।'],
            ['report', 'এপিটিটি ঠিক থাকলে হিমোফিলিয়া নেই', 'মাইল্ড হিমোফিলিয়ায় এপিটিটি সীমার মধ্যে আসতে পারে। ফ্যাক্টর মাপতে হয়।'],
            ['kid', 'বাড়িতে কারও না থাকলে বাচ্চারও হবে না', 'মোটামুটি তিনজনে একজনের পরিবারে আর কারও এই অসুখের কথা জানা থাকে না।']],
          q: 'সত্যি?', cap: 'হিমোফিলিয়া থাকলে মাথায় যেকোনো চোটে সঙ্গে সঙ্গে হাসপাতালে যান, শরীর ভালো লাগলেও।' }
      : { h: 'True, or a myth?', sub: 'Tap a card to turn it over.', sign: 'A myth',
          c: [['drop', 'Mild haemophilia is nothing to worry about', 'Even mild haemophilia can bleed dangerously after a head injury or an operation. Tell the doctor beforehand.'],
            ['girl', 'Girls and women do not have low factor', 'A woman who carries the gene can have a low level. It can be measured before an operation or a birth.'],
            ['report', 'If the APTT is fine, it is not haemophilia', 'The APTT can be within the range in mild haemophilia. The factor itself has to be measured.'],
            ['kid', 'Nobody at home has it, so the child cannot', 'In about one in three people with haemophilia, nobody else in the family is known to have it.']],
          q: 'True?', cap: 'For someone with haemophilia, any injury to the head needs a hospital at once, even if they feel well.' };
    const html = `<p class="try-h">${esc(t.h)}</p><p class="try-sub">${esc(t.sub)}</p><div class="flips">` +
      t.c.map(([i, front, back]) => `<button type="button" class="flip" aria-pressed="false">` +
        `<span class="fc front"><svg viewBox="0 0 40 40" aria-hidden="true">${ic[i]}</svg><span class="q">${esc(front)}</span><span class="tag">${esc(t.q)}</span></span>` +
        `<span class="fc back"><span class="k">${esc(t.sign)}</span><span>${esc(back)}</span></span></button>`).join('') + '</div>';
    return { cap: t.cap, cls: 'flipset', html };
  },
  'inhib-ask'(l) {
    const t = l === 'bn'
      ? { h: 'কোন অবস্থাটা আপনার মতো?', sub: 'সেটায় চাপ দিন।', pick: 'উপরে একটা বেছে নিন।', rows: ['কেন ইনহিবিটর খোঁজা হয়', 'এখন কী করবেন'],
          p: [['বাচ্চার ফ্যাক্টর দেওয়া সবে শুরু হয়েছে', 'চিকিৎসার প্রথম দিকেই ইনহিবিটর বেশি হয়।', 'টিমের কাছে জেনে নিন, পরীক্ষাটা কবে কবে হবে।'],
            ['ফ্যাক্টরে আগের মতো কাজ হচ্ছে না', 'হয়তো কোনো ইনহিবিটর ফ্যাক্টরকে আটকে দিচ্ছে।', 'রক্তক্ষরণ না কমলে এখনই হাসপাতালে যান, পথেই টিমকে ফোন করুন। শুধু আগের চেয়ে ঘনঘন রক্তক্ষরণ হলে আজই টিমকে ফোন করুন। নিজে থেকে ফ্যাক্টর বাড়াবেন না, বন্ধও করবেন না।'],
            ['সামনে অপারেশন', 'ইনহিবিটর থাকলে রক্তক্ষরণ আটকানোর পরিকল্পনা বদলে যায়।', 'দিন ঠিক হওয়ার আগেই পরীক্ষার কথা তুলুন।'],
            ['হিমোফিলিয়া নেই, হঠাৎ বড় কালশিটে', 'শরীর নিজের ফ্যাক্টরের বিরুদ্ধে অ্যান্টিবডি বানিয়ে থাকতে পারে।', 'কয়েকটা পড়লে, একটা বাড়তেই থাকলে বা রক্ত পড়লে এখনই হাসপাতালে যান। একটাই হলে আজই ডাক্তার দেখান।']],
          cap: 'হিমোফিলিয়া বা ইনহিবিটর থাকলে, মাথায় চোট লাগলে, অকারণে মাড়ি থেকে রক্ত পড়লে বা রক্ত না থামলে সঙ্গে সঙ্গে হাসপাতালে যান, আর প্রথমেই ইনহিবিটরের কথা বলুন।' }
      : { h: 'Which is closest to yours?', sub: 'Tap it.', pick: 'Choose one above.', rows: ['Why an inhibitor is looked for', 'What to do now'],
          p: [['My child has just started factor', 'Inhibitors are more likely in the early part of treatment.', 'Ask the team on which dates the test will be done.'],
            ['The factor is not working as it used to', 'An inhibitor may be blocking it.', 'If a bleed is not settling, go to a hospital now and call the team on the way. If bleeds are only coming more often, call the team today. Do not give more factor or stop it on your own.'],
            ['An operation is coming', 'An inhibitor changes the plan for preventing bleeding.', 'Ask about the test before the date is fixed.'],
            ['No haemophilia, but sudden large bruises', 'The body may have made an antibody against its own factor.', 'If there are several, or one keeps growing, or there is bleeding, go to a hospital now. For a single bruise, see a doctor today.']],
          cap: 'With haemophilia or an inhibitor, a knock to the head, gums that bleed for no reason or bleeding that will not stop need a hospital at once. Say the word inhibitor first.' };
    return pickList(t, [
      `<circle cx="26" cy="15" r="8" fill="${C.teal}"/><path d="M12 44c0-12 6-18 14-18s14 6 14 18z" fill="${C.teal}"/><circle cx="37" cy="34" r="6" fill="${C.amber}"/>`,
      `<circle cx="26" cy="19" r="10" fill="${C.amber}" stroke="#B8741B" stroke-width="2"/><path d="M26 46V35l-9-9M26 35l9-9" fill="none" stroke="${C.red}" stroke-width="4" stroke-linecap="round"/>`,
      SI.op, `<circle cx="26" cy="26" r="17" fill="#8D6BB8" opacity=".35"/><circle cx="26" cy="26" r="10" fill="#6B4796" opacity=".75"/>`]);
  },
  'dd-ask'(l) {
    const t = l === 'bn'
      ? { h: 'কোনটা আপনার মতো?', sub: 'যেটা মিলছে, সেটায় চাপ দিন।', pick: 'উপরে একটা বেছে নিন।', rows: ['ডি-ডাইমার এখানে কতটা কাজে লাগে', 'এখন কী করবেন'],
          p: [['এক পা বা হাত ফুলে ব্যথা, বা হঠাৎ হাঁফ', 'ডাক্তারবাবু দেখার পরে জমাট নেই কিনা বুঝতে সাহায্য করে। সন্দেহ জোরালো হলে স্ক্যানই করতে হয়।', 'রিপোর্টের জন্য বসে থাকবেন না। এখনই হাসপাতালে যান।'],
            ['হেলথ চেকআপে বেশি এসেছে, শরীর ভালো', 'কাজে লাগে না বললেই চলে। নানা কারণে বাড়ে।', 'কয়েকদিনের মধ্যে ডাক্তারবাবুকে রিপোর্টটা দেখান। নিজে থেকে ওষুধ বা স্ক্যান নয়।'],
            ['মা হতে চলেছি', 'গর্ভাবস্থায় এমনিতেই বাড়ে, তাই মানে বোঝা শক্ত।', 'পা বা হাত ফুলে ব্যথা, হাঁফ বা বুকে ব্যথা হলে এখনই হাসপাতালে। কষ্ট না থাকলে যিনি দেখছেন তাঁকে রিপোর্টটা দেখান।'],
            ['রক্ত পাতলা করার ওষুধ খাই', 'ওষুধের জন্য জমাট থাকলেও কম আসতে পারে।', 'ওষুধের নাম আগে বলুন। রিপোর্ট দেখে ওষুধ বন্ধ করবেন না।']],
          cap: 'হঠাৎ হাঁফ, বুকে ব্যথা, কাশির সঙ্গে রক্ত, অজ্ঞান হওয়া, বা এক পা বা হাত ফুলে ব্যথা হলে ডি-ডাইমার যাই হোক, এখনই হাসপাতালে যান।' }
      : { h: 'Which one is closest to you?', sub: 'Tap the one that matches.', pick: 'Choose one above.', rows: ['How much D-dimer helps here', 'What to do now'],
          p: [['One leg or arm swollen and sore, or sudden breathlessness', 'After a doctor has examined you, it can help to say that there is no clot. If the suspicion is strong, only a scan will do.', 'Do not wait for a report. Go to a hospital now.'],
            ['High in a health check, and I feel well', 'Hardly at all. Many things raise it.', 'Show the report to a doctor in the next few days. No medicine or scan on your own.'],
            ['I am pregnant', 'It rises in pregnancy anyway, so it is hard to read.', 'A painful swollen leg or arm, breathlessness or chest pain means a hospital now. If you have no symptoms, show it to the doctor who sees you in pregnancy.'],
            ['I take a blood thinner', 'The medicine can make it low even when there is a clot.', 'Say the name of the medicine first. Do not stop it because of the report.']],
          cap: 'Sudden breathlessness, chest pain, coughing blood, fainting, or one painful swollen leg or arm needs a hospital now, whatever the D-dimer is.' };
    return pickList(t, [
      `<path d="M14 6v22c0 6 2 9 8 12l10 5M26 6v20c0 5 3 7 8 9" fill="none" stroke="${C.teal}" stroke-width="5" stroke-linecap="round"/><circle cx="20" cy="22" r="7" fill="${C.red}" opacity=".8"/>`,
      `<rect x="11" y="7" width="30" height="38" rx="4" fill="#fff" stroke="${C.teal2}" stroke-width="2.4"/><path d="M17 17h18M17 25h18" stroke="${C.teal2}" stroke-width="2.4" stroke-linecap="round"/><path d="M17 34h18" stroke="${C.red}" stroke-width="4" stroke-linecap="round"/>`,
      SI.preg, SI.tab]);
  },
  'thr-when'(l) {
    const t = l === 'bn'
      ? { h: 'রক্ত দেওয়ার আগে কী জানাবেন?', sub: 'যেটা আপনার বেলায় খাটে, চাপ দিন।', pick: 'উপরে একটা বেছে নিন।', rows: ['কেন জানা দরকার', 'কী করবেন'],
          p: [['কদিন আগে জমাট বেঁধেছে', 'ব্রেকের কাজ করা প্রোটিনগুলো খরচ হয়ে কম দেখাতে পারে।', 'কোন পরীক্ষা এখন, কোনটা কয়েক মাস পরে, ডাক্তারবাবুর কাছে জেনে নিন।'],
            ['রক্ত পাতলা করার ওষুধ খাই', 'ওয়ারফারিন, নতুন ট্যাবলেট আর হেপারিনে কোনো কোনো পরীক্ষা গোলমেলে হয়।', 'ওষুধ বন্ধ করবেন না। নামটা ফর্মে লিখে দিন।'],
            ['গর্ভাবস্থা, বা এই সবে বাচ্চা হয়েছে', 'প্রোটিন এস এই সময় এমনিতেই কমে।', 'কত সপ্তাহ চলছে বা কবে প্রসব হয়েছে, জানান। পরে আবার করাতে হতে পারে।'],
            ['জন্মনিয়ন্ত্রণের বড়ি বা হরমোন', 'এতেও প্রোটিন এস কমতে পারে, আবার জমাটের ঝুঁকিও বাড়তে পারে।', 'ওষুধটা দেখান, নিজে থেকে বন্ধ করবেন না, আর জেনে নিন এটা আপনার জন্য ঠিক কিনা।']],
          cap: 'পরিষ্কার রিপোর্টের জন্য রক্ত পাতলা করার ওষুধ নিজে থেকে একদিনও বাদ দেবেন না। এক পা বা হাত ফুলে ব্যথা, হঠাৎ হাঁফ বা বুকে ব্যথা হলে এখনই হাসপাতালে যান।' }
      : { h: 'What should you tell them before the test?', sub: 'Tap the one that fits you.', pick: 'Choose one above.', rows: ['Why it matters', 'What to do'],
          p: [['I had a clot recently', 'The proteins that work as brakes may be used up and look low.', 'Ask which tests can be done now and which should wait for some months.'],
            ['I take a blood thinner', 'Warfarin, the newer tablets and heparin disturb some of the tests.', 'Do not stop the medicine. Write its name on the form.'],
            ['I am pregnant, or have just had a baby', 'Protein S is low at this time anyway.', 'Say how many weeks it is, or when the baby was born. The test may have to be repeated later.'],
            ['I take the contraceptive pill or hormones', 'These can lower protein S too, and they can also raise the risk of a clot.', 'Show the medicine, do not stop it on your own, and ask whether it is right for you.']],
          cap: 'Never miss even a day of a blood thinner on your own to get a cleaner report. A painful swollen leg or arm, sudden breathlessness or chest pain needs a hospital now.' };
    return pickList(t, [
      `<rect x="10" y="12" width="32" height="30" rx="4" fill="#fff" stroke="${C.teal2}" stroke-width="2.4"/><path d="M10 21h32M18 8v8M34 8v8" stroke="${C.teal2}" stroke-width="2.4" stroke-linecap="round"/><circle cx="26" cy="32" r="6" fill="${C.red}"/>`,
      SI.tab, SI.preg,
      `<rect x="8" y="13" width="36" height="26" rx="5" fill="#fff" stroke="${C.red}" stroke-width="2.4"/>${[0, 1, 2, 3].map((k) => `<circle cx="${15 + k * 7.4}" cy="22" r="2.600" fill="${C.red}"/><circle cx="${15 + k * 7.4}" cy="31" r="2.600" fill="${C.rose}"/>`).join('')}`]);
  },
  'picc-ask'(l) {
    const t = l === 'bn'
      ? { h: 'আজ কী হল?', sub: 'যেটা মিলছে, সেটায় চাপ দিন।', pick: 'উপরে একটা বেছে নিন।', rows: ['জেনে রাখুন', 'কী করবেন'],
          p: [['জ্বর এসেছে', 'লাইন থেকে রক্তে জীবাণু ঢুকলে জ্বরটাই একমাত্র লক্ষণ হতে পারে।', 'এখনই হাসপাতালে যান, রাত হলেও। জ্বরের ওষুধ খেয়ে অপেক্ষা করবেন না।'],
            ['ব্যান্ডেজ ভিজেছে বা উঠে গেছে', 'ফাঁক দিয়ে জীবাণু ঢুকতে পারে।', 'সেদিনই হাসপাতালে ফোন করে বদলে নিন। টেপ দিয়ে চেপে রাখবেন না। জ্বর থাকলে এখনই হাসপাতালে যান।'],
            ['লাইনের হাতটা ফুলেছে', 'নলের চারপাশে রক্ত জমাট বাঁধতে পারে। লাইনটা অনেক সময়েই রেখে দেওয়া যায়।', 'এখনই হাসপাতালে যান। হাত ডলবেন না, লাইন টানবেন না।'],
            ['নলটা একটু বেরিয়ে এসেছে', 'মাথাটা হয়তো আর ঠিক জায়গায় নেই।', 'ঠেলে ঢোকাবেন না, এ দিয়ে কিছু দিতে দেবেন না। এখনই হাসপাতালে যান।'],
            ['চান করব', 'জলে ডোবালে জীবাণু ঢুকতে পারে।', 'পুকুর বা চৌবাচ্চা নয়। হাত শুকনো রেখে বালতি-মগে চান করুন, শাওয়ারে ওয়াটারপ্রুফ কভার লাগান।'],
            ['কেউ ওই হাতে প্রেশার মাপবে', 'চাপে নলের ক্ষতি হতে পারে।', 'বলুন ওই হাতে লাইন আছে, অন্য হাতটা দিন।']],
          cap: 'লাইন বা পোর্ট থাকলে জ্বর, কাঁপুনি, হাত ফোলা, জায়গাটা লাল বা পুঁজ, বা লাইন বেরিয়ে এলে এখনই হাসপাতালে যান।' }
      : { h: 'What happened today?', sub: 'Tap the one that fits.', pick: 'Pick one above.', rows: ['Good to know', 'What to do'],
          p: [['I have a fever', 'It may be the only sign that germs have entered the blood from the line.', 'Go to a hospital now, even at night. Do not take a fever medicine and wait.'],
            ['The dressing is wet or loose', 'Germs can get in through the gap.', 'Call the unit the same day and have it changed. Do not tape it down. If you also have a fever, go to a hospital now.'],
            ['The arm with the line is swollen', 'It may be a clot around the tube. The line can often stay.', 'Go to a hospital now. Do not rub the arm or pull the line.'],
            ['The tube has slipped out a little', 'The tip may no longer be in the right place.', 'Do not push it back, and let nobody put anything through it. Go to a hospital now.'],
            ['I want to bathe', 'Germs can get in if the line goes under water.', 'No pond or tub. Wash with a mug and keep the arm dry. In a shower, use a waterproof cover.'],
            ['Someone wants to take my blood pressure', 'The pressure can harm the tube.', 'Say that there is a line in this arm, and give the other one.']],
          cap: 'With a line or a port, a fever, shivering, a swollen arm, redness or pus, or a line that comes out needs a hospital now.' };
    return pickList(t, [
      `<rect x="21" y="6" width="10" height="28" rx="5" fill="#fff" stroke="${C.red}" stroke-width="2.4"/><circle cx="26" cy="39" r="8" fill="${C.red}"/><path d="M26 18v18" stroke="${C.red}" stroke-width="4" stroke-linecap="round"/>`,
      `<rect x="9" y="13" width="34" height="26" rx="6" fill="${C.mint}" stroke="${C.teal2}" stroke-width="2.4"/><path d="M31 13l12 11V19a6 6 0 0 0-6-6z" fill="#fff" stroke="${C.teal2}" stroke-width="2.4" stroke-linejoin="round"/><path d="M19 22c4 6 6 8 6 11a6 6 0 0 1-12 0c0-3 2-5 6-11z" fill="${C.o2}"/>`,
      `<path d="M8 15c8-3 14 0 19 5l16 13c3 3 0 8-4 6L22 31C15 29 10 28 8 28z" fill="${C.rose}" stroke="${C.red}" stroke-width="2" stroke-linejoin="round"/><path d="M20 6c0 8 2 13 9 18" fill="none" stroke="${C.teal2}" stroke-width="3.6" stroke-linecap="round"/>`,
      `<path d="M6 34h40" stroke="${C.vessel}" stroke-width="12" stroke-linecap="round"/><path d="M14 8c0 12 6 22 26 26" fill="none" stroke="${C.teal2}" stroke-width="4" stroke-linecap="round"/><path d="M26 6v12M20 12l6-7 6 7" fill="none" stroke="${C.red}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`,
      `<path d="M10 24h26l-3 18a4 4 0 0 1-4 3H17a4 4 0 0 1-4-3z" fill="${C.mint}" stroke="${C.teal2}" stroke-width="2.4" stroke-linejoin="round"/><path d="M36 28h6a4 4 0 0 1 0 9h-7" fill="none" stroke="${C.teal2}" stroke-width="2.4"/><path d="M18 7c3 4 4 6 4 8a4 4 0 0 1-8 0c0-2 1-4 4-8zM30 9c2 3 3 4 3 6a3 3 0 0 1-6 0c0-2 1-3 3-6z" fill="${C.o2}"/>`,
      `<rect x="8" y="15" width="24" height="20" rx="5" fill="${C.teal2}"/><path d="M32 25h6c5 0 6 4 6 8v6" fill="none" stroke="${C.teal2}" stroke-width="2.6" stroke-linecap="round"/><circle cx="20" cy="25" r="6" fill="#fff"/><path d="M20 25l3-3" stroke="${C.red}" stroke-width="2" stroke-linecap="round"/><ellipse cx="44" cy="42" rx="4" ry="5.500" fill="${C.amber}"/>`]);
  },
  'g6pd-ask'(l) {
    const t = l === 'bn'
      ? { h: 'কী হয়েছে?', sub: 'যেটা মিলছে, সেটায় চাপ দিন।', pick: 'উপরে একটা বেছে নিন।', rows: ['জেনে রাখুন', 'কী করবেন'],
          p: [['ম্যালেরিয়ার ওষুধ দিয়েছে', 'প্রাইমাকুইন আর টাফেনোকুইনে রক্ত ভাঙতে পারে। আবার ম্যালেরিয়ার চিকিৎসা না হলেও বিপদ।', 'খাওয়ার আগে ডাক্তারবাবুকে জি৬পিডি রিপোর্ট দেখান। কোনটা, কীভাবে, উনি ঠিক করবেন।'],
            ['প্রস্রাবের সংক্রমণ', 'নাইট্রোফিউরান্টয়েন সাবধানে দিতে হয়।', 'ওষুধ লেখার সময়েই জি৬পিডি-র কথা বলুন। নিজে দোকান থেকে অ্যান্টিবায়োটিক কিনবেন না।'],
            ['জ্বর এসেছে', 'সংক্রমণ থেকেই রক্ত ভাঙতে পারে, ওষুধ না খেলেও।', 'ডাক্তার দেখান, কার্ডটা সঙ্গে নিন। প্রস্রাব গাঢ় বা চোখ হলুদ হলে এখনই হাসপাতালে যান।'],
            ['বাচ্চা ন্যাপথলিন গিলেছে', 'রক্ত ভাঙা শুরু হতে একটু সময় লাগতে পারে।', 'ভালো দেখালেও এখনই হাসপাতালে যান। প্যাকেটটা সঙ্গে নিন।'],
            ['বাকলা বা মেশানো নোনতা খাবার', 'বাকলায় হঠাৎ অনেক রক্ত ভাঙতে পারে। বাজারের চ্যাপ্টা শিম আলাদা।', 'বাকলা খাবেন না। খেয়ে শরীর খারাপ লাগলে এখনই হাসপাতালে যান।'],
            ['ভিটামিন ড্রিপ নিতে বলছে', 'বেশি মাত্রার ভিটামিন সি-তে রক্ত ভাঙার ঘটনা আছে, মুখে খেয়েও অনেকের হয়েছে। ফল, সবজিতে অসুবিধা নেই।', 'ডাক্তারবাবু রাজি না হলে নেবেন না।']],
          cap: 'প্রস্রাব চায়ের মতো গাঢ়, চোখ হলুদ, হঠাৎ খুব ফ্যাকাশে ভাব বা হাঁফ ধরলে এখনই হাসপাতালে যান।' }
      : { h: 'What has happened?', sub: 'Tap the one that fits.', pick: 'Pick one above.', rows: ['Good to know', 'What to do'],
          p: [['I was given malaria tablets', 'Primaquine and tafenoquine can make red cells break. Untreated malaria is dangerous too.', 'Show the doctor your G6PD report before you take them. The doctor decides which one, and how.'],
            ['A urine infection', 'Nitrofurantoin needs care.', 'Mention G6PD when the medicine is written. Do not buy an antibiotic on your own.'],
            ['I have a fever', 'An infection alone can break red cells, even without any medicine.', 'See a doctor and take your card. If the urine is dark or the eyes are yellow, go to a hospital now.'],
            ['A child swallowed a naphthalene ball', 'It can take some time before red cells start to break.', 'Go to a hospital now, even if the child looks well. Take the packet with you.'],
            ['Fava beans or a mixed snack', 'Fava beans can break many red cells at once. The common flat shim is a different plant.', 'Do not eat fava beans. If you feel ill after eating them, go to a hospital now.'],
            ['Someone offers a vitamin drip', 'Large amounts of vitamin C have caused attacks, many of them by mouth. Fruit and vegetables are fine.', 'Say no unless your doctor agrees.']],
          cap: 'Urine dark like tea, yellow eyes, sudden paleness or breathlessness needs a hospital now.' };
    return pickList(t, [SI.tab, SI.cap,
      `<rect x="21" y="6" width="10" height="28" rx="5" fill="#fff" stroke="${C.red}" stroke-width="2.4"/><circle cx="26" cy="39" r="8" fill="${C.red}"/><path d="M26 18v18" stroke="${C.red}" stroke-width="4" stroke-linecap="round"/>`,
      `<circle cx="18" cy="32" r="10" fill="#fff" stroke="${C.muted}" stroke-width="2.4"/><circle cx="35" cy="34" r="8" fill="#fff" stroke="${C.muted}" stroke-width="2.4"/><circle cx="27" cy="17" r="9" fill="#fff" stroke="${C.muted}" stroke-width="2.4"/>`,
      `<path d="M9 34C10 18 24 8 41 10c3 0 4 4 2 6-8 4-9 24-25 26-6 1-9-3-9-8z" fill="#A9C97F" stroke="#4F7A2E" stroke-width="2.4" stroke-linejoin="round"/><circle cx="19" cy="33" r="4" fill="#6E9A45"/><circle cx="26" cy="24" r="4" fill="#6E9A45"/><circle cx="34" cy="16" r="3.400" fill="#6E9A45"/>`,
      SI.drip]);
  },
  'pnh-ask'(l) {
    const t = l === 'bn'
      ? { h: 'কোনটা হচ্ছে?', sub: 'যেটা মিলছে, সেটায় চাপ দিন।', pick: 'উপরে একটা বেছে নিন।', rows: ['জেনে রাখুন', 'কী করবেন'],
          p: [['পেটে ব্যথা যাচ্ছে না', 'পেট বা লিভারের শিরায় রক্ত জমাট বাঁধতে পারে।', 'এখনই হাসপাতালে যান, বলুন যে আপনার পিএনএইচ আছে। অ্যাসিডিটি ভেবে বসে থাকবেন না।'],
            ['প্রস্রাব আবার গাঢ়', 'লোহিত কণিকা বেশি ভাঙছে।', 'সেদিনই ডাক্তারবাবুকে জানান, ছবি তুলে রাখুন। দুর্বল, হাঁফ ধরা বা হলুদ লাগলে, বা প্রস্রাব কমে গেলে এখনই হাসপাতালে যান। রক্ত পাতলা করার ওষুধ চললে আর প্রস্রাব লাল হলেও এখনই যান।'],
            ['জ্বর এসেছে', 'সংক্রমণে কণিকা বেশি ভাঙে। কমপ্লিমেন্ট আটকানোর ওষুধে মেনিনজাইটিসের ভয়ও থাকে।', 'এখনই হাসপাতালে যান, ওষুধের কার্ড সঙ্গে নিন।'],
            ['রিপোর্টে ছোট ক্লোন', 'অ্যাপ্লাস্টিক অ্যানিমিয়ায় অনেকেরই থাকে। চিকিৎসা না-ও লাগতে পারে।', 'পরের পরীক্ষা কবে, জিজ্ঞেস করুন। জমাট বাঁধার লক্ষণগুলো জেনে রাখুন।'],
            ['অপারেশনের তারিখ পড়েছে', 'অপারেশনের পরে কণিকা বেশি ভাঙতে পারে, জমাটও বাঁধতে পারে।', 'অপারেশনের আগে সার্জনকে হেমাটোলজিস্টের সঙ্গে কথা বলতে বলুন।'],
            ['সন্তান চাইছি', 'গর্ভাবস্থায় জমাট বাঁধার ভয় বাড়ে।', 'আগে হেমাটোলজিস্ট আর স্ত্রীরোগ বিশেষজ্ঞ দুজনকেই দেখান।']],
          cap: 'হঠাৎ পেটে ব্যথা, পা বা হাত ফুলে ব্যথা, শ্বাসকষ্ট, বুকে ব্যথা, খুব মাথাব্যথা বা জ্বর হলে এখনই হাসপাতালে যান।' }
      : { h: 'What is happening?', sub: 'Tap the one that fits.', pick: 'Pick one above.', rows: ['Good to know', 'What to do'],
          p: [['A belly pain that does not go', 'It can be a clot in a vein of the belly or liver.', 'Go to a hospital now and say that you have PNH. Do not put it down to acidity.'],
            ['My urine is dark again', 'More red cells are breaking.', 'Tell your doctor the same day and keep a photo. If you are weak, breathless or yellow, or pass little urine, go to a hospital now. Go now too if it is red and you take a blood thinner.'],
            ['I have a fever', 'Infection makes more red cells break. On a complement-blocking medicine there is also a danger of meningitis.', 'Go to a hospital now and take your medicine card.'],
            ['The report says a small clone', 'Many people with aplastic anaemia have one. It may need no treatment.', 'Ask when the next test is due, and learn the signs of a clot.'],
            ['I have a date for an operation', 'After an operation more red cells can break, and a clot can form.', 'Ask the surgeon to speak to your hematologist before the operation.'],
            ['We want a baby', 'Pregnancy makes a clot more likely.', 'See the hematologist and the obstetrician first.']],
          cap: 'Sudden belly pain, a painful swollen leg or arm, breathlessness, chest pain, a very bad headache or a fever needs a hospital now.' };
    return pickList(t, [
      `<path d="M17 7c2 9-6 13-6 24 0 9 7 14 15 14s15-5 15-14c0-11-8-15-6-24" fill="${C.amberBg}" stroke="${C.amber}" stroke-width="2.4" stroke-linecap="round"/><path d="M29 19l-8 10h7l-4 9" fill="none" stroke="${C.red}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`,
      `<path d="M14 12h24l-3 30a4 4 0 0 1-4 3H21a4 4 0 0 1-4-3z" fill="#fff" stroke="${C.muted}" stroke-width="2.4" stroke-linejoin="round"/><path d="M16 23h20l-2 18a3 3 0 0 1-3 3H21a3 3 0 0 1-3-3z" fill="#7A3B1D"/>`,
      `<rect x="21" y="6" width="10" height="28" rx="5" fill="#fff" stroke="${C.red}" stroke-width="2.4"/><circle cx="26" cy="39" r="8" fill="${C.red}"/><path d="M26 18v18" stroke="${C.red}" stroke-width="4" stroke-linecap="round"/>`,
      `<rect x="12" y="7" width="28" height="38" rx="4" fill="#fff" stroke="${C.teal2}" stroke-width="2.4"/><path d="M18 16h16M18 23h16" stroke="${C.muted}" stroke-width="2.4" stroke-linecap="round"/><circle cx="22" cy="35" r="4" fill="${C.red}"/><circle cx="32" cy="35" r="4" fill="none" stroke="${C.red}" stroke-width="2"/>`,
      SI.op, SI.preg]);
  },
  'hlh-ask'(l) {
    const t = l === 'bn'
      ? { h: 'হাসপাতালে কী শুনলেন?', sub: 'যেটা মিলছে, সেটায় চাপ দিন।', pick: 'উপরে একটা বেছে নিন।', rows: ['এর মানে', 'কী জিজ্ঞেস করবেন'],
          p: [['ওষুধ চলছে, জ্বর নামছে না', 'এর অনেক কারণ হয়। এইচএলএইচ তার একটা, বিরল।', 'রক্তের কণিকা কি রোজ কমছে? এটা কি এইচএলএইচ হতে পারে?'],
            ['ফেরিটিন খুব বেশি', 'অনেক সংক্রমণেই বাড়ে। এইচএলএইচ-এ অনেক সময় খুব বেশি হয়, বাড়তেই থাকে।', 'আগের চেয়ে বাড়ছে, না কমছে? লিভার আর কণিকার রিপোর্ট কী বলছে?'],
            ['ম্যারো পরীক্ষা করবে', 'কোষ অন্য রক্তকণিকা গিলছে কিনা, লিম্ফোমা আছে কিনা দেখা হয়।', 'আর কী কী খুঁজছেন? রিপোর্টের আগেই কি চিকিৎসা শুরু হবে?'],
            ['স্টেরয়েড শুরু করবে', 'প্রতিরোধ কোষকে শান্ত করতে। খুব অসুস্থ রোগীর বেলায় দেরি করা হয় না।', 'সংক্রমণের চিকিৎসাও চলবে তো? কীভাবে নজর রাখবেন?'],
            ['ইটোপোসাইড দেবে', 'কেমোর ওষুধ, এখানে প্রতিরোধ কোষকে শান্ত করতে। তার মানেই ক্যান্সার নয়।', 'কেন এটা লাগছে? লিম্ফোমা খুঁজে কী পাওয়া গেল?'],
            ['জিনের পরীক্ষা', 'বংশগত ধরন কিনা, সেটা বোঝার জন্য।', 'ভাইবোনদেরও কি পরীক্ষা লাগবে? রিপোর্ট এলে কে বুঝিয়ে দেবেন?']],
          cap: 'জ্বর এক সপ্তাহ ধরে চললে, বা জ্বরের সঙ্গে রক্ত পড়া, কালশিটে, ভুল বকা, খিঁচুনি বা হলুদ চোখ হলে এখনই হাসপাতালে যান।' }
      : { h: 'What did you hear at the hospital?', sub: 'Tap the one that fits.', pick: 'Pick one above.', rows: ['What it means', 'What to ask'],
          p: [['The fever stays, on medicine', 'There are many reasons for this. HLH is one of them, and a rare one.', 'Are the blood counts falling day by day? Could this be HLH?'],
            ['The ferritin is very high', 'It rises in many infections. In HLH it is often very high and keeps rising.', 'Is it going up or down? What do the liver tests and the counts say?'],
            ['They want a marrow test', 'It looks for cells that swallow other blood cells, and for lymphoma.', 'What else are you looking for? Will treatment start before the report?'],
            ['They want to start a steroid', 'It calms the defence cells. In a very ill person it is not delayed.', 'Will the infection be treated too? How will you watch for problems?'],
            ['They want to give etoposide', 'A chemotherapy medicine, used here to quieten the defence cells. It does not by itself mean cancer.', 'Why is it needed? Did you look for lymphoma, and what did you find?'],
            ['A gene test', 'It shows whether this is the inherited form.', 'Should brothers and sisters be tested? Who will explain the result to us?']],
          cap: 'A fever that has gone on for a week, or a fever with bleeding, bruises, confusion, a fit or yellow eyes, needs a hospital now.' };
    return pickList(t, [
      `<rect x="21" y="6" width="10" height="28" rx="5" fill="#fff" stroke="${C.red}" stroke-width="2.4"/><circle cx="26" cy="39" r="8" fill="${C.red}"/><path d="M26 18v18" stroke="${C.red}" stroke-width="4" stroke-linecap="round"/>`,
      `<rect x="9" y="8" width="34" height="36" rx="4" fill="#fff" stroke="${C.teal2}" stroke-width="2.4"/><path d="M15 37l8-9 6 4 9-16" fill="none" stroke="${C.red}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><path d="M32 15h7v7" fill="none" stroke="${C.red}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`,
      SI.bone, SI.tab, SI.drip,
      `<path d="M17 6c0 10 18 12 18 20S17 36 17 46M35 6c0 10-18 12-18 20s18 10 18 20" fill="none" stroke="${C.teal2}" stroke-width="3" stroke-linecap="round"/><path d="M20 12h12M22 20h8M22 32h8M20 40h12" stroke="${C.amber}" stroke-width="2.6" stroke-linecap="round"/>`]);
  },
  'cthr-ask'(l) {
    const t = l === 'bn'
      ? { h: 'আজ কোনটা হল?', sub: 'যেটা মিলছে, সেটায় চাপ দিন।', pick: 'উপরে একটা বেছে নিন।', rows: ['জেনে রাখুন', 'কী করবেন'],
          p: [['রিপোর্টে ক্লট বা থ্রম্বাস লেখা', 'ব্যথা না থাকলেও সাধারণত চিকিৎসা হয়।', 'সেদিনই ক্যান্সারের টিমকে ফোন করুন। হাঁফ ধরলে, বুকে ব্যথা হলে বা মাথা ঘুরে পড়ে যাওয়ার মতো লাগলে এখনই হাসপাতালে যান।'],
            ['লাইনের হাতটা ফুলেছে', 'লাইনের চারপাশে জমাট হতে পারে। লাইনটা অনেক সময়েই রেখে দেওয়া যায়।', 'এখনই হাসপাতালে যান। লাইন টানবেন না, হাত ডলবেন না।'],
            ['ট্যাবলেট বমি হয়ে যাচ্ছে', 'ওষুধ হয়তো শরীরে ঠিকমতো ঢুকছে না।', 'সেদিনই ক্যান্সারের টিমকে ফোন করুন। বাড়তি ট্যাবলেট খাবেন না।'],
            ['প্লেটলেট কমে গেছে', 'রক্ত পাতলা করার ওষুধে তখন সহজে রক্ত পড়ে।', 'সেদিনই ডাক্তারবাবুকে রিপোর্ট জানান। ওষুধ চলবে, কমবে না বন্ধ থাকবে, উনি ঠিক করবেন।'],
            ['দাঁত তোলা বা বায়োপসি', 'কিছু ক্ষেত্রে আগে ওষুধ অল্প সময় বন্ধ রাখতে হয়।', 'তারিখ নেওয়ার সময়েই ওষুধের নাম বলুন। নিজে থেকে বন্ধ করবেন না।'],
            ['চিকিৎসার জন্য লম্বা রাস্তা', 'চার ঘণ্টার বেশি বসে থাকলে জমাট বাঁধার ভয় বাড়ে।', 'আগে ডাক্তারবাবুকে জিজ্ঞেস করুন। রাস্তায় ঘণ্টায় একবার উঠুন, জল খান।']],
          cap: 'এক পা বা হাত ফুলে ব্যথা, হঠাৎ শ্বাসকষ্ট, রক্ত পড়া না থামা, অকারণে মাড়ি থেকে রক্ত পড়া, বা কেমোর মধ্যে বা শরীরে লাইন থাকলে জ্বর হলে এখনই হাসপাতালে যান।' }
      : { h: 'What happened today?', sub: 'Tap the one that fits.', pick: 'Pick one above.', rows: ['Good to know', 'What to do'],
          p: [['The report says clot or thrombus', 'It is usually treated, even without pain.', 'Call your cancer team the same day. If you are breathless, have chest pain or feel faint, go to a hospital now.'],
            ['The arm with the line is swollen', 'It may be a clot around the line. The line can often stay.', 'Go to a hospital now. Do not pull the line or rub the arm.'],
            ['I keep vomiting the tablets', 'The medicine may not be getting into the body.', 'Call your cancer team the same day. Do not take extra tablets.'],
            ['My platelets are low', 'A blood thinner then makes bleeding easier.', 'Tell your doctor the result the same day. The doctor decides whether to continue, lower or hold it.'],
            ['A tooth or a biopsy', 'The medicine sometimes has to be paused for a short time.', 'Say its name when you book. Do not stop it on your own.'],
            ['A long journey for treatment', 'Sitting for more than four hours makes a clot more likely.', 'Ask your doctor first. On the way, get up every hour or so and drink water.']],
          cap: 'A painful swollen leg or arm, sudden breathlessness, bleeding that will not stop, gums that bleed for no reason, or a fever during chemotherapy or while you have a line needs a hospital now.' };
    return pickList(t, [
      `<rect x="12" y="7" width="28" height="38" rx="4" fill="#fff" stroke="${C.teal2}" stroke-width="2.4"/><path d="M18 17h16M18 24h16M18 38h9" stroke="${C.muted}" stroke-width="2.4" stroke-linecap="round"/><path d="M17 31h18" stroke="${C.red}" stroke-width="4" stroke-linecap="round"/>`,
      `<path d="M8 15c8-3 14 0 19 5l16 13c3 3 0 8-4 6L22 31C15 29 10 28 8 28z" fill="${C.rose}" stroke="${C.red}" stroke-width="2" stroke-linejoin="round"/><path d="M20 6c0 8 2 13 9 18" fill="none" stroke="${C.teal2}" stroke-width="3.6" stroke-linecap="round"/>`,
      SI.tab, SI.plt,
      `<path d="M16 9c-7 0-9 7-7 14 2 6 3 20 8 20 4 0 4-12 9-12s5 12 9 12c5 0 6-14 8-20 2-7 0-14-7-14-5 0-7 3-10 3s-5-3-10-3z" fill="#fff" stroke="${C.teal2}" stroke-width="2.4" stroke-linejoin="round"/>`,
      `<rect x="7" y="13" width="38" height="24" rx="5" fill="${C.amberBg}" stroke="${C.amber}" stroke-width="2.4"/><path d="M12 19h8v7h-8zM23 19h8v7h-8zM34 19h7v7h-7z" fill="${C.lung}"/><circle cx="16" cy="38" r="4.500" fill="${C.ink}"/><circle cx="36" cy="38" r="4.500" fill="${C.ink}"/>`]);
  },
  'thinner-ask'(l) {
    const t = l === 'bn'
      ? { h: 'আজ কোনটা হল?', sub: 'যেটা মিলছে, সেটায় চাপ দিন।', pick: 'উপরে একটা বেছে নিন।', rows: ['জেনে রাখুন', 'কী করবেন'],
          p: [['ট্যাবলেট খেতে ভুলে গেছি', 'ওয়ারফারিন সেদিনই মনে পড়লে খাওয়া যায়। নতুন ট্যাবলেটে দেখতে হয় পরেরটার কত দেরি। এডোক্সাবান পরের দিন হয়ে গেলে বাদ।', 'একসঙ্গে দুবারের ওষুধ নয়। বুঝতে না পারলে ডাক্তারবাবুকে ফোন করুন।'],
            ['দাঁত তুলতে হবে', 'ওষুধ বন্ধ না-ও করতে হতে পারে। আগে রক্ত পরীক্ষা লাগতে পারে।', 'সময় নেওয়ার সময়েই দাঁতের ডাক্তারকে বলুন। নিজে থেকে বন্ধ করবেন না।'],
            ['ব্যথা বা জ্বর', 'আইবুপ্রোফেন আর অ্যাসপিরিনে রক্ত পড়া বাড়ে।', 'সাধারণত প্যারাসিটামল দেওয়া হয়, তবু আগে জিজ্ঞেস করুন।'],
            ['নতুন ওষুধ বা সাপ্লিমেন্ট', 'কিছু অ্যান্টিবায়োটিক আর জড়িবুটিতেও কাজ বদলে যায়।', 'কেনার আগে রক্ত পাতলা করার ওষুধের নামটা বলুন।'],
            ['মাসিকের তারিখ পেরিয়েছে', 'বেশিরভাগ রক্ত পাতলা করার ওষুধ গর্ভাবস্থায় চলে না।', 'সেদিনই ডাক্তারবাবুকে ফোন করুন। ট্যাবলেট নিজে থেকে বন্ধ করবেন না। ওঁকে না পেলে সেদিনই হাসপাতালে যান।']],
          cap: 'মাথায় যেকোনো চোট, রক্ত পড়া না থামা, অকারণে মাড়ি থেকে রক্ত পড়া, হঠাৎ খুব মাথা ব্যথা, বা হঠাৎ মুখ বেঁকে যাওয়া বা হাত-পা দুর্বল বা অবশ হওয়া, একটু পরে ঠিক হয়ে গেলেও, এখনই হাসপাতাল।' }
      : { h: 'What happened today?', sub: 'Tap the one that matches.', pick: 'Choose one above.', rows: ['Good to know', 'What to do'],
          p: [['I forgot a tablet', 'Warfarin can be taken if you remember the same day. With the newer tablets it depends on how near the next one is. Leave out a missed edoxaban once it is the next day.', 'Never two doses together. If you are not sure, call your doctor.'],
            ['A tooth has to come out', 'You may not need to stop the tablets. You may need a blood test first.', 'Tell the dentist when you make the appointment. Do not stop on your own.'],
            ['I have pain or a fever', 'Ibuprofen and aspirin make bleeding easier.', 'Paracetamol is the usual choice, but ask first.'],
            ['A new medicine or supplement', 'Some antibiotics and herbal remedies change how a blood thinner works.', 'Say the name of your blood thinner before you buy.'],
            ['My period is late', 'Most blood thinners are not used in pregnancy.', 'Call your doctor the same day. Do not stop the tablets on your own. If you cannot reach the doctor, go to the hospital that day.']],
          cap: 'Any knock to the head, bleeding that will not stop, gums that bleed for no reason, a sudden severe headache, or a face that droops or an arm or leg that suddenly turns weak or numb, even if it passes, needs a hospital now.' };
    return pickList(t, [SI.tab,
      `<path d="M16 9c-7 0-9 7-7 14 2 6 3 20 8 20 4 0 4-12 9-12s5 12 9 12c5 0 6-14 8-20 2-7 0-14-7-14-5 0-7 3-10 3s-5-3-10-3z" fill="#fff" stroke="${C.teal2}" stroke-width="2.4" stroke-linejoin="round"/>`,
      SI.flash, SI.med,
      `<rect x="10" y="12" width="32" height="30" rx="4" fill="#fff" stroke="${C.teal2}" stroke-width="2.4"/><path d="M10 21h32M18 8v8M34 8v8" stroke="${C.teal2}" stroke-width="2.4" stroke-linecap="round"/><circle cx="26" cy="32" r="6" fill="none" stroke="${C.red}" stroke-width="2.6"/>`]);
  },
  'three-low-ask'(l) {
    const t = l === 'bn'
      ? { h: 'তিনটে কমের সঙ্গে আর কী আছে?', sub: 'যেটা আপনার মতো, সেটায় চাপ দিন।', pick: 'উপরে একটা বেছে নিন।', rows: ['ডাক্তার কী ভাবতে পারেন', 'এখন কী করবেন'],
          p: [['জ্বর, বা রক্ত পড়ছে', 'কারণ যা-ই হোক, আগে জ্বর আর রক্ত পড়া সামলাতে হয়।', 'কোনো ডাক্তারের তারিখের জন্য বসে থাকবেন না। এখনই হাসপাতালে যান।'],
            ['পায়ে ঝিনঝিন, জিভে জ্বালা', 'ভিটামিন বি১২ বা ফোলেট কম হতে পারে।', 'টনিক বা ইনজেকশনের আগে কদিনের মধ্যেই ডাক্তার দেখিয়ে রক্ত পরীক্ষা করান।'],
            ['কেমো বা অন্য ওষুধ চলছে', 'কোনো কোনো ওষুধ ম্যারোর কাজ কমিয়ে দেয়।', 'যিনি ওষুধ দিয়েছেন তাঁকে আজই জানান। নিজে থেকে বন্ধ করবেন না।'],
            ['লিভারের অসুখ আছে', 'প্লীহা বড় হয়ে কণিকা আটকে রাখতে পারে।', 'কদিনের মধ্যেই ডাক্তার দেখান, আলট্রাসাউন্ডের কথা জিজ্ঞেস করুন। পেটে চোটের পর বাঁ পাঁজরের নিচে ব্যথা, মাথা ঘোরা বা বুক ধড়ফড়, এর যেকোনো একটা হলে এখনই হাসপাতালে যান।'],
            ['শরীর ভালোই আছে', 'রিপোর্টটা আবার দেখে নিতে হতে পারে, তবে কারণ খোঁজা দরকার।', 'কদিনের মধ্যেই ডাক্তার দেখান, আর বিপদের লক্ষণগুলো চিনে রাখুন।']],
          cap: 'তিনটেই কম থাকলে জ্বর, রক্ত পড়া না থামা, অকারণে মাড়ি থেকে রক্ত পড়া, হঠাৎ খুব মাথা ব্যথা বা মাথায় যেকোনো চোট, এর যেকোনো একটাতেই এখনই হাসপাতালে যান।' }
      : { h: 'What comes with your three low counts?', sub: 'Tap the one closest to you.', pick: 'Choose one above.', rows: ['What the doctor may think of', 'What to do now'],
          p: [['A fever, or bleeding', 'Whatever the cause, the fever and the bleeding have to be treated first.', 'Do not wait for an appointment. Go to a hospital now.'],
            ['Tingling feet, a sore tongue', 'Vitamin B12 or folate may be low.', 'See a doctor within a few days for blood tests, before any tonic or injection.'],
            ['Chemo or another medicine', 'Some medicines slow the bone marrow.', 'Tell the doctor who prescribed it today. Do not stop it on your own.'],
            ['A liver disease', 'A large spleen may be holding the cells back.', 'See your doctor within a few days and ask about an ultrasound. After a blow to the belly, any one of pain behind the left ribs, dizziness or a racing heartbeat means a hospital now.'],
            ['I feel well', 'The count may have to be repeated, but the cause still has to be found.', 'See your doctor within a few days, and learn the warning signs.']],
          cap: 'With all three counts low, a fever, bleeding that will not stop, gums that bleed for no reason, a sudden severe headache or any knock to the head means a hospital now.' };
    return pickList(t, [
      `<rect x="22" y="6" width="8" height="28" rx="4" fill="#fff" stroke="${C.red}" stroke-width="2.4"/><circle cx="26" cy="39" r="8" fill="${C.red}"/><rect x="24.500" y="16" width="3" height="20" fill="${C.red}"/>`,
      SI.leaf, SI.tab, SI.liv,
      `<rect x="11" y="7" width="30" height="38" rx="4" fill="#fff" stroke="${C.teal2}" stroke-width="2.4"/><path d="M17 17h12M17 26h12M17 35h12" stroke="${C.teal2}" stroke-width="2.4" stroke-linecap="round"/><path d="M35 14v5M35 23v5M35 32v5" stroke="${C.red}" stroke-width="3.2" stroke-linecap="round"/>`]);
  },
  'drip-day'(l) {
    const t = l === 'bn'
      ? { h: 'কখন কী খেয়াল রাখবেন?', sub: 'একটা সময় বেছে চাপ দিন।', pick: 'উপরে একটা বেছে নিন।', rows: ['কী হতে পারে', 'কী করবেন'],
          p: [['শুরুর আগে', 'আগের রিঅ্যাকশন, অ্যালার্জি, হাঁপানি, জ্বর বা গর্ভাবস্থা থাকলে ঝুঁকি বদলায়।', 'ডাক্তারবাবু বা নার্সকে সব বলুন, না জিজ্ঞেস করলেও।'],
            ['ড্রিপ চলছে', 'মুখ গরম, বুক বা পিঠ চেপে ধরা, চুলকানি বা হাঁফ।', 'তখনই নার্সকে ডাকুন। ড্রিপ থামিয়ে দেখা হয়।'],
            ['হাতে জ্বালা বা ফোলা', 'তরল চামড়ার তলায় ছড়াতে পারে, বাদামি দাগ থেকে যেতে পারে।', 'তখনই বলুন, শেষ হওয়া পর্যন্ত চুপ করে থাকবেন না।'],
            ['প্রথম দু দিন', 'মাথা ব্যথা বা গা গোলানো হতে পারে।', 'জ্বর এলে সেদিনই ডাক্তারবাবুকে ফোন করুন।'],
            ['কয়েক সপ্তাহ পরে', 'হিমোগ্লোবিন বাড়ে। কারও কারও ফসফেট কমে ক্লান্তি বাড়ে, পেশি বা হাড়ে ব্যথা হয়।', 'রক্ত পরীক্ষার তারিখ রাখুন। ক্লান্তি বাড়লে ফসফেটের কথা জিজ্ঞেস করুন।']],
          cap: 'বাড়ি ফিরে শ্বাসকষ্ট, গলা চেপে ধরা, ঠোঁট, মুখ বা জিভ ফোলা, সারা গায়ে চাকা চাকা দাগ, বুকে ব্যথা বা অজ্ঞান হয়ে গেলে এখনই হাসপাতালে যান।' }
      : { h: 'What to watch for, and when', sub: 'Tap a time.', pick: 'Choose one above.', rows: ['What can happen', 'What to do'],
          p: [['Before it starts', 'An earlier reaction, allergies, asthma, a fever or pregnancy change the risk.', 'Tell the doctor or nurse all of it, even if nobody asks.'],
            ['While it runs', 'A hot face, a tight chest or back, itching or breathlessness.', 'Call the nurse at once. The drip is stopped and you are checked.'],
            ['The arm burns or swells', 'The liquid may be leaking under the skin, and a brown stain can stay.', 'Say so at once. Do not wait for the drip to finish.'],
            ['The first two days', 'A headache or an upset stomach.', 'If a fever comes, call your doctor the same day.'],
            ['Some weeks later', 'The haemoglobin climbs. In some people phosphate falls, with more tiredness and aching muscles or bones.', 'Keep the date for your blood test. If you are more tired, ask about phosphate.']],
          cap: 'At home, difficulty breathing, a tight throat, swelling of the lips, face or tongue, an itchy rash all over, chest pain or fainting needs a hospital now.' };
    return pickList(t, [
      `<rect x="11" y="7" width="30" height="38" rx="4" fill="#fff" stroke="${C.teal2}" stroke-width="2.4"/><path d="M17 17l3 3 5-6M17 29l3 3 5-6M29 19h7M29 31h7" fill="none" stroke="${C.teal2}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>`,
      SI.drip,
      `<path d="M8 20h24c8 0 12 4 12 9s-4 9-12 9H8z" fill="${C.amberBg}" stroke="#B4692F" stroke-width="2.4"/><circle cx="25" cy="29" r="6.500" fill="#A8642F" opacity=".75"/>`,
      SI.moon,
      `<path d="M9 42h34" stroke="${C.muted}" stroke-width="2.6" stroke-linecap="round"/><path d="M15 42V32M26 42V24M37 42V13" stroke="${C.red}" stroke-width="7"/>`]);
  },
  'ttp-ask'(l) {
    const t = l === 'bn'
      ? { h: 'কোনটা আপনার মতো?', sub: 'যেটা মিলছে, সেটায় চাপ দিন।', pick: 'উপরে একটা বেছে নিন।', rows: ['কী মনে রাখবেন', 'এখন কী করবেন'],
          p: [['ফুটকি, আর মাথা গুলিয়ে যাচ্ছে', 'প্লেটলেট কমের সঙ্গে মাথার লক্ষণ থাকলে টিটিপি হতে পারে।', 'এখনই হাসপাতালে যান। জিজ্ঞেস করুন, মাইক্রোস্কোপে রক্তটা দেখা হয়েছে কিনা।'],
            ['ফুটকি, আর চোখ হলুদ', 'প্লেটলেট কমছে, সঙ্গে লোহিত কণিকাও ভাঙছে, এমন হতে পারে।', 'এখনই হাসপাতালে যান, সব রিপোর্ট সঙ্গে নিন।'],
            ['প্লেটলেট কম, আর কিছু নেই', 'বেশিরভাগ সময় কারণ অন্য কিছু। টিটিপি বিরল।', 'দু-এক দিনের মধ্যে ডাক্তার দেখান, আর বিপদের লক্ষণগুলো চিনে রাখুন।'],
            ['আগে টিটিপি হয়েছিল, এখন ভালো', 'শরীর ভালো থাকতেই ADAMTS13 কমতে পারে।', 'পরীক্ষার তারিখ বাদ দেবেন না। নতুন ফুটকি বা কালশিটে দেখলে এখনই হাসপাতালে যান।'],
            ['টিটিপি হয়েছিল, বাচ্চা চাই', 'গর্ভাবস্থায় টিটিপি ফিরে আসতে পারে।', 'চেষ্টা শুরুর আগেই হেমাটোলজিস্ট দেখান। গর্ভবতী হয়ে গিয়ে থাকলে আজই ফোন করুন।']],
          cap: 'হঠাৎ মুখ বেঁকে যাওয়া, হাত-পা দুর্বল বা অবশ হওয়া, বা কথা জড়িয়ে যাওয়া, একটু পরে ঠিক হয়ে গেলেও, এখনই হাসপাতাল। আগে টিটিপি হয়ে থাকলে গিয়েই সেটা বলুন।' }
      : { h: 'Which one is closest to you?', sub: 'Tap the one that matches.', pick: 'Choose one above.', rows: ['What to remember', 'What to do now'],
          p: [['Red dots and confusion', 'Low platelets with signs from the brain can be TTP.', 'Go to a hospital now. Ask whether the blood has been looked at under a microscope.'],
            ['Red dots and yellow eyes', 'Red cells may be breaking as well as platelets falling.', 'Go to a hospital now and take every report.'],
            ['Low platelets, nothing else', 'Most of the time the cause is something else. TTP is rare.', 'See a doctor in the next day or two, and learn the warning signs.'],
            ['I had TTP and feel well', 'ADAMTS13 can fall while you still feel well.', 'Do not miss the test date. New red dots or bruises mean a hospital now.'],
            ['I had TTP and want a baby', 'Pregnancy can bring TTP back.', 'See your hematologist before you start trying. If you are already pregnant, call today.']],
          cap: 'A face that droops, an arm or leg that suddenly turns weak or numb, or slurred speech, even if it passes, needs a hospital now. If you have had TTP before, say so first.' };
    return pickList(t, [
      `<path d="M13 44V33C6 22 12 8 26 8s19 11 16 22l3 5-4 2v6h-9v3" fill="${C.mint}" stroke="${C.teal2}" stroke-width="2.4" stroke-linejoin="round"/><path d="M20 22c2-6 11-5 10 1-1 3-5 3-5 7" fill="none" stroke="${C.red}" stroke-width="3" stroke-linecap="round"/><circle cx="25" cy="34.500" r="2" fill="${C.red}"/>`,
      `<path d="M6 26c8-13 32-13 40 0-8 13-32 13-40 0z" fill="#F6D77A" stroke="${C.muted}" stroke-width="2.200"/><circle cx="26" cy="26" r="7.500" fill="${C.teal}"/><circle cx="26" cy="26" r="3" fill="${C.ink}"/>`,
      SI.plt,
      `<rect x="10" y="12" width="32" height="30" rx="4" fill="#fff" stroke="${C.teal2}" stroke-width="2.4"/><path d="M10 21h32M18 8v8M34 8v8" stroke="${C.teal2}" stroke-width="2.4" stroke-linecap="round"/><path d="M19 31l5 5 9-10" fill="none" stroke="${C.teal2}" stroke-width="3.200" stroke-linecap="round" stroke-linejoin="round"/>`,
      SI.preg]);
  },
  'coombs-ask'(l) {
    const t = l === 'bn'
      ? { h: 'আপনার রিপোর্টে কী লেখা?', sub: 'যেটা মিলছে, সেটায় চাপ দিন।', pick: 'উপরে একটা বেছে নিন।', rows: ['এর মানে', 'এখন কী করবেন'],
          p: [['DCT positive', 'লোহিত কণিকার গায়ে অ্যান্টিবডি পাওয়া গেছে। কণিকা ভাঙছে কিনা, তা অন্য পরীক্ষায় দেখতে হয়।', 'আজ বা কালকের মধ্যেই ডাক্তার দেখান, সিবিসি আর সব ওষুধের নাম নিয়ে। চোখ হলুদ হয়ে হাঁফ ধরলে বা প্রস্রাব গাঢ় হলে এখনই হাসপাতালে।'],
            ['DCT negative', 'লোহিত কণিকার গায়ে অ্যান্টিবডি পাওয়া যায়নি। অল্প কয়েকজনের অসুখ থাকলেও এমন আসে।', 'চোখ হলুদ বা কাউন্ট কমতে থাকলে সেদিনই ডাক্তার দেখান, কারণ খোঁজা চালিয়ে যেতে হবে।'],
            ['ICT negative, গর্ভাবস্থায়', 'মায়ের রক্তে বাচ্চার ক্ষতি করার মতো অ্যান্টিবডি পাওয়া যায়নি। ভালো খবর।', 'ডি নেগেটিভ হলে জেনে নিন অ্যান্টি-ডি ইঞ্জেকশন কবে, পরের পরীক্ষা কবে।'],
            ['ICT positive, গর্ভাবস্থায়', 'মায়ের রক্তে একটা অ্যান্টিবডি আছে। সব অ্যান্টিবডি বাচ্চার ক্ষতি করে না।', 'কদিনের মধ্যেই বিশেষজ্ঞ দেখান, জেনে নিন অ্যান্টিবডিটা কোনটা। বাচ্চা কম নড়লে এখনই হাসপাতালে।']],
          cap: 'রিপোর্ট দেখে নিজে থেকে কোনো ওষুধ শুরু, বন্ধ বা বদল করবেন না।' }
      : { h: 'What does your report say?', sub: 'Tap the one that matches.', pick: 'Choose one above.', rows: ['What it means', 'What to do now'],
          p: [['DCT positive', 'Antibodies were found on the red cells. Other tests show whether the cells are being broken down.', 'See a doctor today or tomorrow, with your blood count and the names of all your medicines. Yellow eyes with breathlessness or dark urine means a hospital now.'],
            ['DCT negative', 'No antibodies were found on the red cells. A few people who have the illness get this result too.', 'If the eyes are yellow or the count is falling, see the doctor the same day. The search for the cause has to go on.'],
            ['ICT negative, in pregnancy', 'No antibodies that could harm the baby were found in the mother\'s blood. This is good news.', 'If you are D negative, ask when the anti-D injection is due and when the next test is.'],
            ['ICT positive, in pregnancy', 'There is an antibody in the mother\'s blood. Not every antibody harms a baby.', 'See a specialist within days and ask which antibody it is. If the baby moves less than usual, go to a hospital now.']],
          cap: 'Do not start, stop or change any medicine because of the report.' };
    const P = '#7A5AD1';
    const rc = `<circle cx="26" cy="26" r="13" fill="${C.red}"/><circle cx="26" cy="26" r="6" fill="${C.rose}"/>`;
    const yy = [20, 92, 164, 236, 308].map((a) => `<path transform="rotate(${a} 26 26)" d="M26 13v-5l-4 -4M26 8l4 -4" fill="none" stroke="${P}" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>`).join('');
    return pickList(t, [rc + yy, rc, SI.preg,
      SI.preg + `<path d="M43 24v-8l-5 -6M43 16l5 -6" fill="none" stroke="${P}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`]);
  },
  'smear-words'(l) {
    const t = l === 'bn'
      ? { h: 'রিপোর্টে কোন কথাটা আছে?', sub: 'সেটায় চাপ দিন।', pick: 'উপরে একটা বেছে নিন।', rows: ['কী দেখা গেছে', 'আপনি কী জিজ্ঞেস করতে পারেন'],
          p: [['Microcytic, hypochromic', 'লোহিত কণিকা ছোট আর ফ্যাকাশে।', 'কারণটা কী, আর কোন পরীক্ষায় জানা যাবে? ততদিন নিজে থেকে আয়রন নয়।'],
            ['Anisocytosis', 'লোহিত কণিকাগুলো সমান মাপের নয়।', 'সিবিসির সঙ্গে মিলিয়ে দেখলে কি আর কিছু খোঁজার দরকার আছে?'],
            ['Platelet clumps', 'প্লেটলেট দলা পাকিয়ে আছে, যন্ত্র তাই কম গুনে থাকতে পারে।', 'অন্যরকম টিউবে আবার গোনা যায় কি? ঠিক সংখ্যাটা কত?'],
            ['Blast বা atypical cells', 'Blast খুব কচি কণিকা। Atypical মানে দেখতে অন্যরকম।', 'Blast লেখা থাকলে: ডাক্তারবাবু কি আজই দেখে দেবেন? Atypical হলে: কারণ কী হতে পারে, কত তাড়াতাড়ি দেখাতে হবে?']],
          cap: 'অকারণে মাড়ি থেকে রক্ত পড়লে, বা কালশিটে বা রক্ত পড়ার সঙ্গে জ্বর বা খুব ক্লান্তি থাকলে, রিপোর্টে যাই লেখা থাক, এখনই হাসপাতালে যান।' }
      : { h: 'Which words are on your report?', sub: 'Tap them.', pick: 'Choose one above.', rows: ['What was seen', 'What you can ask'],
          p: [['Microcytic, hypochromic', 'The red cells are small and pale.', 'What is the cause, and which test will show it? Until then, no iron on your own.'],
            ['Anisocytosis', 'The red cells are of unequal size.', 'Seen together with my blood count, does anything more need to be looked for?'],
            ['Platelet clumps', 'The platelets are stuck together, so the machine may have counted too few.', 'Can they be counted again in a different tube? What is the real number?'],
            ['Blast or atypical cells', 'Blasts are very young cells. Atypical cells look unusual.', 'For blasts: can my doctor look at this today? For atypical cells: what could the cause be, and how soon should I be seen?']],
          cap: 'Gums that bleed for no reason, or bruises or bleeding together with a fever or great tiredness, need a hospital now, whatever the report says.' };
    const P = '#7A5AD1', b = `<circle cx="26" cy="26" r="21" fill="#FFFBF4" stroke="${C.teal2}" stroke-width="2.4"/>`;
    const r = (x, y, q, k = 0.4) => `<circle cx="${x}" cy="${y}" r="${q}" fill="#E8808A"/><circle cx="${x}" cy="${y}" r="${(q * k).toFixed(1)}" fill="#FBE4E6"/>`;
    return pickList(t, [b + r(18, 19, 5.5, 0.7) + r(33, 18, 5.5, 0.7) + r(17, 33, 5.5, 0.7) + r(33, 33, 5.5, 0.7), b + r(19, 20, 8) + r(35, 19, 4.5) + r(17, 35, 5) + r(33, 34, 9),
      b + [[20, 22], [26, 18], [31, 23], [24, 27], [30, 30], [20, 31], [26, 34]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="4.500" ry="3.500" fill="${P}"/>`).join(''),
      b + `<circle cx="26" cy="26" r="13" fill="#DCD3F5"/><circle cx="25" cy="26" r="10" fill="${P}"/><circle cx="22" cy="23" r="2.500" fill="#DCD3F5"/>`]);
  },
  'hplc-ask'(l) {
    const t = l === 'bn'
      ? { h: 'আপনার রিপোর্টে কী লেখা?', sub: 'যেটা মিলছে, সেটায় চাপ দিন।', pick: 'উপরে একটা বেছে নিন।', rows: ['এর মানে', 'এরপর কী করবেন'],
          p: [['Beta thalassemia trait', 'আপনি বাহক। সাধারণত শরীর সুস্থই থাকে।', 'স্বামী বা স্ত্রীকে এইচপিএলসি করানোর কথা বলুন, দুটো রিপোর্ট একসঙ্গে দেখান।'],
            ['HbE trait', 'আপনি হিমোগ্লোবিন ই-র বাহক। সাধারণত শরীর সুস্থই থাকে।', 'স্বামী বা স্ত্রী বিটা থ্যালাসেমিয়ার বাহক কিনা, জানা দরকার। ওঁকে পরীক্ষাটা করানোর কথা বলুন।'],
            ['Borderline HbA2', 'বাহক কিনা, এই রিপোর্ট দেখে বলা যাচ্ছে না।', 'জেনে নিন আয়রনের পরীক্ষা, আবার এইচপিএলসি, না ডিএনএ পরীক্ষা লাগবে।'],
            ['কদিন আগে রক্ত নিয়েছি', 'রিপোর্টে দাতার হিমোগ্লোবিন মিশে আছে।', 'রক্ত নেওয়ার তারিখ জানান। কবে আবার করাবেন, বা ডিএনএ পরীক্ষা লাগবে কিনা, জেনে নিন।']],
          cap: 'রিপোর্ট দেখে নিজে থেকে আয়রন শুরু বা বন্ধ করবেন না। বাচ্চা পেটে এসে গিয়ে থাকলে এই সপ্তাহেই ডাক্তার দেখান।' }
      : { h: 'What does your report say?', sub: 'Tap the one that matches.', pick: 'Choose one above.', rows: ['What it means', 'What to do next'],
          p: [['Beta thalassemia trait', 'You are a carrier. Carriers are usually well.', 'Ask your partner to have an HPLC test, and show the two reports together.'],
            ['HbE trait', 'You carry hemoglobin E. Carriers are usually well.', 'You need to know whether your partner carries beta thalassemia. Ask your partner to have the test.'],
            ['Borderline HbA2', 'This report cannot say whether you are a carrier.', 'Ask whether you need iron tests, another HPLC or a DNA test.'],
            ['I had a transfusion recently', 'The donor\'s hemoglobin is mixed into the report.', 'Give the date of the transfusion. Ask when to repeat the test, or whether a DNA test is needed.']],
          cap: 'Do not start or stop iron on your own because of the report. If a baby is already on the way, see a doctor this week.' };
    const g = (a, f, x = '') => `<path d="M6 42h40" stroke="${C.ink}" stroke-width="2.4" stroke-linecap="round"/><path d="M8 41c7 0 7-30 12-30s5 30 12 30z" fill="${C.red}"/><path d="M30 41c4 0 4-${a} 7-${a}s3 ${a} 7 ${a}z" fill="${f}"/>${x}`;
    return pickList(t, [g(18, '#7A5AD1'), g(25, C.amber), g(11, '#7A5AD1', `<text x="38" y="24" text-anchor="middle" font-size="17" font-weight="700" fill="${C.teal2}">?</text>`),
      `<path d="M15 6h22v24a11 11 0 0 1-22 0z" fill="#fff" stroke="${C.teal2}" stroke-width="2.4"/><path d="M16.500 15h19v15a9.500 9.500 0 0 1-19 0z" fill="${C.red}" opacity=".85"/><path d="M26 41v7" stroke="${C.teal2}" stroke-width="3" stroke-linecap="round"/>`]);
  },
  'flow-ask'(l) {
    const t = l === 'bn'
      ? { h: 'আপনার ক্ষেত্রে প্রশ্নটা কী?', sub: 'যেটা আপনার মতো, সেটায় চাপ দিন।', pick: 'উপরে একটা বেছে নিন।', rows: ['ডাক্তারবাবু কী জানতে চান', 'আপনি কী জিজ্ঞেস করতে পারেন'],
          p: [['সবে ধরা পড়া অ্যাকিউট লিউকেমিয়া', 'কচি কোষগুলো কোন জাতের, যাতে ঠিক চিকিৎসা বাছা যায়।', 'ঠিক কোন ধরন, আর চিকিৎসা কবে শুরু হবে?'],
            ['চিকিৎসার প্রথম ধাপের পরে', 'ম্যারোয় লিউকেমিয়ার অল্প কটা কোষ থেকে গেছে কিনা।', 'এই ফল দেখে এর পরের ধাপে কী বদলাবে?'],
            ['রক্তে লিম্ফোসাইট বেশি', 'এগুলো সুস্থ কোষ, নাকি লিউকেমিয়া বা লিম্ফোমার কোষ।', 'আমার কি আরও পরীক্ষা লাগবে, নাকি নিয়মিত দেখালেই হবে?'],
            ['ফোলা গ্রন্থি', 'কোষগুলো বি না টি, আর একটাই কোষ থেকে বেড়েছে কিনা।', 'বায়োপসির একটা অংশ কি টাটকা পাঠানো হচ্ছে?']],
          cap: 'রিপোর্ট দেখে নিজে থেকে কোনো ওষুধ শুরু, বন্ধ বা বদল করবেন না। আগে হেমাটোলজিস্টকে দেখান।' }
      : { h: 'What is the question in your case?', sub: 'Tap the one closest to yours.', pick: 'Choose one above.', rows: ['What the doctor wants to know', 'What you can ask'],
          p: [['Acute leukaemia, just found', 'Which family the young cells belong to, so that the right treatment can be chosen.', 'What is the exact type, and when does treatment start?'],
            ['After the first phase', 'Whether a few leukaemia cells are still in the marrow.', 'What will this result change in the next phase?'],
            ['Many lymphocytes in the blood', 'Whether they are healthy cells, or cells of a leukaemia or lymphoma.', 'Do I need more tests, or only regular check-ups?'],
            ['A swollen gland', 'Whether the cells are B or T, and whether they grew from a single cell.', 'Is part of the biopsy being sent fresh?']],
          cap: 'Do not start, stop or change any medicine because of the report. Show it to your hematologist first.' };
    return pickList(t, [
      `<path d="M26 8c-9 12-14 18-14 24a14 14 0 0 0 28 0c0-6-5-12-14-24z" fill="${C.rose}" stroke="${C.red}" stroke-width="2"/><circle cx="26" cy="32" r="6" fill="#7A5AD1"/>`,
      `<rect x="10" y="12" width="32" height="30" rx="4" fill="#fff" stroke="${C.teal2}" stroke-width="2.4"/><path d="M10 21h32M18 8v8M34 8v8" stroke="${C.teal2}" stroke-width="2.4" stroke-linecap="round"/><path d="M20 31l5 5 8-9" fill="none" stroke="${C.teal2}" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>`,
      `<rect x="20" y="8" width="12" height="36" rx="6" fill="#fff" stroke="${C.teal2}" stroke-width="2.4"/><rect x="21.2" y="22" width="9.600" height="20.800" rx="4.800" fill="${C.red}" opacity=".85"/>`,
      `<circle cx="26" cy="15" r="8" fill="${C.teal}"/><path d="M12 44c0-12 6-18 14-18s14 6 14 18z" fill="${C.teal}"/><circle cx="35" cy="26" r="5" fill="${C.amber}"/>`,
    ]);
  },
  'fish-cards'(l) {
    const ic = {
      clock: `<circle cx="20" cy="20" r="13" fill="#fff" stroke="${C.teal2}" stroke-width="2"/><path d="M20 12v9l6 3" stroke="${C.teal}" stroke-width="2.5" fill="none" stroke-linecap="round"/>`,
      lens: `<circle cx="17" cy="17" r="10" fill="#fff" stroke="${C.teal2}" stroke-width="2.5"/><path d="M25 25l9 9" stroke="${C.teal2}" stroke-width="3" stroke-linecap="round"/>`,
      report: `<rect x="9" y="5" width="22" height="30" rx="3" fill="#fff" stroke="${C.teal2}" stroke-width="2"/><path d="M14 13h12M14 19h12M14 25h7" stroke="${C.teal2}" stroke-width="2"/>`,
      family: `<circle cx="13" cy="12" r="5" fill="${C.teal}"/><circle cx="27" cy="12" r="5" fill="${C.teal}"/><circle cx="20" cy="26" r="4" fill="${C.rose}"/><path d="M8 34c0-6 3-9 5-9s5 3 5 9M22 34c0-6 3-9 5-9s5 3 5 9" fill="${C.teal}"/>`,
    };
    const t = l === 'bn'
      ? { h: 'সত্যি, না ভুল ধারণা?', sub: 'কার্ডে চাপ দিলে উল্টে যাবে।', sign: 'ভুল ধারণা',
          c: [['lens', 'ফিশ সব ক্রোমোজোম একসঙ্গে দেখে', 'সত্যি?', 'ফিশ শুধু সেই বদলগুলোই খোঁজে, যেগুলো খুঁজতে বলা হয়।'],
            ['clock', 'ক্যারিওটাইপের মতো ফিশেও দু সপ্তাহ লাগে', 'সত্যি?', 'কোষ বাড়াতে হয় না, তাই সাধারণত দুই থেকে তিন দিন লাগে।'],
            ['report', 'ফিশে বদল নেই মানে ক্যান্সার নেই', 'সত্যি?', 'যে বদল খোঁজা হয়নি, তা ফিশে ধরা পড়ে না। হেমাটোলজিস্টকে জিজ্ঞেস করুন।'],
            ['family', 'ফিশে পাওয়া বদল সন্তানের হবে', 'সত্যি?', 'এই বদল সাধারণত জীবনের কোনো এক সময়ে ক্যান্সারের কোষেই হয়, সন্তানের মধ্যে যায় না।']],
          cap: 'ফলের অপেক্ষায় থাকার সময় জ্বর, বন্ধ না হওয়া রক্তপাত বা খুব শ্বাসকষ্ট হলে সঙ্গে সঙ্গে হাসপাতালে যান।' }
      : { h: 'True, or a myth?', sub: 'Tap a card to turn it over.', sign: 'A myth',
          c: [['lens', 'FISH looks at every chromosome at once', 'True?', 'FISH looks only for the changes it is asked to look for.'],
            ['clock', 'FISH takes two weeks, like a karyotype', 'True?', 'The cells do not need to be grown, so it usually takes two to three days.'],
            ['report', 'No change on FISH means no cancer', 'True?', 'A change nobody asked about will not show on FISH. Ask your hematologist.'],
            ['family', 'A change found by FISH will pass to my children', 'True?', 'It usually happened during life in the cancer cells, and is not passed on.']],
          cap: 'While waiting for results, a fever, bleeding that will not stop or severe breathlessness needs a hospital at once.' };
    const html = `<p class="try-h">${esc(t.h)}</p><p class="try-sub">${esc(t.sub)}</p><div class="flips">` +
      t.c.map(([i, front, tag, back]) => `<button type="button" class="flip" aria-pressed="false">` +
        `<span class="fc front"><svg viewBox="0 0 40 40" aria-hidden="true">${ic[i]}</svg><span class="q">${esc(front)}</span><span class="tag">${esc(tag)}</span></span>` +
        `<span class="fc back"><span class="k">${esc(t.sign)}</span><span>${esc(back)}</span></span></button>`).join('') + '</div>';
    return { cap: t.cap, cls: 'flipset', html };
  },
  'pcr-cards'(l) {
    const ic = {
      clock: `<circle cx="20" cy="20" r="13" fill="#fff" stroke="${C.teal2}" stroke-width="2"/><path d="M20 12v9l6 3" stroke="${C.teal}" stroke-width="2.5" fill="none" stroke-linecap="round"/>`,
      lens: `<circle cx="17" cy="17" r="10" fill="#fff" stroke="${C.teal2}" stroke-width="2.5"/><path d="M25 25l9 9" stroke="${C.teal2}" stroke-width="3" stroke-linecap="round"/>`,
      report: `<rect x="9" y="5" width="22" height="30" rx="3" fill="#fff" stroke="${C.teal2}" stroke-width="2"/><path d="M14 13h12M14 19h12M14 25h7" stroke="${C.teal2}" stroke-width="2"/>`,
      pill: `<rect x="6" y="14" width="28" height="12" rx="6" fill="#fff" stroke="${C.teal2}" stroke-width="2"/><path d="M20 14v12" stroke="${C.teal2}" stroke-width="2"/><rect x="20" y="15" width="13" height="10" rx="5" fill="${C.rose}"/>`,
    };
    const t = l === 'bn'
      ? { h: 'সত্যি, না ভুল ধারণা?', sub: 'কার্ডে চাপ দিলে উল্টে যাবে।', sign: 'ভুল ধারণা',
          c: [['report', '"নট ডিটেক্টেড" মানে ক্যান্সার পুরো চলে গেছে', 'সত্যি?', 'পরীক্ষা যতটা ধরতে পারে, তার চেয়েও কম কোষ থাকতে পারে। তাই পরীক্ষা আবার হয়।'],
            ['pill', 'সংখ্যা খুব কমে গেলে নিজেই ট্যাবলেট বন্ধ করা যায়', 'সত্যি?', 'কখনো নিজে থেকে নয়। বন্ধ করার কথা শুধু হেমাটোলজিস্টের সঙ্গে, বছরের পর বছর খুব কম থাকার পর।'],
            ['lens', 'পিসিআর সব জিনের বদল খুঁজে পায়', 'সত্যি?', 'যে বদল খুঁজতে বলা হয়, শুধু সেটাই।'],
            ['clock', 'পিসিআরের ফল আসতে সপ্তাহ লাগে', 'সত্যি?', 'কোষ বাড়াতে হয় না, তাই প্রায়ই এক থেকে দু দিনে আসে।']],
          cap: 'চিকিৎসার মধ্যে জ্বর, বন্ধ না হওয়া রক্তপাত বা খুব শ্বাসকষ্ট হলে সঙ্গে সঙ্গে হাসপাতালে যান।' }
      : { h: 'True, or a myth?', sub: 'Tap a card to turn it over.', sign: 'A myth',
          c: [['report', '"Not detected" means the cancer is completely gone', 'True?', 'There may be fewer cells than the test can find. That is why it is repeated.'],
            ['pill', 'When the number is very low, I can stop the tablets myself', 'True?', 'Never on your own. Stopping is only discussed with the hematologist, after years at a very low level.'],
            ['lens', 'PCR finds every gene change', 'True?', 'Only the change it is asked to look for.'],
            ['clock', 'PCR results take weeks', 'True?', 'The cells do not need to be grown, so it often takes one to two days.']],
          cap: 'During treatment, a fever, bleeding that will not stop or severe breathlessness needs a hospital at once.' };
    const html = `<p class="try-h">${esc(t.h)}</p><p class="try-sub">${esc(t.sub)}</p><div class="flips">` +
      t.c.map(([i, front, tag, back]) => `<button type="button" class="flip" aria-pressed="false">` +
        `<span class="fc front"><svg viewBox="0 0 40 40" aria-hidden="true">${ic[i]}</svg><span class="q">${esc(front)}</span><span class="tag">${esc(tag)}</span></span>` +
        `<span class="fc back"><span class="k">${esc(t.sign)}</span><span>${esc(back)}</span></span></button>`).join('') + '</div>';
    return { cap: t.cap, cls: 'flipset', html };
  },
  'ngs-cards'(l) {
    const ic = {
      report: `<rect x="9" y="5" width="22" height="30" rx="3" fill="#fff" stroke="${C.teal2}" stroke-width="2"/><path d="M14 13h12M14 19h12M14 25h7" stroke="${C.teal2}" stroke-width="2"/>`,
      pill: `<rect x="6" y="14" width="28" height="12" rx="6" fill="#fff" stroke="${C.teal2}" stroke-width="2"/><path d="M20 14v12" stroke="${C.teal2}" stroke-width="2"/><rect x="20" y="15" width="13" height="10" rx="5" fill="${C.rose}"/>`,
      clock: `<circle cx="20" cy="20" r="13" fill="#fff" stroke="${C.teal2}" stroke-width="2"/><path d="M20 12v9l6 3" stroke="${C.teal}" stroke-width="2.5" fill="none" stroke-linecap="round"/>`,
      family: `<circle cx="13" cy="12" r="5" fill="${C.teal}"/><circle cx="27" cy="12" r="5" fill="${C.teal}"/><circle cx="20" cy="26" r="4" fill="${C.rose}"/><path d="M8 34c0-6 3-9 5-9s5 3 5 9M22 34c0-6 3-9 5-9s5 3 5 9" fill="${C.teal}"/>`,
    };
    const t = l === 'bn'
      ? { h: 'সত্যি, না ভুল ধারণা?', sub: 'কার্ডে চাপ দিলে উল্টে যাবে।', sign: 'ভুল ধারণা',
          c: [['report', 'রিপোর্টের প্রতিটা বদলের চিকিৎসা লাগে', 'সত্যি?', 'কিছু বদল চিকিৎসা ঠিক করে, কিছু ঝুঁকি বোঝায়, কিছুর এখনও ওষুধ নেই।'],
            ['pill', 'বদলের সঙ্গে মেলানো ওষুধ সবসময় কাজ করে', 'সত্যি?', 'মেলানো ওষুধও সবার ক্ষেত্রে কাজ না করতে পারে।'],
            ['clock', 'এনজিএসের ফল সারা জীবন একই থাকে', 'সত্যি?', 'ক্যান্সারের বদল সময়ের সঙ্গে বদলাতে পারে, তাই পরীক্ষা আবার হতে পারে।'],
            ['family', 'এনজিএসে পাওয়া সব বদল সন্তানের হবে', 'সত্যি?', 'বেশিরভাগ বদল শুধু ক্যান্সারের কোষে, জীবনের কোনো এক সময়ে হয়েছে।']],
          cap: 'চিকিৎসার মধ্যে জ্বর, বন্ধ না হওয়া রক্তপাত বা খুব শ্বাসকষ্ট হলে সঙ্গে সঙ্গে হাসপাতালে যান।' }
      : { h: 'True, or a myth?', sub: 'Tap a card to turn it over.', sign: 'A myth',
          c: [['report', 'Every change on the report needs treatment', 'True?', 'Some changes guide treatment, some show the risk, and some have no medicine yet.'],
            ['pill', 'A medicine matched to a change always works', 'True?', 'Even a matched medicine may not work for everyone.'],
            ['clock', 'An NGS result stays the same for life', 'True?', 'The changes in a cancer can change over time, so the test may be repeated.'],
            ['family', 'Every change NGS finds will pass to my children', 'True?', 'Most changes happened during life, in the cancer cells only.']],
          cap: 'During treatment, a fever, bleeding that will not stop or severe breathlessness needs a hospital at once.' };
    const html = `<p class="try-h">${esc(t.h)}</p><p class="try-sub">${esc(t.sub)}</p><div class="flips">` +
      t.c.map(([i, front, tag, back]) => `<button type="button" class="flip" aria-pressed="false">` +
        `<span class="fc front"><svg viewBox="0 0 40 40" aria-hidden="true">${ic[i]}</svg><span class="q">${esc(front)}</span><span class="tag">${esc(tag)}</span></span>` +
        `<span class="fc back"><span class="k">${esc(t.sign)}</span><span>${esc(back)}</span></span></button>`).join('') + '</div>';
    return { cap: t.cap, cls: 'flipset', html };
  },
  // Anaemia, iron: five things that happen while taking iron; tapping one shows what it means and what to ask.
  'iron-troubles'(l) {
    const t = l === 'bn'
      ? { h: 'ট্যাবলেট নিয়ে কী হচ্ছে?', sub: 'আপনার সঙ্গে যেটা মেলে, তাতে চাপ দিন।', pick: 'উপরে একটা বেছে নিন।', rows: ['এর মানে', 'ডাক্তারবাবুকে জিজ্ঞেস করুন'],
          p: [['পায়খানা কালচে', 'আয়রন ট্যাবলেটে প্রায়ই পায়খানা স্বাভাবিকের চেয়ে কালচে হয়, সাধারণত চিন্তার কিছু নেই। তবে আলকাতরার মতো কালো, বা লাল, বা রক্তমাখা পায়খানা হলে এখনই হাসপাতালে যান।', 'আমার পায়খানার রং কি আয়রনের জন্যই?'],
            ['পেট গোলায়', 'খাবারের সঙ্গে বা খাওয়ার একটু পরে খেলে কম হতে পারে। ট্যাবলেট চালিয়ে যান আর ডাক্তারবাবুকে জানান, আয়রন একরকমের নয়।', 'খাবারের সঙ্গে খাওয়া যায়, নাকি অন্য আয়রন দেওয়া যায়?'],
            ['কোষ্ঠকাঠিন্য', 'আয়রনে এটা হতে পারে। খাওয়া চালিয়ে যান, আর অসুবিধা হলে ডাক্তারবাবুকে বলুন।', 'কোষ্ঠকাঠিন্যের জন্য কী করতে পারি?'],
            ['চায়ের সঙ্গে খাই', 'চা, কফি আর দুধে শরীর আয়রন কম টেনে নেয়। এগুলো ট্যাবলেটের সময় থেকে সরিয়ে রাখুন।', 'আমার ট্যাবলেট খাওয়ার সবচেয়ে ভালো সময় কোনটা?'],
            ['হিমোগ্লোবিন বাড়ছে না', 'ডাক্তারবাবুর কাছে ফিরে যান। ট্যাবলেট বাদ পড়ছে, এখনও রক্ত বেরিয়ে যাচ্ছে, পেট খাবার থেকে আয়রন টানছে না, বা আয়রনের অভাবই নয়, এর কোনটা দেখতে হবে।', 'আমার হিমোগ্লোবিন বাড়ছে না কেন?']],
          cap: 'যা-ই হোক, বন্ধ না করে ডাক্তারবাবুকে জানান। প্রায়ই খাওয়ার নিয়মটা বদলে নেওয়া যায়।' }
      : { h: 'What is happening with your tablets?', sub: 'Tap the one that sounds like you.', pick: 'Choose one above.', rows: ['What it means', 'Ask your doctor'],
          p: [['Dark stools', 'Iron tablets often make stools darker than usual, and that is usually nothing to worry about. Stools that are black and tar-like, or red, or have blood in them need a hospital now.', 'Is the colour of my stools from the iron?'],
            ['Upset stomach', 'Taking the tablet with food, or soon after, may help. Keep taking it and tell the doctor. There is more than one kind of iron.', 'Can I take it with food, or try another kind?'],
            ['Constipation', 'Iron can cause it. Keep taking it, and tell the doctor if it troubles you.', 'What can I do about the constipation?'],
            ['Taking it with tea', 'Tea, coffee and milk make it harder for the body to take in iron. Keep them away from the tablet.', 'When is the best time for me to take the tablet?'],
            ['Hemoglobin not rising', 'Go back to the doctor. Tablets missed, blood still being lost, the gut not taking the iron in, or not iron deficiency at all: one of these needs finding.', 'Why is my hemoglobin not rising?']],
          cap: 'Whatever it is, tell your doctor instead of stopping. The plan can often be changed.' };
    const icon = [
      `<circle cx="26" cy="26" r="15" fill="${C.ink}" opacity=".75"/><path d="M26 18v10" stroke="#fff" stroke-width="3" stroke-linecap="round"/><circle cx="26" cy="33.5" r="2.2" fill="#fff"/>`,
      `<circle cx="26" cy="26" r="15" fill="${C.amberBg}" stroke="${C.amber}" stroke-width="2"/><circle cx="21" cy="23" r="1.6" fill="${C.ink}"/><circle cx="31" cy="23" r="1.6" fill="${C.ink}"/><path d="M19 33c2-3 4 1 7-2s5 1 7-1" fill="none" stroke="${C.ink}" stroke-width="1.8" stroke-linecap="round"/>`,
      `<g transform="rotate(-30 26 26)"><rect x="12" y="19" width="28" height="14" rx="7" fill="#fff" stroke="${C.red}" stroke-width="2"/><rect x="12" y="19" width="14" height="14" rx="7" fill="${C.red}"/></g><path d="M34 38h8M34 42h8" stroke="${C.muted}" stroke-width="2" stroke-linecap="round"/>`,
      `<path d="M13 21h22v10a11 11 0 0 1-22 0z" fill="${C.amberBg}" stroke="${C.amber}" stroke-width="2"/><path d="M35 24h3a4.5 4.5 0 0 1 0 9h-3" fill="none" stroke="${C.amber}" stroke-width="2"/><path d="M20 10c0 3 3 3 3 7M27 10c0 3 3 3 3 7" stroke="${C.muted}" stroke-width="1.6" fill="none" stroke-linecap="round"/>`,
      `<path d="M10 40h33M10 40V11" stroke="${C.muted}" stroke-width="2"/><path d="M13 31l9-1 9 1 10-1" stroke="${C.red}" stroke-width="3" fill="none" stroke-linecap="round"/>`,
    ];
    const tabs = t.p.map((x, i) => `<button type="button" class="tr-b" aria-pressed="false" data-i="${i}"><svg viewBox="0 0 52 52" aria-hidden="true">${icon[i]}</svg><span>${esc(x[0])}</span></button>`).join('');
    const panels = t.p.map((x, i) => `<div class="tr-p" data-i="${i}" hidden><dl><dt>${esc(t.rows[0])}</dt><dd>${esc(x[1])}</dd><dt>${esc(t.rows[1])}</dt><dd>${esc(x[2])}</dd></dl></div>`).join('');
    const html = `<p class="try-h">${esc(t.h)}</p><p class="try-sub">${esc(t.sub)}</p><div class="tr-tabs">${tabs}</div>` +
      `<div class="tr-out" aria-live="polite"><p class="tr-pick">${esc(t.pick)}</p>${panels}</div>`;
    return { cap: t.cap, cls: 'tr wg', html };
  },
  // Antiphospholipid syndrome: three beliefs from the stories; each card turns over to what the chapter says.
  'aps-cards'(l) {
    const ic = {
      bus: `<rect x="5" y="10" width="30" height="19" rx="4" fill="${C.mint}" stroke="${C.teal2}" stroke-width="2"/><path d="M5 20h30M15 10v10M25 10v10" stroke="${C.teal2}" stroke-width="2"/><circle cx="12" cy="30" r="3.5" fill="${C.teal}"/><circle cx="28" cy="30" r="3.5" fill="${C.teal}"/>`,
      rep: `<rect x="8" y="5" width="24" height="30" rx="3" fill="#fff" stroke="${C.teal2}" stroke-width="2"/><path d="M13 13h14M13 19h9" stroke="${C.teal2}" stroke-width="2" stroke-linecap="round"/><path d="M20 28h8M24 24v8" stroke="${C.red}" stroke-width="2.6" stroke-linecap="round"/>`,
      pill: `<g transform="rotate(-35 20 20)"><rect x="8" y="14" width="12" height="12" rx="6" fill="${C.amberBg}"/><rect x="8" y="14" width="24" height="12" rx="6" fill="none" stroke="${C.amber}" stroke-width="2"/><path d="M20 14v12" stroke="${C.amber}" stroke-width="2"/></g>`,
    };
    const t = l === 'bn'
      ? { h: 'সত্যি, না ভুল ধারণা?', sub: 'কার্ডে চাপ দিলে উল্টে যাবে।', sign: 'ভুল ধারণা',
          c: [['bus', 'বাসে চড়া বা বালতি তোলার জন্যই গর্ভ নষ্ট হয়েছে', 'সত্যি?', 'এই রোগ চলাফেরা বা খাবার থেকে হয় না। গর্ভপাত অনেক সময় হয় গর্ভটা যেভাবে বাড়ছিল, তার গোলমালে।'],
            ['rep', 'একবার পজিটিভ মানেই এই রোগ', 'সত্যি?', 'কারও কারও অ্যান্টিবডি থাকে, অথচ কোনোদিন জমাট বাঁধে না। মাস তিনেক পরে পরীক্ষাটা আবার করতে হয়।'],
            ['pill', 'শরীর ভালো, এবার ওষুধ ছাড়া যায়', 'সত্যি?', 'বেশিরভাগ মানুষের জমাট বাঁধার ঝুঁকি থেকে যায়। ওষুধ বন্ধ বা বদল শুধু ডাক্তারবাবু ঠিক করবেন।']],
          cap: 'ওষুধ খেতে খেতে গর্ভবতী হয়েছেন মনে হলে, সেদিনই ডাক্তারবাবুকে ফোন করুন।' }
      : { h: 'True, or a myth?', sub: 'Tap a card to turn it over.', sign: 'A myth',
          c: [['bus', 'I lost the baby because I took a bus or lifted a bucket', 'True?', 'Travel and food do not cause this syndrome. Often a miscarriage comes from a problem in the way the pregnancy was developing.'],
            ['rep', 'One positive test means I have it', 'True?', 'Some people carry these antibodies and never have a clot. The test is repeated about three months later.'],
            ['pill', 'I feel well, so I can stop the medicine', 'True?', 'For most people the risk of a clot stays. Only your doctor should stop or change the medicine.']],
          cap: 'If you think you are pregnant while taking a blood thinner, call your doctor that same day.' };
    const html = `<p class="try-h">${esc(t.h)}</p><p class="try-sub">${esc(t.sub)}</p><div class="flips">` +
      t.c.map(([i, front, tag, back]) => `<button type="button" class="flip" aria-pressed="false">` +
        `<span class="fc front"><svg viewBox="0 0 40 40" aria-hidden="true">${ic[i]}</svg><span class="q">${esc(front)}</span><span class="tag">${esc(tag)}</span></span>` +
        `<span class="fc back"><span class="k">${esc(t.sign)}</span><span>${esc(back)}</span></span></button>`).join('') + '</div>';
    return { cap: t.cap, cls: 'flipset', html };
  },
  // M band: signs to carry to the hematologist. It never says cancer or no cancer.
  'mband-signs'(l) {
    const t = l === 'bn'
      ? { h: 'রিপোর্ট নিয়ে যাওয়ার আগে', sub: 'যেগুলো আপনার আছে, সেগুলোয় চাপ দিন।',
          g: [['ব্যথা আর হাড়', ['পিঠ, কোমর বা পাঁজরে ব্যথা, যা কমছে না', 'অল্প চোটেই হাড় ভেঙেছে']],
            ['শরীর', ['অকারণে খুব ক্লান্ত লাগে', 'চেষ্টা ছাড়াই ওজন কমছে', 'বারবার সংক্রমণ হয়', 'সহজে কালশিটে পড়ে']],
            ['জল আর প্রস্রাব', ['খুব জলতেষ্টা পায়', 'আগের চেয়ে বেশি প্রস্রাব হয়']]],
          red: ['এখন এর কোনোটা হচ্ছে?', ['হঠাৎ হাত বা পা দুর্বল বা অসাড়', 'প্রস্রাব হচ্ছে না, বা মল-মূত্র আটকাতে পারছেন না', 'হঠাৎ সব গুলিয়ে যাওয়া', 'শ্বাসকষ্ট বা বুকে ব্যথা', 'পিঠে বা হাড়ে হঠাৎ খুব জোরে ব্যথা']],
          none: 'এখনও কিছু বাছেননি। কোনো লক্ষণ না থাকলেও রিপোর্টটা ডাক্তারবাবুকে দেখান।',
          many: 'আপনি {n}টা লক্ষণ বেছেছেন। এগুলো অন্য কারণেও হতে পারে, আর এই তালিকা দেখে M band কেন এসেছে, বলা যায় না। তালিকা আর রিপোর্ট নিয়ে শিগগির ডাক্তারবাবুর কাছে যান।',
          warn: 'এখনই হাসপাতালে যান। অ্যাপয়েন্টমেন্টের জন্য অপেক্ষা করবেন না।',
          share: 'তালিকাটা পাঠান (হোয়াটসঅ্যাপ বা অন্য কোথাও)', copied: 'তালিকা কপি হয়েছে',
          head: 'আমার রিপোর্টে M band এসেছে। আমার যে লক্ষণগুলো আছে:', ask: 'ডাক্তারবাবুকে জিজ্ঞেস করব: এটা কি এমজিইউএস, না অন্য কিছু? আর কোন পরীক্ষা লাগবে?',
          cap: 'তালিকাটা ডাক্তারবাবুর কাছে নিয়ে যান। আপনি নিজে না পাঠালে কিছুই কোথাও জমা থাকে না বা যায় না।' }
      : { h: 'Before you take the report', sub: 'Tap the ones you have.',
          g: [['Pain and bones', ['Pain in the back, hips or ribs that does not go away', 'A bone broke after a small knock']],
            ['Body', ['Very tired for no reason', 'Losing weight without trying', 'Infections keep coming back', 'Bruising easily']],
            ['Water and urine', ['Very thirsty', 'Passing more urine than before']]],
          red: ['Any of these now?', ['Arms or legs suddenly weak or numb', 'Cannot pass urine, or cannot control urine or stool', 'Sudden confusion', 'Trouble breathing or chest pain', 'Sudden, severe pain in the back or a bone']],
          none: 'Nothing ticked yet. Show the report to your doctor even if you have no signs.',
          many: 'You have ticked {n}. These can have other causes, and a list like this cannot tell you why the M band is there. See your doctor soon with this list and your report.',
          warn: 'Go to a hospital now. Do not wait for an appointment.',
          share: 'Send this list (WhatsApp or anywhere)', copied: 'List copied',
          head: 'My report shows an M band. Signs I have:', ask: 'I want to ask my doctor: is this MGUS or something else, and which tests do I need?',
          cap: 'Take this list to your doctor. Nothing you tap is saved or sent anywhere unless you send it.' };
    const group = (k, items, red) => `<div class="chk-g${red ? ' red' : ''}"><p class="k">${esc(k)}</p><div class="chk-l">` +
      items.map((x) => btn(`chk-i${red ? ' red' : ''}`, x, ' aria-pressed="false"')).join('') + '</div></div>';
    const html = `<p class="try-h">${esc(t.h)}</p><p class="try-sub">${esc(t.sub)}</p>` +
      t.g.map(([k, items]) => group(k, items, false)).join('') + group(t.red[0], t.red[1], true) +
      `<div class="chk-out"><p class="chk-warn" hidden>${esc(t.warn)}</p><p class="chk-msg" aria-live="polite">${esc(t.none)}</p>` +
      `${btn('chk-share', t.share, ' hidden')}</div>`;
    return { cap: t.cap, cls: 'chk', data: { none: t.none, many: t.many, head: t.head, ask: t.ask, copied: t.copied }, html };
  },
  // Von Willebrand: tap a moment in life; each says what to do and what to ask. Never says who has the disease.
  'vwd-ask'(l) {
    const t = l === 'bn'
      ? { h: 'সামনে কী আছে?', sub: 'যেটা মেলে, তাতে চাপ দিন।', pick: 'উপরে একটা বেছে নিন।', rows: ['কী করবেন', 'জিজ্ঞেস করুন'],
          p: [['দাঁত তোলা', 'দিন ঠিক করার আগে দাঁতের ডাক্তারকে জানান, আর হেমাটোলজিস্টের চিঠি নিয়ে যান।', 'দাঁত তোলার আগে কি ওষুধ লাগবে?'],
            ['অপারেশন', 'ছোট অপারেশন হলেও সার্জেনকে আগেই জানান।', 'রক্ত বেশি পড়লে কী ওষুধ তৈরি থাকবে?'],
            ['গর্ভাবস্থা', 'স্ত্রীরোগ বিশেষজ্ঞ আর হেমাটোলজিস্ট দুজনকেই গোড়াতেই বলুন।', 'প্রসবের পরিকল্পনাটা কি লিখে দেবেন?'],
            ['ব্যথা বা জ্বর', 'অ্যাসপিরিন বা আইবুপ্রোফেন নিজে থেকে কিনে খাবেন না।', 'আমার জন্য কোন ব্যথার ওষুধ নিরাপদ?'],
            ['নাক দিয়ে রক্ত', 'বসে সামনে ঝুঁকুন, নাকের নরম জায়গাটা দশ-পনেরো মিনিট চেপে ধরুন। না থামলে হাসপাতালে যান।', 'বারবার হলে বাড়িতে কী ওষুধ রাখব?'],
            ['ভাই, বোন, সন্তান', 'শরীর ভালো থাকলেও ওঁদের পরীক্ষার কথা জিজ্ঞেস করুন।', 'ওদের কার কবে পরীক্ষা করানো উচিত?']],
          cap: 'রক্ত পড়া না থামলে, অকারণে মাড়ি থেকে রক্ত পড়লে বা অন্য সময়ের চেয়ে বেশি পড়লে, বা মাথায় চোট লাগলে, এখনই হাসপাতালে যান।' }
      : { h: 'What is coming up?', sub: 'Tap the one that fits.', pick: 'Choose one above.', rows: ['What to do', 'Ask'],
          p: [['A tooth out', 'Tell the dentist before the date is fixed, and take a letter from the hematologist.', 'Do I need medicine before the tooth is pulled?'],
            ['An operation', 'Tell the surgeon early, even for a small one.', 'Which medicine will be ready if I bleed?'],
            ['Pregnancy', 'Tell the obstetrician and the hematologist, both, from the start.', 'Can we have a written plan for the birth?'],
            ['Pain or fever', 'Do not buy aspirin or ibuprofen for yourself.', 'Which painkiller is safe for me?'],
            ['A nosebleed', 'Sit, lean forward and pinch the soft part of the nose for ten to fifteen minutes. If it does not stop, go to a hospital.', 'If they keep coming, what should I have at home?'],
            ['Brother, sister, child', 'Ask about tests for them, even if they feel well.', 'Who should be tested, and when?']],
          cap: 'If bleeding does not stop, if your gums bleed for no reason or more than usual for you, or after a blow to the head, go to a hospital now.' };
    return pickList(t, [
      `<path d="M15 10c5-3 7 1 11 1s6-4 11-1c6 4 5 13 2 18-2 5-2 14-5 14-4 0-3-12-8-12s-4 12-8 12c-3 0-3-9-5-14-3-5-4-14 2-18z" fill="#fff" stroke="${C.teal2}" stroke-width="2.2" stroke-linejoin="round"/>`,
      `<rect x="9" y="12" width="34" height="28" rx="6" fill="${C.mint}" stroke="${C.teal2}" stroke-width="2"/><path d="M26 18v16M18 26h16" stroke="${C.teal2}" stroke-width="3.4" stroke-linecap="round"/>`,
      `<circle cx="24" cy="12" r="6" fill="${C.teal}"/><path d="M17 44V28c0-6 3-8 7-8 5 0 6 4 6 6 6 1 8 5 8 9s-3 7-8 7v2z" fill="${C.teal}"/><circle cx="30" cy="34" r="4.500" fill="${C.rose}"/>`,
      `<rect x="9" y="14" width="34" height="24" rx="4" fill="#fff" stroke="${C.teal2}" stroke-width="2"/>${[[18, 22], [26, 22], [34, 22], [18, 31], [26, 31], [34, 31]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3" fill="${C.mint}" stroke="${C.teal2}" stroke-width="1.6"/>`).join('')}`,
      `<path d="M29 8c0 9-13 17-13 25 0 5 5 7 9 5 2 4 9 4 10-1 1-4-1-6-1-10V8" fill="#fff" stroke="${C.teal2}" stroke-width="2.2" stroke-linejoin="round"/><circle cx="23" cy="45" r="2.600" fill="${C.red}"/>`,
      person(14, 30, 0.7) + person(38, 30, 0.7) + person(26, 34, 0.7),
    ]);
  },
  // Food supplements and blood: eight tap lists, one per chapter. Never say what to take.
  'supp-blood-ask'(l) {
    const t = l === 'bn'
      ? { h: "আপনার হাতে কোনটা?", sub: "যেটা মেলে, তাতে চাপ দিন।", pick: "উপরে একটা বেছে নিন।", rows: ["জেনে রাখুন", "ডাক্তারবাবুকে জিজ্ঞেস করুন"],
          p: [["আয়রন", "আগে রক্ত পরীক্ষা, আর কেন কম হল তার খোঁজ। বাচ্চাদের নাগালের বাইরে তালা দিয়ে রাখুন।", "আমার আয়রন কম হল কেন?"],
            ["ভিটামিন বি১২", "কম থাকলে রক্তের সঙ্গে নার্ভেরও ক্ষতি হয়। ট্যাবলেট না ইনজেকশন, সেটা কারণের উপর নির্ভর করে।", "আমার বি১২ কম কেন, কোন চিকিৎসা লাগবে?"],
            ["ফলিক অ্যাসিড", "বি১২ কম থাকলে সেটা চাপা দিতে পারে। গর্ভাবস্থায় ডাক্তারবাবু যেমন বলেছেন তেমন খান।", "ফলিক অ্যাসিডের আগে কি বি১২ মাপা হয়েছে?"],
            ["বি৬ বা বি কমপ্লেক্স", "অনেকদিন বেশি বি৬ খেলে হাতে-পায়ে সাড় কমতে পারে। দুটো শিশির গায়ের লেখা মিলিয়ে দেখুন।", "আমার দুটো ওষুধেই কি বি৬ আছে?"],
            ["কপার", "কম পড়া চেনা সমস্যা নয়। বেশি জিঙ্ক খেলে কমতে পারে।", "আমার কি কপার মাপা দরকার?"]],
          cap: "বাচ্চা আয়রন খেয়ে ফেললে তাকে ভালো দেখালেও এখনই হাসপাতালে যান।" }
      : { h: "Which one is in your hand?", sub: "Tap the one that fits.", pick: "Choose one above.", rows: ["Good to know", "Ask your doctor"],
          p: [["Iron", "Blood test first, then find out why it is low. Keep it locked away from children.", "Why is my iron low?"],
            ["Vitamin B12", "Running short harms the nerves as well as the blood. Tablets or injections depend on the cause.", "Why is my B12 low, and which treatment do I need?"],
            ["Folic acid", "It can hide a low B12. In pregnancy, take it as your doctor told you.", "Was my B12 checked before the folic acid?"],
            ["B6 or B-complex", "Too much B6 for a long time can take away feeling in the hands and feet. Compare the labels on your bottles.", "Is there B6 in both of my tablets?"],
            ["Copper", "Running short is uncommon. Taking a lot of zinc can cause it.", "Do I need a copper test?"]],
          cap: "If a child has swallowed iron, go to a hospital now, even if the child looks well." };
    return pickList(t, [SI.drop, SI.med, SI.leaf, SI.bot, SI.tab]);
  },
  'supp-multi-ask'(l) {
    const t = l === 'bn'
      ? { h: "আপনার বেলায় কোনটা?", sub: "যেটা মেলে, তাতে চাপ দিন।", pick: "উপরে একটা বেছে নিন।", rows: ["জেনে রাখুন", "ডাক্তারবাবুকে জিজ্ঞেস করুন"],
          p: [["রোজ জিঙ্ক খাই", "বেশি জিঙ্কে কপার কমে, রক্তের কণিকাও কমতে পারে।", "আমার কপার আর রক্তের কণিকা কি দেখা উচিত?"],
            ["জি৬পিডি কম", "বেশি মাত্রার ভিটামিন সি-তে লোহিত কণিকা ভেঙে যেতে পারে, মুখে খেলেও, ড্রিপে সবচেয়ে বেশি।", "কোন ভিটামিন আমার জন্য নিরাপদ?"],
            ["থ্যালাসেমিয়া", "ভিটামিন সি শরীরে আয়রন বেশি ঢোকায়, আর আয়রন হয়তো আগে থেকেই বেশি।", "আমার কি ভিটামিন সি খাওয়া চলে?"],
            ["ওয়ারফারিন খাই", "মাল্টিভিটামিনে ভিটামিন কে থাকলে আইএনআর বদলাতে পারে।", "এটা শুরু করলে আইএনআর কবে দেখাব?"],
            ["কেমো চলছে", "আয়রন, বি১২, ভিটামিন এ, সি বা ই নিজে থেকে শুরু করবেন না।", "চিকিৎসার সময় কোনগুলো বাদ দেব?"],
            ["গর্ভবতী", "বেশি ভিটামিন এ-তে বাচ্চার ক্ষতি হতে পারে। গায়ের লেখা পড়ুন।", "এই মাল্টিভিটামিনে কি ভিটামিন এ আছে?"]],
          cap: "প্রস্রাব চায়ের মতো গাঢ় হলে, চোখ হলদে হলে বা হঠাৎ খুব ফ্যাকাশে লাগলে এখনই হাসপাতালে যান।" }
      : { h: "Which of these is you?", sub: "Tap the one that fits.", pick: "Choose one above.", rows: ["Good to know", "Ask your doctor"],
          p: [["I take zinc every day", "A lot of zinc lowers copper, and the blood count can fall.", "Should my copper and blood count be checked?"],
            ["G6PD deficiency", "High doses of vitamin C can break red cells, by mouth too, and above all through a drip.", "Which vitamins are safe for me?"],
            ["Thalassemia", "Vitamin C lets more iron into the body, and there may be too much already.", "May I take vitamin C at all?"],
            ["I take warfarin", "Vitamin K inside a multivitamin can change the INR.", "When should my INR be checked if I start this?"],
            ["On chemo", "Do not start iron, B12 or vitamins A, C or E on your own.", "Which should I leave out during treatment?"],
            ["Pregnant", "Too much vitamin A can harm the baby. Read the label.", "Does this multivitamin contain vitamin A?"]],
          cap: "If urine turns dark like tea, the eyes turn yellow, or you suddenly look very pale, go to a hospital now." };
    return pickList(t, [SI.tab, SI.oil, SI.drop, SI.cap, SI.drip, SI.preg]);
  },
  'supp-bones-ask'(l) {
    const t = l === 'bn'
      ? { h: "গায়ে কী লেখা আছে?", sub: "যেটা মেলে, তাতে চাপ দিন।", pick: "উপরে একটা বেছে নিন।", rows: ["জেনে রাখুন", "ডাক্তারবাবুকে জিজ্ঞেস করুন"],
          p: [["ভিটামিন ডি৩", "অনেকদিন খুব বেশি খেলে রক্তে ক্যালসিয়াম বাড়ে।", "রক্তে মেপে দেখে তারপর খাব কি?"],
            ["ভিটামিন কে২", "ওয়ারফারিন বা অ্যাসেনোকুমারলের জোর কমিয়ে দিতে পারে।", "আমি রক্ত পাতলা করার ওষুধ খাই, এটা কি চলবে?"],
            ["ক্যালসিয়াম", "আয়রন ট্যাবলেটের সঙ্গে একসঙ্গে খাবেন না। মায়েলোমা থাকলে আগে জিজ্ঞেস করুন।", "আয়রনের কতটা তফাতে খাব?"],
            ["ম্যাগনেসিয়াম", "বেশি হলে পাতলা পায়খানা হতে পারে। রক্তে এর কোনো প্রমাণিত প্রভাব পাইনি।", "আমার কিডনির জন্য এটা কি ঠিক?"],
            ["গ্লুকোসামিন", "ওয়ারফারিন বা অ্যাসেনোকুমারলের জোর বাড়িয়ে দিতে পারে।", "হাঁটুর ব্যথায় আর কী করা যায়?"]],
          cap: "রক্ত পাতলা করার ওষুধ খান আর রক্ত পড়া থামছে না, অকারণে মাড়ি থেকে রক্ত পড়ছে বা মাথায় চোট লেগেছে, এমন হলে এখনই হাসপাতালে যান।" }
      : { h: "What does the label say?", sub: "Tap the one that fits.", pick: "Choose one above.", rows: ["Good to know", "Ask your doctor"],
          p: [["Vitamin D3", "Too much for a long time raises the calcium in the blood.", "Should my level be measured first?"],
            ["Vitamin K2", "It can weaken warfarin or acenocoumarol.", "I take a blood thinner. Can I have this at all?"],
            ["Calcium", "Do not take it together with an iron tablet. With myeloma, ask first.", "How far from my iron tablet should it be?"],
            ["Magnesium", "Too much can cause diarrhoea. We found no proven effect on the blood.", "Is it right for my kidneys?"],
            ["Glucosamine", "It can make warfarin or acenocoumarol too strong.", "What else can help my knees?"]],
          cap: "If you take a blood thinner and bleeding does not stop, your gums bleed for no reason, or you have had a blow to the head, go to a hospital now." };
    return pickList(t, [SI.tab, SI.leaf, SI.bone, SI.bot, SI.cap]);
  },
  'supp-gym-ask'(l) {
    const t = l === 'bn'
      ? { h: "কৌটোয় কী আছে?", sub: "যেটা মেলে, তাতে চাপ দিন।", pick: "উপরে একটা বেছে নিন।", rows: ["জেনে রাখুন", "ডাক্তারবাবুকে জিজ্ঞেস করুন"],
          p: [["হুই বা উদ্ভিজ্জ প্রোটিন", "এটা খাবার। হিমোগ্লোবিন কম হলে তার আলাদা চিকিৎসা লাগে।", "আমার কি বাড়তি প্রোটিন লাগবে?"],
            ["\"মেডিক্যাল\" প্রোটিন", "রোগীদের জন্য, ডাক্তার বা ডায়েটিশিয়ানের পরামর্শে।", "আমার রোগীর কি এটা লাগবে, আর কোনটা?"],
            ["ক্রিয়েটিন", "কিডনির পরীক্ষায় ক্রিয়েটিনিন একটু বাড়িয়ে দেখাতে পারে।", "এই রিপোর্টটা কি ক্রিয়েটিনের জন্য?"],
            ["ফ্যাট বার্নার, জিমের আগের গুঁড়ো", "লুকোনো ওষুধ এই ধরনের জিনিসেই বেশি পাওয়া গেছে।", "এতে আমার বুক ধড়ফড় করতে পারে?"],
            ["বিসিএএ বা মাস গেনার", "রক্ত ভালো হয়, এমন ভালো গবেষণা পাইনি। মাস গেনারে চিনি বা শর্করা বেশি থাকে।", "সুগার থাকলে এটা কি খাওয়া যায়?"],
            ["নুন-জলের ড্রিঙ্ক", "ইলেকট্রোলাইট মানে জলে গোলা নুন। কিডনি বা হার্টের অসুখ থাকলে আগে জিজ্ঞেস করুন।", "এগুলো কি আমার চলে?"]],
          cap: "বুকে ব্যথা, শ্বাসকষ্ট, হঠাৎ খুব মাথা ব্যথা, হাত বা পা দুর্বল, বা একটা পা বা হাত ফুলে ব্যথা হলে এখনই হাসপাতালে যান।" }
      : { h: "What is in the tub?", sub: "Tap the one that fits.", pick: "Choose one above.", rows: ["Good to know", "Ask your doctor"],
          p: [["Whey or plant protein", "It is food. A low hemoglobin needs its own treatment.", "Do I need extra protein?"],
            ["\"Medical\" protein", "For patients, on the advice of a doctor or dietitian.", "Does our patient need one, and which?"],
            ["Creatine", "It can raise creatinine a little on a kidney test.", "Could creatine explain this report?"],
            ["Pre-workout, fat burner", "Hidden drugs were found most often in products like these.", "Could this make my heart race?"],
            ["BCAA or mass gainer", "We found no good study showing it helps the blood. Mass gainers hold a lot of sugar or starch.", "Can I have this with diabetes?"],
            ["Electrolytes", "Salts in water. With kidney or heart disease, ask first.", "Are these all right for me?"]],
          cap: "For chest pain, trouble breathing, a sudden very bad headache, a weak arm or leg, or one swollen, painful leg or arm, go to a hospital now." };
    return pickList(t, [SI.tub, SI.med, SI.bot, SI.flash, SI.tab, SI.drip]);
  },
  'supp-hair-ask'(l) {
    const t = l === 'bn'
      ? { h: "কী খাচ্ছেন বা নিচ্ছেন?", sub: "যেটা মেলে, তাতে চাপ দিন।", pick: "উপরে একটা বেছে নিন।", rows: ["জেনে রাখুন", "ডাক্তারবাবুকে জিজ্ঞেস করুন"],
          p: [["বায়োটিন", "থাইরয়েড আর আরও কিছু পরীক্ষার ফল ভুল আসতে পারে।", "পরীক্ষার আগে কতদিন বাদ দেব?"],
            ["চুল-নখের ট্যাবলেট", "ভেতরে বায়োটিন থাকতে পারে। প্যাকেটের গায়ের লেখা পড়ুন।", "এর কোনোটায় কি আমার রিপোর্ট বদলাবে?"],
            ["গ্লুটাথায়ন ড্রিপ", "ত্বক বিশেষজ্ঞরা ড্রিপ নিতে বারণ করেছেন। সঙ্গে ভিটামিন সি থাকলে জি৬পিডি-র কথা ভাবতে হয়।", "আমার কি জি৬পিডি পরীক্ষা লাগবে?"],
            ["কোলাজেন", "একটা প্রোটিন। রক্তে বদল আসে, এমন ভালো গবেষণা পাইনি।", "আমার অন্য ওষুধের সঙ্গে এটা চলবে?"],
            ["প্রিমরোজ অয়েল", "পেটের গোলমাল হতে পারে।", "রক্ত পাতলা করার ওষুধের সঙ্গে খাওয়া যায়?"]],
          cap: "ড্রিপের সময় বা পরে শ্বাসকষ্ট, মুখ বা গলা ফোলা, বা কাঁপুনি দিয়ে জ্বর এলে এখনই হাসপাতালে যান।" }
      : { h: "What are you taking?", sub: "Tap the one that fits.", pick: "Choose one above.", rows: ["Good to know", "Ask your doctor"],
          p: [["Biotin", "Thyroid and some other blood tests can read wrongly.", "How long should I leave it off before a test?"],
            ["Hair and nail tablet", "There may be biotin inside. Read the label.", "Could anything in this change my report?"],
            ["Glutathione drip", "Skin specialists advise against the drip. If it has vitamin C too, G6PD matters.", "Do I need a G6PD test?"],
            ["Collagen", "A protein. We found no good study showing it changes the blood.", "Is it fine with my other medicines?"],
            ["Evening primrose oil", "It can upset the stomach.", "Can I take it with a blood thinner?"]],
          cap: "If you have trouble breathing, swelling of the face or throat, or fever with shivering during or after a drip, go to a hospital now." };
    return pickList(t, [SI.bot, SI.tab, SI.drip, SI.tub, SI.oil]);
  },
  'supp-bleed-ask'(l) {
    const t = l === 'bn'
      ? { h: "আপনার বেলায় কোনটা?", sub: "যেটা মেলে, তাতে চাপ দিন।", pick: "উপরে একটা বেছে নিন।", rows: ["জেনে রাখুন", "ডাক্তারবাবুকে জিজ্ঞেস করুন"],
          p: [["রক্ত পাতলা করার ওষুধ", "নতুন ক্যাপসুল শুরু করার আগে জানান। ওষুধটা নিজে থেকে বন্ধ করবেন না।", "কোন ক্যাপসুল আমার জন্য একেবারে বাদ?"],
            ["অ্যাসপিরিন বা ক্লোপিডোগ্রেল", "প্লেটলেট আগে থেকেই কম আঠালো। রসুনের ক্যাপসুলে তা আরও বাড়তে পারে।", "আমার রক্ত পড়ার ঝুঁকি কতটা?"],
            ["প্লেটলেট কম", "সামান্য প্রভাবও বড় হয়ে উঠতে পারে।", "এগুলোর কোনোটা কি আমার চলে?"],
            ["সামনে অপারেশন", "সার্জেন আর অ্যানেস্থেটিস্টকে সব ক্যাপসুলের নাম বলুন।", "কোনটা বাদ দেব, কবে থেকে?"],
            ["ক্যান্সারের চিকিৎসা", "কোএনজাইম কিউ১০ কিছু চিকিৎসার সঙ্গে না-ও মিলতে পারে।", "চিকিৎসার সময় কোন ক্যাপসুলগুলো বাদ দেব?"],
            ["এর কোনোটাই না", "রান্নার রসুন বা তিসি আলাদা কথা। তবু ডাক্তার দেখানোর সময় ক্যাপসুলের নাম বলুন।", "এগুলো কি আমি খেয়ে যেতে পারি?"]],
          cap: "রক্ত পড়া না থামলে, রক্তবমি হলে, পায়খানা কালো হলে বা মাথায় চোট লাগলে এখনই হাসপাতালে যান।" }
      : { h: "Which of these is you?", sub: "Tap the one that fits.", pick: "Choose one above.", rows: ["Good to know", "Ask your doctor"],
          p: [["On a blood thinner", "Tell the doctor before a new capsule. Never stop the blood thinner by yourself.", "Which capsules must I avoid completely?"],
            ["Aspirin or clopidogrel", "Your platelets are already less sticky. Garlic capsules may add to that.", "How high is my risk of bleeding?"],
            ["Low platelets", "Even a small effect can matter.", "Can I have any of these?"],
            ["Operation coming", "Give the surgeon and the anaesthetist the name of every capsule.", "What do I leave out, and from when?"],
            ["Cancer treatment", "Coenzyme Q10 may not suit some treatments.", "Which capsules should I leave out during treatment?"],
            ["None of these", "Garlic or flaxseed in cooking is a different matter. Still, name your capsules when you see a doctor.", "Can I go on taking these?"]],
          cap: "If bleeding does not stop, you vomit blood, your stool is black, or you have had a blow to the head, go to a hospital now." };
    return pickList(t, [SI.cap, SI.tab, SI.plt, SI.op, SI.drip, SI.oil]);
  },
  'supp-gut-ask'(l) {
    const t = l === 'bn'
      ? { h: "কোনটা খাচ্ছেন?", sub: "যেটা মেলে, তাতে চাপ দিন।", pick: "উপরে একটা বেছে নিন।", rows: ["জেনে রাখুন", "ডাক্তারবাবুকে জিজ্ঞেস করুন"],
          p: [["প্রোবায়োটিক", "জীবন্ত জীবাণু। কেমো, ট্রান্সপ্লান্ট বা কম শ্বেত কণিকায় আগে টিমকে জিজ্ঞেস করুন।", "আমার শ্বেত কণিকা কি যথেষ্ট?"],
            ["গ্রিন টি বা নির্যাস", "চা খান দুটো খাবারের মাঝে। নির্যাসে লিভারের ক্ষতি হয়েছে, মায়েলোমার ওষুধেও বাধা পড়তে পারে।", "আমার চিকিৎসার সঙ্গে এটা কি চলবে?"],
            ["গার্সিনিয়া, রোগা হওয়ার গুঁড়ো", "লিভারের গুরুতর ক্ষতির খবর আছে। লুকোনো ওষুধও পাওয়া গেছে।", "আমার লিভার কি পরীক্ষা করা উচিত?"],
            ["অ্যালোভেরা", "পাতার নির্যাস খেয়ে লিভারে প্রদাহ হয়েছে, এমন ঘটনা আছে।", "অপারেশনের আগে কি এটা ছাড়ব?"],
            ["ত্রিফলা", "কিছু ওষুধ শরীর থেকে বেরোতে দেরি করাতে পারে। রোগীদের উপর তেমন পরীক্ষা হয়নি।", "আমার ওষুধের সঙ্গে ত্রিফলা চলবে?"],
            ["ইসবগুল, ভিনিগার", "ইসবগুল ওষুধের থেকে তফাতে খান। ভিনিগারে রক্তের উপকার হয়, এমন ভালো গবেষণা পাইনি।", "কতটা তফাতে খাব?"]],
          cap: "চোখ হলদে বা প্রস্রাব গাঢ় হলে, কেমোর সময় বা ট্রান্সপ্লান্টের পরে জ্বর এলে, বা পায়খানা কালো হলে এখনই হাসপাতালে যান।" }
      : { h: "Which one do you take?", sub: "Tap the one that fits.", pick: "Choose one above.", rows: ["Good to know", "Ask your doctor"],
          p: [["Probiotic", "Living germs. Ask your team first during chemotherapy, after a transplant or with low white cells.", "Are my white cells high enough?"],
            ["Green tea or extract", "Drink tea between meals. The extract has harmed the liver, and may block a myeloma medicine.", "Is it all right with my treatment?"],
            ["Garcinia, slimming mix", "Serious liver damage has been reported. Hidden drugs have been found too.", "Should my liver be tested?"],
            ["Aloe vera", "Inflammation of the liver has been reported after taking the leaf extract.", "Should I leave it off before an operation?"],
            ["Triphala", "It may slow the clearing of some medicines. It has hardly been tested in patients.", "Is it all right with my medicines?"],
            ["Isabgol, vinegar", "Keep isabgol apart from medicines. We found no good study showing that vinegar helps the blood.", "How far apart should I keep them?"]],
          cap: "If the eyes turn yellow, urine turns dark, a fever comes during chemotherapy or after a transplant, or stool turns black, go to a hospital now." };
    return pickList(t, [SI.germ, SI.cup, SI.flash, SI.leaf, SI.bot, SI.tub]);
  },
  'supp-mind-ask'(l) {
    const t = l === 'bn'
      ? { h: "কোনটা মেলে?", sub: "যেটা মেলে, তাতে চাপ দিন।", pick: "উপরে একটা বেছে নিন।", rows: ["জেনে রাখুন", "ডাক্তারবাবুকে জিজ্ঞেস করুন"],
          p: [["সেন্ট জন্স ওয়ার্ট", "ওয়ারফারিন, ইমাটিনিব, সাইক্লোস্পোরিন আর জন্মনিয়ন্ত্রণের বড়ির জোর কমাতে পারে। হঠাৎ নিজে থেকে ছাড়বেন না, সেদিনই ডাক্তারবাবুকে ফোন করুন।", "এটা নিরাপদে ছাড়ব কীভাবে?"],
            ["গিঙ্কগো", "রক্ত পাতলা করার ওষুধের সঙ্গে রক্ত পড়ার ঝুঁকি বাড়তে পারে।", "আমার ওষুধের সঙ্গে এটা কি বাদ?"],
            ["জিনসেং", "গবেষণাগুলো একমত নয়। অপারেশনের আগে জানিয়ে রাখুন।", "অপারেশনের আগে কবে ছাড়ব?"],
            ["মেলাটোনিন", "প্যাকেটের গায়ের লেখার সঙ্গে ভেতরের পরিমাণ প্রায়ই মেলে না। রক্ত পাতলা করার ওষুধ খেলে আগে জিজ্ঞেস করুন।", "আমার ঘুম না হওয়ার কারণ কী?"],
            ["কিছুই না, মনটা ভার", "লম্বা অসুখে এমন হয়, আর এর চিকিৎসা আছে। টেলি-মানস: ১৪৪১৬।", "কার সঙ্গে কথা বলতে পারি?"]],
          cap: "রক্ত পড়া না থামলে বা মাথায় চোট লাগলে এখনই হাসপাতালে যান। হঠাৎ হাত বা পা দুর্বল হলে, মুখ বেঁকে গেলে বা কথা জড়িয়ে গেলেও যান, একটু পরে তা ঠিক হয়ে গেলেও।" }
      : { h: "Which one fits?", sub: "Tap the one that fits.", pick: "Choose one above.", rows: ["Good to know", "Ask your doctor"],
          p: [["St John's wort", "It can weaken warfarin, imatinib, ciclosporin and the birth control pill. Do not stop it suddenly by yourself; call your doctor the same day.", "How do I come off it safely?"],
            ["Ginkgo", "It may add to the risk of bleeding with a blood thinner.", "Must I leave it out with my medicine?"],
            ["Ginseng", "The studies disagree. Mention it before an operation.", "When should I stop before the operation?"],
            ["Melatonin", "The amount inside often differs from the label. If you take a blood thinner, ask first.", "What is keeping me awake?"],
            ["None, but I feel low", "This happens in a long illness, and there is treatment. Tele-MANAS: 14416.", "Whom can I talk to?"]],
          cap: "If bleeding does not stop, or you have had a blow to the head, go to a hospital now. Go too if an arm or leg suddenly turns weak, the face droops or speech is slurred, even if it passes." };
    return pickList(t, [SI.flower, SI.leaf, SI.bot, SI.moon, SI.cup]);
  },
  'supp-plant-ask'(l) {
    const t = l === 'bn'
      ? { h: "কোনটা খাচ্ছেন?", sub: "যেটা মেলে, তাতে চাপ দিন।", pick: "উপরে একটা বেছে নিন।", rows: ["জেনে রাখুন", "ডাক্তারবাবুকে জিজ্ঞেস করুন"],
          p: [["পেঁপে পাতা", "ডেঙ্গুর কয়েকটা গবেষণায় প্লেটলেট বেড়েছে। রক্ত পড়া কমে কি না, দেখা হয়নি। নিয়ম করে দেওয়ার পরামর্শ গবেষকরা দেননি। কেমো চললে আগে টিমকে জিজ্ঞেস করুন।", "এই অসুখে এটা দেওয়া কি চলে?"],
            ["গমের ঘাস", "থ্যালাসেমিয়ায় দুটো ছোট গবেষণায় রক্ত কম লেগেছিল, অন্য দুটোয় কমেনি। রক্ত নেওয়া পিছোবেন না।", "পরের বার রক্ত কবে?"],
            ["বিট", "প্রস্রাব গোলাপি হতে পারে, তাতে ক্ষতি নেই। নিশ্চিত না হলে পরীক্ষা করান।", "আমার আয়রন যাচ্ছে কোথায়?"],
            ["সজনে পাতা", "শাক হিসেবে ভালো। ডাক্তারবাবুর দেওয়া আয়রনও খেয়ে যান।", "আয়রন ট্যাবলেট কতদিন চলবে?"],
            ["স্পিরুলিনা", "এর বেশিরভাগ বি১২ শরীর কাজে লাগাতে পারে না।", "আমার বি১২ কি পরীক্ষা করা উচিত?"]],
          cap: "বিট না খেয়েও প্রস্রাব লাল হলে, পায়খানা আলকাতরার মতো কালো হলে, রক্ত পড়া না থামলে, বা ডেঙ্গুতে পেটে খুব ব্যথা বা বারবার বমি হলে এখনই হাসপাতালে যান।" }
      : { h: "Which one do you take?", sub: "Tap the one that fits.", pick: "Choose one above.", rows: ["Good to know", "Ask your doctor"],
          p: [["Papaya leaf", "Platelets rose in several dengue studies. Whether bleeding falls was not studied. The reviewers did not recommend routine use. During chemotherapy, ask your team first.", "Is it all right in this illness?"],
            ["Wheatgrass", "Two small studies saw less blood needed in thalassemia. Two others did not. Do not put off a transfusion.", "When is the next transfusion?"],
            ["Beetroot", "It can turn urine pink, which does no harm. If you are not sure, have the urine tested.", "Where is my iron going?"],
            ["Moringa leaves", "Good as a vegetable. Keep taking the iron you were prescribed too.", "How long do I take iron tablets?"],
            ["Spirulina", "Most of its vitamin B12 is a form the body cannot use.", "Should my B12 be tested?"]],
          cap: "If urine is red and you have not eaten beetroot, stool is black like tar, bleeding does not stop, or in dengue there is severe stomach pain or repeated vomiting, go to a hospital now." };
    return pickList(t, [SI.leaf, SI.grass, SI.beet, SI.tub, SI.tab]);
  },
  'supp-herb-ask'(l) {
    const t = l === 'bn'
      ? { h: "কোনটা মেলে?", sub: "যেটা মেলে, তাতে চাপ দিন।", pick: "উপরে একটা বেছে নিন।", rows: ["জেনে রাখুন", "ডাক্তারবাবুকে জিজ্ঞেস করুন"],
          p: [["রক্ত পাতলা করার ওষুধ", "হলুদের কড়া ক্যাপসুলে রক্ত পড়ার ঝুঁকি বাড়তে পারে। আদা আর আমলকীর নির্যাসের কথাও জানান।", "আইএনআর কি আগে দেখা দরকার?"],
            ["লিভারের অসুখ", "অশ্বগন্ধা আর গুলঞ্চের সঙ্গে লিভারের ক্ষতির যোগ পাওয়া গেছে। যাঁদের আগে থেকে অসুখ ছিল, তাঁদের বিপদ বেশি হয়েছে।", "আমার কোনগুলো বাদ দেওয়া উচিত?"],
            ["আয়রন কম", "একটা ছাপা ঘটনা থেকে মনে হয়, হলুদের কড়া নির্যাসে শরীর আয়রন কম টানতে পারে।", "আয়রন কি আলাদা সময়ে খাব?"],
            ["থ্যালাসেমিয়া", "আমলকীতে অনেক ভিটামিন সি, শিলাজিতে আয়রন। আগে জিজ্ঞেস করুন।", "আমার শরীরে আয়রন কতটা জমে আছে?"],
            ["সামনে অপারেশন", "সব ক্যাপসুল আর গুঁড়োর নাম সার্জনকে জানান।", "কোনটা কবে থেকে বাদ দেব?"],
            ["গর্ভবতী", "অশ্বগন্ধা এড়িয়ে চলতে বলা হয়। হলুদের সাপ্লিমেন্টও নিরাপদ না-ও হতে পারে।", "আর কী কী এড়িয়ে চলব?"]],
          cap: "চোখ হলদে বা প্রস্রাব গাঢ় হলে, রক্ত পড়া না থামলে, বা রক্ত পাতলা করার ওষুধ খাওয়ার সময় মাথায় চোট লাগলে এখনই হাসপাতালে যান।" }
      : { h: "Which one fits you?", sub: "Tap the one that fits.", pick: "Choose one above.", rows: ["Good to know", "Ask your doctor"],
          p: [["On a blood thinner", "Strong turmeric capsules may add to bleeding. Mention ginger and amla extracts too.", "Should my INR be checked sooner?"],
            ["Liver disease", "Ashwagandha and giloy have been linked with liver damage. People who already had liver disease fared worse.", "Which of these should I leave out?"],
            ["Low iron", "One published case suggests that strong turmeric extract may hold back iron.", "Should I take iron at a separate time?"],
            ["Thalassemia", "Amla is rich in vitamin C, and shilajit contains iron. Ask first.", "How much iron is stored in my body?"],
            ["Operation coming", "Give the surgeon the name of every capsule and powder.", "What do I leave out, and from when?"],
            ["Pregnant", "Ashwagandha should be avoided. Turmeric supplements may be unsafe too.", "What else should I avoid?"]],
          cap: "If the eyes turn yellow, urine turns dark, bleeding does not stop, or you have a blow to the head while on a blood thinner, go to a hospital now." };
    return pickList(t, [SI.med, SI.liv, SI.tab, SI.drip, SI.op, SI.preg]);
  },
  'supp-metal-ask'(l) {
    const t = l === 'bn'
      ? { h: "আপনার সঙ্গে কোনটা মেলে?", sub: "যেটা মেলে, তাতে চাপ দিন।", pick: "উপরে একটা বেছে নিন।", rows: ["জেনে রাখুন", "ডাক্তারবাবুকে জিজ্ঞেস করুন"],
          p: [["লেবেল নেই", "ভেতরে কী আছে, দেখে বোঝা যায় না। প্যাকেটটাই সঙ্গে নিয়ে যান।", "এটা কি পরীক্ষা করানো যায়?"],
            ["লেবেলে সতর্কবাণী", "Caution লেখা থাকলে চিকিৎসকের তত্ত্বাবধানে খাওয়ার কথা। লেখা না থাকলেও ভেতরে সীসা থাকতে পারে।", "এটা কার তত্ত্বাবধানে খাব?"],
            ["পেটে ব্যথা, অ্যানিমিয়া", "কারণ পাওয়া না গেলে সীসার কথা ভাবা যায়। যা যা খান, সব জানান।", "রক্তে সীসা দেখা উচিত?"],
            ["গর্ভবতী, বা চাইছেন", "রক্তের সীসা বাচ্চার কাছে পৌঁছাতে পারে।", "এটা কি আমার চলে?"],
            ["থ্যালাসেমিয়া", "লৌহ আর মণ্ডূর ভস্ম লোহা থেকে তৈরি। শরীরে হয়তো এমনিতেই বেশি আয়রন জমে আছে।", "এতে কি আমার আয়রন বাড়বে?"]],
          cap: "খিঁচুনি হলে, সব গুলিয়ে গেলে, পেটে খুব জোরে ব্যথা হলে, বা কোনো বাচ্চা এগুলো খেয়ে ফেললে এখনই হাসপাতালে যান।" }
      : { h: "Which one fits you?", sub: "Tap the one that fits.", pick: "Choose one above.", rows: ["Good to know", "Ask your doctor"],
          p: [["No label", "Nobody can tell what is inside by looking. Take the packet itself along.", "Can this be tested?"],
            ["A caution on it", "The line asks you to take it under medical supervision. A packet without the line may still have lead in it.", "Who will supervise this medicine?"],
            ["Belly pain, anaemia", "If no cause has been found, lead is worth thinking of. Name everything you take.", "Should my blood lead be tested?"],
            ["Pregnant, or hoping", "Lead in the blood can reach the baby.", "Is this all right for me?"],
            ["Thalassemia", "Lauha and mandura bhasma are made from iron. Your body may already hold too much.", "Will this add to my iron?"]],
          cap: "If there is a fit, confusion or severe belly pain, or a child has swallowed any of this, go to a hospital now." };
    return pickList(t, [SI.pkt, SI.bot, SI.drop, SI.preg, SI.drip]);
  },
  // Donor: tap the worry; each says what the chapter says and one thing to ask. Never says whether to donate.
  'donor-ask'(l) {
    const t = l === 'bn'
      ? { h: 'কোনটা নিয়ে ভাবছেন?', sub: 'যেটা মেলে, তাতে চাপ দিন।', pick: 'উপরে একটা বেছে নিন।', rows: ['জেনে রাখুন', 'টিমকে জিজ্ঞেস করুন'],
          p: [['সুচ', 'কোষ প্রায় সবসময় রক্ত থেকেই নেওয়া হয়, শিরদাঁড়া থেকে নয়। সুচে ভয় থাকলে আগেই জানান, এ ভয় অনেক দাতারই থাকে।', 'কতবার সুচ ফোটাতে হবে?'],
            ['ব্যথা', 'ইনজেকশনের দিনগুলোয় হাড়ে ব্যথা প্রায়ই হয়। চেপে না রেখে জানান।', 'আমার জন্য কোন ব্যথার ওষুধ নিরাপদ?'],
            ['কাজ আর খরচ', 'কয়েক দিন ছুটি লাগতে পারে। দিন ঠিক হওয়ার আগেই খরচের কথা বলে নিন।', 'আমার পরীক্ষা আর যাতায়াতের খরচ কে দেবে?'],
            ['দাতা আমার সন্তান', 'বাবা-মা সম্মতি দেন, তবে সন্তানের কথাও শুনতে হয়, আত্মীয়দের সামনে নয়।', 'ও কি একা ডাক্তারবাবুর সঙ্গে কথা বলতে পারে?'],
            ['মন ঠিক করতে পারছি না', 'মিলে যাওয়া মানে কথা দেওয়া নয়। টিমকে আড়ালে আর তাড়াতাড়ি জানান।', 'ভাবার জন্য কত দিন সময় আছে?'],
            ['যদি কাজ না করে', 'ট্রান্সপ্লান্ট নানা কারণে কাজ না করতে পারে। তাতে দাতার দোষ নেই।', 'আমি কি কাউন্সেলরের সঙ্গে কথা বলতে পারি?']],
          cap: 'ইনজেকশনের সময় বা কোষ দেওয়ার পর পেটের উপরের বাঁ দিকে হঠাৎ জোরে ব্যথা, শ্বাসকষ্ট বা বুকে ব্যথা হলে এখনই হাসপাতালে যান।' }
      : { h: 'What is on your mind?', sub: 'Tap the one that sounds like you.', pick: 'Choose one above.', rows: ['Good to know', 'Ask the team'],
          p: [['Needles', 'The cells almost always come from the blood, never from the backbone. If needles frighten you, say so early. Many donors feel the same.', 'How many times will I need a needle?'],
            ['Pain', 'Bone pain is common on the days of the injections. Do not keep it to yourself.', 'Which pain medicine is safe for me?'],
            ['Work and money', 'You may need some days off. Talk about costs before the dates are fixed.', 'Who pays for my tests and travel?'],
            ['My child is the donor', 'Parents give consent, but the child needs to be heard too, and not in front of relatives.', 'Can my child talk to a doctor alone?'],
            ['I am not sure', 'Being a match is not a promise. Tell the team privately, and early.', 'How long do I have to think?'],
            ['What if it fails', 'A transplant can fail for many reasons. None of them is the fault of the donor.', 'Can I talk to a counsellor?']],
          cap: 'During the injections or after donating, go to a hospital now for sudden severe pain in the upper left side of the belly, trouble breathing or chest pain.' };
    return pickList(t, [
      `<g transform="rotate(-35 26 26)"><rect x="7" y="18" width="38" height="16" rx="8" fill="${C.amberBg}" stroke="${C.amber}" stroke-width="2"/><rect x="19" y="18" width="14" height="16" fill="#fff" stroke="${C.amber}" stroke-width="2"/></g>`,
      `<path d="M15 14a5 5 0 0 1 8-3 5 5 0 0 1 3 8l8 8a5 5 0 0 1 8 3 5 5 0 0 1-5 5 5 5 0 0 1-8 3 5 5 0 0 1-3-8l-8-8a5 5 0 0 1-8-3 5 5 0 0 1 5-5z" transform="translate(-1.500,2)" fill="#fff" stroke="${C.red}" stroke-width="2"/><path d="M39 9l3-4M43 14l5-2M34 7l-1-5" stroke="${C.red}" stroke-width="2.2" stroke-linecap="round"/>`,
      `<rect x="8" y="18" width="36" height="24" rx="4" fill="${C.amberBg}" stroke="${C.amber}" stroke-width="2"/><path d="M20 18v-5h12v5M8 28h36" fill="none" stroke="${C.amber}" stroke-width="2"/><rect x="23" y="25" width="6" height="6" rx="1.5" fill="${C.amber}"/>`,
      person(20, 26, 0.95) + person(39, 33, 0.62),
      `<path d="M26 44V30M26 30L14 16M26 30l12-14" fill="none" stroke="${C.teal2}" stroke-width="3" stroke-linecap="round"/><path d="M13 23v-8h8M39 23v-8h-8" fill="none" stroke="${C.teal2}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`,
      `<path d="M8 14h24a4 4 0 0 1 4 4v10a4 4 0 0 1-4 4H20l-7 6v-6H8a0 0 0 0 1 0 0z" fill="${C.mint}" stroke="${C.teal2}" stroke-width="2" stroke-linejoin="round"/><path d="M40 22h4v16h-4v5l-6-5h-8" fill="none" stroke="${C.muted}" stroke-width="2" stroke-linejoin="round"/>`,
    ]);
  },
  // Blood report (CBC): tap a line on the report to see what it measures and what to ask the doctor.
  'cbc-reader'(l) {
    // Dr. Roy, 2026-11-22: no lists of diseases for a high or low value (readers may diagnose and treat themselves).
    // Each line shows only what it measures and what to ask the doctor.
    const t = l === 'bn'
      ? { h: 'রিপোর্টের কোন লাইন?', sub: 'যে লাইনটা নিয়ে ভাবছেন, তাতে চাপ দিন।', pick: 'উপরে একটা বেছে নিন।', rows: ['এটা কী মাপে', 'ডাক্তারবাবুকে জিজ্ঞেস করুন'],
          p: [['হিমোগ্লোবিন', 'লোহিত কণিকার সেই অংশ, যা অক্সিজেন বয়।', 'আমার হিমোগ্লোবিন কি ঠিক আছে, না আবার দেখতে হবে?'],
            ['পিসিভি (হেমাটোক্রিট)', 'রক্তের কতটা অংশ লোহিত কণিকা।', 'আমার পিসিভি নিয়ে চিন্তার কিছু আছে কি?'],
            ['এমসিভি', 'লোহিত কণিকার গড় আকার।', 'আমার এমসিভি কি ঠিক আছে? কিছু করার দরকার আছে?'],
            ['শ্বেত কণিকা (TLC)', 'সংক্রমণের সঙ্গে লড়ার কণিকা।', 'আমার শ্বেত কণিকার মাপ কি ঠিক আছে?'],
            ['প্লেটলেট', 'রক্ত পড়া বন্ধ করার ছোট্ট কণা।', 'আমার প্লেটলেট কি ঠিক আছে, না আবার দেখতে হবে?']],
          cap: 'বেশি বা কম মানে কী, সেটা ডাক্তারবাবু সব লাইন আর আপনি কেমন আছেন দেখে বলবেন। রিপোর্ট দেখে নিজে কোনো ওষুধ শুরু বা বন্ধ করবেন না।' }
      : { h: 'Which line on your report?', sub: 'Tap the line you are wondering about.', pick: 'Choose one above.', rows: ['What it measures', 'Ask your doctor'],
          p: [['Hemoglobin', 'The part of the red cells that carries oxygen.', 'Is my hemoglobin fine, or should it be checked again?'],
            ['PCV (hematocrit)', 'How much of the blood is made of red cells.', 'Is there anything to think about in my PCV?'],
            ['MCV', 'The average size of the red cells.', 'Is my MCV fine? Does anything need doing?'],
            ['White cells (TLC)', 'The cells that fight infection.', 'Is my white cell count fine?'],
            ['Platelets', 'Tiny pieces in the blood that help stop bleeding.', 'Is my platelet count fine, or should it be checked again?']],
          cap: 'Your doctor tells you what a high or low value means, from all the lines and how you are. Do not start or stop any medicine on your own because of a report.' };
    const dot = (c) => `<rect x="10" y="14" width="32" height="26" rx="5" fill="#fff" stroke="${C.mintLine}" stroke-width="2"/><path d="M15 22h14M15 28h18M15 34h10" stroke="${C.muted}" stroke-width="2" stroke-linecap="round"/><circle cx="38" cy="16" r="7" fill="${c}"/>`;
    const icon = [dot(C.red), dot(C.rose), dot(C.amber), dot(C.o2), dot('#7A5AD1')];
    const tabs = t.p.map((x, i) => `<button type="button" class="tr-b" aria-pressed="false" data-i="${i}"><svg viewBox="0 0 52 52" aria-hidden="true">${icon[i]}</svg><span>${esc(x[0])}</span></button>`).join('');
    const panels = t.p.map((x, i) => `<div class="tr-p" data-i="${i}" hidden><dl><dt>${esc(t.rows[0])}</dt><dd>${esc(x[1])}</dd><dt>${esc(t.rows[1])}</dt><dd>${esc(x[2])}</dd></dl></div>`).join('');
    const html = `<p class="try-h">${esc(t.h)}</p><p class="try-sub">${esc(t.sub)}</p><div class="tr-tabs">${tabs}</div>` +
      `<div class="tr-out" aria-live="polite"><p class="tr-pick">${esc(t.pick)}</p>${panels}</div>`;
    return { cap: t.cap, cls: 'tr wg', html };
  },
  // Anaemia, school and anganwadi test: tap what is happening at home with the school's iron; each shows what to do
  // and what to ask. Nothing tells the family to stop or start iron on their own (CLAUDE.md rule 5).
  'school-slip'(l) {
    const t = l === 'bn'
      ? { h: 'বাড়িতে কী হচ্ছে?', sub: 'আপনার সঙ্গে যেটা মেলে, তাতে চাপ দিন।', pick: 'উপরে একটা বেছে নিন।', rows: ['কী করবেন', 'জিজ্ঞেস করুন'],
          p: [['খেয়ে গা গোলায়', 'চুপচাপ বন্ধ না করে টিচার বা স্বাস্থ্যকর্মীকে জানান। প্রথম কয়েক সপ্তাহে অনেক সময় কমে আসে, আর কর্মসূচি বলে খাওয়ার পরে খেতে।', 'খাওয়ার পরে খাওয়ানো যায়?'],
            ['পায়খানা কালচে', 'আয়রনে পায়খানা কালচে হতে পারে, কর্মসূচি বলে এটা স্বাভাবিক। আলকাতরার মতো কালো, লাল বা রক্তমাখা পায়খানা হলে এখনই হাসপাতালে যান।', 'এই রং কি আয়রনের জন্য?'],
            ['জ্বর বা পেট খারাপ', 'পরের বার খাওয়ানোর আগে স্বাস্থ্যকর্মী বা ডাক্তারবাবুকে জিজ্ঞেস করুন। অসুখের সময় কর্মসূচি নিয়মিত আয়রন বন্ধ রাখে, তখন ডাক্তার ঠিক করেন।', 'অসুখের মধ্যে আয়রন চলবে?'],
            ['টনিকও কিনেছি', 'নিজে থেকে টনিক বা বাড়তি আয়রন যোগ করবেন না। বেশি আয়রন ছোট বাচ্চার প্রাণ নিতে পারে। দুটোই ডাক্তারবাবুকে দেখান।', 'কর্মসূচির আয়রন ছাড়া আর কিছু লাগবে?'],
            ['থ্যালাসেমিয়া মেজর আছে', 'স্কুলের স্বাস্থ্য দলকে জানান। এই বাচ্চাদের কর্মসূচির নিয়মিত আয়রন দেওয়া হয় না, আয়রনের ব্যাপারে ওদের ডাক্তারবাবুই ঠিক করেন।', 'স্বাস্থ্য দলকে কী জানাব?'],
            ['পরীক্ষার তারিখ জানি না', 'স্বাস্থ্যকর্মীর কাছে তারিখটা জেনে লিখে রাখুন। আবার পরীক্ষায় বোঝা যায় হিমোগ্লোবিন বাড়ল কিনা।', 'আবার পরীক্ষা কবে, কোথায়?']],
          cap: 'যা-ই হোক, কিছু বদলানোর আগে স্বাস্থ্যকর্মী বা ডাক্তারবাবুকে জানান। হাসপাতালে যাওয়ার লক্ষণগুলো সব সময় মনে রাখুন।' }
      : { h: 'What is happening at home?', sub: 'Tap the one that sounds like yours.', pick: 'Choose one above.', rows: ['What to do', 'Ask'],
          p: [['Feels sick after it', 'Tell the teacher or the health worker instead of quietly stopping it. It often fades in the first few weeks, and the programme suggests taking it after a meal.', 'Can my child take it after a meal?'],
            ['Stools gone dark', 'Iron can turn stools dark, and the programme says this is expected. Stools that are black and tar-like, or red, or have blood in them need a hospital now.', 'Is this colour from the iron?'],
            ['Fever or loose motions', 'Ask the health worker or your child’s doctor before the next dose. During an illness the programme holds back its routine iron, and a doctor decides.', 'Should the iron go on while my child is ill?'],
            ['Bought a tonic too', 'Do not add a tonic or more iron on your own. Too much iron can be fatal for a small child. Show both to the doctor.', 'Does my child need anything besides the programme’s iron?'],
            ['Has thalassemia major', 'Tell the school health team. The programme does not give its routine iron to these children, and their own doctor decides about iron.', 'What should I tell the school health team?'],
            ['Retest date not known', 'Ask the health worker for the date and write it down. The retest shows whether the hemoglobin has risen.', 'When and where is the retest?']],
          cap: 'Whatever it is, tell the health worker or your child’s doctor before changing anything. Keep the hospital signs in mind all the time.' };
    const icon = [
      `<circle cx="26" cy="26" r="15" fill="${C.amberBg}" stroke="${C.amber}" stroke-width="2"/><circle cx="21" cy="23" r="1.6" fill="${C.ink}"/><circle cx="31" cy="23" r="1.6" fill="${C.ink}"/><path d="M19 33c2-3 4 1 7-2s5 1 7-1" fill="none" stroke="${C.ink}" stroke-width="1.8" stroke-linecap="round"/>`,
      `<circle cx="26" cy="26" r="15" fill="${C.ink}" opacity=".75"/><path d="M26 18v10" stroke="#fff" stroke-width="3" stroke-linecap="round"/><circle cx="26" cy="33.5" r="2.2" fill="#fff"/>`,
      `<rect x="22" y="8" width="8" height="28" rx="4" fill="#fff" stroke="${C.red}" stroke-width="2"/><circle cx="26" cy="38" r="7" fill="${C.red}"/><rect x="24.5" y="22" width="3" height="14" fill="${C.red}"/>`,
      `<rect x="17" y="14" width="18" height="28" rx="4" fill="${C.amberBg}" stroke="${C.amber}" stroke-width="2"/><rect x="20" y="9" width="12" height="6" rx="2" fill="${C.amber}"/><path d="M21 26h10M21 31h10" stroke="${C.amber}" stroke-width="1.8" stroke-linecap="round"/>`,
      `<circle cx="20" cy="26" r="9" fill="${C.red}"/><circle cx="20" cy="26" r="4" fill="${C.rose}"/><circle cx="34" cy="24" r="7" fill="${C.rose}"/><path d="M31 37h8M35 33v8" stroke="${C.teal2}" stroke-width="2.4" stroke-linecap="round"/>`,
      `<rect x="11" y="12" width="30" height="28" rx="4" fill="#fff" stroke="${C.teal2}" stroke-width="2"/><rect x="11" y="12" width="30" height="7" rx="3" fill="${C.teal2}"/><path d="M22 27a4 4 0 1 1 5 4v3" fill="none" stroke="${C.red}" stroke-width="2.2" stroke-linecap="round"/><circle cx="27" cy="37.5" r="1.4" fill="${C.red}"/>`,
    ];
    const tabs = t.p.map((x, i) => `<button type="button" class="tr-b" aria-pressed="false" data-i="${i}"><svg viewBox="0 0 52 52" aria-hidden="true">${icon[i]}</svg><span>${esc(x[0])}</span></button>`).join('');
    const panels = t.p.map((x, i) => `<div class="tr-p" data-i="${i}" hidden><dl><dt>${esc(t.rows[0])}</dt><dd>${esc(x[1])}</dd><dt>${esc(t.rows[1])}</dt><dd>${esc(x[2])}</dd></dl></div>`).join('');
    const html = `<p class="try-h">${esc(t.h)}</p><p class="try-sub">${esc(t.sub)}</p><div class="tr-tabs">${tabs}</div>` +
      `<div class="tr-out" aria-live="polite"><p class="tr-pick">${esc(t.pick)}</p>${panels}</div>`;
    return { cap: t.cap, cls: 'tr wg', html };
  },
};

export const FIGURE_NAMES = Object.keys(FIG).concat(Object.keys(TRY));
export function figure(name, l) {
  if (TRY[name]) {
    const { html, cap, cls, data = {} } = TRY[name](l);
    const da = Object.entries(data).map(([k, v]) => k === 'mode' ? ` data-mode="${attr(v)}"` : ` data-${k}="${attr(v)}"`).join('');
    return `<figure class="fig try ${cls}"${da}>${html}<figcaption>${esc(cap)}</figcaption></figure>`;
  }
  const f = FIG[name];
  if (!f) throw new Error(`[figure: ${name}] is not a known figure. Known: ${FIGURE_NAMES.join(', ')}`);
  const { svg: s, cap } = f(l);
  // A touch piece (html) placed in FIG instead of TRY has no svg: stop here, or the page would print "undefined".
  if (!s) throw new Error(`[figure: ${name}] has no svg. A touch piece belongs in TRY, not FIG.`);
  return `<figure class="fig">${s}<figcaption>${esc(cap)}</figcaption></figure>`;
}
