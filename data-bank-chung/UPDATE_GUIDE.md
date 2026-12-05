# HƯỚNG DẪN CẬP NHẬT DỮ LIỆU QUÝ MỚI — Project "Data Bank Chung"

> **Dành cho Claude:** người dùng paste file này để nhờ bạn cập nhật dữ liệu quý mới.
> Hãy đọc hết, rồi làm theo mục 4 (cách A, B hoặc C tuỳ tình huống). Trả lời bằng tiếng Việt, ngắn gọn.

## 1. Project là gì

Web tĩnh cá nhân (HTML + JS + Chart.js, không có backend) để xem và so sánh chỉ số tài chính của
**27 ngân hàng niêm yết** và **15 công ty chứng khoán có vốn chủ lớn nhất** trên thị trường Việt Nam.
Người dùng là lập trình viên (Windows 10, PowerShell, Node), nhà đầu tư giá trị.

Nguồn dữ liệu: **DNSE Senses** (trang `https://www.dnse.com.vn/senses/co-phieu-<MÃ>`), qua API nội bộ, không cần đăng nhập.

Dữ liệu lập lần đầu: 28/11/2026, quý mới nhất lúc đó là **Q3/2026**, năm mới nhất là **2025**.

## 2. Cấu trúc thư mục

```
index.html                 trang chính (mở trực tiếp bằng trình duyệt, không cần server)
assets/app.js              giao diện: Giới thiệu · Từng mã · So sánh 2 mã · So sánh nhiều mã
assets/style.css
assets/vendor/chart.umd.min.js
data/data.json             DỮ LIỆU GỐC (lịch sử tích luỹ)
data/data.js               bản sao data.json dạng `window.__DATA__ = {...}` (để mở qua file://)
scripts/dnse-core.js       lõi lấy + gộp dữ liệu (chạy được cả trong Node lẫn trình duyệt)
scripts/fetch-data.mjs     CLI Node: lấy từ API rồi gộp, hoặc gộp từ file (--from)
scripts/browser-runner.js  chạy lõi trên trình duyệt rồi tải file kết quả
UPDATE_GUIDE.md            file này
```

## 3. API DNSE đang dùng

Gốc: `https://api-bo.dnse.com.vn/senses-api/`. `cycleType` là `quy` hoặc `nam`. `cycleNumber` chỉ nhận **5 hoặc 10** (số khác trả lỗi 400).

| Endpoint | Nội dung |
|---|---|
| `business-result/index-group?symbol=X` | `groupType` (BANK / STOCK) và danh sách mã nhóm chỉ số |
| `business-result?symbol=X&code=<CODE>&cycleType=quy&cycleNumber=10` | chuỗi chỉ số % (ngân hàng: BUSINESS_RESULT, BUSINESS_COST, CREDIT_AND_MOBILIZATION, PROFIT_RATE, PROFITABLE_EFFICIENCY, BAD_DEBT, CASA_RATIO) |
| `financial-report/overall?symbol=X` | các mục BCTC (TOTAL_ASSETS, OWNERS_EQUITY…) và giá trị kỳ gần nhất |
| `financial-report/details?symbol=X&code=<TYPE>&cycleType=quy&cycleNumber=10` | chuỗi BCTC theo kỳ (đơn vị đồng → lưu thành tỷ đồng) |
| `v5/financial-info/financial-index?symbol=X` | chỉ số hiện tại: EPS, BVPS, ROE, NIM, NPL, CASA… |
| `statistic?symbol=X` | `klcplh` = khối lượng cổ phiếu lưu hành |
| `https://api.dnse.com.vn/chart-api/v2/ohlcs/stock?from=<unix>&to=<unix>&symbol=X&resolution=1D` | giá đóng cửa (`c`, nghìn đồng) |
| `<title>` của trang `www.dnse.com.vn/senses/co-phieu-X` | tên công ty và sàn: "CTG (HOSE) - Ngân hàng ... \| Senses DNSE" |

Mỗi chuỗi trả về dạng `{x:[kỳ...], type, unit, data:[{label, tooltip, type, y:[...], yAxisPosition}]}`.

## 4. Cách cập nhật

### Cách A — người dùng tự chạy (nhanh nhất, ưu tiên)
Trong thư mục project (PowerShell, Node 18+):
```powershell
node scripts/fetch-data.mjs          # cập nhật toàn bộ mã đang có (~42 mã, mất 8–12 phút)
node scripts/fetch-data.mjs TCB SSI  # chỉ một vài mã (thêm mã mới cũng dùng lệnh này)
```
Script lấy 10 kỳ mới nhất và **gộp theo nhãn kỳ** vào `data/data.json`: kỳ cũ giữ nguyên, kỳ mới thêm vào, kỳ trùng thì lấy số mới. Sau đó tự sinh lại `data/data.js`.

