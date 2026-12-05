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
