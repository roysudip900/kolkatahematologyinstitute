#!/usr/bin/env node
// Builds the chapter pages, the chapter cards on the home page, sitemap.xml and robots.txt
// from chapters/list.json and the chapters/<id>.<lang>.txt files.
//
// Run: node tools/build.mjs
// It runs by itself on GitHub after every change (see .github/workflows/build.yml),
// so a chapter edited on the phone appears on its own page a few minutes later.
//
// Chapter text format (chapters/<id>.bn.txt and chapters/<id>.en.txt):
//   a blank line starts a new paragraph
//   "# Heading"      a section heading
//   "## Heading"     a smaller heading inside a section
//   "- item"         a bullet point (several in a row make a list)
//   "[figure: name]"  a moving illustration from tools/figures.mjs, with its caption, on a line of its own
//   "[video: name]"   a short video from assets/video/ (listed in tools/figures.mjs), on a line of its own
//   "> text"          at the very top: the "In short" answer, two plain sentences shown in a box above the story
//                     (Dr. Roy, 2026-11-21, from the SEO audit: this is the part AI tools and Google quote)
//   "# Sources" (Bengali "# তথ্যসূত্র") as the last section, with lines "- Title | https://link":
//                     the sources list at the end of the page, the only place where links are shown
//
// How the page is dressed, with nothing extra to type:
//   - Everything before the first "# Heading" is the opening story. It is set in the serif
//     story type, and a short first line becomes the big headline line of the chapter.
//     The line on the chapter's card on the home page comes from "card_bn" / "card_en" in
//     chapters/list.json: a line in the reader's own words (their symptom, their report, their worry).
//     If that is empty, the card falls back to the first sentence of the story.
//   - A section whose heading says "Go to a hospital ..." becomes the red warning box.
//   - A section whose heading has "questions" and "doctor" becomes the green checklist.
//   - A section headed "Common questions" becomes tap-to-open questions ("## " lines are the questions).
//   - A section headed "The main points" becomes a pale yellow box.
//   (The Bengali headings are recognised too. See kind() below.)
//
// Chapters and parts: a line in chapters/list.json with "parent": "thalassemia" is a PART of the
// Thalassemia chapter. It gets the address /thalassemia/<rest of its id>/ (thalassemia-inheritance
// becomes /thalassemia/inheritance/), it is not shown on the home page, and it is listed under
// "In this chapter" on the chapter's own page and on every part's page. Its text files keep their
// names (chapters/thalassemia-inheritance.en.txt). The old flat address redirects to the new one.
//
// Groups on the home page (Dr. Roy, 2026-11-26, "by part of blood"): every chapter (not a part)
// has "group" in chapters/list.json, one of the keys in GROUPS below. The home page shows the
// groups in this order, each with its heading, and the chapters in list.json order inside it.