### Cách B — Claude in Chrome lấy hộ (khi người dùng nhờ bạn cào)
1. Mở (hoặc dùng) tab `https://www.dnse.com.vn/senses/co-phieu-CTG`.
2. Chạy **đoạn mã ở mục 7** bằng công cụ chạy JavaScript trên trang. Mặc định nó lấy đủ 42 mã và **tải về 1 file** `dnse-fresh-YYYY-MM-DD.json`
   (phải xin phép người dùng trước khi tải file). Mất khoảng 8–12 phút. Theo dõi tiến độ qua console `[DNSE]` hoặc biến `window.__DNSE_SUMMARY`.
   - Muốn chạy thử không tải file: đặt `window.DNSE_CONFIG = { download: false }` trước khi chạy.
   - Chỉ vài mã: `window.DNSE_CONFIG = { symbols: ['VCB','SSI'] }`.
3. Người dùng chép file đó vào thư mục project rồi chạy:
   ```powershell
   node scripts/fetch-data.mjs --from dnse-fresh-YYYY-MM-DD.json
   ```
   Lệnh này gộp vào `data/data.json` (giữ lịch sử) và sinh lại `data/data.js`.
4. Báo lại: quý mới nhất sau khi gộp, số mã lỗi (nếu có).

### Cách C — API đổi, script báo lỗi
Mở trang `co-phieu-CTG`, đọc network request có chữ `senses-api` để tìm endpoint/tham số mới, sửa `scripts/dnse-core.js`
(cả hàm `fetchSymbol` dùng chung cho Node và trình duyệt), rồi làm lại cách A hoặc B. Giữ nguyên định dạng `data.json` ở mục 5 để giao diện không phải sửa.

## 5. Định dạng `data/data.json`

```jsonc
{
  "meta": { "fetchedAt": "ISO", "source": "...", "reportUnit": "tỷ đồng", "priceUnit": "nghìn đồng",
            "groups": { "BANK": ["VCB", ...], "STOCK": ["TCX", ...] } },   // xếp theo vốn chủ giảm dần
  "symbols": {
    "CTG": {
      "symbol": "CTG", "name": "Ngân hàng TMCP Công Thương Việt Nam", "exchange": "HOSE",
      "price": 29.5, "priceDate": "2026-11-27",              // nghìn đồng
      "groupType": "BANK", "companyType": "Ngân hàng",
      "periods": { "quy": ["Q2/2024", ..., "Q3/2026"], "nam": ["2016", ..., "2025"] },  // tích luỹ dần
      "business": { "<CODE>": { "label", "unit": "%", "chart", "series": [{label,type,axis}],
                                "quy": [[...y theo periods.quy] /*mỗi series 1 mảng*/], "nam": [[...]] } },
      "report":   { "<TYPE>": { ...giống trên, "unit": "tỷ đồng" } },
      "overall":  [{ "type", "label", "value", "yearValue" }],   // tỷ đồng
      "snapshot": { "eps": {"value"}, "roe": {"value"}, ... },  // giá trị gốc từ DNSE (tỷ lệ dạng 0.xx)
      "statistic": { "klcplh": 7766944637 }
    }
  },
  "tooltips": { "<label>": "giải thích" }
}
```

## 6. Danh sách mã theo dõi

- **Ngân hàng (27):** VCB, CTG, BID, VPB, TCB, MBB, ACB, HDB, SHB, STB, TPB, VIB, MSB, LPB, SSB, OCB, NAB, EIB, NVB, ABB, BAB, VBB, VAB, KLB, PGB, BVB, SGB
- **Chứng khoán (15):** TCX, SSI, VPX, VIX, VCK, VND, VCI, HCM, SHS, MBS, ORS, BSI, DSE, FTS, ABW

Muốn đổi danh sách mặc định thì sửa `DEFAULT_SYMBOLS` trong `scripts/dnse-core.js`.
Xoá một mã khỏi web: xoá key của mã đó trong `data.json` rồi chạy `node scripts/fetch-data.mjs` để sinh lại `data.js`.

## 7. Đoạn mã chạy trên trình duyệt (dnse-core.js + browser-runner.js)

Chạy trên tab `https://www.dnse.com.vn/...` (DevTools Console hoặc công cụ chạy JavaScript của Claude in Chrome):

