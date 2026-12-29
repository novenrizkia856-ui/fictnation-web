// Verifies that every translatable key in index.html has an English string
// and that no English string is orphaned. Run: node tools/check-i18n.mjs
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const pages = ['../index.html', '../game/index.html', '../devdiary/index.html', '../devdiary/2026-12-29/index.html', '../devdiary/2026-12-28/index.html', '../devdiary/2026-12-25/index.html', '../devdiary/2026-12-23/index.html', '../devdiary/2026-12-22/index.html', '../devdiary/2026-12-21/index.html', '../devdiary/2026-12-20/index.html', '../devdiary/2026-12-19/index.html'];
const html = pages.map((p) => readFileSync(new URL(p, import.meta.url), 'utf8')).join('\n');
const src = readFileSync(new URL('../js/i18n.js', import.meta.url), 'utf8');
const ctx = { window: {} };
vm.runInNewContext(src, ctx);
const en = ctx.window.FN_EN;

const used = new Set();
for (const m of html.matchAll(/data-i(?:-alt|-label)?="([^"]+)"/g)) used.add(m[1]);
for (const m of html.matchAll(/data-meta="([^"]+)"/g)) { used.add(m[1] + '.title'); used.add(m[1] + '.desc'); }
used.add('meta.title');
used.add('meta.desc');

const have = new Set(Object.keys(en).filter((k) => k !== 'chains'));
const missing = [...used].filter((k) => !have.has(k));
const orphan = [...have].filter((k) => !used.has(k));

const chains = Object.keys(en.chains || {});
const wanted = [...html.matchAll(/data-chain="([^"]+)"/g)].map((m) => m[1]);
const chainMissing = wanted.filter((k) => !chains.includes(k));

console.log(`keys in page: ${used.size}, english strings: ${have.size}`);
if (missing.length) console.log('MISSING english:', missing);
if (orphan.length) console.log('UNUSED english:', orphan);
if (chainMissing.length) console.log('MISSING chains:', chainMissing);
process.exit(missing.length || orphan.length || chainMissing.length ? 1 : 0);