import { readFileSync, writeFileSync, mkdirSync, existsSync, rmSync, rmdirSync, readdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { figure, video } from './figures.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const SITE = 'https://kolkatahematologyinstitute.com';
const AUTHOR = { bn: 'ডাঃ সুদীপ রায়', en: 'Dr. Sudip Roy' };
const CRED = { bn: 'এমবিবিএস, এমডি, ডিএম (ক্লিনিক্যাল হেমাটোলজি)', en: 'MBBS, MD, DM (Clinical Hematology)' };
const SITE_NAME = { bn: 'কলকাতা হেমাটোলজি ইনস্টিটিউট', en: 'Kolkata Hematology Institute' };
const LANGS = ['bn', 'en'];
// The home page in each language (Dr. Roy, 2026-11-26: an English home page at /en/, backlog item 3).
const HOME = { bn: '/', en: '/en/' };
const SEARCH_ICON = '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="8.5" cy="8.5" r="5.5"/><path d="M13 13l4.5 4.5"/></svg>';
const GROUPS = [
  ['red', 'লোহিতকণিকা ও রক্তাল্পতা', 'Red cells and anaemia'],
  ['bleed', 'রক্তপাত ও রক্ত জমাট বাঁধা', 'Bleeding and clotting'],
  ['white', 'শ্বেতকণিকা ও রক্তের ক্যান্সার', 'White cells and blood cancers'],
  ['tests', 'রক্তের পরীক্ষা', 'Blood tests'],
  ['treat', 'চিকিৎসা', 'Treatments'],
  // Dr. Roy, 2026-12-28: a "Food supplements section", only about what they do to the blood. Traditional medicines are named too, because bhasma is not a food.
  ['supplements', 'ফুড সাপ্লিমেন্ট, পুরোনো ধারার ওষুধ ও রক্ত', 'Food supplements, traditional medicines and blood'],
  ['counselling', 'জেনেটিক কাউন্সেলিং', 'Genetic counselling'],
  // Dr. Roy, 2026-12-13: living with a long-term blood condition is its own group, after Genetic counselling.
  ['living', 'রক্তের অসুখের সঙ্গে পথচলা', 'Living with blood conditions'],
  // Dr. Roy, 2026-12-13: counselling for blood cancers (CML, CLL, acute leukaemia, after a transplant) is its own group.
  // Dr. Roy, 2026-12-13: "The web page is cluttered": other cancers, pregnancy and before birth share one heading.
  ['other', 'অন্যান্য সমস্যার সাথে সম্পর্কিত', 'Other conditions'],
];
// One identity for the site, the author and the publisher, so search engines and AI systems
// can tie every page to the same person. The home page carries the full records; chapter pages point to them by @id.
// The publisher stays a MedicalOrganization, and no chamber name goes on the site (Dr. Roy, 2026-11-21).
const ID = { org: `${SITE}/#org`, author: `${SITE}/#author`, site: `${SITE}/#website` };
// Same words as the home page's meta description.
const SITE_DESC = 'Blood diseases explained in plain words, in Bengali and English, by a clinical hematologist.';
// The Bengali home page's own description (Dr. Roy, 2026-12-07: Google saw / and /en/ as copies).
const SITE_DESC_BN = 'রক্তের রোগ সহজ ভাষায়, বাংলায় ও ইংরেজিতে, একজন ক্লিনিক্যাল হেমাটোলজিস্টের লেখা।';
// The home pages' own title and description name the doctor, after the institute's name (Dr. Roy, 2026-12-30: searches for his name and
// "hematologist" showed the home page 420 times in a week with no clicks, because the title named only the institute).
const HOME_TITLE = { bn: 'কলকাতা হেমাটোলজি ইনস্টিটিউট | ডাঃ সুদীপ রায়, হেমাটোলজিস্ট', en: 'Kolkata Hematology Institute | Dr. Sudip Roy, Hematologist' };
const HOME_DESC = { bn: 'ডাঃ সুদীপ রায়, ক্লিনিক্যাল হেমাটোলজিস্ট, রক্তের রোগ বুঝিয়েছেন সহজ ভাষায়, বাংলায় ও ইংরেজিতে।', en: 'Blood diseases explained in plain words, in Bengali and English, by Dr. Sudip Roy, clinical hematologist.' };
const AREA = { '@type': 'City', name: 'Kolkata' };
// Profile links go into the schema as sameAs ("this is the same person / organization"),
// which lets search engines and AI systems confirm the author is a real doctor.
// SAME_AS: Dr. Roy's own profiles (Google Business Profile, LinkedIn, YouTube...).
// ORG_SAME_AS: profiles in the institute's own name, once they exist.
const SAME_AS = ['https://www.google.com/maps/place/Dr.+Sudip+Roy/@22.4719226,88.3637493,17z/data=!3m1!4b1!4m6!3m5!1s0x3a027127a19053f5:0x37b199c15044db0b!8m2!3d22.4719226!4d88.3663242!16s%2Fg%2F11z_gmzhyh']; // Google Business Profile (Dr. Sudip Roy)
const ORG_SAME_AS = [];
// The author's name on chapter pages links to the first profile in SAME_AS (Dr. Roy, 2026-11-21).
const au = (l) => SAME_AS.length
  ? `<a class="au" href="${SAME_AS[0]}" target="_blank" rel="noopener">${AUTHOR[l]}</a>` : AUTHOR[l];
// Co-authors (Dr. Roy, 2026-11-22): a chapter's line in chapters/list.json may carry "coauthor": "<key>".
// Dr. Sreejita Mridha co-authors the hematopathology topics (the blood report, the bone marrow test and other lab pages).
// She is named first on those pages, then Dr. Roy; both are in the home page author list.
const COAUTHORS = {
  mridha: { bn: 'ডাঃ শ্রীজিতা মৃধা', en: 'Dr. Sreejita Mridha', cred: { bn: 'এমবিবিএস, এমডি (প্যাথোলজি)', en: 'MBBS, MD (Pathology)' },
    job: 'Pathologist', id: `${SITE}/#author-mridha`,
    // Her Google Business Profile (Dr. Roy, 2026-11-29: "Include this also").
    sameAs: ['https://www.google.com/maps/place/Dr+Sreejita+Mridha+-+%E2%81%A0Intervention+Pathologist/@22.4719226,88.3637493,17z/data=!3m1!4b1!4m6!3m5!1s0x3a0271971589d6a7:0xdf568c7f0e59fa51!8m2!3d22.4719226!4d88.3663242!16s%2Fg%2F11_0kt3xrs'] },
};
// A co-author's name links to her first profile, like Dr. Roy's. Class "au au-co" so the home page rewrite of a.au (below) leaves it alone.
const coau = (co, l) => co.sameAs && co.sameAs.length
  ? `<a class="au au-co" href="${co.sameAs[0]}" target="_blank" rel="noopener">${co[l]}</a>` : co[l];
const coPerson = (k) => ({ '@type': 'Person', '@id': COAUTHORS[k].id, name: COAUTHORS[k].en, jobTitle: COAUTHORS[k].job, honorificSuffix: COAUTHORS[k].cred.en, ...(COAUTHORS[k].sameAs ? { sameAs: COAUTHORS[k].sameAs } : {}) });

const STROKE = 'fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"';
const RIGHT = `<svg viewBox="0 0 16 16" ${STROKE}><path d="M3 8h10M9 4l4 4-4 4"/></svg>`;
const LEFT = `<svg viewBox="0 0 16 16" ${STROKE}><path d="M13 8H3M7 4L3 8l4 4"/></svg>`;
const LOGO = '<svg viewBox="0 0 200 240" aria-hidden="true"><path d="M100 10 C100 10 30 104 30 160 A70 70 0 0 0 170 160 C170 104 100 10 100 10 Z" fill="#FFF1F3" stroke="#0F2A4A" stroke-width="10" stroke-linejoin="round"/><circle cx="78" cy="172" r="28" fill="#B0182F"/><circle cx="78" cy="172" r="11" fill="#E46A7B"/><circle cx="124" cy="128" r="24" fill="#B9A3D9"/><circle cx="120" cy="128" r="10" fill="#5B3F8C"/><circle cx="134" cy="184" r="9" fill="#8B6BB5"/></svg>';
const AVATAR = '<svg class="av" viewBox="0 0 52 52" aria-hidden="true"><circle cx="26" cy="26" r="26" fill="#CFE6DF"/><circle cx="26" cy="20" r="8" fill="#0B3F3D"/><path d="M10 44c2-10 9-14 16-14s14 4 16 14" fill="#0B3F3D"/></svg>';
const ICON = {
  warn: `<svg viewBox="0 0 30 30" ${STROKE}><path d="M15 4.5 27 25.5H3z"/><path d="M15 12.5v6"/><path d="M15 22v.4"/></svg>`,
  ask: `<svg viewBox="0 0 30 30" ${STROKE}><rect x="6" y="5" width="18" height="21" rx="3"/><path d="M11 5V3.5h8V5"/><path d="m10.5 13 2 2 3.5-3.5M10.5 20.5l2 2 3.5-3.5M19.5 13.5H21M19.5 21H21"/></svg>`,
  key: `<svg viewBox="0 0 30 30" ${STROKE}><path d="M15 4a8 8 0 0 0-4.5 14.6V21h9v-2.4A8 8 0 0 0 15 4z"/><path d="M11.5 25h7"/></svg>`,
};

const read = (p) => readFileSync(join(ROOT, p), 'utf8');
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const ic = (art, cls = 'ic') => `<svg class="${cls}" viewBox="0 0 52 52" aria-hidden="true">${art}</svg>`;
// Dr. Roy, 2026-12-28 ("Solve all the legal comments"): every page of the supplements group ends by saying that it teaches and sells nothing.
const LEARN = {
  bn: 'এই আলোচনা শুধু জানার জন্য। এখানে কিছু বিক্রি হয় না। কোনো অসুখের জন্য কোনো সাপ্লিমেন্ট, গাছগাছড়া বা পুরোনো ধারার ওষুধ খাওয়ার পরামর্শও এখানে দেওয়া হচ্ছে না। ডাক্তারবাবু যে চিকিৎসা দিয়েছেন, এই লেখায় তা বদলায় না। কিছু শুরু বা বন্ধ করার আগে ডাক্তারবাবুর সঙ্গে কথা বলুন। উপরে লেখা বিপদের কোনো লক্ষণ দেখা দিলে এখনই হাসপাতালে যান।',
  en: 'This chapter is only for learning, and nothing is sold here. It does not recommend any supplement, herb or traditional medicine for any illness, and it does not change any treatment your doctor has given you. Please talk to your doctor before you start or stop anything. If any of the warning signs above appears, go to a hospital now.',
};
const PATHS = {}; // chapter id -> address on the site, filled in once chapters/list.json is read
const url = (id, l) => (l === 'en' ? `/en/${PATHS[id] || id}/` : `/${PATHS[id] || id}/`);
const BN_DIGITS = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
const bnNum = (n) => String(n).replace(/\d/g, (d) => BN_DIGITS[+d]);

// The chapter text, broken into pieces: headings, paragraphs and lists.
function tokens(txt) {
  const out = [];
  for (const block of txt.replace(/\r/g, '').split(/\n\s*\n/)) {
    let para = [], list = [];
    const flushP = () => { if (para.length) { out.push({ t: 'p', lines: para }); para = []; } };
    const flushL = () => { if (list.length) { out.push({ t: 'ul', items: list }); list = []; } };
    for (let line of block.split('\n')) {
      line = line.trim();
      if (!line) continue;
      const fig = line.match(/^\[\s*(figure|video)\s*:\s*([a-z0-9-]+)\s*\]$/i);
      const sum = line.match(/^>\s?(.*)$/);
      if (sum) { flushP(); flushL(); if (sum[1].trim()) out.push({ t: 'sum', text: sum[1].trim() }); }
      else if (fig) { flushP(); flushL(); out.push({ t: fig[1].toLowerCase() === 'video' ? 'vid' : 'fig', name: fig[2].toLowerCase() }); }
      else if (/^##\s/.test(line)) { flushP(); flushL(); out.push({ t: 'h3', text: line.replace(/^##\s*/, '') }); }
      else if (/^#\s/.test(line)) { flushP(); flushL(); out.push({ t: 'h2', text: line.replace(/^#\s*/, '') }); }
      else if (/^[-•]\s/.test(line)) { flushP(); list.push(line.replace(/^[-•]\s*/, '')); }
      else { flushL(); para.push(line); }
    }
    flushP(); flushL();
  }
  return out;
}
let LANG = 'en'; // the language of the page being built, for figures
function html(tk, firstClass = '') {
  let first = true;
  return tk.map((x) => {
    if (x.t === 'sum') return '';
    if (x.t === 'fig') return figure(x.name, LANG);
    if (x.t === 'vid') return video(x.name, LANG);
    if (x.t === 'p') { const c = first && firstClass ? ` class="${firstClass}"` : ''; first = false; return `<p${c}>${x.lines.map(esc).join('<br>')}</p>`; }
    first = false;
    if (x.t === 'ul') return `<ul>${x.items.map((i) => `<li>${esc(i)}</li>`).join('')}</ul>`;
    if (x.t === 'h3') return `<h3>${esc(x.text)}</h3>`;
    return `<h2>${esc(x.text)}</h2>`;
  }).join('');
}
const textOf = (tk) => tk.filter((x) => x.t !== 'fig' && x.t !== 'vid' && x.t !== 'sum').map((x) => (x.t === 'p' ? x.lines.join(' ') : x.t === 'ul' ? x.items.join(' ') : x.text)).join(' ');

// Which special dress a section gets, from the words in its heading.
function kind(title) {
  if (/^sources?$/i.test(title.trim()) || /তথ্যসূত্র/.test(title)) return 'src';
  if (/go to (a |the )?hospital/i.test(title) || /হাসপাতালে যান/.test(title)) return 'warn';
  if (/common questions/i.test(title) || /জানতে চান|সচরাচর প্রশ্ন/.test(title)) return 'faq';
  if (/question|ask your doctor/i.test(title) || /প্রশ্ন|জিজ্ঞেস/.test(title)) return 'ask';
  if (/main points/i.test(title) || /মূল কথা/.test(title)) return 'key';
  return '';
}

function chapterBody(txt) {
  const all = tokens(txt);
  const sum = all.filter((x) => x.t === 'sum').map((x) => x.text).join(' ');
  const tk = all.filter((x) => x.t !== 'sum');
  const firstH = tk.findIndex((x) => x.t === 'h2');
  const opening = firstH === -1 ? tk : tk.slice(0, firstH);
  const rest = firstH === -1 ? [] : tk.slice(firstH);
  const sections = [];
  for (const x of rest) { if (x.t === 'h2') sections.push({ title: x.text, tk: [] }); else sections[sections.length - 1].tk.push(x); }

  let out = sum ? `<div class="insum"><span class="k">${LANG === 'bn' ? 'সংক্ষেপে' : 'In short'}</span><p>${esc(sum)}</p></div>` : '';
  if (opening.length) {
    const p0 = opening[0].t === 'p' ? opening[0].lines.join(' ') : '';
    const cls = p0 && p0.length <= 110 && opening.length > 1 ? 'hookline' : 'lede';
    // Dr. Roy, 2026-11-22, on legal's flag (NMC notice 2026, clause 8.1(v)): the families in the stories are
    // typical examples, never real patients, and every chapter page says so once, under the opening story.
    const note = LANG === 'bn' ? 'এই গল্পের মানুষেরা চেনা ধরনের উদাহরণ, কোনো আসল রোগী নন।' : 'The people in these stories are typical examples, not real patients.';
    out += `<div class="story">${html(opening, cls)}<p class="story-note">${note}</p></div>`;
    if (sections.length) out += '<div class="sep" aria-hidden="true"><i></i><i></i><i></i></div>';
  }
  const faq = [], src = [];
  out += '<div class="prose">';
  for (const s of sections) {
    const k = kind(s.title);
    if (k === 'src') {
      const items = s.tk.filter((x) => x.t === 'ul').flatMap((x) => x.items).map((i) => {
        const m = i.match(/^(.*?)\s*\|\s*(https?:\/\/\S+)\s*$/);
        return m ? { title: m[1].trim(), url: m[2] } : { title: i.trim(), url: '' };
      });
      src.push(...items.filter((i) => i.url));
      const host = (u) => { try { return new URL(u).hostname.replace(/^www\./, ''); } catch (e) { return ''; } };
      // a sentence above the list, such as "Some of the warning signs here come from clinical practice"
      const note = s.tk.filter((x) => x.t === 'p').map((x) => `<p>${esc(x.lines.join(' '))}</p>`).join('');
      out += `<section class="srcs"><h2>${esc(s.title)}</h2>${note}<ul>` + items.map((i) => i.url
        ? `<li><a href="${esc(i.url)}" target="_blank" rel="noopener">${esc(i.title)}</a> <span class="host">${esc(host(i.url))}</span></li>`
        : `<li>${esc(i.title)}</li>`).join('') + '</ul></section>';
      continue;
    }
    if (k === 'faq') {
      const pre = []; const items = [];
      for (const x of s.tk) { if (x.t === 'h3') items.push({ q: x.text, tk: [] }); else if (items.length) items[items.length - 1].tk.push(x); else pre.push(x); }
      out += `<section class="faq"><h2>${esc(s.title)}</h2>${html(pre)}` +
        items.map((it) => `<details><summary>${esc(it.q)}</summary><div>${html(it.tk)}</div></details>`).join('') + '</section>';
      for (const it of items) faq.push({ q: it.q, a: textOf(it.tk) });
    } else if (k) {
      out += `<section class="box ${k}"><h2>${ICON[k]}<span>${esc(s.title)}</span></h2>${html(s.tk)}</section>`;
    } else {
      out += `<h2>${esc(s.title)}</h2>${html(s.tk)}`;
    }
  }
  out += '</div>';
  return { html: out, faq, sum, src };
}

function plain(txt) {
  return txt.replace(/\r/g, '').split('\n').filter((l) => l.trim() && !/^#/.test(l.trim()) && !/^\[\s*(figure|video)\s*:/i.test(l.trim()) && !/\|\s*https?:\/\//.test(l)).map((l) => l.replace(/^>\s?/, '').replace(/^[-•]\s*/, '').trim()).join(' ');
}
function summary(txt, max = 155) {
  const t = plain(txt);
  if (t.length <= max) return t;
  const cut = t.slice(0, max);
  const i = Math.max(cut.lastIndexOf('. '), cut.lastIndexOf('। '));
  return (i > 60 ? cut.slice(0, i + 1) : cut.slice(0, cut.lastIndexOf(' ')) + '…');
}
// The first sentence of the chapter: the line on its home page card.
function teaser(txt, max = 130) {
  const first = (tokens(txt).find((x) => x.t === 'p') || { lines: [''] }).lines.join(' ');
  const m = first.match(/^.*?[.!?।](?=\s|$)/);
  let s = (m ? m[0] : first).trim();
  if (s.length > max) s = s.slice(0, s.lastIndexOf(' ', max)) + '…';
  return s;
}
function readTime(txt, l) {
  const n = Math.max(1, Math.round(plain(txt).split(/\s+/).length / 200));
  return l === 'bn' ? `${bnNum(n)} মিনিটে পড়ুন` : `${n} min read`;
}
function reviewed(file) {
  try {
    // A file changed but not yet committed counts as changed today.
    const dirty = execFileSync('git', ['status', '--porcelain', '--', file], { cwd: ROOT, encoding: 'utf8' }).trim();
    if (dirty) return new Date().toISOString().slice(0, 10);
    const d = execFileSync('git', ['log', '-1', '--format=%cs', '--', file], { cwd: ROOT, encoding: 'utf8' }).trim();
    if (d) return d;
  } catch {}
  return new Date().toISOString().slice(0, 10);
}
// The date a chapter file was first committed, for datePublished. The build Action checks out the full
// history (fetch-depth: 0), so the first commit is there. Falls back to the last-updated date.
function firstPublished(file, fallback) {
  try {
    const d = execFileSync('git', ['log', '--follow', '--diff-filter=A', '--format=%cs', '--', file], { cwd: ROOT, encoding: 'utf8' }).trim().split('\n').pop();
    if (d) return d;
  } catch {}
  return fallback;
}
function niceDate(iso, l) {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString(l === 'bn' ? 'bn-IN' : 'en-IN', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
}
const ld = (o) => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, '\\u003c')}</script>`;

const index = read('index.html');
const style = index.match(/<style>[\s\S]*?<\/style>/)[0];
// The fonts are stored on the site (assets/fonts, Dr. Roy 2026-11-22: "Yes store"); no request goes to Google.
const fonts = index.match(/<link rel="stylesheet" href="\/assets\/fonts\/fonts\.css">/)[0];
const footer = index.match(/<footer>[\s\S]*?<\/footer>/)[0];
const chapters = JSON.parse(read('chapters/list.json'));
const byId = Object.fromEntries(chapters.map((c) => [c.id, c]));
for (const c of chapters) {
  if (c.parent && !byId[c.parent]) throw new Error(`${c.id}: parent "${c.parent}" is not in chapters/list.json`);
  for (const r of c.related || []) if (!byId[r]) throw new Error(`${c.id}: related "${r}" is not in chapters/list.json`);
  PATHS[c.id] = c.parent ? `${c.parent}/${c.slug || c.id.replace(new RegExp(`^${c.parent}-`), '')}` : c.id;
}
const kids = (id) => chapters.filter((x) => x.parent === id);
const short = (c, l) => c[l].split(/[:：]/)[0].trim();
// A part's own name without the chapter's name in front: "Thalassemia: how it runs in families" -> "How it runs in families".
function partTitle(c, l) {
  const p = byId[c.parent];
  let t = c[l];
  if (p) {
    const pre = short(p, l), own = short(c, l);
    if (t.startsWith(pre)) t = t.slice(pre.length).replace(/^\s*[:：]\s*/, '');
    // "Low platelets: dengue" under "Low platelets and ITP": the part's own prefix is the start of the chapter's name.
    else if (/[:：]/.test(t) && pre.startsWith(own)) t = t.slice(own.length).replace(/^\s*[:：]\s*/, '');
  }
  return l === 'en' ? t.charAt(0).toUpperCase() + t.slice(1) : t;
}

const info = {};
for (const c of chapters) {
  const text = {}, has = {};
  for (const l of LANGS) {
    const f = `chapters/${c.id}.${l}.txt`;
    text[l] = existsSync(join(ROOT, f)) ? read(f).trim() : '';
    has[l] = !!text[l];
  }
  info[c.id] = { text, has };
}

// "In this chapter": the chapter itself (the basics) and every part, in list order.
function partsNav(c, l) {
  const root = c.parent ? byId[c.parent] : c;
  const ks = kids(root.id).filter((x) => info[x.id].has[l]);
  if (!ks.length) return '';
  const rows = [root, ...ks].map((x, i) => {
    const label = i === 0 ? (root.first && root.first[l]) || (l === 'bn' ? 'গোড়ার কথা' : 'The basics') : partTitle(x, l);
    const n = `<span class="n">${l === 'bn' ? bnNum(i + 1) : i + 1}</span>`;
    if (x.id === c.id) return `<li aria-current="page"><span class="row">${n}<span>${esc(label)}</span></span></li>`;
    return `<li><a class="row" href="${url(x.id, l)}">${n}<span>${esc(label)}</span></a></li>`;
  }).join('');
  return `<nav class="parts" aria-label="${l === 'bn' ? 'এই অধ্যায়ে যা আছে' : 'In this chapter'}"><div class="k">${l === 'bn' ? `${esc(short(root, l))}: এই অধ্যায়ে যা আছে` : `${esc(short(root, l))}: in this chapter`}</div><ol>${rows}</ol></nav>`;
}
// The next written part after this one, for the card at the end of the page.
function nextPart(c, l) {
  const root = c.parent ? byId[c.parent] : c;
  const all = [root, ...kids(root.id)];
  const i = all.findIndex((x) => x.id === c.id);
  const nx = all.slice(i + 1).find((x) => info[x.id].has[l]);
  if (!nx) return '';
  return `<a class="nextpart" href="${url(nx.id, l)}"><span><span class="k">${l === 'bn' ? `${esc(short(root, l))}: এরপর পড়ুন` : `Next in ${esc(short(root, l))}`}</span><span class="t">${esc(partTitle(nx, l))}</span></span><span class="go">${RIGHT}</span></a>`;
}
// "related" in chapters/list.json (Dr. Roy, 2026-12-13): a chapter can point to other chapters, for example a disease
// chapter to its "Living with ..." page and back. Shown as the same kind of card as "next in chapter", after it.
function relatedCards(c, l) {
  return (c.related || []).filter((id) => info[id] && info[id].has[l]).map((id) => {
    const r = byId[id];
    const living = /^living/.test((r.parent ? byId[r.parent] : r).group || '');
    const k = living ? (l === 'bn' ? 'এই অসুখের সঙ্গে পথচলা' : 'Living with it') : (l === 'bn' ? 'অসুখটা সম্পর্কে' : 'About the condition');
    return `<a class="nextpart" href="${url(id, l)}"><span><span class="k">${k}</span><span class="t">${esc(r[l])}</span></span><span class="go">${RIGHT}</span></a>`;
  }).join('');
}
// The old flat address of a part (/thalassemia-inheritance/) sends readers on to the new one.
function redirectPage(to) {
  return `<!DOCTYPE html>
<html><head><meta charset="utf-8"><title>Moved</title><meta name="robots" content="noindex">
<link rel="canonical" href="${SITE + to}"><meta http-equiv="refresh" content="0; url=${to}">
<script>location.replace(${JSON.stringify(to)}+location.hash);</script></head>
<body><p><a href="${to}">${to}</a></p></body></html>
`;
}

// Remove a page this script made earlier, for a chapter or part that has no words yet.
function removeGenerated(rel) {
  const f = join(ROOT, rel);
  if (!existsSync(f) || !/Written by tools\/build\.mjs|<title>Moved<\/title>/.test(read(rel))) return;
  rmSync(f);
  let d = dirname(f);
  while (d !== ROOT && existsSync(d) && readdirSync(d).length === 0) { rmdirSync(d); d = dirname(d); }
}

const pages = [];
const ARTICLES = {}; // 'id|lang' -> the written article, for search-text.json
for (const c of chapters) {
  const { text, has } = info[c.id];
  // Nothing written yet in either language: no page, no card, no link anywhere (Dr. Roy, 2026-11-18).
  if (!has.bn && !has.en) {
    for (const p of [PATHS[c.id], c.id]) { removeGenerated(`${p}/index.html`); removeGenerated(`en/${p}/index.html`); }
    continue;
  }
  const root = c.parent ? byId[c.parent] : null;
  for (const l of LANGS) {
    const other = l === 'bn' ? 'en' : 'bn';
    const title = c[l];
    const live = has[l];
    const desc = (c[`desc_${l}`] || '').trim() || (live ? summary(text[l]) : '');
    const date = live ? reviewed(`chapters/${c.id}.${l}.txt`) : '';
    const canonical = SITE + url(c.id, l);
    let body, kick = '', schema = '';
    if (live) {
      LANG = l;
      const b = chapterBody(text[l]);
      ARTICLES[`${c.id}|${l}`] = b.html;
      kick = root ? `${esc(short(root, l))} · ${readTime(text[l], l)}` : readTime(text[l], l);
      const co = c.coauthor && COAUTHORS[c.coauthor];
      body = `<div class="by">${AVATAR}<div>` + (co
        ? `<b>${l === 'bn' ? `লিখেছেন ${coau(co, l)} ও ${au('bn')}` : `By ${coau(co, l)} and ${au('en')}`}</b>${co[l]}: ${co.cred[l]}<br>${AUTHOR[l]}: ${CRED[l]}<br>`
        : `<b>${l === 'bn' ? `লিখেছেন ${au('bn')}` : `By ${au('en')}`}</b>${CRED[l]}<br>`) + `${l === 'bn' ? `শেষ আপডেট ${niceDate(date, 'bn')}` : `Last updated ${niceDate(date, 'en')}`}</div></div>` +
        partsNav(c, l) +
        `<article>${b.html}</article>` + (c.group === 'supplements' ? `<p class="learn" style="margin-top:28px;padding-top:16px;border-top:1px solid var(--line);line-height:1.65">${LEARN[l]}</p>` : '') + nextPart(c, l) + relatedCards(c, l) +
        `<aside class="endcard">${AVATAR}<div><div class="k">${l === 'bn' ? 'লেখক' : (co ? 'Authors' : 'Author')}</div>` +
        (co ? `<div class="who">${coau(co, l)}</div><div class="cred">${co.cred[l]}</div>` : '') +
        `<div class="who">${au(l)}</div><div class="cred">${CRED[l]}</div></div></aside>` +
        `<a class="allbtn" href="${HOME[l]}#g-${(c.parent ? byId[c.parent] : c).group}">${LEFT}${l === 'bn' ? 'সব অধ্যায়' : 'All chapters'}</a>`;
      schema = ld({
        '@context': 'https://schema.org', '@type': 'MedicalWebPage', name: title, description: desc, inLanguage: l,
        url: canonical, datePublished: firstPublished(`chapters/${c.id}.${l}.txt`, date), dateModified: date, about: { '@type': 'MedicalCondition', name: c.en.split(':')[0] },
        audience: { '@type': 'MedicalAudience', audienceType: 'Patient' },
        author: [...(co ? [coPerson(c.coauthor)] : []), { '@type': 'Person', '@id': ID.author, name: AUTHOR.en, jobTitle: 'Clinical Hematologist', honorificSuffix: CRED.en }],
        publisher: { '@type': 'MedicalOrganization', '@id': ID.org, name: SITE_NAME.en, url: SITE + '/' },
        isPartOf: { '@id': ID.site },
        ...(b.sum ? { abstract: b.sum } : {}),
        ...(b.src.length ? { citation: b.src.map((x) => ({ '@type': 'CreativeWork', name: x.title, url: x.url })) } : {}),
        ...(root ? { isPartOf: { '@type': 'MedicalWebPage', name: root[l], url: SITE + url(root.id, l) } } : {}),
      });
      // Breadcrumbs for search results (backlog item 2): home page > chapter > part, in the page's own language.
      const crumbs = [[SITE_NAME[l], SITE + HOME[l]], ...(root ? [[root[l], SITE + url(root.id, l)], [partTitle(c, l), canonical]] : [[c[l], canonical]])];
      schema += ld({ '@context': 'https://schema.org', '@type': 'BreadcrumbList',
        itemListElement: crumbs.map(([name, item], i) => ({ '@type': 'ListItem', position: i + 1, name, item })) });
      if (b.faq.length) schema += '\n' + ld({
        '@context': 'https://schema.org', '@type': 'FAQPage', inLanguage: l,
        mainEntity: b.faq.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
      });
    } else if (has[other]) {
      body = `<div class="slot"><p>${l === 'bn'
        ? `এই অধ্যায়টি এখন শুধু ইংরেজিতে আছে। <a href="${url(c.id, 'en')}"><u>ইংরেজিতে পড়ুন</u></a>।`
        : `This chapter is available in Bengali for now. <a href="${url(c.id, 'bn')}"><u>Read it in Bengali</u></a>.`}</p></div>`;
    } else {
      body = `<div class="slot"><span class="note">${l === 'bn' ? 'এই অধ্যায়ের লেখা এখানে বসবে' : 'The script for this chapter goes here'}</span>` +
        '<div class="sk" style="width:96%"></div><div class="sk" style="width:88%"></div><div class="sk" style="width:92%"></div><div class="sk" style="width:60%"></div>' +
        '<div class="sk h"></div><div class="sk" style="width:94%"></div><div class="sk" style="width:86%"></div><div class="sk" style="width:72%"></div></div>';
    }
    const alt = LANGS.filter((x) => has[x]).map((x) => `<link rel="alternate" hreflang="${x}" href="${SITE + url(c.id, x)}">`).join('\n');
    const page = `<!DOCTYPE html>
<!-- Written by tools/build.mjs from chapters/${c.id}.${l}.txt. Do not edit this file: edit the .txt file instead. -->
<html lang="${l}" data-lang="${l}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light">
<meta name="theme-color" content="#FAF5EC">
<title>${esc(title)} | ${SITE_NAME[l]}</title>
${desc ? `<meta name="description" content="${esc(desc)}">` : ''}
${live ? '' : '<meta name="robots" content="noindex">'}
<link rel="canonical" href="${canonical}">
<link rel="icon" href="/favicon.ico" sizes="any">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
${live ? alt + (has.bn ? `\n<link rel="alternate" hreflang="x-default" href="${SITE + url(c.id, 'bn')}">` : '') : ''}
<meta property="og:title" content="${esc(title)}">
${desc ? `<meta property="og:description" content="${esc(desc)}">` : ''}
<meta property="og:type" content="article">
<meta property="og:url" content="${canonical}">
<meta property="og:image" content="${SITE}/assets/logo-mark.png">
<meta name="twitter:card" content="summary">
${fonts}
${style}
${schema}
</head>
<body>
<div class="progress" aria-hidden="true"></div>

<header><div class="wrap bar">
  <a class="brand" href="${HOME[l]}">${LOGO}<span class="nm">${SITE_NAME[l]}</span></a>
  <div class="right">
    <a class="nav" href="${HOME[l]}#about">${l === 'bn' ? 'পরিচিতি' : 'About'}</a>
    <a class="sbtn" href="${HOME[l]}#find"><span class="sr">${l === 'bn' ? 'খুঁজুন' : 'Search'}</span>${SEARCH_ICON}</a>
    <div class="lang" role="group" aria-label="Language">
      <a href="${url(c.id, 'bn')}" hreflang="bn" ${l === 'bn' ? 'aria-current="true"' : ''} data-l="bn">বাং</a>
      <a href="${url(c.id, 'en')}" hreflang="en" ${l === 'en' ? 'aria-current="true"' : ''} data-l="en">EN</a>
    </div>
  </div>
</div></header>

<main class="read">
${root ? `<a class="back" href="${url(root.id, l)}">${LEFT}${esc(short(root, l))}</a>` : `<a class="back" href="${HOME[l]}#g-${c.group}">${LEFT}${l === 'bn' ? 'সব অধ্যায়' : 'All chapters'}</a>`}
<div class="chead">${ic(c.art, 'big')}${kick ? `<span class="kick">${kick}</span>` : ''}<h1>${esc(root ? partTitle(c, l) : title)}</h1></div>
${body}
</main>

${footer}

<script>
(function(){
document.documentElement.classList.add('js');
/* The header's blur traps fixed things inside it, so the floating language switch moves out to the page. */
var fl=document.querySelector('header .lang');if(fl)document.body.appendChild(fl);
/* Language for this visit only (Dr. Roy, 2026-12-07): the first page of a visit asks with a bar at the bottom;
   the choice is kept in this tab until it is closed. */
function pick(l){try{sessionStorage.setItem('khi-lang',l);}catch(e){}}
document.querySelectorAll('.lang a').forEach(function(a){a.addEventListener('click',function(){pick(a.getAttribute('data-l'));});});
var asked='x';try{asked=sessionStorage.getItem('khi-lang');}catch(e){}
if(!asked){var root=document.documentElement;root.classList.add('ask');var lp=document.createElement('div');lp.className='lpick';lp.setAttribute('role','dialog');lp.setAttribute('aria-label','ভাষা / Language');
  lp.innerHTML='<p><span lang="bn">ভাষা বেছে নিন</span> · <span lang="en">Choose language</span></p><button type="button" lang="bn" data-l="bn">বাংলা</button><button type="button" lang="en" data-l="en">English</button>';
  document.body.appendChild(lp);
  lp.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;var l=b.getAttribute('data-l');pick(l);root.classList.remove('ask');lp.remove();
    var a=document.querySelector('.lang a[data-l="'+l+'"]');if(l!=='${l}'&&a)location.href=a.href;});}
/* The thin line at the top grows as the reader moves down the chapter. */
var bar=document.querySelector('.progress'),art=document.querySelector('article');
function grow(){if(!art)return;var r=art.getBoundingClientRect(),total=r.height-window.innerHeight*0.6;
  var p=total>0?Math.min(1,Math.max(0,-r.top/total)):0;bar.style.setProperty('--p',p.toFixed(3));}
window.addEventListener('scroll',grow,{passive:true});window.addEventListener('resize',grow);grow();
/* Sections fade up as they come into view. */
var calm=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
/* Dr. Roy's videos: no download menu, start muted when scrolled into view, pause when scrolled away. */
document.querySelectorAll('figure.vid').forEach(function(fig){
  var v=fig.querySelector('video'),pp=fig.querySelector('.vplay'),snd=fig.querySelector('.vsnd'),bar=fig.querySelector('.vbar i');
  if(!v)return;
  v.muted=true;v.controls=false;
  fig.addEventListener('contextmenu',function(e){e.preventDefault();});
  function sync(){fig.classList.toggle('playing',!v.paused);fig.classList.toggle('sound',!v.muted);
    pp.setAttribute('aria-label',v.paused?fig.dataset.lPlay:fig.dataset.lPause);
    snd.setAttribute('aria-label',v.muted?fig.dataset.lOn:fig.dataset.lOff);}
  ['play','pause','volumechange'].forEach(function(ev){v.addEventListener(ev,sync);});
  v.addEventListener('ended',function(){fig.classList.add('ended');sync();});
  v.addEventListener('timeupdate',function(){if(v.duration)bar.style.width=(100*v.currentTime/v.duration)+'%';});
  function toggle(){if(v.paused){fig.classList.remove('ended');fig.removeAttribute('data-held');v.play().catch(function(){});}
    else{v.pause();fig.setAttribute('data-held','1');}}
  pp.addEventListener('click',toggle);v.addEventListener('click',toggle);
  snd.addEventListener('click',function(){v.muted=!v.muted;if(!v.muted&&v.paused){fig.classList.remove('ended');fig.removeAttribute('data-held');v.play().catch(function(){});}sync();});
  var saver=navigator.connection&&navigator.connection.saveData;
  if(!calm&&!saver&&'IntersectionObserver' in window){
    new IntersectionObserver(function(es){es.forEach(function(e){
      if(e.isIntersecting&&e.intersectionRatio>=0.6){if(v.paused&&!fig.classList.contains('ended')&&!fig.hasAttribute('data-held'))v.play().catch(function(){});}
      else if(!v.paused)v.pause();
    });},{threshold:[0,0.6]}).observe(fig);
  }
  sync();
});
/* Figures the reader can touch (tools/figures.mjs). Each one shows a small demonstration once when it
   first comes into view, unless the reader has asked for less motion or has already touched it. */
var bnd='০১২৩৪৫৬৭৮৯',isbn=document.documentElement.lang==='bn';
function num(n){var x=String(n);return isbn?x.replace(/\\d/g,function(d){return bnd[+d];}):x;}
function onView(el,ratio,fn){if(calm||!('IntersectionObserver' in window))return;
  var o=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting&&e.intersectionRatio>=ratio){o.disconnect();fn();}});},{threshold:[ratio]});o.observe(el);}
