(function () {
  "use strict";

  /* ---------- tiện ích ---------- */
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const cssVar = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
  const NA = '<span class="na">—</span>';
  const isNum = v => typeof v === "number" && isFinite(v);
  const fmt = n => n.toLocaleString("vi-VN", { maximumFractionDigits: 3 });
  const numLike = v => typeof v === "number" || (typeof v === "string" && v.length <= 14 && /^[≈+−-]*\s*[\d.,]+$/.test(v));
  const show = (v, unit) => (v === null || v === undefined || v === "") ? NA
    : `${typeof v === "number" ? fmt(v) : v}${unit && numLike(v) ? `<span class="u">${unit}</span>` : ""}`;
  const term = (key, text) => GLOSSARY[key]
    ? `<button type="button" class="term" data-t="${key}">${text || GLOSSARY[key][0]}</button>` : (text || key);
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* bỏ qua */ } }
  };

  /* ---------- dữ liệu MẪU cho biểu đồ (chỉ để dựng khung) ---------- */
  function rng(seed) {
    let a = seed >>> 0;
    return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  }
  const SHAPES = {
    up: [0.06, 0.06, 0.05], upslow: [0.02, 0.025, 0.02], side: [0.01, -0.01, 0.01],
    updown: [0.09, 0.07, -0.10], downup: [-0.10, -0.06, 0.09],
    sidedownup: [0.0, -0.08, 0.08], sideup: [0.005, -0.005, 0.02]
  };
  const N = 12;
  function sampleSeries(shape, start, seed) {
    const r = rng(seed), sl = SHAPES[shape], out = [start];
    for (let i = 1; i < N; i++) {
      const s = sl[Math.min(sl.length - 1, Math.floor((i - 1) / ((N - 1) / sl.length)))];
      out.push(+(out[i - 1] * (1 + s + (r() - 0.5) * 0.04)).toFixed(1));
    }
    return out;
  }
  let _all = null;
  function allSamples() {
    if (_all) return _all;
    let lvl = 100; _all = [];
    PERIODS.forEach((p, i) => { const s = sampleSeries(p.shape, lvl, i + 3); lvl = s[N - 1]; _all.push(s); });
    return _all;
  }
  const rand = seed => { const r = rng(seed); return () => r(); };

  /* ---------- biểu đồ ---------- */
  let charts = [];
  function killCharts() { charts.forEach(c => c.destroy()); charts = []; }
  function themeChart() {
    Chart.defaults.color = cssVar("--muted");
    Chart.defaults.borderColor = cssVar("--border");
    Chart.defaults.font.family = 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';
    Chart.defaults.font.size = 11;
  }
  function chart(id, cfg) {
    const c = document.getElementById(id);
    if (!c) return;
    cfg.options = Object.assign({ responsive: true, maintainAspectRatio: false, animation: { duration: 350 } }, cfg.options);
    charts.push(new Chart(c, cfg));
  }
  const trendColor = c => ({ up: cssVar("--up"), down: cssVar("--down"), side: cssVar("--side"), mix: cssVar("--accent") }[c]);

  const bandsPlugin = {
    id: "bands",
    beforeDatasetsDraw(ch) {
      const { ctx, chartArea: a, scales: { x } } = ch;
      ctx.save();
      PERIODS.forEach((p, i) => {
        const x0 = x.getPixelForValue(i * N);
        const x1 = i < PERIODS.length - 1 ? x.getPixelForValue((i + 1) * N) : a.right;
        if (i % 2 === 0) { ctx.globalAlpha = 0.07; ctx.fillStyle = cssVar("--accent"); ctx.fillRect(x0, a.top, x1 - x0, a.bottom - a.top); }
        ctx.globalAlpha = 1; ctx.fillStyle = trendColor(p.cls); ctx.fillRect(x0, a.top, x1 - x0, 3);
      });
      ctx.restore();
    }
  };

  const lineOpts = (extra = {}) => Object.assign({
    plugins: { legend: { display: false }, tooltip: { enabled: true } },
    scales: { x: { grid: { display: false } }, y: { grid: { color: cssVar("--border") } } }
  }, extra);

  /* ---------- thành phần giao diện ---------- */
  const filled = v => v !== null && v !== undefined && v !== "";
  const rows = (list, data, p, blk) => {
    const n = list.filter(m => filled(data[m.k])).length;
    const warn = n / list.length < 0.5
      ? `<p class="low-data">⚠ Số liệu đang quá ít (${n}/${list.length} chỉ số)</p>` : "";
    const tr = m => {
      const lab = m.term ? term(m.term, m.label) : m.label, v = data[m.k];
      const tg = p && p.tags && p.tags[blk + "." + m.k] && filled(v) ? `<span class="tag">${p.tags[blk + "." + m.k]}</span>` : "";
      return typeof v === "string" && v.length > 24
        ? `<tr class="long"><td colspan="2"><span class="k">${lab}</span><span class="v">${v}${tg}</span></td></tr>`
        : `<tr><td>${lab}</td><td>${show(v, m.unit)}${tg}</td></tr>`;
    };
    return `${warn}<table class="kv"><tbody>${list.map(tr).join("")}</tbody></table>`;
  };

  /* Nhãn mốc đầu/cuối giai đoạn, có ghi rõ năm */
  function edges(p) {
    const ys = p.years.match(/\d{4}/g) || [];
    const first = ys[0] || "", last = ys[ys.length - 1] || "";
    const start = "Đầu " + first;
    const end = p.id === "p13" ? "24/11/2026" : /đầu\s+\d{4}$/i.test(p.years) ? "Đầu " + last : "Cuối " + last;
    return { start, end, startShort: "Đầu " + first, endShort: end };
  }

  const card = (title, body, cls = "", dot = true) =>
    `<article class="card ${cls}"><h3>${dot ? '<span class="dot"></span>' : ""}${title}</h3>${body}</article>`;

  const chartCard = (id, title, insight, { cls = "", h = "", src = "Nguồn: chưa tra.", real = false } = {}) =>
    `<article class="card ${cls}${real ? " real" : ""}"><h3>${title}</h3><div class="chart ${h}"><canvas id="${id}"></canvas></div>
     <p class="src">${DRAFT_MODE && !real ? "Dữ liệu mẫu, chưa phải số liệu thật. " : ""}${src}</p>
     <p class="insight ${insight ? "" : "empty"}">${insight || "Nhận định: điền sau khi có dữ liệu."}</p></article>`;

  const lessons = p => p.lessons.length
    ? `<ul class="lessons">${p.lessons.map(l => `<li>${l}</li>`).join("")}</ul>`
    : `<p class="empty-line">Chưa có. Điền sau khi tra dữ liệu.</p>`;

  function verdict(x, long) {
    const k = x.correct === true ? "ok" : x.correct === false ? "bad" : "mid";
    const t = x.verdictText || (k === "ok" ? "Đúng" : k === "bad" ? "Sai" : "Một phần");
    return `<span class="verdict ${k}">${long ? "Dự báo: " : ""}${t}</span>`;
  }

  /* Tâm lý + dự báo: mỗi điểm ngoặt có "trước 3–4 tháng" và "sau 3–4 tháng" */
  function sentimentHtml(p) {
    const s = p.sentiment ? `<p><b>Tâm lý nhà đầu tư:</b> ${p.sentiment}</p>` : `<p class="empty-line">Tâm lý nhà đầu tư lúc đó: chưa có.</p>`;
    const f = (p.forecasts || []).map(x => `
      <div class="fc">
        <div class="fc-h"><b>${x.type === "peak" ? "Điểm ngoặt: đỉnh" : "Điểm ngoặt: đáy"} (${x.turn})</b>
          ${verdict(x, true)}</div>
        <div class="fc-b"><span class="lbl">Trước 3–4 tháng (${x.before.when})</span>
          <p>${x.before.text}</p><small>Nguồn: ${x.before.source}</small></div>
        <div class="fc-b"><span class="lbl">Sau 3–4 tháng (${x.after.when}): thực tế</span>
          <p>${x.after.text}</p><small>Nguồn: ${x.after.source}</small></div>
      </div>`).join("");
    return s + (f || `<p class="empty-line">Dự báo của CTCK 3–4 tháng trước điểm ngoặt và thực tế sau 3–4 tháng: chưa có.</p>`);
  }

  /* ---------- header ---------- */
  function renderHero() {
    $("#asOf").textContent = AS_OF;
    $("#heroStats").innerHTML = [
      [PERIODS.length, "giai đoạn"], ["2000 → 2026", "26 năm"], [AS_OF, "mốc cập nhật"]
    ].map(([b, s]) => `<div class="stat"><b>${b}</b><span>${s}</span></div>`).join("");
    const bn = $("#draftBanner");
    if (DRAFT_MODE) {
      bn.hidden = false;
      bn.innerHTML = "<b>Đang điền dữ liệu.</b> Giai đoạn 2023–2026 đã có số liệu kèm nguồn (lấy từ bản tóm tắt kết quả tìm kiếm, chưa đối chiếu HOSE). Dấu — là chưa có. Biểu đồ vẫn là dữ liệu <b>mẫu</b> (chữ MẪU mờ). Ghi chú “chưa kiểm chứng” là ghi nhớ ban đầu.";
    }
  }

  function renderTimeline() {
    const sumTile = `<button type="button" class="tl sumtile" data-go="tong-hop">
        <span class="no">Tổng quan</span>
        <span class="yrs">📊 Tổng hợp</span>
        <span class="nm">26 năm: đỉnh, đáy, vĩ mô, tâm lý</span>
        <span class="row"><span>100 → ${fmt(1697.14)}</span><span class="arrow mix">↗↘</span></span>
      </button>`;
    $("#timeline").innerHTML = sumTile + PERIODS.map((p, i) => `
      <button type="button" class="tl ${p.cls}" data-go="${p.id}">
        <span class="no">Giai đoạn ${i + 1}</span>
        <span class="yrs">${p.years}</span>
        <span class="nm">${p.name}</span>
        <span class="row"><span>${isNum(p.vnFrom) && isNum(p.vnTo) ? fmt(p.vnFrom) + " → " + fmt(p.vnTo) : "— → —"}</span><span class="arrow ${p.cls}">${p.arrow}</span></span>
      </button>`).join("");
  }

  function renderTabs() {
    $("#tabBar").innerHTML = `<button type="button" class="tab sum" role="tab" data-go="tong-hop">📊 Tổng hợp</button>`
      + PERIODS.map((p, i) =>
      `<button type="button" class="tab" role="tab" data-go="${p.id}">${i + 1}. ${p.years.split(" ")[0]}</button>`).join("");
  }

  /* ---------- tab giai đoạn ---------- */
  function monthCount(p) {
    const m = s => { const x = /^(\d{1,2})\/(\d{4})$/.exec(s || ""); return x ? +x[2] * 12 + +x[1] : null; };
    const a = m(p.from), b = m(p.to);
    return a && b ? b - a + 1 : null; /* tính cả tháng đầu và tháng cuối */
  }
  const pct = p => isNum(p.vnFrom) && isNum(p.vnTo) ? ((p.vnTo / p.vnFrom - 1) * 100).toFixed(0) + "%" : null;

  function renderPeriod(p, idx) {
    const s = allSamples()[idx], pre = `c${idx}`, r = rand(idx + 50);
    const focus = ["p10", "p11", "p12", "p13"].includes(p.id);
    const m = monthCount(p);
    $("#panel").innerHTML = `
      <div class="p-head">
        <h2><span class="arrow ${p.cls}">${p.arrow}</span>${idx + 1}. ${p.name} <small class="na">· ${p.years}</small></h2>
        <div class="p-meta">
          ${p.partial ? `<span class="chip partial">Chưa hết năm: số liệu lũy kế đến ${AS_OF}</span>` : ""}
          <span class="chip">${p.from && p.to ? p.from + " → " + p.to : "--/---- → --/----"}</span>
          <span class="chip">VN-Index ${isNum(p.vnFrom) ? fmt(p.vnFrom) : "—"} → ${isNum(p.vnTo) ? fmt(p.vnTo) : "—"}</span>
          <span class="chip">${pct(p) || "—"}${m ? " · " + m + " tháng" : ""}</span>
        </div>
      </div>
      <div class="grid ${DRAFT_MODE ? "draft" : ""}">
        ${chartCard(pre + "a", "Diễn biến VN-Index", "", { cls: "span2", h: "tall" })}
        ${card("Mã/nhóm chi phối chỉ số", (p.dominant ? `<p>${p.dominant}</p>` : `<p class="empty-line">Chưa tra dữ liệu.</p>`) +
          (p.dominant ? "" : `<div class="hint-box"><i>Ghi nhớ ban đầu, chưa kiểm chứng:</i> ${p.dominantHint}</div>`))}
        ${card("Vĩ mô", rows(BLOCKS.macro, p.macro, p, "macro"))}
        ${card("Dòng tiền & định giá", rows(BLOCKS.flow, p.flow, p, "flow"))}
        ${card("Độ phân hóa", rows(BLOCKS.spread, p.spread, p, "spread"))}
        ${Object.keys(p.focus).length ? card("Điểm nhấn: nhóm Vingroup", rows(BLOCKS.focus, p.focus, p, "focus"), "focus", false) : ""}
        ${chartCard(pre + "b", "Định giá P/B: Ngân hàng so với Chứng khoán", "", { h: "short" })}
        ${chartCard(pre + "c", "Dòng tiền theo nhóm nhà đầu tư", "", { h: "short" })}
        ${card("Ngân hàng", rows(BLOCKS.bank, p.bank, p, "bank"), "bank")}
        ${card("Chứng khoán", rows(BLOCKS.stock, p.stock, p, "stock"), "stock")}
        ${card("Tâm lý & dự báo của CTCK", sentimentHtml(p), "span2")}
        ${card("Bài học", lessons(p), "span2")}
        ${p.notes.length ? card("Ghi chú dữ liệu", `<ul class="lessons">${p.notes.map(n => `<li>${n}</li>`).join("")}</ul>`, "span2", false) : ""}
        ${p.sources.length ? card("Nguồn", `<ul class="lessons src-list">${p.sources.map(x => `<li><a href="${x.u}" target="_blank" rel="noopener">${x.t}</a></li>`).join("")}</ul>`, "", false) : ""}
      </div>`;

    const E = edges(p);
    const labels = s.map((_, i) => i === 0 ? E.start : i === N - 1 ? E.end : "");
    chart(pre + "a", {
      type: "line",
      data: { labels, datasets: [{ data: s, borderColor: trendColor(p.cls), backgroundColor: trendColor(p.cls) + "22", fill: true, tension: .3, pointRadius: 0, borderWidth: 2.5 }] },
      options: lineOpts({ scales: { x: { grid: { display: false }, ticks: { autoSkip: false, maxRotation: 0 } }, y: { grid: { color: cssVar("--border") } } } })
    });
    const bb = [1, 1, 1].map(() => +(1 + r() * 2.5).toFixed(2)), ss = [1, 1, 1].map(() => +(1 + r() * 2.5).toFixed(2));
    chart(pre + "b", {
      type: "bar",
      data: { labels: [E.start, "Đỉnh/đáy " + p.years.split(" ")[0], E.end], datasets: [
        { label: "Ngân hàng", data: bb, backgroundColor: cssVar("--bank"), borderRadius: 5 },
        { label: "Chứng khoán", data: ss, backgroundColor: cssVar("--stock"), borderRadius: 5 }] },
      options: { plugins: { legend: { position: "bottom" } }, scales: { x: { grid: { display: false } } } }
    });
    chart(pre + "c", {
      type: "bar",
      data: { labels: ["Cá nhân", "Tổ chức trong nước", "Khối ngoại"], datasets: [{
        data: [0, 1, 2].map(() => +((r() - 0.5) * 20).toFixed(1)),
        backgroundColor: ctx => (ctx.raw >= 0 ? cssVar("--up") : cssVar("--down")), borderRadius: 5 }] },
      options: { plugins: { legend: { display: false } }, scales: { x: { grid: { display: false } } } }
    });
  }

  /* ---------- tab Tổng hợp ---------- */
  function gauge(g) {
    const ok = isNum(g.lo) && isNum(g.hi) && isNum(g.now) && g.hi > g.lo;
    const left = ok ? Math.max(0, Math.min(100, (g.now - g.lo) / (g.hi - g.lo) * 100)) : 50;
    const at = x => x ? " (" + x + ")" : "";
    return `<div class="gauge"><div class="top"><span>${term(g.term, g.label)}</span><b>${isNum(g.now) ? fmt(g.now) : "—"}</b></div>
      <div class="rail">${ok ? `<i class="pin" style="display:block;left:calc(${left}% - 2px)"></i>` : ""}</div>
      <div class="ends"><span>Thấp nhất: ${isNum(g.lo) ? fmt(g.lo) + at(g.loAt) : "—"}</span><span>Cao nhất: ${isNum(g.hi) ? fmt(g.hi) + at(g.hiAt) : "—"}</span></div>${g.note ? `<p class="src">${g.note}</p>` : ""}</div>`;
  }

  function renderSummary() {
    /* tô màu mốc cao nhất / thấp nhất của từng cột */
    const nums = s => {
      if (typeof s === "number") return [s];
      if (typeof s !== "string") return [];
      return (s.replace(/\([^)]*\)/g, " ").match(/\d[\d.]*(?:,\d+)?/g) || [])
        .map(x => /^\d{1,3}(\.\d{3})+$/.test(x) ? +x.replace(/\./g, "") : +x.replace(",", ".")).filter(isFinite);
    };
    const ext = fn => {
      const v = PERIODS.map(p => nums(fn(p)));
      const all = [].concat(...v);
      return all.length ? { mx: Math.max(...all), mn: Math.min(...all), v } : null;
    };
    const chg = p => isNum(p.vnFrom) && isNum(p.vnTo) ? (p.vnTo / p.vnFrom - 1) * 100 : null;
    const chgs = PERIODS.map(chg).filter(isNum), cMax = Math.max(...chgs), cMin = Math.min(...chgs);
    const cols = [p => p.flow.pe, p => p.flow.pb, p => p.flow.gtgd, p => p.flow.margin].map(ext);
    const cell = (i, ci) => {
      const e = cols[ci], v = e && e.v[i];
      if (!v || !v.length) return "";
      const hi = Math.max(...v) === e.mx, lo = Math.min(...v) === e.mn;
      if (hi && lo) return ' class="ext-hi ext-lo" title="Chứa cả cao nhất và thấp nhất"';
      return hi ? ' class="ext-hi" title="Cao nhất cột"' : lo ? ' class="ext-lo" title="Thấp nhất cột"' : "";
    };
    const th = PERIODS.map((p, i) => {
      const c = chg(p);
      const cc = c === cMax ? ' class="ext-up" title="Tăng mạnh nhất"' : c === cMin ? ' class="ext-down" title="Giảm sâu nhất"' : "";
      return `<tr>
      <td>${i + 1}. ${p.years}</td><td>${p.name}</td>
      <td>${p.from && p.to ? p.from + " → " + p.to : "—"}</td>
      <td>${isNum(p.vnFrom) && isNum(p.vnTo) ? fmt(p.vnFrom) + " → " + fmt(p.vnTo) : "—"}</td>
      <td${cc}>${pct(p) || "—"}</td><td>${monthCount(p) ?? "—"}</td>
      <td${cell(i, 0)}>${show(p.flow.pe)}</td><td${cell(i, 1)}>${show(p.flow.pb)}</td><td${cell(i, 2)}>${show(p.flow.gtgd)}</td><td${cell(i, 3)}>${show(p.flow.margin)}</td>
      <td>${show(p.spread.spreadLevel)}</td></tr>`;
    }).join("");

    const all = [];
    PERIODS.forEach(p => (p.forecasts || []).forEach(x => all.push(x)));
    const fc = all.length
      ? `<div class="table-scroll"><table class="cmp fc-table"><thead><tr><th>Điểm ngoặt</th><th>Loại</th><th>Dự báo trước 3–4 tháng</th><th>Thực tế sau 3–4 tháng</th><th>Kết quả</th></tr></thead><tbody>${
          all.map(x => `<tr><td>${x.turn}</td><td>${x.type === "peak" ? "Đỉnh" : "Đáy"}</td><td class="wrap">${x.before.text}</td><td class="wrap">${x.after.text}</td><td>${verdict(x, false)}</td></tr>`).join("")}</tbody></table></div>`
      : `<p class="empty-line">Chưa có. Chỉ đưa vào khi tra được nguồn cụ thể.</p>`;

    $("#panel").innerHTML = `
      <div class="p-head"><h2>📊 Tổng hợp & đánh giá chung</h2>
        <div class="p-meta"><span class="chip">13 giai đoạn · tính đến ${AS_OF}</span></div></div>
      <div class="grid ${DRAFT_MODE ? "draft" : ""}">
        <article class="card wide overview"><h3>Nhìn lại 26 năm (2000 → ${AS_OF}) trong 10 câu</h3>
          <ol class="ov">${OVERVIEW.map(x => `<li>${x}</li>`).join("")}</ol>
          <p class="ov-rule">${OVERVIEW_RULE}</p></article>
        ${chartCard("s1", "Toàn cảnh VN-Index 2000 → " + AS_OF, "", { cls: "wide", h: "tall", src: "Vạch màu trên nền từng giai đoạn: xanh tăng, đỏ giảm, vàng đi ngang, xanh dương hỗn hợp. Nguồn: chưa tra." })}
        ${chartCard("m1", "Lãi suất: Fed, điều hành NHNN, tiền gửi (%)", "NHNN đưa lãi suất điều hành lên 13–15% (2008, 2011–2012) rồi giảm dần xuống 4% (2020–2021); Fed tăng nhanh 2022–2023, hạ từ 9/2024 và tăng lại 9/2026. Các đỉnh lãi suất điều hành trùng đáy VN-Index 2009 và 2012.", { cls: "span2", h: "tall", src: "Nền số 1–13 là giai đoạn. " + MACRO_NOTE.sbv, real: true })}
        ${chartCard("m2", "Tăng trưởng GDP thực (%/năm)", "GDP rơi xuống 2,9% (2020) và 2,6% (2021) rồi hồi 8,5% (2022); các năm 2000–2019 thường 5–8%.", { h: "tall", src: MACRO_NOTE.gdp + " Đây là GDP thực (giá cố định, đã loại trừ lạm phát qua chỉ số giảm phát GDP), không phải GDP danh nghĩa; không trừ thêm CPI.", real: true })}
        ${chartCard("m2b", "CPI bình quân năm (%)", "CPI vọt 23,1% (2008) và 18,7% (2011) trùng hai đợt giảm sâu của VN-Index; từ 2014 chủ yếu dưới 4%, lên 3,25% (2023).", { h: "tall", src: MACRO_NOTE.cpi, real: true })}
        ${chartCard("m3", "Tăng trưởng tín dụng (%)", "Tín dụng tăng nóng 53% (2007) và 36% (2009) đi trước hai đợt giảm mạnh 2008 và 2011; tín dụng 2025 tăng khoảng 18,5% và chậm lại còn 11,6% sau 9 tháng 2026.", { cls: "span2", src: MACRO_NOTE.credit, real: true })}
        ${chartCard("m4", "USD/VND và vàng thế giới", "Vàng từ 272 lên 4.354 USD/oz (2000 → 2025), tăng mạnh nhất 2025 (+67%); USD/VND bình quân từ 14.168 lên 23.787 (2000 → 2023), mất giá nhanh nhất giai đoạn 2009–2011.", { src: MACRO_NOTE.fx + " " + MACRO_NOTE.gold, real: true })}
        <article class="card wide"><h3>Nguồn các biểu đồ vĩ mô</h3><ul class="lessons src-list">${MACRO_SOURCES.map(x => `<li><a href="${x.u}" target="_blank" rel="noopener">${x.t}</a></li>`).join("")}</ul>
          <p class="src">${MACRO_NOTE.deposit}</p></article>
        ${chartCard("s2", "Mức tăng/giảm từng giai đoạn (%)", "", { cls: "span2" })}
        ${chartCard("s3", "Độ phân hóa: VN-Index và VN-Index bỏ mã lớn (%)", "", {})}
        <article class="card wide"><h3>Bảng so sánh 13 giai đoạn</h3>
          <div class="table-scroll"><table class="cmp"><thead><tr>
            <th>Giai đoạn</th><th style="text-align:left">Tên</th><th>Thời gian</th><th>VN-Index</th><th>Thay đổi</th><th>Tháng</th>
            <th>${term("pe")}</th><th>${term("pb")}</th><th>${term("gtgd")} (tỷ)</th><th>${term("margin")} (nghìn tỷ)</th><th>Mức phân hóa</th>
          </tr></thead><tbody>${th}</tbody></table></div>
          <p class="src"><span class="lg ext-hi">Đỏ</span> cao nhất cột · <span class="lg ext-lo">Xanh dương</span> thấp nhất cột (P/E, P/B, giá trị giao dịch, margin). Cột Thay đổi: <span class="lg ext-up">xanh lá</span> tăng mạnh nhất, <span class="lg ext-down">đỏ</span> giảm sâu nhất. Chỉ so trong các số đã có; ô chứa nhiều số xét cả hai đầu.</p></article>
        ${chartCard("s4", "Định giá VN-Index: P/E và P/B", "", { cls: "span2" })}
        ${chartCard("s5", "P/B Ngân hàng và Chứng khoán", "Nhận định về độ trễ đỉnh/đáy giữa hai ngành: điền sau khi có dữ liệu.", {})}
        ${chartCard("s6", "Margin và thanh khoản", "", { cls: "span2" })}
        ${card("Đánh giá chung", `<p class="empty-line">Quy luật lặp lại giữa các chu kỳ và điểm khác biệt của hiện tại: điền sau khi so sánh số liệu.</p>`)}
        <article class="card wide"><h3>Dấu hiệu đỉnh và đáy (danh sách kiểm tra)</h3><div class="checks">
          <div class="peak"><h3>Dấu hiệu đỉnh</h3><ul>${SIGNS.peak.map(x => `<li>${x}</li>`).join("")}</ul></div>
          <div class="bottom"><h3>Dấu hiệu đáy</h3><ul>${SIGNS.bottom.map(x => `<li>${x}</li>`).join("")}</ul></div></div>
          <p class="src">Danh sách tạm, sẽ chỉnh lại theo dữ liệu các chu kỳ.</p></article>
        <article class="card span2"><h3>Đang ở đâu hôm nay (${AS_OF})</h3>${TODAY.map(gauge).join("")}
          <p class="src">Vị trí hiện tại so với biên thấp nhất–cao nhất trong các số liệu đã có (không phải đủ 26 năm). Nguồn: số liệu từng giai đoạn ở trên; P/B ngân hàng 1,29 (MBS qua VietTimes), P/B chứng khoán 1,75 (VNDIRECT).</p></article>
        ${chartCard("s7", "Dự báo CTCK trước các điểm ngoặt: đúng và sai", "", {})}
        <article class="card wide"><h3>Kết luận về dự báo của CTCK</h3>${fc}
          <p class="insight empty">Kết luận (độ chính xác, hướng sai thường gặp, tâm lý chung): điền sau khi có dữ liệu.</p></article>
      </div>`;

    const A = allSamples(), flat = [].concat(...A), r = rand(7);
    const xt = { autoSkip: false, maxRotation: 0, callback: (v, i) => i % N === 0 ? PERIODS[i / N].years.slice(0, 4) : "" };
    const MS = MACRO_SERIES, yl = MS.years.map(String);
    const yearBands = {
      id: "yearBands",
      beforeDatasetsDraw(ch) {
        const { ctx, chartArea: a, scales: { x } } = ch;
        const half = (x.getPixelForValue(1) - x.getPixelForValue(0)) / 2;
        ctx.save();
        PERIODS.forEach((p, i) => {
          const sy = +(p.from || "").slice(-4), ey = +(p.to || "").slice(-4);
          if (!sy || !ey) return;
          const x0 = x.getPixelForValue(sy - 2000) - half, x1 = x.getPixelForValue(ey - 2000) + half;
          if (i % 2 === 0) { ctx.globalAlpha = 0.07; ctx.fillStyle = cssVar("--accent"); ctx.fillRect(x0, a.top, x1 - x0, a.bottom - a.top); }
        });
        ctx.restore();
      }
    };
    const yx = { grid: { display: false }, ticks: { autoSkip: false, maxRotation: 0, callback: function (v) { const y = +this.getLabelForValue(v); return y % 2 === 0 ? y : ""; } } };
    chart("m1", { type: "line", plugins: [yearBands],
      data: { labels: yl, datasets: [
        { label: "Fed (bq năm)", data: MS.fed, borderColor: cssVar("--stock"), tension: .25, pointRadius: 0, borderWidth: 2 },
        { label: "Lãi suất điều hành NHNN (cuối năm)", data: MS.sbv, borderColor: cssVar("--accent"), stepped: true, pointRadius: 0, borderWidth: 2.5 },
        { label: "Lãi suất tiền gửi (bq năm)", data: MS.deposit, borderColor: cssVar("--side"), tension: .25, pointRadius: 0, borderWidth: 2, borderDash: [5, 3] }] },
      options: { plugins: { legend: { position: "bottom" } }, scales: { x: yx, y: { title: { display: true, text: "%" } } } } });
    chart("m2", { type: "bar", plugins: [yearBands],
      data: { labels: yl, datasets: [{ label: "GDP thực (%)", data: MS.gdp, backgroundColor: cssVar("--accent") + "99", borderRadius: 3 }] },
      options: { plugins: { legend: { display: false } }, scales: { x: yx } } });
    chart("m2b", { type: "line", plugins: [yearBands],
      data: { labels: yl, datasets: [{ label: "CPI bình quân (%)", data: MS.cpi, borderColor: cssVar("--down"), tension: .25, pointRadius: 0, borderWidth: 2 }] },
      options: { plugins: { legend: { display: false } }, scales: { x: yx } } });
    chart("m3", { type: "bar", plugins: [yearBands],
      data: { labels: yl, datasets: [{ label: "Tín dụng tăng (%)", data: MS.credit, backgroundColor: cssVar("--bank") + "aa", borderRadius: 3 }] },
      options: { plugins: { legend: { display: false } }, scales: { x: yx } } });
    chart("m4", { plugins: [yearBands],
      data: { labels: yl, datasets: [
        { type: "line", label: "USD/VND (bq năm, trục trái)", data: MS.fx, borderColor: cssVar("--side"), tension: .25, pointRadius: 0, borderWidth: 2, yAxisID: "y" },
        { type: "line", label: "Vàng (USD/oz, trục phải)", data: MS.gold, borderColor: cssVar("--up"), tension: .25, pointRadius: 0, borderWidth: 2, yAxisID: "y1" }] },
      options: { plugins: { legend: { position: "bottom" } }, scales: { x: yx, y: { position: "left" }, y1: { position: "right", grid: { display: false } } } } });
    chart("s1", { type: "line", plugins: [bandsPlugin],
      data: { labels: flat.map((_, i) => i), datasets: [{ data: flat, borderColor: cssVar("--accent"), pointRadius: 0, borderWidth: 2, tension: .25 }] },
      options: { plugins: { legend: { display: false }, tooltip: { enabled: false } }, scales: { x: { grid: { display: false }, ticks: xt }, y: { grid: { color: cssVar("--border") } } } } });

    const ch = A.map(s => +((s[N - 1] / s[0] - 1) * 100).toFixed(0));
    function yl2(p) {
      const a = (p.from || "").slice(-4), b = (p.to || "").slice(-4);
      return !a || a === b || !b ? [a || p.years] : [a, "–" + b];
    }
    chart("s2", { type: "bar",
      data: { labels: PERIODS.map(yl2), datasets: [{ data: ch, backgroundColor: ctx => ctx.raw >= 0 ? cssVar("--up") : cssVar("--down"), borderRadius: 4 }] },
      options: { plugins: { legend: { display: false }, tooltip: { callbacks: { title: i => PERIODS[i[0].dataIndex].years } } }, scales: { x: { grid: { display: false } } } } });

    chart("s3", { type: "bar",
      data: { labels: PERIODS.map(yl2), datasets: [
        { label: "VN-Index", data: ch, backgroundColor: cssVar("--accent"), borderRadius: 3 },
        { label: "Bỏ mã lớn", data: ch.map(v => Math.round(v * (0.3 + r()))), backgroundColor: cssVar("--side"), borderRadius: 3 }] },
      options: { plugins: { legend: { position: "bottom" } }, scales: { x: { grid: { display: false } } } } });

    const lab = PERIODS.map(yl2);
    chart("s4", { type: "line",
      data: { labels: lab, datasets: [
        { label: "P/E (trục trái)", data: lab.map(() => +(8 + r() * 14).toFixed(1)), borderColor: cssVar("--accent"), tension: .3, pointRadius: 3, yAxisID: "y" },
        { label: "P/B (trục phải)", data: lab.map(() => +(1 + r() * 2.2).toFixed(2)), borderColor: cssVar("--side"), tension: .3, pointRadius: 3, yAxisID: "y1" }] },
      options: { plugins: { legend: { position: "bottom" } }, scales: {
        x: { grid: { display: false } },
        y: { position: "left", title: { display: true, text: "P/E (lần)", color: cssVar("--accent") }, ticks: { color: cssVar("--accent") } },
        y1: { position: "right", grid: { display: false }, title: { display: true, text: "P/B (lần)", color: cssVar("--side") }, ticks: { color: cssVar("--side") } } } } });

    chart("s5", { type: "line",
      data: { labels: lab, datasets: [
        { label: "Ngân hàng", data: lab.map(() => +(0.8 + r() * 2.6).toFixed(2)), borderColor: cssVar("--bank"), tension: .3, pointRadius: 3 },
        { label: "Chứng khoán", data: lab.map(() => +(0.8 + r() * 2.6).toFixed(2)), borderColor: cssVar("--stock"), tension: .3, pointRadius: 3 }] },
      options: { plugins: { legend: { position: "bottom" } }, scales: { x: { grid: { display: false } } } } });

    chart("s6", { data: { labels: lab, datasets: [
        { type: "bar", label: "GTGD bình quân (tỷ)", data: lab.map(() => Math.round(500 + r() * 20000)), backgroundColor: cssVar("--accent") + "88", borderRadius: 4, yAxisID: "y" },
        { type: "line", label: "Margin (tỷ)", data: lab.map(() => Math.round(r() * 300000)), borderColor: cssVar("--down"), tension: .3, pointRadius: 3, yAxisID: "y1" }] },
      options: { plugins: { legend: { position: "bottom" } }, scales: { x: { grid: { display: false } }, y: {}, y1: { position: "right", grid: { display: false } } } } });

    chart("s7", { type: "bar",
      data: { labels: ["Đỉnh", "Đáy"], datasets: [
        { label: "Dự báo đúng", data: ["peak", "bottom"].map(t => all.length ? all.filter(x => x.type === t && x.correct === true).length : 3), backgroundColor: cssVar("--up"), borderRadius: 4 },
        { label: "Dự báo sai", data: ["peak", "bottom"].map(t => all.length ? all.filter(x => x.type === t && x.correct === false).length : 4), backgroundColor: cssVar("--down"), borderRadius: 4 }] },
      options: { plugins: { legend: { position: "bottom" } }, scales: { x: { stacked: true, grid: { display: false } }, y: { stacked: true } } } });
  }

  /* ---------- điều hướng ---------- */
  let current = null, lastPeriod = PERIODS[0].id;
  function go(id, scroll) {
    if (id !== "tong-hop" && !PERIODS.some(p => p.id === id)) id = PERIODS[0].id;
    current = id;
    if (id !== "tong-hop") lastPeriod = id;
    killCharts(); themeChart();
    if (id === "tong-hop") renderSummary();
    else { const i = PERIODS.findIndex(p => p.id === id); renderPeriod(PERIODS[i], i); }
    $$(".tab").forEach(t => {
      const on = t.dataset.go === id;
      t.classList.toggle("on", on); t.setAttribute("aria-selected", on);
      if (on) t.scrollIntoView({ inline: "center", block: "nearest" });
    });
    if (location.hash !== "#" + id) history.replaceState(null, "", "#" + id);
    hideTip();
    if (scroll) $("#tabs").scrollIntoView({ block: "start" });
  }

  /* ---------- chú thích thuật ngữ ---------- */
  const tip = $("#tip");
  function hideTip() { tip.hidden = true; }
  function showTip(btn) {
    const g = GLOSSARY[btn.dataset.t]; if (!g) return;
    tip.innerHTML = `<b>${g[0]}</b>${g[1]}`; tip.hidden = false;
    const r = btn.getBoundingClientRect();
    const left = Math.max(8, Math.min(window.scrollX + r.left, window.scrollX + document.documentElement.clientWidth - tip.offsetWidth - 8));
    tip.style.left = left + "px"; tip.style.top = (window.scrollY + r.bottom + 6) + "px";
  }

  /* ---------- sự kiện ---------- */
  document.addEventListener("click", e => {
    const t = e.target.closest(".term");
    if (t) {
      e.preventDefault();
      if (!tip.hidden && tip._src === t) { hideTip(); tip._src = null; }
      else { tip._src = t; showTip(t); }
      return;
    }
    hideTip(); tip._src = null;
    const g = e.target.closest("[data-go]");
    if (g) { go(g.dataset.go, !g.classList.contains("tab")); return; }
    const n = e.target.closest("[data-nav]");
    if (n) {
      e.preventDefault();
      const k = n.dataset.nav;
      if (k === "top") window.scrollTo({ top: 0, behavior: "smooth" });
      else if (k === "periods") go(current === "tong-hop" ? lastPeriod : current, true);
      else go("tong-hop", true);
    }
  });

  function applyTheme(t) {
    document.documentElement.dataset.theme = t;
    $("#themeBtn").textContent = t === "dark" ? "☀️" : "🌙";
    $('meta[name="theme-color"]').setAttribute("content", t === "dark" ? "#0f141d" : "#1f5fbf");
  }
  $("#themeBtn").addEventListener("click", () => {
    const t = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    applyTheme(t); store.set("theme", t); go(current);
  });
  $("#printBtn").addEventListener("click", () => window.print());

  const toTop = $("#toTop");
  window.addEventListener("scroll", () => { toTop.hidden = window.scrollY < 500; }, { passive: true });
  toTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));

  /* ---------- khởi động ---------- */
  applyTheme(store.get("theme") === "dark" ? "dark" : "light"); /* mặc định: sáng */
  renderHero(); renderTimeline(); renderTabs();
  go(location.hash.slice(1) || "tong-hop", false);
})();
