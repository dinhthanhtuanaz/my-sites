/* Data Bank Chung — Ngân hàng & Chứng khoán
 * Đọc window.__DATA__ (data/data.js) và hiển thị 4 màn:
 *   intro   : giới thiệu dữ liệu + danh sách mã theo nhóm ngành
 *   single  : xem 1 mã (thẻ chỉ số, chỉ số kinh doanh, báo cáo tài chính)
 *   compare : so sánh 2 mã (chênh lệch + % chênh lệch)
 *   multi   : so sánh nhiều mã cùng nhóm ngành
 */
(() => {
  'use strict';

  const DATA = window.__DATA__;
  const app = document.getElementById('app');
  if (!DATA || !DATA.symbols || !Object.keys(DATA.symbols).length) {
    app.innerHTML = '<div class="warn">Không đọc được dữ liệu. Kiểm tra file <code>data/data.js</code>.</div>';
    return;
  }
  const SYMS = DATA.symbols;
  const PB = (window.__PB__ && window.__PB__.symbols) || {};
  const PB_META = (window.__PB__ && window.__PB__.meta) || {};
  const TIPS = DATA.tooltips || {};
  const GROUP_NAME = { BANK: 'Ngân hàng', STOCK: 'Chứng khoán' };
  const GROUP_ORDER = ['BANK', 'STOCK'];
  const PALETTE = ['#0f5c4d', '#e8a33d', '#5b7db1', '#c4553b', '#8a6fb0', '#5aa6a0', '#9a8c76'];
  const MULTI_COLORS = ['#1f6feb', '#e8702a', '#1a7f4b', '#c0392b', '#8e44ad', '#0aa2c0', '#d4a017', '#6d4c41', '#e84393', '#2d3436', '#7cb342', '#5c6bc0'];
  const MAX_MULTI = 12;
  const COLOR_A = css('--a'), COLOR_B = css('--b');

  // Nhóm ngành → danh sách mã (ưu tiên thứ tự trong meta.groups = vốn chủ giảm dần)
  const GROUPS = {};
  if (DATA.meta && DATA.meta.groups) for (const [g, list] of Object.entries(DATA.meta.groups)) GROUPS[g] = list.filter((s) => SYMS[s]);
  for (const s of Object.values(SYMS)) {
    GROUPS[s.groupType] ||= [];
    if (!GROUPS[s.groupType].includes(s.symbol)) GROUPS[s.groupType].push(s.symbol);
  }
  const groupKeys = [...GROUP_ORDER.filter((g) => GROUPS[g]), ...Object.keys(GROUPS).filter((g) => !GROUP_ORDER.includes(g))];
  const allKeys = groupKeys.flatMap((g) => GROUPS[g]);

  // ---------- Định dạng ----------
  const nf = (d) => new Intl.NumberFormat('vi-VN', { minimumFractionDigits: d, maximumFractionDigits: d });
  const F0 = nf(0), F1 = nf(1), F2 = nf(2);
  const fmtNum = (v, unit) => {
    if (v == null || Number.isNaN(v)) return '–';
    if (unit === '%') return F2.format(v) + '%';
    return Math.abs(v) >= 100 ? F0.format(v) : F2.format(v);
  };
  const pct = (v) => (v == null || Number.isNaN(v) ? '–' : F2.format(v) + '%');
  const fmt2 = (v) => (v == null ? '–' : F2.format(v));
  const fmt0 = (v) => (v == null ? '–' : F0.format(v));
  const pctChange = (a, b) => (a == null || b == null || b === 0 ? null : ((a - b) / Math.abs(b)) * 100);
  const fmtPctChange = (v) => (v == null ? '–' : (v > 0 ? '+' : '') + F1.format(v) + '%');

  // ---------- Thẻ chỉ số ----------
  const sv = (s, k) => (s.snapshot && s.snapshot[k] ? s.snapshot[k].value : null);
  const ratio = (v) => (v == null ? null : v * 100);
  const ty = (v) => (v == null ? null : v / 1e9);
  const overallVal = (s, type) => ((s.overall || []).find((o) => o.type === type) || {}).value ?? null;
  const marketCap = (s) => (s.price && s.statistic && s.statistic.klcplh ? (s.price * 1000 * s.statistic.klcplh) / 1e9 : null);
  const SNAP = [
    { id: 'price', l: 'Giá (nghìn đ)', g: (s) => s.price, f: fmt2 },
    { id: 'pe', l: 'P/E', g: (s) => (s.price && sv(s, 'eps') > 0 ? (s.price * 1000) / sv(s, 'eps') : null), f: fmt2, better: 'low' },
    { id: 'pb', l: 'P/B (DNSE)', g: (s) => (s.price && sv(s, 'bookValue') > 0 ? (s.price * 1000) / sv(s, 'bookValue') : null), f: fmt2, better: 'low' },
    { id: 'cap', l: 'Vốn hoá (tỷ đ)', g: marketCap, f: fmt0 },
    { id: 'equity', l: 'Vốn chủ sở hữu (tỷ đ)', g: (s) => overallVal(s, 'OWNERS_EQUITY'), f: fmt0, better: 'high' },
    { id: 'assets', l: 'Tổng tài sản (tỷ đ)', g: (s) => overallVal(s, 'TOTAL_ASSETS'), f: fmt0 },
    { id: 'eps', l: 'EPS (đ)', g: (s) => sv(s, 'eps'), f: fmt0, better: 'high' },
    { id: 'bvps', l: 'BVPS (đ)', g: (s) => sv(s, 'bookValue'), f: fmt0, better: 'high' },
    { id: 'roe', l: 'ROE', g: (s) => ratio(sv(s, 'roe')), f: pct, better: 'high' },
    { id: 'roa', l: 'ROA', g: (s) => ratio(sv(s, 'roa')), f: pct, better: 'high' },
    { id: 'nim', l: 'NIM', g: (s) => ratio(sv(s, 'netInterestMargin')), f: pct, better: 'high', only: 'netInterestMargin' },
    { id: 'npl', l: 'Nợ xấu (NPL)', g: (s) => ratio(sv(s, 'nplRatio')), f: pct, better: 'low', only: 'nplRatio' },
    { id: 'llr', l: 'Bao phủ nợ xấu (LLR)', g: (s) => ratio(sv(s, 'llr')), f: pct, better: 'high', only: 'llr' },
    { id: 'casa', l: 'Tỷ lệ CASA', g: (s) => ratio(sv(s, 'casaRatio')), f: pct, better: 'high', only: 'casaRatio' },
    { id: 'ytd', l: 'Tăng trưởng tín dụng (YTD)', g: (s) => sv(s, 'ytd'), f: pct, better: 'high', only: 'ytd' },
    { id: 'accr', l: 'Lãi dự thu / Tổng TS', g: (s) => sv(s, 'accuredInterestTotalAssetRatio'), f: pct, better: 'low', only: 'accuredInterestTotalAssetRatio' },
    { id: 'margin', l: 'Tăng trưởng cho vay margin (YoY)', g: (s) => ratio(sv(s, 'marginLendingGrowth')), f: pct, better: 'high', only: 'marginLendingGrowth' },
    { id: 'prop', l: 'Tỷ trọng tự doanh', g: (s) => sv(s, 'proprietaryTradingRatio'), f: pct, only: 'proprietaryTradingRatio' },
    { id: 'de', l: 'Nợ / Vốn chủ (lần)', g: (s) => sv(s, 'debtEquityRatio'), f: fmt2, better: 'low', only: 'debtEquityRatio' },
    { id: 'pg', l: 'Tăng trưởng LN (so quý trước)', g: (s) => ratio(sv(s, 'profitGrowth')), f: pct, better: 'high' },
    { id: 'rev', l: 'Doanh thu 4 quý (tỷ đ)', g: (s) => ty(sv(s, 'revenue')), f: fmt0, better: 'high' },
    { id: 'profit', l: 'LNST CĐ mẹ 4 quý (tỷ đ)', g: (s) => ty(sv(s, 'profit')), f: fmt0, better: 'high' },
    { id: 'dy', l: 'Tỷ suất cổ tức', g: (s) => ratio(sv(s, 'dividendYield')), f: pct, better: 'high' },
    { id: 'div', l: 'Cổ tức tiền mặt/cp', g: (s) => sv(s, 'dividendRatio'), f: pct },
    { id: 'beta', l: 'Beta', g: (s) => sv(s, 'beta'), f: fmt2 },
    { id: 'ff', l: 'Free float', g: (s) => sv(s, 'freeFloatRatio'), f: (v) => v ?? '–' },
    { id: 'fh', l: 'NĐTNN đang nắm giữ', g: (s) => sv(s, 'foreignHoldingRatio'), f: pct },
    { id: 'room', l: 'Room khối ngoại còn lại', g: (s) => { const r = s.snapshot && s.snapshot.remainForeignRoom; return r && typeof r === 'object' ? r.ratio : null; }, f: pct },
  ];
  // Nhóm thẻ ở màn Từng mã: [tên, màu, id chỉ số]. Màu để phân loại, không phải tốt/xấu.
  const SNAP_GROUPS = [
    ['Giá và định giá', '31,111,235', ['price', 'pe', 'pb', 'cap']],
    ['Quy mô', '110,99,180', ['equity', 'assets', 'rev', 'profit', 'bvps']],
    ['Sinh lời và tăng trưởng', '26,127,75', ['eps', 'roe', 'roa', 'nim', 'pg', 'ytd', 'margin']],
    ['Rủi ro và cơ cấu', '208,100,30', ['npl', 'llr', 'accr', 'casa', 'prop', 'de', 'beta']],
    ['Cổ tức và sở hữu', '150,120,20', ['dy', 'div', 'ff', 'fh', 'room']],
  ];
  function snapHtml(s) {
    const defs = snapDefs([s]);
    return SNAP_GROUPS.map(([title, rgb, ids]) => `<div class="snap" style="--c:${rgb}"><h4>${title}</h4><div class="kpis">${
      defs.filter((d) => ids.includes(d.id)).map((d) => `<div class="kpi"><div class="k">${d.l}</div><div class="v">${d.f(d.g(s))}</div></div>`).join('')}</div></div>`).join('');
  }
  const snapDefs = (list) => SNAP.filter((d) => !d.only || list.some((s) => s.snapshot && s.snapshot[d.only] && s.snapshot[d.only].value != null));

  // ---------- Trạng thái (lưu trên URL) ----------
  const state = {
    mode: 'value', vg: 'ALL', vsort: 'percentile', pbStep: 'day', sym: allKeys[0], a: allKeys[0], b: allKeys[1] || allKeys[0],
    group: groupKeys[0], multi: (GROUPS[groupKeys[0]] || []).slice(0, 5),
    cycle: 'quy', count: 10, table: true,
  };
  (() => {
    const p = new URLSearchParams(location.hash.slice(1));
    if (['value', 'intro', 'single', 'compare', 'multi'].includes(p.get('mode'))) state.mode = p.get('mode');
    if (SYMS[p.get('s')]) state.sym = p.get('s');
    if (SYMS[p.get('a')]) state.a = p.get('a');
    if (SYMS[p.get('b')]) state.b = p.get('b');
    if (GROUPS[p.get('g')]) state.group = p.get('g');
    if (p.get('m')) { const m = p.get('m').split(',').filter((s) => SYMS[s]); if (m.length) state.multi = m.slice(0, MAX_MULTI); }
    if (p.get('c')) state.cycle = p.get('c') === 'nam' ? 'nam' : 'quy';
    if (p.get('n')) state.count = p.get('n') === '5' ? 5 : 10;
    if (['day', 'week', 'month', 'year'].includes(p.get('p'))) state.pbStep = p.get('p');
    if (p.get('t')) state.table = p.get('t') !== '0';
  })();
  function writeHash() {
    const p = new URLSearchParams({ mode: state.mode, s: state.sym, a: state.a, b: state.b, g: state.group, m: state.multi.join(','), c: state.cycle, n: state.count, t: state.table ? 1 : 0, p: state.pbStep });
    history.replaceState(null, '', '#' + p.toString());
  }

  // ---------- Kỳ ----------
  const periodKey = (p) => { const m = /^Q(\d)\/(\d{4})$/.exec(p); return m ? +m[2] * 10 + +m[1] : +p * 10; };
  const lastN = (arr, n) => arr.slice(Math.max(0, arr.length - n));
  function blockView(s, block) {
    const all = s.periods[state.cycle];
    const idx = lastN(all.map((_, i) => i), state.count);
    return { periods: idx.map((i) => all[i]), rows: block[state.cycle].map((y) => idx.map((i) => y[i])) };
  }
  // Ghép nhiều mã theo nhãn kỳ, lấy N kỳ gần nhất
  function alignSeries(list) { // list: [{s, block, i}]
    const set = new Set();
    list.forEach(({ s }) => s.periods[state.cycle].forEach((p) => set.add(p)));
    const periods = lastN([...set].sort((x, y) => periodKey(x) - periodKey(y)), state.count);
    const values = list.map(({ s, block, i }) => {
      const m = new Map(s.periods[state.cycle].map((p, k) => [p, block[state.cycle][i][k]]));
      return periods.map((p) => (m.has(p) ? m.get(p) : null));
    });
    return { periods, values };
  }

  // ---------- Điều khiển ----------
  const selSym = $('#sel-symbol'), selA = $('#sel-a'), selB = $('#sel-b');
  [selSym, selA, selB].forEach((sel) => {
    sel.innerHTML = groupKeys.map((g) => `<optgroup label="${GROUP_NAME[g] || g}">${GROUPS[g].map((k) => `<option value="${k}">${k} — ${esc(SYMS[k].name || '')}</option>`).join('')}</optgroup>`).join('');
  });
  $('#seg-group').innerHTML = groupKeys.map((g) => `<button data-v="${g}">${GROUP_NAME[g] || g}</button>`).join('');
  const modeLabels = { value: 'Định giá', single: 'Từng mã', compare: 'So sánh 2 mã', multi: 'So sánh nhiều mã', intro: 'Giới thiệu' };
  $('#drawer-modes').innerHTML = Object.entries(modeLabels).map(([k, l]) => `<button data-mode="${k}">${l}</button>`).join('');

  document.querySelectorAll('[data-mode]').forEach((b) => b.addEventListener('click', () => { setMode(b.dataset.mode); closeDrawer(); }));
  selSym.addEventListener('change', () => { state.sym = selSym.value; render(true); });
  selA.addEventListener('change', () => { state.a = selA.value; render(); });
  selB.addEventListener('change', () => { state.b = selB.value; render(); });
  $('#btn-swap').addEventListener('click', () => { [state.a, state.b] = [state.b, state.a]; render(); });
  segBind('#seg-cycle', (v) => (state.cycle = v));
  segBind('#seg-count', (v) => (state.count = +v));
  segBind('#seg-group', (v) => {
    if (state.group !== v) { state.group = v; state.multi = GROUPS[v].slice(0, 5); }
  });
  $('#chk-table').addEventListener('change', (e) => { state.table = e.target.checked; render(); });
  $('#btn-pick').addEventListener('click', () => { $('#picker').classList.toggle('hidden'); renderPicker(); });
  $('#btn-burger').addEventListener('click', () => document.body.classList.toggle('drawer-open'));
  $('#backdrop').addEventListener('click', closeDrawer);
  function closeDrawer() { document.body.classList.remove('drawer-open'); }
  function segBind(sel, set) {
    document.querySelector(sel).addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (!b) return;
      set(b.dataset.v); render();
    });
  }
  function setMode(m) { state.mode = m; $('#picker').classList.add('hidden'); render(true); }
  function goSingle(sym) { state.sym = sym; setMode('single'); }

  function renderPicker() {
    const pk = $('#picker');
    if (pk.classList.contains('hidden')) return;
    const list = GROUPS[state.group];
    pk.innerHTML = `<div class="tools">Chọn tối đa ${MAX_MULTI} mã ${GROUP_NAME[state.group] || ''}:
        <button data-q="5">Top 5</button><button data-q="10">Top 10</button><button data-q="all">Tất cả (tối đa ${MAX_MULTI})</button><button data-q="none">Bỏ chọn</button>
        <span>(xếp theo vốn chủ sở hữu)</span></div>
      <div class="chips">${list.map((k) => {
        const i = state.multi.indexOf(k);
        const on = i >= 0;
        return `<label class="chip ${on ? 'on' : ''}" style="${on ? `background:${MULTI_COLORS[i % MULTI_COLORS.length]}` : ''}"><input type="checkbox" value="${k}" ${on ? 'checked' : ''}>${k}</label>`;
      }).join('')}</div>`;
    pk.querySelectorAll('.tools button').forEach((b) => b.addEventListener('click', () => {
      const q = b.dataset.q;
      state.multi = q === 'none' ? [] : list.slice(0, q === 'all' ? MAX_MULTI : +q);
      render();
    }));
    pk.querySelectorAll('.chip input').forEach((inp) => inp.addEventListener('change', () => {
      const k = inp.value;
      if (inp.checked) { if (state.multi.length >= MAX_MULTI) { inp.checked = false; alertMax(); return; } state.multi.push(k); }
      else state.multi = state.multi.filter((x) => x !== k);
      state.multi.sort((x, y) => list.indexOf(x) - list.indexOf(y));
      render();
    }));
  }
  function alertMax() { const t = $('#picker .tools'); t.style.color = 'var(--bad)'; setTimeout(() => (t.style.color = ''), 1200); }

  function syncControls() {
    document.querySelectorAll('[data-mode]').forEach((b) => b.classList.toggle('active', b.dataset.mode === state.mode));
    const m = state.mode;
    $('#controls').classList.toggle('hidden', m === 'intro' || m === 'value');
    $('#ctl-single').classList.toggle('hidden', m !== 'single');
    $('#ctl-compare').classList.toggle('hidden', m !== 'compare');
    $('#ctl-multi').classList.toggle('hidden', m !== 'multi');
    if (m !== 'multi') $('#picker').classList.add('hidden');
    selSym.value = state.sym; selA.value = state.a; selB.value = state.b;
    segOn('#seg-cycle', state.cycle); segOn('#seg-count', String(state.count)); segOn('#seg-group', state.group);
    $('#chk-table').checked = state.table;
    $('#pick-count').textContent = state.multi.length;
    const meta = DATA.meta || {};
    $('#meta').innerHTML = `Lập dữ liệu: ${fmtDateTime(meta.fetchedAt)}<br>${allKeys.length} mã · nguồn DNSE Senses`;
    // chiều cao thanh điều khiển cho menu trái dính đúng chỗ
    requestAnimationFrame(() => {
      const h = $('#controls').classList.contains('hidden') ? 0 : $('#controls').offsetHeight;
      document.documentElement.style.setProperty('--ctl-h', h + 'px');
    });
  }
  function segOn(sel, v) { document.querySelectorAll(sel + ' button').forEach((b) => b.classList.toggle('on', b.dataset.v === v)); }

  // ---------- Biểu đồ ----------
  let charts = [];
  const destroyCharts = () => { charts.forEach((c) => c.destroy()); charts = []; };
  Chart.defaults.font.family = getComputedStyle(document.body).fontFamily;
  Chart.defaults.font.size = 11;
  Chart.defaults.color = '#6b7378';

  function blockChart(canvas, block, view) {
    const chartType = block.chart || 'line';
    const stacked = chartType.startsWith('stackedbar');
    const hasRight = block.series.some((s) => s.axis === 'right');
    const datasets = block.series.map((s, i) => {
      let type = s.type === 'bar' ? 'bar' : 'line';
      if (chartType === 'stackedbar-markupline' && i === 0) type = 'line'; // chỉ tiêu tổng vẽ dạng đường, tránh cộng dồn 2 lần
      const color = PALETTE[i % PALETTE.length];
      return {
        label: s.label, type, data: view.rows[i],
        backgroundColor: type === 'bar' ? color + 'cc' : color, borderColor: color,
        borderWidth: type === 'line' ? 2 : 0, pointRadius: type === 'line' ? 2.5 : 0,
        cubicInterpolationMode: 'monotone', spanGaps: true,
        yAxisID: s.axis === 'right' ? 'y1' : 'y',
        stack: type === 'bar' && stacked ? 'S' : 'L' + i, order: type === 'line' ? 0 : 1,
      };
    });
    const unit = block.unit;
    const scales = {
      x: { stacked, grid: { display: false } },
      y: { stacked, beginAtZero: stacked, ticks: { callback: (v) => shortNum(v, unit) }, grid: { color: '#eeece7' } },
    };
    if (hasRight) scales.y1 = { position: 'right', ticks: { callback: (v) => shortNum(v, unit) }, grid: { drawOnChartArea: false } };
    charts.push(new Chart(canvas, { type: 'bar', data: { labels: view.periods, datasets }, options: baseOptions(unit, scales) }));
  }

  function lineCompareChart(canvas, periods, series, unit, asBar) { // series: [{label, data, color}]
    charts.push(new Chart(canvas, {
      type: asBar ? 'bar' : 'line',
      data: {
        labels: periods,
        datasets: series.map((s) => ({
          label: s.label, data: s.data, backgroundColor: asBar ? s.color + 'cc' : s.color, borderColor: s.color,
          borderWidth: asBar ? 0 : 2, pointRadius: asBar ? 0 : 2.5, cubicInterpolationMode: 'monotone', spanGaps: true,
        })),
      },
      options: baseOptions(unit, { x: { grid: { display: false } }, y: { ticks: { callback: (v) => shortNum(v, unit) }, grid: { color: '#eeece7' } } }),
    }));
  }

  function baseOptions(unit, scales) {
    return {
      responsive: true, maintainAspectRatio: false, animation: false,
      interaction: { mode: 'index', intersect: false },
      plugins: {
        legend: { position: 'bottom', labels: { boxWidth: 10, boxHeight: 10 } },
        tooltip: { callbacks: { label: (c) => ` ${c.dataset.label}: ${fmtNum(c.parsed.y, unit)}${unit && unit !== '%' ? ' ' + unit : ''}` } },
      },
      scales,
    };
  }
  function shortNum(v, unit) {
    if (unit === '%') return v + '%';
    return Math.abs(v) >= 1e3 ? F0.format(v / 1e3) + 'k' : F0.format(v);
  }

  // ---------- Bảng ----------
  const cell = (v, unit, extra = '') => `<td class="${v != null && v < 0 ? 'neg' : ''} ${extra}">${fmtNum(v, unit)}</td>`;
  const pcell = (v) => `<td>${fmtPctChange(v)}</td>`; // trung tính: + / − chỉ là hướng, không phải tốt/xấu

  function blockTable(block, view) {
    const head = `<tr><th>Chỉ tiêu</th>${view.periods.map((p) => `<th>${p}</th>`).join('')}</tr>`;
    const body = block.series.map((s, i) => `<tr><td title="${esc(TIPS[s.label] || '')}"><span class="swatch" style="background:${PALETTE[i % PALETTE.length]}"></span>${esc(s.label)}</td>${view.rows[i].map((v) => cell(v, block.unit)).join('')}</tr>`).join('');
    let total = '';
    if (block.chart === 'stackedbar') {
      const sums = view.periods.map((_, j) => view.rows.reduce((a, r) => (r[j] == null ? a : a + r[j]), 0));
      total = `<tr class="total"><td>Tổng (${esc(block.label)})</td>${sums.map((v) => cell(v, block.unit)).join('')}</tr>`;
    }
    return `<div class="tbl-wrap"><table><thead>${head}</thead><tbody>${body}${total}</tbody></table></div>`;
  }

  // ---------- Menu trái ----------
  let spy = null;
  function buildNav(groups) { // groups: [[title, [[id, label, isSub]]]]
    $('#side-nav').innerHTML = groups.map(([g, items]) =>
      `<div class="grp">${esc(g)}</div>${items.map(([id, l, sub]) => `<a href="#" data-target="${id}" class="${sub ? 'sub' : ''}">${esc(l)}</a>`).join('')}`
    ).join('');
    const links = [...document.querySelectorAll('#side-nav a')];
    links.forEach((a) => a.addEventListener('click', (e) => {
      e.preventDefault();
      const el = document.getElementById(a.dataset.target);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      closeDrawer();
    }));
    if (spy) spy.disconnect();
    const targets = links.map((a) => document.getElementById(a.dataset.target)).filter(Boolean);
    const visible = new Map();
    spy = new IntersectionObserver((entries) => {
      entries.forEach((en) => visible.set(en.target.id, en.isIntersecting ? en.boundingClientRect.top : null));
      let best = null, bestTop = Infinity;
      for (const [id, top] of visible) if (top != null && top < bestTop) { best = id; bestTop = top; }
      if (best) links.forEach((a) => a.classList.toggle('active', a.dataset.target === best));
    }, { rootMargin: '-120px 0px -55% 0px' });
    targets.forEach((t) => spy.observe(t));
  }

  // ================= ĐỊNH GIÁ P/B =================
  const ZONES = { low: 'Vùng thấp', mid: 'Vùng giữa', high: 'Vùng cao' };
  const zoneOf = (p) => (p <= 0.2 ? 'low' : p >= 0.8 ? 'high' : 'mid');
  const shortHistory = (v) => v.coverage.sessions < 750; // dưới khoảng 3 năm giao dịch
  const signed = (v) => (v == null ? '–' : (v > 0 ? '+' : '') + F1.format(v) + '%');
  const pctl = (p) => F0.format(p * 100) + '%';
  const flags = (v) => (shortHistory(v) ? '<span class="flag" title="Lịch sử giá dưới 3 năm, so sánh kém tin cậy">Lịch sử ngắn</span>' : '') +
    (v.coverage.reliability !== 'on' ? '<span class="flag" title="Số tự tính và VNDirect lệch đáng kể ở một số giai đoạn">Cần đối chiếu</span>' : '');
  const badge = (p) => `<span class="zone ${zoneOf(p)}">${ZONES[zoneOf(p)]}</span>`;
  const meter = (p) => `<span class="meter" title="Cao hơn ${pctl(p)} số phiên trong lịch sử"><i class="${zoneOf(p)}" style="left:${(p * 100).toFixed(1)}%"></i></span>`;

  function valueRows() {
    return allKeys.filter((k) => PB[k]).map((k) => {
      const s = SYMS[k], v = PB[k], t = v.stats;
      return {
        k, s, v, group: s.groupType, pb: t.current, median: t.median, percentile: t.percentile,
        gap: (t.current / t.median - 1) * 100, roe: ratio(sv(s, 'roe')), npl: ratio(sv(s, 'nplRatio')),
        pe: SNAP.find((d) => d.id === 'pe').g(s),
      };
    });
  }
  const SORTS = {
    percentile: ['Vị trí P/B thấp nhất', (r) => r.percentile],
    gap: ['Thấp hơn trung vị nhiều nhất', (r) => r.gap],
    pb: ['P/B thấp nhất', (r) => r.pb],
    pe: ['P/E thấp nhất', (r) => r.pe ?? Infinity],
    roe: ['ROE cao nhất', (r) => -(r.roe ?? -Infinity)],
  };

  function stockCard(r) {
    return `<button class="stock" data-go="${r.k}">
      <span class="stock-top"><b>${r.k}</b>${badge(r.percentile)}</span>
      <span class="stock-pb">${fmt2(r.pb)}<small>P/B · trung vị ${fmt2(r.median)} (${signed(r.gap)})</small></span>
      ${meter(r.percentile)}
      <span class="stock-meta"><span>ROE <b>${pct(r.roe)}</b></span><span>P/E <b>${fmt2(r.pe)}</b></span>${r.group === 'BANK' ? `<span>NPL <b>${pct(r.npl)}</b></span>` : ''}</span>
      <span class="stock-flags">${flags(r.v)}</span>
    </button>`;
  }

  function renderValue() {
    const all = valueRows();
    if (!all.length) { app.innerHTML = '<div class="warn">Chưa có dữ liệu định giá. Chạy <code>node scripts/build-pb.mjs</code>.</div>'; buildNav([]); return; }
    const rows = all.filter((r) => state.vg === 'ALL' || r.group === state.vg).sort((x, y) => SORTS[state.vsort][1](x) - SORTS[state.vsort][1](y));
    const priority = (PB_META.priority || []).map((k) => all.find((r) => r.k === k)).filter(Boolean);
    const count = (z) => rows.filter((r) => zoneOf(r.percentile) === z).length;
    const asOf = all.map((r) => r.v.coverage.to).sort().at(-1);
    const seg = [['ALL', 'Tất cả'], ...groupKeys.map((g) => [g, GROUP_NAME[g] || g])];
    app.innerHTML = `
      <div class="page-head" id="sec-top"><h2>Định giá P/B so với lịch sử</h2>
        <p>P/B đến phiên ${fmtDate(asOf)}. ROE, P/E, NPL theo DNSE (lập ${fmtDate(DATA.meta.fetchedAt)}). Vị trí = tỷ lệ phiên trong lịch sử có P/B thấp hơn hiện tại.</p></div>
      <div class="zones">${['low', 'mid', 'high'].map((z) => `<div class="kpi ${z}"><div class="k">${ZONES[z]} ${{ low: '(≤ 20%)', mid: '(20–80%)', high: '(≥ 80%)' }[z]}</div><div class="v">${count(z)} <small>mã</small></div></div>`).join('')}</div>
      ${priority.length ? `<h3 class="section-title" id="sec-priority">Mã ưu tiên theo dõi</h3><div class="stocks">${priority.map(stockCard).join('')}</div>` : ''}
      <h3 class="section-title" id="sec-map">Bản đồ: ROE và vị trí P/B</h3>
      <div class="card"><div class="unit">Góc trên bên trái: ROE cao, P/B đang thấp so với chính nó. Bấm vào điểm để xem mã.</div><div class="chart map"><canvas id="v-map"></canvas></div></div>
      <h3 class="section-title" id="sec-list">Bảng sàng lọc · ${rows.length} mã</h3>
      <div class="filters"><div class="seg" id="v-group">${seg.map(([k, l]) => `<button data-v="${k}" class="${state.vg === k ? 'on' : ''}">${l}</button>`).join('')}</div>
        <label>Xếp theo <select id="v-sort">${Object.entries(SORTS).map(([k, [l]]) => `<option value="${k}" ${state.vsort === k ? 'selected' : ''}>${l}</option>`).join('')}</select></label></div>
      <div class="tbl-card screen-table"><div class="tbl-wrap"><table>
        <thead><tr><th>Mã</th><th class="left">Vùng</th><th>P/B</th><th>Trung vị</th><th>So trung vị</th><th class="left">Vị trí trong lịch sử</th><th>ROE</th><th>P/E</th><th>NPL</th><th class="left">Lưu ý dữ liệu</th></tr></thead>
        <tbody>${rows.map((r) => `<tr><td><a class="link" data-go="${r.k}">${r.k}</a></td><td class="left">${badge(r.percentile)}</td><td><b>${fmt2(r.pb)}</b></td><td>${fmt2(r.median)}</td><td>${signed(r.gap)}</td>
          <td class="left">${meter(r.percentile)} ${pctl(r.percentile)}</td><td>${pct(r.roe)}</td><td>${fmt2(r.pe)}</td><td>${r.group === 'BANK' ? pct(r.npl) : '–'}</td><td class="left">${flags(r.v)}</td></tr>`).join('')}</tbody></table></div></div>
      <div class="stocks screen-cards">${rows.map(stockCard).join('')}</div>
      <p class="note">P/B thấp chưa chắc là rẻ: có thể do nợ xấu tăng, ROE giảm hoặc pha loãng. Nên mở từng mã xem xu hướng ROE, nợ xấu, lợi nhuận trước khi quyết định. Đây không phải khuyến nghị đầu tư.</p>`;

    app.querySelectorAll('[data-go]').forEach((a) => a.addEventListener('click', () => goSingle(a.dataset.go)));
    $('#v-group').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) { state.vg = b.dataset.v; render(); } });
    $('#v-sort').addEventListener('change', (e) => { state.vsort = e.target.value; render(); });

    const points = rows.filter((r) => r.roe != null);
    const colors = { BANK: '#1f6feb', STOCK: '#e8702a' };
    charts.push(new Chart($('#v-map'), {
      type: 'scatter',
      data: { datasets: groupKeys.map((g) => ({ label: GROUP_NAME[g] || g, backgroundColor: colors[g], pointRadius: 5, pointHoverRadius: 7,
        data: points.filter((r) => r.group === g).map((r) => ({ x: r.percentile * 100, y: r.roe, k: r.k })) })) },
      options: {
        responsive: true, maintainAspectRatio: false, animation: false,
        onClick: (e, els, c) => { if (els.length) goSingle(c.data.datasets[els[0].datasetIndex].data[els[0].index].k); },
        plugins: { legend: { position: 'bottom' }, tooltip: { callbacks: { label: (c) => ` ${c.raw.k}: vị trí ${F0.format(c.raw.x)}%, ROE ${F1.format(c.raw.y)}%` } } },
        scales: { x: { min: -3, max: 103, title: { display: true, text: 'Vị trí P/B trong lịch sử (%)' } }, y: { title: { display: true, text: 'ROE (%)' } } },
      },
      plugins: [{ id: 'names', afterDatasetsDraw(c) {
        const x = c.ctx; x.save(); x.font = '600 10px sans-serif'; x.fillStyle = '#1d2327';
        c.data.datasets.forEach((d, i) => { if (c.isDatasetVisible(i)) c.getDatasetMeta(i).data.forEach((p, j) => x.fillText(d.data[j].k, p.x + 6, p.y - 4)); });
        x.restore();
      } }],
    }));
    buildNav([['Định giá', [['sec-top', 'Tổng quan'], ['sec-priority', 'Mã ưu tiên'], ['sec-map', 'Bản đồ ROE / P/B'], ['sec-list', 'Bảng sàng lọc']]]]);
  }

  function eventList(events) {
    if (!events.length) return '<span class="muted">Không ghi nhận</span>';
    const order = { market: 0, macro: 0, company: 1 };
    const li = [...events].sort((a, b) => order[a.type] - order[b.type]).map((e) => `<li><span class="muted">${fmtDate(e.date)}</span> ${/^https?:/.test(e.url || '') ? `<a href="${esc(e.url)}" target="_blank" rel="noopener">${esc(e.title)}</a>` : esc(e.title)}</li>`).join('');
    return `<details><summary>${events.length} sự kiện</summary><ul>${li}</ul></details>`;
  }
  const WARNINGS = { 'co buoc nhay P/B >25% trong 1 phien gan do': 'P/B nhảy trên 25% trong 1 phiên gần đó', 'VNDirect lech >20% so voi tu tinh': 'VNDirect lệch trên 20% so với tự tính' };
  const change = (from, to) => (from && to ? (to / from - 1) * 100 : null);
  function extremeList(title, list, rgb) {
    return `<div class="card"><h3>${title}</h3><div class="unit">Giá chưa điều chỉnh (đồng): thay đổi giá có thể lệch khi chia cổ tức, tăng vốn.</div>${list.map((e) => `<div class="extreme" style="background:rgba(${rgb},${(0.34 - (e.rank - 1) * 0.033).toFixed(3)})">
      <div class="ex-head"><span class="rank">${e.rank}</span><b>${fmtDate(e.date)}</b><span>P/B <b>${fmt2(e.pb)}</b></span><span>Giá ${fmt0(e.close)}</span></div>
      <div class="ex-body">P/B 3 tháng trước → sau: ${fmt2(e.before3m?.pb)} → ${fmt2(e.after3m?.pb)} · Giá 3 tháng sau: ${signed(change(e.close, e.after3m?.close))} · VN-Index 3 tháng sau: ${signed(change(e.vnindex?.at, e.vnindex?.after3m))}</div>
      ${(e.warnings || []).map((w) => `<span class="flag">${esc(WARNINGS[w] || w)}</span>`).join('')}${eventList(e.events || [])}</div>`).join('')}</div>`;
  }
  function valuationHtml(sym) {
    const v = PB[sym];
    if (!v) return '';
    const t = v.stats;
    const kpi = (k, val) => `<div class="kpi"><div class="k">${k}</div><div class="v">${val}</div></div>`;
    return `<h3 class="section-title" id="sec-pb">Định giá P/B so với lịch sử</h3>
      <div class="verdict">${badge(t.percentile)} <span>P/B <b>${fmt2(t.current)}</b> cao hơn <b>${pctl(t.percentile)}</b> số phiên từ ${fmtDate(v.coverage.from)}, ${signed((t.current / t.median - 1) * 100)} so với trung vị.</span> ${flags(v)}${meter(t.percentile)}</div>
      <div class="kpis">${kpi('P/B hiện tại (' + fmtDate(v.coverage.to) + ')', fmt2(t.current))}${kpi('Trung vị', fmt2(t.median))}${kpi('Giá nếu P/B về trung vị (đ)', fmt0(t.median * t.bvps) + ` <small>BVPS ${fmt0(t.bvps)}</small>`)}</div>
      <div class="card pb-card"><div class="seg" id="v-step">${Object.entries(STEPS).map(([k, [l]]) => `<button data-v="${k}" class="${state.pbStep === k ? 'on' : ''}">${l}</button>`).join('')}</div><div class="chart"><canvas id="v-hist"></canvas></div></div>
      <p class="note">Nguồn VNDirect. Tuần, tháng, năm lấy P/B của phiên cuối kỳ; trung vị luôn tính theo ngày. "Giá nếu P/B về trung vị" chỉ là phép nhân trung vị × BVPS, không phải giá mục tiêu. Sự kiện cùng thời điểm không chứng minh là nguyên nhân.</p>`;
  }
  function extremesHtml(sym) {
    const v = PB[sym];
    if (!v) return '';
    return `<h3 class="section-title" id="sec-extremes">Đỉnh và đáy P/B</h3>
      <div class="grid compact">${extremeList('Các đáy P/B', v.bottom, '26,127,75')}${extremeList('Các đỉnh P/B', v.top, '192,57,43')}</div>`;
  }
  // [nhãn nút, khoá gộp kỳ của 1 ngày yyyy-mm-dd, cách ghi ngày trên trục]
  const dmy = (d) => d.split('-').reverse().join('/');
  const STEPS = {
    day: ['Ngày', (d) => d, (d) => dmy(d).slice(3)],
    week: ['Tuần', (d) => Math.floor((Date.parse(d) / 864e5 + 3) / 7), (d) => dmy(d).slice(3)],
    month: ['Tháng', (d) => d.slice(0, 7), (d) => dmy(d).slice(3)],
    year: ['Năm', (d) => d.slice(0, 4), (d) => d.slice(0, 4)],
  };
  function valuationChart(sym) {
    const v = PB[sym];
    if (!v) return;
    const [, key, axisLabel] = STEPS[state.pbStep];
    const points = v.daily.filter((r, i) => i === v.daily.length - 1 || key(r[0]) !== key(v.daily[i + 1][0]));
    const labels = points.map((r) => r[0]);
    const line = (label, data, color, dash) => ({ label, data, borderColor: color, backgroundColor: color, borderWidth: dash ? 1.5 : 2, borderDash: dash || [], pointRadius: 0 });
    const flat = (n) => labels.map(() => n);
    const options = baseOptions('', { x: { grid: { display: false }, ticks: { maxTicksLimit: 8, maxRotation: 0, callback(i) { return axisLabel(this.getLabelForValue(i)); } } }, y: { grid: { color: '#eeece7' } } });
    options.plugins.tooltip.callbacks.title = (items) => 'Phiên ' + dmy(items[0].label);
    const chart = new Chart($('#v-hist'), { type: 'line', data: { labels, datasets: [
      { ...line('P/B', points.map((r) => r[1]), '#0f5c4d'), borderWidth: state.pbStep === 'day' ? 1.2 : 2, pointRadius: state.pbStep === 'year' ? 3 : 0 }, line('Trung vị', flat(v.stats.median), '#c4553b', [5, 4])] }, options });
    charts.push(chart);
    // đổi bước thời gian: chỉ vẽ lại biểu đồ này, giữ nguyên vị trí cuộn
    $('#v-step').onclick = (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      state.pbStep = b.dataset.v;
      segOn('#v-step', state.pbStep);
      writeHash();
      chart.destroy();
      charts = charts.filter((c) => c !== chart);
      valuationChart(sym);
    };
  }

  // ================= MÀN: GIỚI THIỆU =================
  function renderIntro() {
    const meta = DATA.meta || {};
    const any = SYMS[allKeys[0]];
    const priceDates = Object.values(SYMS).map((s) => s.priceDate).filter(Boolean).sort();
    let html = `
      <h2 class="section-title" id="sec-about">Giới thiệu</h2>
      <p class="intro-lead">Data Bank Chung là sổ chỉ số cá nhân theo dõi các cổ phiếu nhóm <b>Ngân hàng</b> và <b>Chứng khoán</b> trên thị trường Việt Nam.
      Dữ liệu lấy từ DNSE Senses, lưu tĩnh trong <code>data/data.json</code> và bổ sung dần mỗi quý.</p>
      <div class="info-grid">
        <div class="kpi"><div class="k">Thời gian lập dữ liệu</div><div class="v">${fmtDateTime(meta.fetchedAt)}</div></div>
        <div class="kpi"><div class="k">Giá cổ phiếu tính đến ngày</div><div class="v">${priceDates.length ? fmtDate(priceDates[priceDates.length - 1]) : '–'}</div></div>
        <div class="kpi"><div class="k">Kỳ quý (cũ nhất → mới nhất)</div><div class="v">${any.periods.quy[0]} → ${any.periods.quy.at(-1)}</div></div>
        <div class="kpi"><div class="k">Kỳ năm (cũ nhất → mới nhất)</div><div class="v">${any.periods.nam[0]} → ${any.periods.nam.at(-1)}</div></div>
        ${groupKeys.map((g) => `<div class="kpi"><div class="k">Nhóm ${GROUP_NAME[g] || g}</div><div class="v">${GROUPS[g].length} mã</div></div>`).join('')}
      </div>
      <p class="note">Đơn vị: số liệu báo cáo tài chính tính bằng <b>tỷ đồng</b>, giá tính bằng <b>nghìn đồng</b>. P/E, P/B, vốn hoá tính theo giá đóng cửa ngày ghi trên.
      ROE, ROA, NIM… là số 12 tháng gần nhất do DNSE tính. Nhóm "Kết quả kinh doanh" và "Chi phí kinh doanh" là % tăng trưởng so với cùng kỳ.</p>`;

    const nav = [['Giới thiệu', [['sec-about', 'Thông tin dữ liệu']]], ['Nhóm ngành', []]];
    for (const g of groupKeys) {
      const list = GROUPS[g].map((k) => SYMS[k]);
      const isBank = g === 'BANK';
      html += `<h2 class="section-title" id="grp-${g}">Nhóm ngành ${GROUP_NAME[g] || g} · ${list.length} mã</h2>
        <div class="tbl-card"><div class="tbl-wrap"><table>
          <thead><tr><th>Mã</th><th class="left">Tên công ty</th><th class="left">Sàn</th><th>Giá</th><th>Vốn hoá</th><th>Vốn chủ</th><th>Tổng tài sản</th><th>P/B</th><th>P/E</th><th>ROE</th>${isBank ? '<th>NPL</th><th>CASA</th>' : ''}</tr></thead>
          <tbody>${list.map((s, i) => `<tr>
            <td><span class="rank">${i + 1}</span><a class="link" data-go="${s.symbol}">${s.symbol}</a></td>
            <td class="left">${esc(s.name || '')}</td><td class="left">${esc(s.exchange || '')}</td>
            <td>${fmt2(s.price)}</td><td>${fmt0(marketCap(s))}</td><td>${fmt0(overallVal(s, 'OWNERS_EQUITY'))}</td><td>${fmt0(overallVal(s, 'TOTAL_ASSETS'))}</td>
            <td>${fmt2(SNAP.find((d) => d.id === 'pb').g(s))}</td><td>${fmt2(SNAP.find((d) => d.id === 'pe').g(s))}</td>
            <td>${pct(ratio(sv(s, 'roe')))}</td>${isBank ? `<td>${pct(ratio(sv(s, 'nplRatio')))}</td><td>${pct(ratio(sv(s, 'casaRatio')))}</td>` : ''}
          </tr>`).join('')}</tbody>
        </table></div></div>
        <p class="note">Xếp theo vốn chủ sở hữu kỳ gần nhất. Bấm vào mã để xem chi tiết. Vốn hoá, vốn chủ, tổng tài sản: tỷ đồng.</p>`;
      nav[1][1].push([`grp-${g}`, `${GROUP_NAME[g] || g} (${list.length})`]);
    }
    html += `<h2 class="section-title" id="sec-update">Cập nhật dữ liệu</h2>
      <p class="note">Mỗi quý chạy <code>node scripts/fetch-data.mjs</code> trong thư mục project (Node 18+). Script lấy 10 kỳ mới nhất và gộp với dữ liệu cũ, kỳ cũ không mất.
      Xem chi tiết trong <code>UPDATE_GUIDE.md</code>.</p>`;
    nav.push(['Khác', [['sec-update', 'Cập nhật dữ liệu']]]);
    app.innerHTML = html;
    app.querySelectorAll('[data-go]').forEach((a) => a.addEventListener('click', () => goSingle(a.dataset.go)));
    buildNav(nav);
  }

  // ================= MÀN: TỪNG MÃ =================
  function renderSingle() {
    const s = SYMS[state.sym];
    const cyc = state.cycle === 'quy' ? 'Quý' : 'Năm';
    const gridCls = state.table && state.count === 10 ? 'grid wide' : 'grid';
    let html = `
      <div class="hero" id="sec-overview">
        <h2>${s.symbol}</h2>
        <span class="name">${esc(s.name || '')} · ${esc(s.exchange || '')} · ${esc(GROUP_NAME[s.groupType] || s.companyType || '')}</span>
        <span class="price">Giá ${s.priceDate ? fmtDate(s.priceDate) : ''}: <b>${fmt2(s.price)}</b></span>
      </div>
      ${valuationHtml(s.symbol)}
      <h3 class="section-title" id="sec-now">Chỉ số hiện tại</h3>
      ${snapHtml(s)}
      <p class="note">P/E, P/B, vốn hoá tính theo giá đóng cửa. ROE, ROA, NIM… là số 12 tháng gần nhất (DNSE).</p>`;

    html += `<h3 class="section-title" id="sec-business">Chỉ số kinh doanh · ${cyc} · ${state.count} kỳ</h3><div class="${gridCls}">`;
    for (const [code, b] of Object.entries(s.business)) html += cardHtml('b', code, b);
    html += `</div><h3 class="section-title" id="sec-report">Báo cáo tài chính · ${cyc} · ${state.count} kỳ (tỷ đồng)</h3>`;
    if (s.overall) html += `<div class="kpis">${s.overall.map((o) => `<div class="kpi"><div class="k">${esc(o.label)} · quý gần nhất / năm gần nhất</div><div class="v">${fmtNum(o.value)} <small>/ ${fmtNum(o.yearValue)}</small></div></div>`).join('')}</div>`;
    html += `<div class="${gridCls}" style="margin-top:14px">`;
    for (const [code, b] of Object.entries(s.report)) html += cardHtml('r', code, b);
    html += `</div>`;
    html += extremesHtml(s.symbol);
    app.innerHTML = html;
    valuationChart(s.symbol);

    for (const [prefix, blocks] of [['b', s.business], ['r', s.report]]) {
      for (const [code, block] of Object.entries(blocks)) {
        const view = blockView(s, block);
        blockChart(document.getElementById(`cv-${prefix}-${code}`), block, view);
        if (state.table) document.getElementById(`tb-${prefix}-${code}`).innerHTML = blockTable(block, view);
      }
    }
    buildNav([
      [s.symbol, [...(PB[s.symbol] ? [['sec-pb', 'Định giá P/B']] : []), ['sec-now', 'Chỉ số hiện tại']]],
      ['Chỉ số kinh doanh', Object.entries(s.business).map(([c, b]) => [`card-b-${c}`, b.label])],
      ['Báo cáo tài chính', Object.entries(s.report).map(([c, b]) => [`card-r-${c}`, b.label])],
      ...(PB[s.symbol] ? [['Lịch sử P/B', [['sec-extremes', 'Đỉnh và đáy']]]] : []),
    ]);
  }
  const cardHtml = (prefix, code, block) => `<div class="card" id="card-${prefix}-${code}">
      <h3>${esc(block.label)}</h3><div class="unit">Đơn vị: ${esc(block.unit || '')}</div>
      <div class="chart"><canvas id="cv-${prefix}-${code}"></canvas></div><div id="tb-${prefix}-${code}"></div></div>`;

  // Duyệt các chỉ tiêu chung của nhiều mã: [{sec, code, block(label/unit), serLabel, refs:[{s,block,i}]}]
  function commonSeries(list) {
    const out = [];
    for (const sec of ['business', 'report']) {
      for (const [code, b0] of Object.entries(list[0][sec])) {
        if (!list.every((s) => s[sec][code])) continue;
        b0.series.forEach((ser) => {
          const refs = list.map((s) => ({ s, block: s[sec][code], i: s[sec][code].series.findIndex((x) => x.label === ser.label) }));
          if (refs.some((r) => r.i < 0)) return;
          out.push({ sec, code, groupLabel: b0.label, unit: b0.unit, label: ser.label, refs });
        });
      }
    }
    return out;
  }

  // ================= MÀN: SO SÁNH 2 MÃ =================
  function renderCompare() {
    const A = SYMS[state.a], B = SYMS[state.b];
    const na = A.symbol, nb = B.symbol;
    const cyc = state.cycle === 'quy' ? 'Quý' : 'Năm';
    let html = '';
    if (na === nb) html += `<div class="warn">Đang chọn cùng một mã. Hãy chọn 2 mã khác nhau.</div>`;
    if (A.groupType !== B.groupType) html += `<div class="warn">${na} (${GROUP_NAME[A.groupType]}) và ${nb} (${GROUP_NAME[B.groupType]}) khác nhóm ngành, chỉ so sánh được các chỉ tiêu trùng tên.</div>`;

    const rows = snapDefs([A, B]).map((d) => {
      const va = d.g(A), vb = d.g(B);
      let wa = '', wb = '';
      if (d.better && typeof va === 'number' && typeof vb === 'number' && va !== vb) ((d.better === 'high') === (va > vb) ? (wa = 'win') : (wb = 'win'));
      const num = typeof va === 'number' && typeof vb === 'number';
      return `<tr><td>${d.l}</td><td class="${wa}">${d.f(va)}</td><td class="${wb}">${d.f(vb)}</td><td>${num ? d.f(va - vb) : '–'}</td>${num ? pcell(pctChange(va, vb)) : '<td>–</td>'}</tr>`;
    }).join('');
    html += `<h3 class="section-title" id="sec-snap">${na} và ${nb} · chỉ số hiện tại</h3>
      <div class="tbl-card"><div class="tbl-wrap"><table>
        <thead><tr><th>Chỉ số</th><th style="color:${COLOR_A}">${na}</th><th style="color:${COLOR_B}">${nb}</th><th>Chênh lệch (${na} − ${nb})</th><th>% chênh lệch (${na} so với ${nb})</th></tr></thead>
        <tbody>${rows}</tbody></table></div></div>
      <p class="note">▲ = tốt hơn theo chiều thông thường (ROE cao tốt hơn, NPL/P/E thấp tốt hơn). % chênh lệch = (${na} − ${nb}) / |${nb}|. Với chỉ tiêu dạng %, chênh lệch tính bằng điểm %.</p>`;

    const items = commonSeries([A, B]);
    const nav = [['Tổng quan', [['sec-snap', 'Chỉ số hiện tại']]]];
    let lastSec = null, lastCode = null;
    items.forEach((it, k) => {
      if (it.sec !== lastSec) {
        if (lastSec) html += '</div>';
        const title = it.sec === 'business' ? 'Chỉ số kinh doanh' : 'Báo cáo tài chính (tỷ đồng)';
        html += `<h3 class="section-title" id="sec-${it.sec}">${title} · ${cyc} · ${state.count} kỳ</h3>`;
        nav.push([it.sec === 'business' ? 'Chỉ số kinh doanh' : 'Báo cáo tài chính', []]);
        lastSec = it.sec; lastCode = null;
        html += '<div>';
      }
      if (it.code !== lastCode) {
        if (lastCode) html += '</div>';
        html += `<h4 class="sub-title" id="grp-${it.sec}-${it.code}">${esc(it.groupLabel)}</h4><div class="grid compact">`;
        nav[nav.length - 1][1].push([`grp-${it.sec}-${it.code}`, it.groupLabel]);
        lastCode = it.code;
      }
      html += `<div class="card"><h3>${esc(it.label)}</h3><div class="unit">${esc(it.unit || '')}${TIPS[it.label] ? ' · ' + esc(TIPS[it.label]) : ''}</div>
        <div class="chart"><canvas id="cc-${k}"></canvas></div><div id="ct-${k}"></div></div>`;
    });
    if (lastCode) html += '</div>';
    if (lastSec) html += '</div>';
    app.innerHTML = html;

    items.forEach((it, k) => {
      const { periods, values: [va, vb] } = alignSeries(it.refs);
      lineCompareChart(document.getElementById(`cc-${k}`), periods, [{ label: na, data: va, color: COLOR_A }, { label: nb, data: vb, color: COLOR_B }], it.unit, it.sec === 'report');
      if (state.table) document.getElementById(`ct-${k}`).innerHTML = pairTable(periods, va, vb, it.unit, na, nb);
    });
    buildNav(nav);
  }
  function pairTable(periods, va, vb, unit, na, nb) {
    const rows = periods.map((p, k) => {
      const d = va[k] != null && vb[k] != null ? va[k] - vb[k] : null;
      return `<tr><td>${p}</td>${cell(va[k], unit)}${cell(vb[k], unit)}${cell(d, unit)}${pcell(pctChange(va[k], vb[k]))}</tr>`;
    }).reverse().join('');
    return `<div class="tbl-wrap"><table>
      <thead><tr><th>Kỳ</th><th style="color:${COLOR_A}">${na}</th><th style="color:${COLOR_B}">${nb}</th><th>${na} − ${nb}${unit === '%' ? ' (điểm %)' : ''}</th><th>% chênh lệch</th></tr></thead>
      <tbody>${rows}</tbody></table></div>`;
  }

  // ================= MÀN: SO SÁNH NHIỀU MÃ =================
  function renderMulti() {
    const list = state.multi.map((k) => SYMS[k]).filter(Boolean);
    const cyc = state.cycle === 'quy' ? 'Quý' : 'Năm';
    if (list.length < 2) {
      app.innerHTML = `<div class="warn">Chọn ít nhất 2 mã để so sánh: bấm nút <b>Chọn mã</b> ở thanh phía trên.</div>`;
      buildNav([]);
      return;
    }
    const color = (k) => MULTI_COLORS[state.multi.indexOf(k) % MULTI_COLORS.length];
    const head = list.map((s) => `<th style="color:${color(s.symbol)}">${s.symbol}</th>`).join('');
    const rows = snapDefs(list).map((d) => {
      const vals = list.map((s) => d.g(s));
      const nums = vals.filter((v) => typeof v === 'number');
      let best = null, worst = null;
      if (d.better && nums.length > 1) {
        best = d.better === 'high' ? Math.max(...nums) : Math.min(...nums);
        worst = d.better === 'high' ? Math.min(...nums) : Math.max(...nums);
      }
      return `<tr><td>${d.l}</td>${vals.map((v) => `<td class="${v === best ? 'win' : v === worst ? 'lose' : ''}">${d.f(v)}</td>`).join('')}</tr>`;
    }).join('');
    let html = `<h3 class="section-title" id="sec-snap">So sánh ${list.length} mã ${GROUP_NAME[state.group] || ''} · chỉ số hiện tại</h3>
      <div class="tbl-card"><div class="tbl-wrap"><table><thead><tr><th>Chỉ số</th>${head}</tr></thead><tbody>${rows}</tbody></table></div></div>
      <p class="note">Xanh ▲ = tốt nhất, đỏ = kém nhất trong nhóm đang chọn (theo chiều thông thường của từng chỉ số).</p>`;

    const items = commonSeries(list);
    const nav = [['Tổng quan', [['sec-snap', 'Chỉ số hiện tại']]]];
    let lastSec = null, lastCode = null;
    items.forEach((it, k) => {
      if (it.sec !== lastSec) {
        if (lastSec) html += '</div></div>';
        const title = it.sec === 'business' ? 'Chỉ số kinh doanh' : 'Báo cáo tài chính (tỷ đồng)';
        html += `<h3 class="section-title" id="sec-${it.sec}">${title} · ${cyc} · ${state.count} kỳ</h3><div>`;
        nav.push([it.sec === 'business' ? 'Chỉ số kinh doanh' : 'Báo cáo tài chính', []]);
        lastSec = it.sec; lastCode = null;
      }
      if (it.code !== lastCode) {
        if (lastCode) html += '</div>';
        html += `<h4 class="sub-title" id="grp-${it.sec}-${it.code}">${esc(it.groupLabel)}</h4><div class="grid ${state.table ? 'wide' : ''}">`;
        nav[nav.length - 1][1].push([`grp-${it.sec}-${it.code}`, it.groupLabel]);
        lastCode = it.code;
      }
      html += `<div class="card"><h3>${esc(it.label)}</h3><div class="unit">${esc(it.unit || '')}${TIPS[it.label] ? ' · ' + esc(TIPS[it.label]) : ''}</div>
        <div class="chart"><canvas id="mc-${k}"></canvas></div><div id="mt-${k}"></div></div>`;
    });
    if (lastSec) html += '</div></div>';
    app.innerHTML = html;

    items.forEach((it, k) => {
      const { periods, values } = alignSeries(it.refs);
      lineCompareChart(document.getElementById(`mc-${k}`), periods, list.map((s, j) => ({ label: s.symbol, data: values[j], color: color(s.symbol) })), it.unit, false);
      if (state.table) document.getElementById(`mt-${k}`).innerHTML = multiTable(periods, list, values, it.unit, color);
    });
    buildNav(nav);
  }
  function multiTable(periods, list, values, unit, color) {
    const order = list.map((s, j) => ({ s, v: values[j] })).sort((x, y) => (y.v.at(-1) ?? -Infinity) - (x.v.at(-1) ?? -Infinity));
    return `<div class="tbl-wrap"><table>
      <thead><tr><th>Mã (xếp theo kỳ mới nhất)</th>${periods.map((p) => `<th>${p}</th>`).join('')}</tr></thead>
      <tbody>${order.map(({ s, v }, i) => `<tr><td><span class="rank">${i + 1}</span><span class="swatch" style="background:${color(s.symbol)}"></span>${s.symbol}</td>${v.map((x) => cell(x, unit)).join('')}</tr>`).join('')}</tbody>
    </table></div>`;
  }

  // ---------- Render chính ----------
  function render(scrollTop) {
    syncControls();
    renderPicker();
    writeHash();
    destroyCharts();
    ({ value: renderValue, intro: renderIntro, single: renderSingle, compare: renderCompare, multi: renderMulti }[state.mode] || renderValue)();
    if (scrollTop) window.scrollTo({ top: 0 });
  }

  // ---------- Tiện ích ----------
  function $(s) { return document.querySelector(s); }
  function esc(s) { return String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
  function css(v) { return getComputedStyle(document.documentElement).getPropertyValue(v).trim(); }
  function fmtDate(s) { if (!s) return '–'; const d = new Date(s); return Number.isNaN(+d) ? s : d.toLocaleDateString('vi-VN'); }
  function fmtDateTime(s) { if (!s) return '–'; const d = new Date(s); return Number.isNaN(+d) ? s : d.toLocaleString('vi-VN', { hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit', year: 'numeric' }); }

  window.addEventListener('resize', () => syncControls());
  render();
})();