document.querySelectorAll('.try.hp').forEach(function(f){
  var r=f.querySelector('input'),say=f.querySelector('.hp-say'),S=JSON.parse(f.getAttribute('data-s')),cells=f.querySelectorAll('.hp-c'),touched=false;
  function set(i){var s=S[i];f.style.setProperty('--beat',s.b+'s');f.style.setProperty('--flow',s.f+'s');
    cells.forEach(function(c){c.style.opacity=+c.getAttribute('data-r')<s.n?1:0;});say.textContent=s.t;r.setAttribute('aria-valuetext',s.v);f.classList.toggle('hp-alarm',i===S.length-1);}
  r.addEventListener('input',function(){touched=true;set(+r.value);});set(+r.value);
  onView(f,0.6,function(){var seq=[1,2,3,0],k=0;(function step(){if(touched||k>=seq.length)return;r.value=seq[k];set(seq[k]);k++;setTimeout(step,1700);})();});
});
document.querySelectorAll('.try.chk').forEach(function(f){
  var bs=f.querySelectorAll('.chk-i'),msg=f.querySelector('.chk-msg'),warn=f.querySelector('.chk-warn'),sh=f.querySelector('.chk-share'),D=f.dataset,on=[],label=sh.textContent;
  function upd(){on=[];var red=false;bs.forEach(function(b){if(b.getAttribute('aria-pressed')==='true'){on.push(b.textContent);if(b.classList.contains('red'))red=true;}});
    warn.hidden=!red;sh.hidden=!on.length;sh.textContent=label;msg.textContent=on.length?D.many.replace('{n}',num(on.length)):D.none;}
  bs.forEach(function(b){b.addEventListener('click',function(){b.setAttribute('aria-pressed',b.getAttribute('aria-pressed')==='true'?'false':'true');upd();});});
  sh.addEventListener('click',function(){var t=D.head+'\\n'+on.map(function(x){return '- '+x;}).join('\\n')+'\\n\\n'+D.ask+'\\n'+location.href.split('#')[0];
    if(navigator.share){navigator.share({text:t}).catch(function(){});}
    else if(navigator.clipboard){navigator.clipboard.writeText(t).then(function(){sh.textContent=D.copied;}).catch(function(){});}});
  upd();
});
document.querySelectorAll('.try.flipset').forEach(function(f){
  var cs=f.querySelectorAll('.flip'),touched=false;
  cs.forEach(function(c){c.addEventListener('click',function(){touched=true;c.setAttribute('aria-pressed',c.getAttribute('aria-pressed')==='true'?'false':'true');});});
  onView(f,0.5,function(){setTimeout(function(){if(touched)return;cs[0].setAttribute('aria-pressed','true');
    setTimeout(function(){if(!touched)cs[0].setAttribute('aria-pressed','false');},2800);},900);});
});
document.querySelectorAll('.try.gap').forEach(function(f){
  var bs=f.querySelectorAll('.gap-b'),touched=false;
  function pick(m){f.setAttribute('data-mode',m);bs.forEach(function(x){x.setAttribute('aria-pressed',x.getAttribute('data-m')===m?'true':'false');});}
  bs.forEach(function(b){b.addEventListener('click',function(){touched=true;pick(b.getAttribute('data-m'));});});
  onView(f,0.6,function(){setTimeout(function(){if(!touched)pick('food');setTimeout(function(){if(!touched)pick('milk');},2600);},3000);});
});
document.querySelectorAll('.try.baby').forEach(function(f){
  var go=f.querySelector('.bc-go'),again=f.querySelector('.bc-again'),say=f.querySelector('.bc-say'),dots=f.querySelector('.bc-dots'),
    ms=f.querySelectorAll('.bc-m'),D=f.dataset,kids=[],busy=false,touched=false;
  function clear(){['data-pm','data-pf','data-cl','data-cr','data-kid'].forEach(function(a){f.removeAttribute(a);});}
  function tally(){var n={ok:0,car:0,maj:0};kids.forEach(function(k){n[k]++;});
    f.querySelectorAll('.bc-legs b').forEach(function(b){b.textContent=num(n[b.getAttribute('data-k')]);});
    dots.innerHTML=kids.slice(-30).map(function(k){return '<i class="'+k+'"></i>';}).join('');}
  function reset(){kids=[];clear();tally();say.textContent=D.start;}
  function baby(){if(busy)return;busy=true;clear();void f.getBoundingClientRect();
    var pm=Math.random()<0.5?0:1,pf=Math.random()<0.5?0:1,both=f.getAttribute('data-mode')==='both';
    var fm=pm===1,ff=both&&pf===1,k=fm&&ff?'maj':(fm||ff?'car':'ok');
    f.setAttribute('data-pm',pm);f.setAttribute('data-pf',pf);
    setTimeout(function(){f.setAttribute('data-cl',fm?'beta':'ok');f.setAttribute('data-cr',ff?'beta':'ok');f.setAttribute('data-kid',k);
      kids.push(k);tally();say.textContent=D[k];busy=false;},calm?0:950);}
  go.addEventListener('click',function(){touched=true;baby();});
  again.addEventListener('click',function(){touched=true;reset();});
  ms.forEach(function(b){b.addEventListener('click',function(){touched=true;f.setAttribute('data-mode',b.getAttribute('data-m'));
    ms.forEach(function(x){x.setAttribute('aria-pressed',x===b?'true':'false');});reset();});});
  onView(f,0.5,function(){setTimeout(function(){if(!touched)baby();},800);});
});
document.querySelectorAll('.try.tr').forEach(function(f){
  var bs=f.querySelectorAll('.tr-b'),ps=f.querySelectorAll('.tr-p'),out=f.querySelector('.tr-out'),touched=false;
  function show(i){out.classList.add('has');bs.forEach(function(b,k){b.setAttribute('aria-pressed',k===i?'true':'false');});ps.forEach(function(x,k){x.hidden=k!==i;});}
  bs.forEach(function(b,i){b.addEventListener('click',function(){touched=true;show(i);});});
  onView(f,0.5,function(){var k=0;(function step(){if(touched||k>2)return;show(k);k++;setTimeout(step,3200);})();});
});
document.querySelectorAll('.try.tm').forEach(function(f){
  var cards=f.querySelectorAll('.tm-card'),dots=f.querySelectorAll('.tm-dots i'),end=f.querySelector('.tm-end'),D=f.dataset,k=0,cur=0;
  function go(i){cur=i;cards.forEach(function(c,j){c.hidden=j!==i;});dots.forEach(function(d,j){d.classList.toggle('now',j===i&&!d.className.match(/ok|no/));});}
  cards.forEach(function(c,i){
    var bs=c.querySelectorAll('.tm-ch button'),fb=c.querySelector('.tm-fb'),v=c.querySelector('.tm-v');
    bs.forEach(function(b){b.addEventListener('click',function(){if(!fb.hidden)return;var ok=b.getAttribute('data-c')===c.getAttribute('data-ans');
      if(ok)k++;bs.forEach(function(x){x.disabled=true;x.classList.toggle('picked',x.getAttribute('data-c')===c.getAttribute('data-ans'));});
      v.className='tm-v '+(ok?'ok':'no');v.textContent=ok?D.right:D.wrong+' '+D[c.getAttribute('data-ans')];
      dots[i].className=ok?'ok':'no';fb.hidden=false;});});
    c.querySelector('.tm-next').addEventListener('click',function(){if(i+1<cards.length)go(i+1);else{c.hidden=true;end.hidden=false;
      end.querySelector('.tm-score').textContent=D.end.replace('{k}',num(k)).replace('{n}',D.n);}});
  });
  end.querySelector('.tm-again').addEventListener('click',function(){k=0;end.hidden=true;dots.forEach(function(d){d.className='';});
    cards.forEach(function(c){c.querySelector('.tm-fb').hidden=true;c.querySelectorAll('.tm-ch button').forEach(function(x){x.disabled=false;x.classList.remove('picked');});});go(0);});
  go(0);
});
document.querySelectorAll('.try.kd').forEach(function(f){
  var cards=f.querySelectorAll('.tm-card'),end=f.querySelector('.tm-end'),D=f.dataset,st=0,pushes=0,SP=['6s','2.4s','0.9s'],DR=['22px','58px','90px'];
  function setS(x){st=x;f.setAttribute('data-s',x);f.style.setProperty('--spin',SP[x]);f.style.setProperty('--drop',DR[x]);}
  function go(i){cards.forEach(function(c,j){c.hidden=j!==i;});}
  cards.forEach(function(c,i){var bs=c.querySelectorAll('.tm-ch button'),fb=c.querySelector('.tm-fb'),why=c.querySelector('.tm-why');
    bs.forEach(function(b){b.addEventListener('click',function(){if(!fb.hidden)return;
      if(b.getAttribute('data-c')==='push'){pushes++;setS(Math.min(st+1,2));}else setS(0);
      bs.forEach(function(x){x.disabled=true;x.classList.toggle('picked',x===b);});why.textContent=D['s'+st];fb.hidden=false;});});
    c.querySelector('.tm-next').addEventListener('click',function(){if(i+1<cards.length)go(i+1);
      else{c.hidden=true;end.hidden=false;end.querySelector('.tm-score').textContent=pushes?D.some:D.none;}});});
  end.querySelector('.tm-again').addEventListener('click',function(){pushes=0;setS(0);end.hidden=true;
    cards.forEach(function(c){c.querySelector('.tm-fb').hidden=true;c.querySelectorAll('.tm-ch button').forEach(function(x){x.disabled=false;x.classList.remove('picked');});});go(0);});
  setS(0);go(0);
});
if(!calm&&'IntersectionObserver' in window){
  var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target);}});},{rootMargin:'0px 0px -6% 0px'});
  document.querySelectorAll('.box,.faq,.endcard').forEach(function(el){el.classList.add('rv');io.observe(el);});
}
})();
</script>
</body>
</html>
`;
    const out = l === 'en' ? `en/${PATHS[c.id]}/index.html` : `${PATHS[c.id]}/index.html`;
    // A part that used to live at a flat address keeps a redirect there, so old links still work.
    // "flat": true in chapters/list.json makes the redirect even when the old page is not in the repository (live pages are built by the Action).
    const old = l === 'en' ? `en/${c.id}/index.html` : `${c.id}/index.html`;
    if (PATHS[c.id] !== c.id && (c.flat || existsSync(join(ROOT, old)))) { mkdirSync(join(ROOT, dirname(old)), { recursive: true }); writeFileSync(join(ROOT, old), redirectPage(url(c.id, l))); }
    // "was": ["old/path"] in chapters/list.json writes a redirect at each retired address (and its /en/ twin) to this page.
    for (const w of c.was || []) { const wo = l === 'en' ? `en/${w}/index.html` : `${w}/index.html`; mkdirSync(join(ROOT, dirname(wo)), { recursive: true }); writeFileSync(join(ROOT, wo), redirectPage(url(c.id, l))); }
    mkdirSync(join(ROOT, dirname(out)), { recursive: true });
    writeFileSync(join(ROOT, out), page.replace(/^\s*\n/gm, ''));
    if (live) pages.push({ loc: canonical, lastmod: date, alts: LANGS.filter((x) => has[x]).map((x) => [x, SITE + url(c.id, x)]) });
  }
}

// Home page: chapters only. Parts live inside their chapter.
// A chapter with words gets a card with its card line (or, failing that, its first sentence).
// A chapter with no words yet is not shown.
for (const c of chapters) if (!c.parent && !GROUPS.some((g) => g[0] === c.group)) throw new Error(`chapters/list.json: "${c.id}" needs a "group" (${GROUPS.map((g) => g[0]).join(', ')})`);
let grid = '';
for (const [g, gbn, gen] of GROUPS) {
let cards = '';
for (const c of chapters) {
  if (c.parent || c.group !== g) continue;
  const { text, has } = info[c.id];
  for (const l of LANGS) {
    const other = l === 'bn' ? 'en' : 'bn';
    if (!has.bn && !has.en) continue; // not written yet: not shown
    const own = (c[`card_${l}`] || '').trim();
    const hook = !has[l] ? (l === 'bn' ? 'এই অধ্যায়টি এখন শুধু ইংরেজিতে আছে।' : 'This chapter is in Bengali for now.')
      : own ? esc(own) : `“${esc(teaser(text[l]))}”`;
    const parts = 1 + kids(c.id).filter((x) => info[x.id].has[l]).length;
    const meta = parts > 1 ? (l === 'bn' ? `${bnNum(parts)}টি পর্ব` : `${parts} parts`)
      : has[l] ? readTime(text[l], l) : readTime(text[other], other);
    // Tiles with parts name them, on one line that scrolls sideways (Dr. Roy, 2026-12-14). Same labels as "In this chapter".
    const chips = parts > 1 ? `<span class="tparts">${[(c.first && c.first[l]) || (l === 'bn' ? 'গোড়ার কথা' : 'The basics'), ...kids(c.id).filter((x) => info[x.id].has[l]).map((x) => partTitle(x, l))].map((n) => `<span>${esc(n)}</span>`).join('')}</span>` : '';
    cards += `<a class="card" lang="${l}" href="${url(c.id, l)}">${ic(c.art, 'deco')}<span class="top">${ic(c.art)}<h3>${esc(c[l])}</h3></span>` +
      `<span class="hook">${hook}</span>${chips}<span class="meta"><span>${meta}</span><span class="go">${RIGHT}</span></span></a>\n`;
  }
}
if (cards) grid += `<section class="group" id="g-${g}"><h2 class="gh"><span lang="bn">${gbn}</span><span lang="en">${gen}</span></h2>\n<div class="grid">\n${cards}</div></section>\n`;
}
const soon = ''; // Chapters with no words yet are not shown at all (Dr. Roy, 2026-11-18), so there is no "Coming soon" list.
let home = index.replace(/(<!-- grid:start[^>]*-->\n)[\s\S]*?(<!-- grid:end -->)/, (m, a, b) => a + grid + b)
  .replace(/(<!-- soon:start[^>]*-->\n)[\s\S]*?(<!-- soon:end -->)/, (m, a, b) => a + soon + b)
  .replace(/\/\*ids:start\*\/[\s\S]*?\/\*ids:end\*\//, `/*ids:start*/${JSON.stringify(chapters.filter((c) => !c.parent && (info[c.id].has.bn || info[c.id].has.en)).map((c) => c.id))}/*ids:end*/`);
// The author's name in the home page About section links to the same profile as on chapter pages.
if (SAME_AS.length) home = home.replace(/(<a class="au" href=")[^"]*(")/g, (m, x, y) => x + SAME_AS[0] + y);
if (!/rel="canonical"/.test(home)) home = home.replace('</title>', `</title>\n<link rel="canonical" href="${SITE}/">`);
const homeHead = `<!-- site:start (written by tools/build.mjs) -->
<meta property="og:title" content="${esc(HOME_TITLE.bn)}">
<meta property="og:description" content="${esc(HOME_DESC.bn)}">
<meta property="og:type" content="website">
<meta property="og:url" content="${SITE}/">
<link rel="alternate" hreflang="bn" href="${SITE}/">
<link rel="alternate" hreflang="en" href="${SITE}/en/">
<link rel="alternate" hreflang="x-default" href="${SITE}/">
<meta name="twitter:card" content="summary">
${ld({
  '@context': 'https://schema.org',
  '@graph': [
    { '@type': 'MedicalOrganization', '@id': ID.org, name: SITE_NAME.en, alternateName: SITE_NAME.bn, url: SITE + '/',
      logo: `${SITE}/assets/logo-mark.png`, description: SITE_DESC, medicalSpecialty: 'Hematologic', areaServed: AREA,
      founder: { '@id': ID.author }, member: [{ '@id': ID.author }, ...Object.keys(COAUTHORS).map((k) => ({ '@id': COAUTHORS[k].id }))], ...(ORG_SAME_AS.length ? { sameAs: ORG_SAME_AS } : {}) },
    { '@type': 'Person', '@id': ID.author, name: AUTHOR.en, alternateName: AUTHOR.bn, honorificSuffix: CRED.en,
      jobTitle: 'Clinical Hematologist', url: `${SITE}/#about`, workLocation: AREA, worksFor: { '@id': ID.org },
      hasOccupation: { '@type': 'Occupation', name: 'Clinical Hematologist', occupationLocation: AREA },
      knowsAbout: ['Hematology', 'Anaemia', 'Iron deficiency', 'Vitamin B12 deficiency', 'Thalassemia', 'HbE', 'Blood transfusion', 'Iron chelation'],
      ...(SAME_AS.length ? { sameAs: SAME_AS } : {}) },
    ...Object.keys(COAUTHORS).map((k) => ({ ...coPerson(k), alternateName: COAUTHORS[k].bn, url: `${SITE}/#about`, workLocation: AREA,
      hasOccupation: { '@type': 'Occupation', name: COAUTHORS[k].job, occupationLocation: AREA } })),
    { '@type': 'WebSite', '@id': ID.site, url: SITE + '/', name: SITE_NAME.en, alternateName: SITE_NAME.bn,
      description: SITE_DESC, inLanguage: LANGS, publisher: { '@id': ID.org } },
  ],
})}
<!-- site:end -->`;
home = /<!-- site:start[\s\S]*?<!-- site:end -->/.test(home)
  ? home.replace(/<!-- site:start[\s\S]*?<!-- site:end -->/, () => homeHead)
  : home.replace('</head>', () => homeHead + '\n</head>');
// The Bengali home page (/) has a Bengali title and description; the English one (/en/) gets English ones below.
home = home.replace(/<title>[^<]*<\/title>/, `<title>${esc(HOME_TITLE.bn)}</title>`)
  .replace(/<meta name="description" content="[^"]*">/, `<meta name="description" content="${esc(HOME_DESC.bn)}">`);
writeFileSync(join(ROOT, 'index.html'), home);
// Takes out every element in the other language (lang="bn" on the English home page), outside scripts, so
// Google sees /en/ as an English page and not a copy of / (Search Console, 2026-12-07: "Duplicate, Google chose
// different canonical than user" for /en/). The language switch opens the other home page, so nothing is lost.
function dropLang(html, l) {
  return html.split(/(<script[\s\S]*?<\/script>)/).map((part) => {
    if (part.startsWith('<script')) return part;
    const open = new RegExp(`<(a|span|button|div|p|h[1-6]|li|section)\\b[^>]*\\blang="${l}"[^>]*>`);
    let m;
    while ((m = open.exec(part))) {
      const tag = m[1], re = new RegExp(`<${tag}\\b[^>]*>|</${tag}>`, 'g');
      re.lastIndex = m.index + m[0].length;
      let depth = 1, t;
      while (depth && (t = re.exec(part))) depth += t[0][1] === '/' ? -1 : 1;
      if (depth) throw new Error(`dropLang: no closing </${tag}> for ${m[0]}`);
      part = part.slice(0, m.index) + part.slice(re.lastIndex);
    }
    return part;
  }).join('');
}
// The English home page: the same page, opening in English at its own address, so English searchers land on
// an English page. It always opens in English (data-fixed), whatever the reader chose before.
let homeEn = home
  .replace('<html lang="bn" data-lang="bn">', '<html lang="en" data-lang="en" data-fixed="en">')
  .replace(`<link rel="canonical" href="${SITE}/">`, `<link rel="canonical" href="${SITE}/en/">`)
  .replace(`<meta property="og:url" content="${SITE}/">`, `<meta property="og:url" content="${SITE}/en/">`)
  .replace('<button type="button" id="btn-bn" aria-pressed="true">', '<button type="button" id="btn-bn" aria-pressed="false">')
  .replace('<button type="button" id="btn-en" aria-pressed="false">', '<button type="button" id="btn-en" aria-pressed="true">')
  .replace(`<title>${esc(HOME_TITLE.bn)}</title>`, `<title>${esc(HOME_TITLE.en)}</title>`)
  .replace(`<meta name="description" content="${esc(HOME_DESC.bn)}">`, `<meta name="description" content="${esc(HOME_DESC.en)}">`)
  .replace(`<meta property="og:title" content="${esc(HOME_TITLE.bn)}">`, `<meta property="og:title" content="${esc(HOME_TITLE.en)}">`)
  .replace(`<meta property="og:description" content="${esc(HOME_DESC.bn)}">`, `<meta property="og:description" content="${esc(HOME_DESC.en)}">`)
  .replace('<head>', '<head>\n<!-- Written by tools/build.mjs from index.html: the English home page. Do not edit by hand. -->');
homeEn = dropLang(homeEn, 'bn');
if (!/data-fixed="en"/.test(homeEn) || !homeEn.includes(`${SITE}/en/"`)) throw new Error('English home page: index.html did not have the expected lines');
mkdirSync(join(ROOT, 'en'), { recursive: true });
writeFileSync(join(ROOT, 'en', 'index.html'), homeEn);

