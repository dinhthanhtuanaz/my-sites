#!/usr/bin/env node
/**
 * Cập nhật data/data.json + data/data.js từ DNSE Senses (Node 18+).
 *
 *   node scripts/fetch-data.mjs                 # cập nhật mọi mã đang có trong data.json
 *   node scripts/fetch-data.mjs --all           # 27 ngân hàng + 15 CTCK mặc định (xem dnse-core.js)
 *   node scripts/fetch-data.mjs TCB SSI         # chỉ cập nhật / thêm các mã chỉ định
 *   node scripts/fetch-data.mjs --from dnse-fresh-2027-02-15.json
 *        # gộp file tải từ trình duyệt (scripts/browser-fetch.js) thay vì gọi API
 *
 * Dữ liệu được GỘP theo nhãn kỳ: kỳ cũ giữ nguyên, kỳ mới thêm vào, kỳ trùng lấy số mới.
 */
import { readFile, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const require = createRequire(import.meta.url);
const DNSE = require('./dnse-core.js');
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const JSON_PATH = path.join(ROOT, 'data', 'data.json');
const JS_PATH = path.join(ROOT, 'data', 'data.js');

const args = process.argv.slice(2);
let fromFile = null, all = false;
const symbolsArg = [];
for (let i = 0; i < args.length; i++) {
  if (args[i] === '--from') fromFile = args[++i];
  else if (args[i] === '--all') all = true;
  else symbolsArg.push(args[i].toUpperCase());
}

const old = existsSync(JSON_PATH) ? JSON.parse(await readFile(JSON_PATH, 'utf8')) : null;

let pack;
if (fromFile) {
  pack = JSON.parse(await readFile(path.resolve(fromFile), 'utf8'));
  console.log(`Gộp từ ${fromFile}: ${Object.keys(pack.symbols).length} mã (lấy lúc ${pack.fetchedAt}).`);
} else {
  const symbols = symbolsArg.length ? symbolsArg
    : all || !old ? [...DNSE.DEFAULT_SYMBOLS.BANK, ...DNSE.DEFAULT_SYMBOLS.STOCK]
    : Object.keys(old.symbols);
  console.log(`Lấy ${symbols.length} mã từ DNSE (mỗi mã ~33 request, vui lòng đợi)...`);
  const api = DNSE.makeApi({
    delayMs: Number(process.env.DELAY_MS ?? 250),
    sensesBase: process.env.SENSES_BASE,
    chartBase: process.env.CHART_BASE,
    webBase: process.env.WEB_BASE,
  });
  pack = await DNSE.fetchMany(symbols, api, (m) => console.log('  ' + m));
}

const data = DNSE.buildData(old, pack);
await writeFile(JSON_PATH, JSON.stringify(data, null, 1));
await writeFile(JS_PATH, DNSE.toDataJs(data));

const g = data.meta.groups || {};
console.log(`\nĐã ghi data/data.json và data/data.js — ${Object.keys(data.symbols).length} mã ` +
  `(Ngân hàng: ${(g.BANK || []).length}, Chứng khoán: ${(g.STOCK || []).length}).`);
const latest = (c) => Object.values(data.symbols).map((s) => s.periods[c].at(-1)).filter(Boolean).sort((a, b) => DNSE.periodKey(a) - DNSE.periodKey(b)).at(-1);
console.log(`Kỳ quý mới nhất: ${latest('quy')} · Kỳ năm mới nhất: ${latest('nam')}`);
const lag = Object.values(data.symbols).filter((s) => s.periods.quy.at(-1) !== latest('quy')).map((s) => `${s.symbol} (${s.periods.quy.at(-1)})`);
if (lag.length) console.log(`Chưa có BCTC quý ${latest('quy')}: ${lag.join(', ')}`);
if (pack.failed && pack.failed.length) {
  console.log('Mã lỗi (chạy lại riêng các mã này): ' + pack.failed.join(' '));
  process.exitCode = 1;
}
