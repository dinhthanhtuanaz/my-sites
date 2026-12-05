// Rút gọn file P/B lịch sử (data/pb_ngan_hang_chung_khoan_*.json) thành data/pb.js để index.html nạp.
// Dùng: node scripts/build-pb.mjs [file.json]   (bỏ trống = file ngày mới nhất trong data/)
// Giữ đủ chuỗi P/B theo ngày; giao diện tự gộp theo tuần/tháng/năm.
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';

const dir = fileURLToPath(new URL('../data/', import.meta.url));
const file = process.argv[2] || join(dir, readdirSync(dir).filter((f) => /^pb_.*\.json$/.test(f)).sort().at(-1));
const raw = JSON.parse(readFileSync(file, 'utf8').replace(/^\uFEFF/, ''));

const symbols = {};
for (const [k, s] of Object.entries(raw.symbols)) {
  symbols[k] = {
    coverage: { from: s.coverage.from, to: s.coverage.to, sessions: s.coverage.sessions, reliability: s.coverage.reliability },
    stats: s.stats, top: s.top, bottom: s.bottom,
    daily: s.daily.map((r) => [r[0], r[3]]),
  };
}
const out = { meta: { createdAt: raw.meta.createdAt, priority: raw.meta.priority, notes: raw.meta.notes }, symbols };
writeFileSync(join(dir, 'pb.js'), '// Tự sinh bởi scripts/build-pb.mjs — đừng sửa tay\nwindow.__PB__ = ' + JSON.stringify(out) + ';\n');
console.log(`data/pb.js: ${Object.keys(symbols).length} mã từ ${file}`);