// sitemap.xml: the home page plus every chapter page that has words in it.
const today = new Date().toISOString().slice(0, 10);
const sm = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${['/', '/en/'].map((h) => `  <url><loc>${SITE}${h}</loc>${pages.length ? `<lastmod>${pages.map((p) => p.lastmod).sort().pop()}</lastmod>` : ''}<xhtml:link rel="alternate" hreflang="bn" href="${SITE}/"/><xhtml:link rel="alternate" hreflang="en" href="${SITE}/en/"/></url>`).join('\n')}
${pages.map((p) => `  <url><loc>${p.loc}</loc><lastmod>${p.lastmod}</lastmod>${p.alts.length > 1 ? p.alts.map(([x, h]) => `<xhtml:link rel="alternate" hreflang="${x}" href="${h}"/>`).join('') : ''}</url>`).join('\n')}
</urlset>
`;
writeFileSync(join(ROOT, 'sitemap.xml'), sm);
// llms.txt: a plain map of the site for AI systems (llmstxt.org), English first, then Bengali.
const liveIn = (l) => (c) => info[c.id].has[l];
const llmsList = (l) => chapters.filter((c) => !c.parent && liveIn(l)(c)).map((c) =>
  [`- [${c[l]}](${SITE + url(c.id, l)})${c[`desc_${l}`] ? `: ${c[`desc_${l}`].trim()}` : ''}`,
    ...kids(c.id).filter(liveIn(l)).map((k) => `  - [${partTitle(k, l)}](${SITE + url(k.id, l)})${k[`desc_${l}`] ? `: ${k[`desc_${l}`].trim()}` : ''}`)].join('\n')).join('\n');
writeFileSync(join(ROOT, 'llms.txt'), `# ${SITE_NAME.en} (${SITE_NAME.bn})

