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