```js
/* dnse-core.js — lõi lấy & gộp dữ liệu DNSE Senses.
 * Chạy được ở 2 nơi:
 *   - Node 18+: được scripts/fetch-data.mjs nạp vào.
 *   - Trình duyệt (DevTools console hoặc Claude in Chrome) trên trang https://www.dnse.com.vn
 * Không phụ thuộc thư viện ngoài.
 */
(function (root) {
  'use strict';

  const SENSES = 'https://api-bo.dnse.com.vn/senses-api/';
  const CHART = 'https://api.dnse.com.vn/chart-api/v2/ohlcs/stock';
  const WEB = 'https://www.dnse.com.vn/senses/co-phieu-';
  const CYCLES = ['quy', 'nam'];
  const N = 10; // API chỉ nhận 5 hoặc 10 kỳ

  // Danh sách mã theo dõi mặc định (27 ngân hàng niêm yết + 15 CTCK vốn chủ lớn nhất, chốt 28/11/2026)
  const DEFAULT_SYMBOLS = {
    BANK: ['VCB', 'CTG', 'BID', 'VPB', 'TCB', 'MBB', 'ACB', 'HDB', 'SHB', 'STB', 'TPB', 'VIB', 'MSB', 'LPB', 'SSB',
      'OCB', 'NAB', 'EIB', 'NVB', 'ABB', 'BAB', 'VBB', 'VAB', 'KLB', 'PGB', 'BVB', 'SGB'],
    STOCK: ['TCX', 'SSI', 'VPX', 'VIX', 'VCK', 'VND', 'VCI', 'HCM', 'SHS', 'MBS', 'ORS', 'BSI', 'DSE', 'FTS', 'ABW'],
  };

  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const toTy = (v) => (v == null ? null : Math.round(v / 1e6) / 1e3); // đồng → tỷ đồng (chính xác 1 triệu)
  const round4 = (v) => (v == null ? null : Math.round(v * 1e4) / 1e4);
  const periodKey = (p) => {
    const m = /^Q(\d)\/(\d{4})$/.exec(p);
    return m ? +m[2] * 10 + +m[1] : +p * 10;
  };

  function makeApi(opts = {}) {
    const delay = opts.delayMs ?? 250;
    const f = opts.fetch || root.fetch.bind(root);
    async function get(url, asText, tries = 3) {
      for (let t = 1; ; t++) {
        try {
          await sleep(delay);
          const res = await f(url, { headers: { accept: asText ? 'text/html' : 'application/json' } });
          if (!res.ok) throw new Error('HTTP ' + res.status);
          return asText ? await res.text() : await res.json();
        } catch (e) {
          if (t >= tries) throw new Error(url + ' → ' + e.message);
          await sleep(800 * t);
        }
      }
    }
    return {
      senses: (p) => get((opts.sensesBase || SENSES) + p),
      chart: (q) => get((opts.chartBase || CHART) + q),
      page: (sym) => get((opts.webBase || WEB) + sym, true),
    };
  }

  // ---------- Lấy dữ liệu "mới" của 1 mã (chưa gộp lịch sử) ----------
  async function fetchSymbol(sym, api, tooltips) {
    const out = { symbol: sym, business: {}, report: {} };
    const take = (raw, conv, unitOverride) => {
      if (!raw || !Array.isArray(raw.x)) return null;
      for (const d of raw.data || []) if (d.tooltip) tooltips[d.label] = d.tooltip;
      return {
        x: raw.x, unit: unitOverride || raw.unit, chart: raw.type,
        series: (raw.data || []).map((d) => ({ label: d.label, type: d.type, axis: d.yAxisPosition })),
        ys: (raw.data || []).map((d) => d.y.map(conv)),
      };
    };
    const put = (sec, code, label, q, n) => {
      const ref = n || q;
      out[sec][code] = { label, unit: ref.unit, chart: ref.chart, series: ref.series, _q: q, _n: n };
    };

    const ig = await api.senses(`business-result/index-group?symbol=${sym}`);
    if (!ig || !ig.indexes) throw new Error('Không có dữ liệu cho ' + sym);
    out.groupType = ig.groupType;
    for (const g of ig.indexes) {
      const q = take(await api.senses(`business-result?symbol=${sym}&code=${g.code}&cycleType=quy&cycleNumber=${N}`), round4);
      const n = take(await api.senses(`business-result?symbol=${sym}&code=${g.code}&cycleType=nam&cycleNumber=${N}`), round4);
      if (q || n) put('business', g.code, g.label, q, n);
    }

    const ov = await api.senses(`financial-report/overall?symbol=${sym}`);
    out.overall = (ov.indexes || []).map((x) => ({ type: x.type, label: x.label, value: toTy(x.value), yearValue: toTy(x.yearValue) }));
    for (const g of ov.indexes || []) {
      const q = take(await api.senses(`financial-report/details?symbol=${sym}&code=${g.type}&cycleType=quy&cycleNumber=${N}`), toTy, 'tỷ đồng');
      const n = take(await api.senses(`financial-report/details?symbol=${sym}&code=${g.type}&cycleType=nam&cycleNumber=${N}`), toTy, 'tỷ đồng');
      if (q || n) put('report', g.type, g.label, q, n);
    }

    const fi = await api.senses(`v5/financial-info/financial-index?symbol=${sym}`);
    out.companyType = fi.companyType;
    out.snapshot = {};
    for (const [k, v] of Object.entries(fi.indexes || {})) {
      const { tooltip, ...rest } = v;
      if (Object.keys(rest).length) out.snapshot[k] = rest;
    }
    out.statistic = await api.senses(`statistic?symbol=${sym}`);

    // Tên & sàn: lấy từ <title> của trang Senses, dạng "CTG (HOSE) - Ngân hàng ... | Senses DNSE"
    try {
      const html = await api.page(sym);
      const t = (/<title>([^<]*)<\/title>/.exec(html) || [])[1] || '';
      const m = /^\S+ \(([^)]+)\) - (.*?) \| Senses/.exec(t.replace(/&amp;/g, '&'));
      if (m) { out.exchange = m[1]; out.name = m[2]; }
    } catch (e) { /* không bắt buộc */ }

    // Giá đóng cửa gần nhất (nghìn đồng)
    try {
      const to = Math.floor(Date.now() / 1000), from = to - 20 * 86400;
      const c = await api.chart(`?from=${from}&to=${to}&symbol=${sym}&resolution=1D`);
      if (c && c.c && c.c.length) {
        out.price = c.c[c.c.length - 1];
        out.priceDate = new Date(c.t[c.t.length - 1] * 1000).toISOString().slice(0, 10);
      }
    } catch (e) { /* không bắt buộc */ }
    return out;
  }

  // ---------- Gộp dữ liệu mới vào lịch sử cũ theo nhãn kỳ ----------
  function mergeSymbol(old, fresh) {
    const merged = {
      symbol: fresh.symbol,
      name: fresh.name || old?.name || fresh.symbol,
      exchange: fresh.exchange || old?.exchange || '',
      price: fresh.price ?? old?.price ?? null,
      priceDate: fresh.priceDate ?? old?.priceDate ?? null,
      business: {}, report: {},
      groupType: fresh.groupType,
      overall: fresh.overall,
      companyType: fresh.companyType,
      snapshot: fresh.snapshot,
      statistic: fresh.statistic,
      periods: {},
    };
    for (const c of CYCLES) {
      const set = new Set(old?.periods?.[c] || []);
      for (const sec of ['business', 'report']) {
        for (const b of Object.values(fresh[sec])) {
          const v = c === 'quy' ? b._q : b._n;
          if (v) v.x.forEach((p) => set.add(p));
        }
      }
      merged.periods[c] = [...set].sort((a, b) => periodKey(a) - periodKey(b));
    }
    for (const sec of ['business', 'report']) {
      const codes = new Set([...Object.keys(old?.[sec] || {}), ...Object.keys(fresh[sec])]);
      for (const code of codes) {
        const fb = fresh[sec][code], ob = old?.[sec]?.[code];
        const series = fb ? fb.series : ob.series;
        const block = { label: (fb || ob).label };
        for (const c of CYCLES) {
          const P = merged.periods[c];
          block[c] = series.map((s) => {
            const vals = new Map();
            if (ob) {
              const oi = ob.series.findIndex((x) => x.label === s.label);
              if (oi >= 0) (old.periods[c] || []).forEach((p, k) => vals.set(p, ob[c][oi][k]));
            }
            const fv = fb && (c === 'quy' ? fb._q : fb._n);
            if (fv) {
              const fi = fv.series.findIndex((x) => x.label === s.label);
              if (fi >= 0) fv.x.forEach((p, k) => vals.set(p, fv.ys[fi][k])); // số mới ghi đè số cũ
            }
            return P.map((p) => (vals.has(p) ? vals.get(p) : null));
          });
        }
        block.unit = (fb || ob).unit;
        block.chart = (fb || ob).chart;
        block.series = series;
        merged[sec][code] = block;
      }
    }
    return merged;
  }

  // ---------- Lấy nhiều mã ----------
  // Trả về gói "fresh" { fetchedAt, tooltips, symbols:{SYM: fresh} , failed:[] }
  async function fetchMany(symbols, api, log = () => {}) {
    const tooltips = {}, out = {}, failed = [];
    for (const sym of symbols) {
      try {
        out[sym] = await fetchSymbol(sym, api, tooltips);
        log(`ok ${sym}`);
      } catch (e) {
        failed.push(sym);
        log(`LỖI ${sym}: ${e.message}`);
      }
    }
    return { fetchedAt: new Date().toISOString(), tooltips, symbols: out, failed };
  }

  // Gộp gói fresh vào data cũ → data mới (đúng định dạng data.json)
  function buildData(oldData, freshPack) {
    const data = oldData && oldData.symbols ? JSON.parse(JSON.stringify(oldData)) : { meta: {}, symbols: {}, tooltips: {} };
    for (const [sym, fresh] of Object.entries(freshPack.symbols)) data.symbols[sym] = mergeSymbol(data.symbols[sym], fresh);
    data.tooltips = { ...(data.tooltips || {}), ...freshPack.tooltips };
    // nhóm ngành, sắp theo vốn chủ sở hữu kỳ gần nhất
    const groups = {};
    for (const s of Object.values(data.symbols)) (groups[s.groupType] ||= []).push(s.symbol);
    const eq = (sym) => (data.symbols[sym].overall || []).find((o) => o.type === 'OWNERS_EQUITY')?.value || 0;
    for (const g of Object.keys(groups)) groups[g].sort((a, b) => eq(b) - eq(a));
    data.meta = {
      ...data.meta,
      source: 'DNSE Senses (api-bo.dnse.com.vn/senses-api) · giá: api.dnse.com.vn/chart-api',
      fetchedAt: freshPack.fetchedAt,
      reportUnit: 'tỷ đồng',
      priceUnit: 'nghìn đồng',
      groups,
    };
    return data;
  }

  const toDataJs = (data) =>
    '// Tự sinh từ data.json — đừng sửa tay, chạy scripts/fetch-data.mjs\nwindow.__DATA__ = ' + JSON.stringify(data) + ';\n';

  const DNSE = { DEFAULT_SYMBOLS, makeApi, fetchSymbol, fetchMany, mergeSymbol, buildData, toDataJs, periodKey };
  if (typeof module !== 'undefined' && module.exports) module.exports = DNSE;
  else root.DNSE = DNSE;
})(typeof globalThis !== 'undefined' ? globalThis : this);

/* browser-runner.js — chạy SAU dnse-core.js, trên tab https://www.dnse.com.vn (DevTools console hoặc Claude in Chrome).
 * Cấu hình qua window.DNSE_CONFIG trước khi chạy (không bắt buộc):
 *   symbols : mảng mã, mặc định 27 ngân hàng + 15 CTCK
 *   mode    : 'fresh' (mặc định) → tải 1 file dnse-fresh-YYYY-MM-DD.json, rồi gộp bằng: node scripts/fetch-data.mjs --from <file>
 *             'full'            → tải luôn data.json + data.js hoàn chỉnh (KHÔNG có lịch sử cũ hơn 10 kỳ)
 *   download: false để chỉ chạy, không tải file (kết quả nằm ở window.__DNSE_PACK / window.__DNSE_DATA)
 */
(async () => {
  const cfg = Object.assign({ symbols: [...DNSE.DEFAULT_SYMBOLS.BANK, ...DNSE.DEFAULT_SYMBOLS.STOCK], mode: 'fresh', download: true }, window.DNSE_CONFIG || {});
  const api = DNSE.makeApi({ delayMs: 150 });
  const t0 = Date.now();
  const pack = await DNSE.fetchMany(cfg.symbols, api, (m) => console.log('[DNSE]', m));
  window.__DNSE_PACK = pack;
  const data = DNSE.buildData(null, pack);
  window.__DNSE_DATA = data;
  const save = (name, text, type) => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([text], { type }));
    a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
  };
  if (cfg.download) {
    if (cfg.mode === 'full') {
      save('data.json', JSON.stringify(data, null, 1), 'application/json');
      save('data.js', DNSE.toDataJs(data), 'text/javascript');
    } else {
      save(`dnse-fresh-${new Date().toISOString().slice(0, 10)}.json`, JSON.stringify(pack), 'application/json');
    }
  }
  const summary = `Xong ${Object.keys(pack.symbols).length}/${cfg.symbols.length} mã trong ${Math.round((Date.now() - t0) / 1000)}s. Lỗi: ${pack.failed.join(', ') || 'không'}`;
  console.log('[DNSE]', summary);
  window.__DNSE_SUMMARY = summary;
})();
```