> ${SITE_DESC}

Author: ${SAME_AS.length ? `[${AUTHOR.en}](${SAME_AS[0]})` : AUTHOR.en}, ${CRED.en}, clinical hematologist in Kolkata. Co-author of the blood report and other hematopathology pages: ${COAUTHORS.mridha.sameAs ? `[${COAUTHORS.mridha.en}](${COAUTHORS.mridha.sameAs[0]})` : COAUTHORS.mridha.en}, ${COAUTHORS.mridha.cred.en}, pathologist. Every chapter exists in Bengali and in English, and each one ends with when to go to hospital and which questions to take to a doctor.

English home page: ${SITE}/en/ (Bengali home page: ${SITE}/)

## Chapters (English)
${llmsList('en')}

## অধ্যায় (বাংলা)
${llmsList('bn')}
`);
// search.json: what the search box on the home page searches (Dr. Roy, 2026-11-26). Every written page,
// with its title, its card line and its "In short" answer, in both languages. The home page downloads this
// one file from the site itself when the reader first taps the search box; nothing is sent anywhere.
const inShort = (txt) => txt.replace(/\r/g, '').split('\n').filter((x) => /^>/.test(x.trim())).map((x) => x.trim().replace(/^>\s?/, '')).join(' ').trim();
const search = chapters.filter((c) => info[c.id].has.bn || info[c.id].has.en).map((c) => {
  const e = { u: {}, t: {}, c: {}, s: {} };
  if (c.parent) e.p = {};
  for (const l of LANGS) {
    if (!info[c.id].has[l]) continue;
    e.u[l] = url(c.id, l);
    e.t[l] = c.parent ? partTitle(c, l) : c[l];
    if (c.parent) e.p[l] = short(byId[c.parent], l);
    e.c[l] = (c[`card_${l}`] || '').trim() || teaser(info[c.id].text[l]);
    e.s[l] = inShort(info[c.id].text[l]);
  }
  return e;
});
// Everything written on the site is searchable (Dr. Roy, 2026-12-18: "If someone writes something which is written
// anywhere in the entire website, that should be shown"). The text of each written page, in each language, as it
// is shown to the reader: the writing, the "In short" box, flip cards, figure captions and labels, questions and
// the titles in Sources (no links). The header, the footer and the back link repeat on every page and are left out.
const HTML_ENT = { nbsp: ' ', amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", hellip: '…', rsquo: '’', lsquo: '‘', rdquo: '”', ldquo: '“' };
const unEnt = (h) => h.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, e) => e[0] === '#' ? String.fromCodePoint(e[1].toLowerCase() === 'x' ? parseInt(e.slice(2), 16) : +e.slice(1)) : (HTML_ENT[e.toLowerCase()] ?? m));
function pageLines(html) {
  const out = [], seen = new Set();
  const t = html.replace(/<(script|style)\b[\s\S]*?<\/\1>/gi, ' ')
    .replace(/<\/(?:p|li|h[1-6]|div|section|article|aside|blockquote|figcaption|summary|details|tr|ul|ol|dt|dd|button|text|tspan|title|desc|span)>|<br\s*\/?>/gi, (m) => /^<\/span>/i.test(m) ? ' ' : '\n')
    .replace(/<(?:p|li|h[1-6]|div|button|text|tspan|figcaption|summary)\b[^>]*>/gi, '\n')
    .replace(/<[^>]+>/g, '');
  for (let x of unEnt(t).split('\n')) {
    x = x.replace(/\s+/g, ' ').trim();
    if (x.length < 3 || !/\p{L}/u.test(x)) continue;
    // a long paragraph is cut at sentence ends, so a result can show the sentence that has the word
    const parts = x.length > 360 ? x.split(/(?<=[.?!।])\s+/) : [x];
    for (const y of parts) if (y.length >= 3 && !seen.has(y)) { seen.add(y); out.push(y); }
  }
  return out;
}
// The home page: the hero and the About section, as one more entry, so the author and the line under the title can be found.
const homeSpans = (frag, l) => [...frag.matchAll(new RegExp(`<span lang="${l}">([\\s\\S]*?)</span>`, 'g'))].map((m) => m[1].replace(/<br\s*\/?>/gi, ' ')).join('\n');
const homeFrag = index.slice(index.indexOf('id="top"'), index.indexOf('<!-- The drawing')) + index.slice(index.indexOf('id="about"'), index.indexOf('<script>', index.indexOf('id="about"')));
search.push({ u: { bn: '/#about', en: '/en/#about' }, t: { bn: 'পরিচিতি', en: 'About' }, c: { bn: 'রক্তের রোগ, সহজ ভাষায়। লেখক ও পরিচিতি।', en: 'Blood diseases, in plain words. About the authors.' }, s: { bn: '', en: '' } });
const texts = [];
chapters.filter((c) => info[c.id].has.bn || info[c.id].has.en).forEach((c, i) => {
  for (const l of LANGS) { const h = ARTICLES[`${c.id}|${l}`]; if (h) {
    // The Sources block comes last. Its titles stay searchable, but are never shown as the sentence of a result: the 4th number is how many lines come before it.
    const k = h.indexOf('<section class="srcs"'), body = pageLines(k < 0 ? h : h.slice(0, k));
    texts.push([i, l, k < 0 ? body : body.concat(pageLines(h.slice(k)).filter((x) => !body.includes(x))), body.length]);
  } }
});
for (const l of LANGS) texts.push([search.length - 1, l, pageLines(homeSpans(homeFrag, l))]);
writeFileSync(join(ROOT, 'search.json'), JSON.stringify(search) + '\n');
// search-text.json: {v: 2, p: [[page number in search.json, language, [line, ...], number of lines before Sources (optional)], ...]}. The home page builds its
// word list from these lines in the browser (norm() there is the one that matters), and shows the line a word was found in.
writeFileSync(join(ROOT, 'search-text.json'), JSON.stringify({ v: 2, p: texts }) + '\n');
writeFileSync(join(ROOT, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`);

console.log(`built ${2 * chapters.filter((c) => info[c.id].has.bn || info[c.id].has.en).length} chapter pages, ${pages.length} in the sitemap (${today})`);
