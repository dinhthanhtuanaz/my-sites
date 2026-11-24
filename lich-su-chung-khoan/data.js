/* =========================================================
   DỮ LIỆU — chỉ sửa file này khi cập nhật số liệu.
   Quy ước: null = chưa có dữ liệu (hiển thị "—").
   DRAFT_MODE = true → hiện cảnh báo "khung mẫu" và biểu đồ có chữ MẪU.
   Khi đã tra xong số liệu thật cho biểu đồ nào, thay mảng `sample`
   bằng mảng dữ liệu thật và đặt DRAFT_MODE = false.
   ========================================================= */

const AS_OF = "24/11/2026";
const DRAFT_MODE = true;

/* Thuật ngữ — bấm vào chữ gạch chân để xem */
const GLOSSARY = {
  pe:   ["P/E", "Giá / lợi nhuận mỗi cổ phiếu. Càng cao càng đắt (so với lợi nhuận)."],
  pb:   ["P/B", "Giá / giá trị sổ sách. Với ngân hàng và chứng khoán, đây là thước đo định giá chính."],
  roe:  ["ROE", "Lợi nhuận sau thuế / vốn chủ sở hữu. Đo hiệu quả sinh lời trên vốn."],
  npl:  ["NPL", "Tỷ lệ nợ xấu (nhóm 3–5) trên tổng dư nợ. Càng thấp càng tốt."],
  llr:  ["LLR", "Tỷ lệ bao phủ nợ xấu = dự phòng / nợ xấu. Càng cao, đệm rủi ro càng dày."],
  ldr:  ["LDR", "Dư nợ cho vay / huy động. Cao nghĩa là ngân hàng cho vay sát mức huy động, áp lực thanh khoản lớn hơn."],
  nim:  ["NIM", "Biên lãi ròng = chênh lệch lãi thu và lãi trả trên tài sản sinh lãi."],
  casa: ["CASA", "Tỷ lệ tiền gửi không kỳ hạn và tiền gửi thanh toán. Cao nghĩa là vốn rẻ."],
  cir:  ["CIR", "Chi phí hoạt động / thu nhập hoạt động. Càng thấp càng hiệu quả."],
  room: ["Room tín dụng", "Hạn mức tăng trưởng tín dụng Ngân hàng Nhà nước giao cho từng ngân hàng mỗi năm."],
  margin: ["Margin", "Vay ký quỹ mua cổ phiếu tại công ty chứng khoán. Dư nợ margin cao thường đi cùng thị trường nóng."],
  marginRatio: ["Margin / VCSH", "Dư nợ margin chia vốn chủ sở hữu của công ty chứng khoán. Cho biết mức đòn bẩy."],
  gtgd: ["GTGD", "Giá trị giao dịch. Thường lấy bình quân mỗi phiên để đo độ nóng thị trường."],
  m2:   ["M2", "Cung tiền rộng: tiền mặt, tiền gửi và các khoản tương đương. Đo lượng tiền trong nền kinh tế."],
  fed:  ["Lãi suất FED", "Lãi suất điều hành của Cục Dự trữ Liên bang Mỹ. Ảnh hưởng tỷ giá, dòng vốn ngoại."],
  fx:   ["USD/VND", "Tỷ giá. Tỷ giá tăng mạnh thường tạo áp lực lên lãi suất và khối ngoại."],
  breadth: ["Độ rộng", "Tỷ lệ số mã tăng so với số mã giảm. Cho biết chỉ số tăng do nhiều mã hay do vài mã lớn."],
  exTop: ["VN-Index bỏ mã lớn", "VN-Index tính lại khi loại 3–5 mã vốn hóa lớn nhất. Dùng để đo mức phân hóa."],
  tplus: ["T+", "Chu kỳ thanh toán: mua hôm nay, T+2 nghĩa là 2 ngày làm việc sau cổ phiếu mới về tài khoản."],
  krx:  ["KRX", "Hệ thống giao dịch mới do Sở giao dịch Hàn Quốc xây dựng cho thị trường Việt Nam."],
  eps:  ["EPS", "Lợi nhuận trên mỗi cổ phiếu."]
};

/* Chỉ số hiển thị ở mỗi giai đoạn (nhãn, key thuật ngữ nếu có, đơn vị) */
const BLOCKS = {
  macro: [
    { k: "depositRate", label: "Lãi suất tiền gửi 12 tháng", unit: "%/năm" },
    { k: "sbvRate",     label: "Lãi suất điều hành (NHNN)",  unit: "%/năm" },
    { k: "fedRate",     label: "Lãi suất FED", term: "fed",   unit: "%" },
    { k: "gold",        label: "Giá vàng thế giới",          unit: "USD/oz" },
    { k: "fx",          label: "Tỷ giá USD/VND", term: "fx",  unit: "VND" },
    { k: "credit",      label: "Tăng trưởng tín dụng",       unit: "%" },
    { k: "m2",          label: "Cung tiền M2", term: "m2",    unit: "%" },
    { k: "gdp",         label: "Tăng trưởng GDP",            unit: "%" },
    { k: "cpi",         label: "CPI",                        unit: "%" }
  ],
  flow: [
    { k: "pe",        label: "P/E VN-Index", term: "pe" },
    { k: "pb",        label: "P/B VN-Index", term: "pb" },
    { k: "gtgd",      label: "GTGD bình quân/phiên", term: "gtgd", unit: "tỷ đồng" },
    { k: "individual",label: "Cá nhân trong nước (mua/bán ròng)" },
    { k: "domesticOrg",label:"Tổ chức trong nước (mua/bán ròng)" },
    { k: "foreign",   label: "Khối ngoại (mua/bán ròng)" },
    { k: "margin",    label: "Dư nợ margin toàn thị trường", term: "margin", unit: "tỷ đồng" },
    { k: "newAcc",    label: "Tài khoản mở mới",            unit: "nghìn TK" },
    { k: "eps",       label: "Tăng trưởng EPS niêm yết", term: "eps", unit: "%" }
  ],
  spread: [
    { k: "breadth", label: "Độ rộng: % số mã tăng", term: "breadth", unit: "%" },
    { k: "exTop",   label: "VN-Index bỏ mã lớn nhất: thay đổi", term: "exTop", unit: "%" },
    { k: "spreadLevel", label: "Mức phân hóa (Thấp / Vừa / Cao)" }
  ],
  bank: [
    { k: "pb",   label: "P/B ngành", term: "pb" },
    { k: "pe",   label: "P/E ngành", term: "pe" },
    { k: "roe",  label: "ROE", term: "roe", unit: "%" },
    { k: "npl",  label: "NPL", term: "npl", unit: "%" },
    { k: "llr",  label: "LLR", term: "llr", unit: "%" },
    { k: "ldr",  label: "LDR", term: "ldr", unit: "%" },
    { k: "nim",  label: "NIM", term: "nim", unit: "%" },
    { k: "casa", label: "CASA", term: "casa", unit: "%" },
    { k: "cir",  label: "CIR", term: "cir", unit: "%" },
    { k: "credit", label: "Tăng trưởng tín dụng ngành", unit: "%" },
    { k: "room", label: "Room tín dụng", term: "room" },
    { k: "fromPeak", label: "Mức giảm từ đỉnh của nhóm", unit: "%" }
  ],
  stock: [
    { k: "pb",   label: "P/B ngành", term: "pb" },
    { k: "pe",   label: "P/E ngành", term: "pe" },
    { k: "roe",  label: "ROE", term: "roe", unit: "%" },
    { k: "marginRatio", label: "Margin / VCSH", term: "marginRatio", unit: "%" },
    { k: "revMix",   label: "Doanh thu theo mảng (môi giới / tự doanh / cho vay)" },
    { k: "brokerShare", label: "Thị phần môi giới (top 5)", unit: "%" },
    { k: "gtgd", label: "GTGD bình quân/phiên", term: "gtgd", unit: "tỷ đồng" },
    { k: "fromPeak", label: "Mức giảm từ đỉnh của nhóm", unit: "%" }
  ],
  focus: []
};

/* 13 giai đoạn. from/to: "MM/YYYY". vnFrom/vnTo: điểm VN-Index.
   shape: hình dạng biểu đồ MẪU (chỉ để dựng khung, không phải số liệu thật).
   dominantHint: ghi nhớ ban đầu, CHƯA kiểm chứng. */
const PERIODS = [
  { id: "p1",  years: "2000–2003", name: "Sơ khai",                  arrow: "↑↓", cls: "mix",  shape: "updown",
    dominantHint: "Thị trường mới, ít mã niêm yết; biến động theo cung cầu cổ phiếu." },
  { id: "p2",  years: "2004–2006", name: "Hồi phục & bùng nổ",       arrow: "↑",  cls: "up",   shape: "up",
    dominantHint: "Bank, chứng khoán, dầu khí và bất động sản." },
  { id: "p3",  years: "2007",      name: "Bong bóng",                arrow: "↑↓", cls: "mix",  shape: "updown",
    dominantHint: "Bank, chứng khoán, dầu khí (PVD, PVS), bất động sản." },
  { id: "p4",  years: "2008–2009", name: "Sụp đổ & hồi phục",        arrow: "↓↑", cls: "mix",  shape: "downup",
    dominantHint: "Cùng các nhóm trên bị bán tháo, sau đó bank, dầu khí dẫn dắt hồi phục." },
  { id: "p5",  years: "2010–2013", name: "Đi ngang",                 arrow: "→",  cls: "side", shape: "side",
    dominantHint: "Đáy 2012. Nợ xấu và tái cơ cấu ngân hàng là chủ đề lớn." },
  { id: "p6",  years: "2014–2016", name: "Hồi phục chậm",            arrow: "↑",  cls: "up",   shape: "upslow",
    dominantHint: "VNM, GAS, VCB, MSN; VIC tăng dần." },
  { id: "p7",  years: "2017–2018", name: "Bùng nổ rồi giảm",         arrow: "↑↓", cls: "mix",  shape: "updown",
    dominantHint: "VIC, VHM, VNM, GAS, VCB kéo lên đỉnh 4/2018." },
  { id: "p8",  years: "2019–2020", name: "Sideway & Covid",          arrow: "→↓↑",cls: "mix",  shape: "sidedownup",
    dominantHint: "Đáy 3/2020; dòng tiền cá nhân bắt đầu vào mạnh." },
  { id: "p9",  years: "2021–2022", name: "Đỉnh 1.500 rồi sụp",       arrow: "↑↓", cls: "mix",  shape: "updown",
    dominantHint: "2021: bank, chứng khoán, thép, bất động sản. 2022: bất động sản, chứng khoán, bank bị bán." },
  { id: "p10", years: "2023–đầu 2024", name: "Đi lên",               arrow: "↑",  cls: "up",   shape: "up",
    dominantHint: "Nhóm Vingroup và một số ngân hàng bắt đầu dẫn dắt." },
  { id: "p11", years: "2024",      name: "Sideway",                  arrow: "→",  cls: "side", shape: "side",
    dominantHint: "Chỉ số đi ngang; phân hóa mạnh giữa các nhóm." },
  { id: "p12", years: "2025",      name: "Đi lên",                   arrow: "↑",  cls: "up",   shape: "up",
    dominantHint: "Nhóm Vingroup." },
  { id: "p13", years: "2026 (đến 24/11)", name: "Sideway, nhích nhẹ", arrow: "→↑", cls: "side", shape: "sideup",
    dominantHint: "Nhóm Vingroup; đa số mã khác không tăng theo." }
].map(p => ({ from: null, to: null, vnFrom: null, vnTo: null,
              macro: {}, flow: {}, spread: {}, bank: {}, stock: {},
              focus: {}, sentiment: null, forecasts: [], lessons: [], notes: [], sources: [], dominant: null, ...p }));

/* Dấu hiệu đỉnh/đáy — danh sách kiểm tra (điền sau khi có dữ liệu) */
const SIGNS = {
  peak: [
    "Dư nợ margin / vốn chủ sở hữu CTCK ở mức rất cao",
    "Số tài khoản mở mới tăng đột biến",
    "Thanh khoản (GTGD) lên cực đại",
    "P/B ngành chứng khoán và ngân hàng ở vùng đỉnh lịch sử",
    "Báo chí và CTCK cùng lạc quan, nâng mục tiêu liên tục"
  ],
  bottom: [
    "Thanh khoản cạn kiệt, ít người quan tâm",
    "Margin bị thanh lý hàng loạt, dư nợ giảm sâu",
    "P/B ngành ở vùng đáy lịch sử",
    "Tâm lý bi quan, nhiều CTCK hạ dự báo",
    "Lãi suất bắt đầu giảm hoặc chính sách nới lỏng"
  ]
};

/* Chỉ số hiện tại (24/11/2026) so với biên lịch sử: lo/hi/now = null khi chưa có */
const TODAY = [
  { label: "P/B ngành Ngân hàng", term: "pb", now: 1.47, lo: 1.29, loAt: "4/2020", hi: null, note: "Hiện 1,47 (cuối 11/2026); đỉnh lịch sử chưa có số" },
  { label: "P/B ngành Chứng khoán", term: "pb", now: 1.75, lo: null, hi: null, note: "Hiện ≈ 1,75 (VNDIRECT, giữa 2026), thấp hơn TB 5 năm 1,9; biên lịch sử chưa có số" },
  { label: "P/E VN-Index", term: "pe", now: 13.5, lo: 10.5, loAt: "cuối 2022", hi: 35, hiAt: "3/2007" },
  { label: "ROE ngành Ngân hàng (%)", term: "roe", now: 18, lo: 16.5, loAt: "2023", hi: 18, hiAt: "2026", note: "Biên chỉ gồm 2023–2026" },
  { label: "Margin / VCSH CTCK (%)", term: "marginRatio", now: 130, lo: 70, loAt: "2023", hi: 130, hiAt: "2026", note: "Biên chỉ gồm 2023–2026" },
  { label: "GTGD bình quân/phiên (tỷ)", term: "gtgd", now: 25000, lo: 4300, loAt: "2017–18", hi: 29100, hiAt: "2025" }
];

/* Dự báo CTCK: nằm trong từng giai đoạn, trường `forecasts`:
   { turn:"MM/YYYY", type:"peak|bottom", correct:true|false,
     before:{ when:"MM/YYYY", text:"...", source:"..." },   // trước điểm ngoặt 3–4 tháng
     after: { when:"MM/YYYY", text:"...", source:"..." } }  // thực tế sau 3–4 tháng
   Tab Tổng hợp tự gom từ các giai đoạn. */

/* =========================================================
   SỐ LIỆU ĐÃ TRA (đợt 1: 2023–2026, tra ngày 24/11/2026)
   Lưu ý: lấy từ bản tóm tắt kết quả tìm kiếm, CHƯA đối chiếu số liệu gốc
   của HOSE/SSC/NHNN. Chỗ các nguồn mâu thuẫn được ghi ở `notes`.
   ========================================================= */
const P = id => PERIODS.find(p => p.id === id);

Object.assign(P("p10"), {
  flow: { foreign: "Bán ròng 22,8 nghìn tỷ đồng (cả năm 2023, theo SSI)" },
  notes: [
    "VN-Index đóng cửa 2023 ở 1.129,93 điểm, tăng 12,2% so với cuối 2022.",
    "Đáy mùa thu 2022 là điểm xuất phát của nhịp hồi phục (một bài viết nhắc tới, chưa có điểm số/ngày cụ thể).",
    "Lãi suất tái cấp vốn NHNN giữ 4,5%/năm từ giữa 2023 (một nguồn).",
    "Chưa có: tháng bắt đầu/kết thúc, đáy/đỉnh trong giai đoạn, định giá, margin, dự báo CTCK."
  ],
  sources: [
    { t: "The Investor: 2023 in review, top 10 stock market events", u: "https://theinvestor.vn/2023-in-review-vietnams-top-10-stock-market-events-d8027.html" },
    { t: "Vietstock: Experts explain investors' net selling in 2023", u: "https://en.vietstock.vn/2024/01/experts-explain-investors-net-selling-in-2023-36-536213.htm" }
  ]
});

Object.assign(P("p11"), {
  macro: { sbvRate: 4.5 },
  flow: { foreign: "Bán ròng khoảng 90–93 nghìn tỷ đồng, mức kỷ lục, gấp gần 4 lần 2023" },
  notes: [
    "VN-Index đóng cửa 2024 ở 1.266,78 điểm, tăng 12,11% so với 2023 (đây là mốc cuối năm, không phải điểm cuối giai đoạn).",
    "Biên độ 2024 theo Lao Dong: 1.165–1.300 điểm; chạm vùng 1.300 (±10) 6 lần nhưng không giữ được. Một nguồn khác ghi đỉnh trên 1.301 giữa tháng 6 và đáy khoảng 1.132 đầu năm. Hai nguồn lệch nhau, cần đối chiếu HOSE.",
    "Khối ngoại bán ròng được nhiều chuyên gia nêu là lý do chỉ số không vượt được vùng 1.300.",
    "22 CTCK phát hành gần 2,5 tỷ cổ phiếu, huy động khoảng 25 nghìn tỷ đồng (chuẩn bị cho KRX và nâng hạng).",
    "Chưa có: tháng bắt đầu/kết thúc, định giá, margin, tài khoản mới, dự báo CTCK."
  ],
  sources: [
    { t: "The Investor: VN-Index closes 2024 with over 12% gain", u: "https://theinvestor.vn/vietnams-benchmark-vn-index-closes-2024-with-over-12-gain-d13995.html" },
    { t: "Vietstock: Foreign investors' 2024 net sale hits record", u: "https://en.vietstock.vn/2025/01/foreign-investors8217-2024-net-sale-hits-record-on-vietnamese-stock-market-36-596629.htm" },
    { t: "Vietstock: Foreign net selling exceeds $2.3 billion since 2023 (6/2024)", u: "https://en.vietstock.vn/2024/06/foreign-investors-net-sellingexceeds-23-billion-since-2023-36-564406.htm" },
    { t: "Lao Dong: 10 highlights of Vietnam's stock market 2024", u: "https://news.laodong.vn/kinh-doanh/10-dau-an-noi-bat-cua-thi-truong-chung-khoan-viet-nam-2024-1434433.ldo" }
  ]
});

Object.assign(P("p12"), {
  vnTo: 1784.49,
  macro: { sbvRate: 4.5, gold: 4391.92 },
  flow: { gtgd: 28600, foreign: "Bán ròng hơn 136 nghìn tỷ đồng, kỷ lục lịch sử", newAcc: 2500 },
  dominant: "Nhóm Vingroup: VIC đóng góp 280,6 điểm, VHM 91 điểm (cả nhóm Vin tới 396 điểm). Một phân tích cho rằng VIC, VHM, VRE chiếm 21% vốn hóa nhưng 67% số điểm tăng. FPT, VCB, DGC kéo chỉ số xuống.",
  sentiment: "Sau cú sập đầu tháng 4/2025 (VN-Index mất 6,68% ngày 3/4, mức giảm một phiên lớn nhất lịch sử), thị trường hồi phục mạnh và lập đỉnh lịch sử nhiều lần. Tài khoản mở mới kỷ lục.",
  forecasts: [{
    turn: "04/2025", type: "bottom", correct: "partial",
    verdictText: "Đúng xu hướng cả năm, sai về điểm ngoặt",
    before: { when: "12/2024–01/2025",
      text: "Một chuyên gia dự báo VN-Index đạt 1.555 điểm trong 2025 (chưa đọc bài gốc để biết tên và thời điểm đích).",
      source: "Vietstock, 1/2025" },
    after: { when: "04–08/2025",
      text: "VN-Index sập xuống 1.132,79 (8/4/2025), thoáng xuống dưới 1.100, rồi tăng lên 1.784,49 cuối năm, vượt xa dự báo. Dự báo không lường được cú sập tháng 4.",
      source: "VnExpress, The Investor, Vietstock" }
  }],
  notes: [
    "VN-Index đóng cửa 2025 ở 1.784,49 điểm, tăng khoảng 41% (+517,71 điểm), mức tăng lớn nhất 8 năm.",
    "3/4/2025: VN-Index giảm 6,68% còn 1.229,84. 8/4/2025: giảm 77,88 điểm (6,43%) còn 1.132,79, là mức đóng cửa thấp nhất tìm được. Một bài tổng kết tháng 4 ghi chỉ số thoáng xuống dưới 1.100 nhưng không nêu ngày. Cả tháng 4 giảm 6,2%.",
    "Mức đỉnh cuối 2025 đầu 2026 được các nguồn ghi không thống nhất: 1.788,40 (đóng cửa cao nhất, 5/1/2026) và một bài ghi 1.805 điểm cuối tháng 12.",
    "5/5/2025: KRX vận hành. 7/10/2025: FTSE Russell công bố nâng hạng Việt Nam lên thị trường mới nổi thứ cấp (hiệu lực 21/9/2026).",
    "Tài khoản mở mới 2025: khoảng 2,5–2,6 triệu (hai nguồn lệch nhau).",
    "GTGD bình quân 2025: hơn 28,6 nghìn tỷ/phiên (tăng 35,5%); một nguồn ghi 29,5 nghìn tỷ vào giữa tháng 12.",
    "Fed hạ lãi suất tháng 9/2025; giá vàng thế giới kỷ lục 4.391,92 USD/oz (12/2025).",
    "Lãi suất tiền gửi 6–12 tháng theo khảo sát NHNN tháng 11/2025: 4,6–5,6%/năm.",
    "Margin kỷ lục lịch sử vào tháng 4/2025 (chưa lấy được con số).",
    "Chưa có: tháng bắt đầu/kết thúc giai đoạn, định giá, NPL/LLR/LDR ngành, nhóm Ngân hàng và Chứng khoán giảm từ đỉnh."
  ],
  sources: [
    { t: "Vietstock: Market closes 2025 on a strong note", u: "https://en.vietstock.vn/2025/12/market-closes-2025-on-a-strong-note-36-627474.htm" },
    { t: "VnExpress: Vietnam stocks post 40% hike in 2025", u: "https://e.vnexpress.net/news/business/markets/vietnam-stocks-post-40-hike-in-2025-biggest-gain-in-8-years-5000638.html" },
    { t: "The Investor: VN-Index records sharpest fall in history (4/2025)", u: "https://theinvestor.vn/vietnams-benchmark-vn-index-records-sharpest-fall-in-history-following-president-trumps-tax-announcement-d15138.html" },
    { t: "Vietstock: Stock market plunges as US imposes 46% tariff", u: "https://en.vietstock.vn/2025/04/stock-market-plunges-as-us-imposes-46-tariff-36-607148.htm" },
    { t: "Vietstock: VN-Index projected to reach 1,555 points by 2025: expert", u: "https://en.vietstock.vn/2025/01/vn-index-projected-to-reach-1555-points-by-2025-expert-36-596218.htm" },
    { t: "VietnamNet: FTSE Russell upgrades Vietnam to secondary emerging", u: "https://vietnamnet.vn/en/ftse-russell-upgrades-vietnam-to-secondary-emerging-market-status-2450300.html" },
    { t: "Hanoi Times: Vietnam adds record 2.5 million stock accounts in 2025", u: "https://hanoitimes.vn/vietnam-adds-record-2-5-million-stock-accounts-in-2025.958486.html" },
    { t: "VietnamPlus: Stock market poised for upgrade, revaluation", u: "https://en.vietnamplus.vn/stock-market-poised-for-market-upgrade-revaluation-this-year-post335400.vnp" }
  ]
});

Object.assign(P("p13"), {
  vnFrom: 1784.49, vnTo: 1697.14, to: "11/2026",
  macro: {
    sbvRate: 4.5,
    depositRate: "6–7,5 (12 tháng, theo một nhà phân tích); đỉnh 9% (4/2026), mức cao nhất 8% (8/2026, NHNN)",
    fedRate: "Thị trường hết kỳ vọng cắt giảm trong 2026 (nhận định 4/2026)",
    gold: "Đỉnh khoảng 4.923,63 (đầu 2026, chưa rõ ngày); khoảng 4.730 (4/2026)"
  },
  flow: {
    gtgd: 29300,
    foreign: "Tuần tới 20/11/2026: bán ròng hơn 3,38 nghìn tỷ đồng",
    margin: 423700,
    newAcc: 1780
  },
  bank: { pe: 10.9, pb: "1,4–1,54 (Shinhan, KBSV; hai nguồn lệch)", npl: 2.0, ldr: 114.2 },
  dominant: "VIC là điểm tựa chỉ số ở nhiều phiên (27/10/2026 +1,35%); ngày 3/11 VIC giảm 3,31% làm chỉ số mất hơn 12 điểm. Các ngân hàng (MBB, VCB, ACB, VPB, TCB, BID) bị bán mạnh ngày 3/11 và 18/11; khối ngoại tăng bán nhóm ngân hàng.",
  sentiment: "Cuối 11/2026 thanh khoản mỏng, khối ngoại bán ròng nhiều phiên liên tiếp. Lo ngại về tăng trưởng tín dụng, chi phí vốn, chất lượng tài sản và lãi suất. Một số chuyên gia cho rằng khó giảm sâu kéo dài, vùng 1.700–1.900 nếu lãi suất ổn định.",
  forecasts: [{
    turn: "05/2026", type: "peak", correct: "partial",
    verdictText: "Gần đúng đỉnh giữa năm, lệch so với mục tiêu cuối năm",
    before: { when: "12/2025–01/2026",
      text: "Mục tiêu VN-Index 2026: SSI 1.920; ACBS 2.040; Vietcap 2.033; VPBankS 2.087; VNDirect 2.099; JP Morgan 2.000 (kịch bản tích cực 2.200); MBS thấp nhất 1.670–1.750.",
      source: "Vietstock, The Investor, Vietnam News" },
    after: { when: "08–11/2026",
      text: "VN-Index chạm đỉnh khoảng 1.936,55 (15/5/2026, theo Trading Economics), rồi giảm; đóng cửa 1.697,14 ngày 23/11/2026, thấp hơn các mục tiêu cuối năm (trừ MBS). Năm chưa kết thúc.",
      source: "Trading Economics, Nhân Dân" }
  }],
  notes: [
    "Điều cần xác nhận: số liệu cho thấy 2026 KHÔNG đi ngang nhích nhẹ. Từ 1.784,49 (cuối 2025) lên khoảng 1.936,55 (15/5/2026) rồi xuống 1.697,14 (23/11/2026), tức -4,9% từ đầu năm và khoảng -12% từ đỉnh.",
    "Mức đỉnh 2026 chưa thống nhất: Trading Economics ghi 1.936,55 (15/5/2026); một nguồn khác ghi 1.915,37 (5/2026); VnExpress ghi mức đóng cửa kỷ lục 1.927,94 (không rõ ngày). Cần đối chiếu HOSE.",
    "Biên 52 tuần theo MSN/Investing: 1.582,26–1.936,55. Đáy 1.582 nhiều khả năng nằm trong 11–12/2025, chưa xác nhận.",
    "Diễn biến cuối kỳ: phục hồi tháng 8, giảm lại từ tháng 9–10; 2/11 giảm phiên thứ ba liên tiếp còn 1.710,72; tuần tới 20/11 đóng cửa 1.688,79; 23/11 đóng cửa 1.697,14 (+0,49%).",
    "21/9/2026: hiệu lực nâng hạng FTSE. Tỷ trọng đầu tư theo lộ trình: 10% (9/2026), +20% (3/2027), +35% (6/2027), +35% (9/2027).",
    "Margin: tổng dư nợ CTCK cuối Q1/2026 khoảng 423,7 nghìn tỷ đồng, kỷ lục (một nguồn khác ghi 405 nghìn tỷ, chưa đối chiếu). Top 10 CTCK nắm 10,6 tỷ USD margin cuối 9/2026, hơn 62% toàn thị trường. Lãi vay margin tới 14%/năm.",
    "GTGD bình quân 6 tháng đầu 2026: gần 29,3 nghìn tỷ/phiên (+37,6%). Tháng 8/2026: hơn 17,3 nghìn tỷ/phiên (nguồn khác, có thể khác cách đo), khối ngoại bán ròng 1,74 nghìn tỷ.",
    "Tài khoản: vượt 12 triệu từ tháng 1/2026; tháng 3/2026 mở mới khoảng 346 nghìn (nhiều nhất từ giữa 2022); 7 tháng đầu năm thêm khoảng 1,78 triệu, tổng khoảng 13,65 triệu cuối tháng 7.",
    "Ngân hàng Q1/2026: NPL bình quân khoảng 2,0%, LDR thuần tăng lên 114,2% (từ 107,9%). P/E ngành khoảng 10,9 lần, thấp hơn trung vị lịch sử khoảng 10% (ACBS). Rủi ro tín dụng doanh nghiệp bất động sản, F&B nổi lên ở một số ngân hàng.",
    "Lãi suất tiền gửi tăng mạnh đầu 2026 (một số ngân hàng tới 9% kỳ hạn 6–12 tháng ở tháng 4), sau đó giảm theo chỉ đạo NHNN. Dự báo lãi suất giảm rõ từ đầu 2027.",
    "Chưa có: mức giảm từ đỉnh của nhóm Ngân hàng và Chứng khoán (mô tả 30–70% của bạn chưa tìm được nguồn xác nhận), P/B ngành Chứng khoán, VN-Index bỏ nhóm Vingroup, ROE, LLR."
  ],
  sources: [
    { t: "Trading Economics: VN-Index (đỉnh 15/5/2026, đóng cửa 23/11/2026)", u: "https://tradingeconomics.com/vietnam/stock-market" },
    { t: "Nhân Dân: VN-Index tăng 0,49% ngày 23/11", u: "https://en.nhandan.vn/infographic-vn-index-rises-049-on-november-23-post169526.html" },
    { t: "VietnamNews: VN-Index extends losses as foreign investors step up bank stock selling", u: "https://vietnamnews.vn/economy/1803421/vn-index-extends-losses-as-foreign-investors-step-up-bank-stock-selling.html" },
    { t: "Vietnam.vn: VN-Index lùi về 1.688, khối ngoại bán ròng 3.380 tỷ", u: "https://www.vietnam.vn/en/chung-khoan-tuan-qua-vn-index-lui-ve-1-688-diem-khoi-ngoai-xa-rong-hon-3-380-ti-dong" },
    { t: "Vietstock: VN-Index could reach 1,920 points in 2026: SSI Research", u: "https://en.vietstock.vn/2025/12/vn-index-could-reach-1920-points-in-2026-ssi-research-36-626154.htm" },
    { t: "Vietstock: VN-Index could reach 2,040 points in 2026", u: "https://en.vietstock.vn/2026/01/vn-index-could-reach-2040-points-in-2026-36-628234.htm" },
    { t: "Vietstock: Market heads towards 2,000 point-level in 2026", u: "https://en.vietstock.vn/2026/01/market-heads-towards-2000-point-level-in-2026-36-627494.htm" },
    { t: "VietnamNews: Top ten securities firms hold $10.6 billion in margin loans", u: "https://vietnamnews.vn/economy/1802920/top-ten-securities-firms-hold-10-6-billion-in-margin-loans.html" },
    { t: "Tuổi Trẻ: Vietnam adds nearly 1.8 million stock accounts Jan–Jul 2026", u: "https://news.tuoitre.vn/vietnam-adds-nearly-18-million-stock-trading-accounts-in-january-july-103260807164634054.htm" },
    { t: "VietnamNews: VNX posts over $54 million profit in H1 (GTGD H1/2026)", u: "https://vietnamnews.vn/economy/1797277/vnx-posts-over-54-million-profit-in-h1-as-trading-activity-drives-earnings.html" },
    { t: "TAB Insights: Vietnamese banks post solid profit growth (NPL, LDR Q1/2026)", u: "https://tabinsights.com/article/vietnamese-banks-post-solid-profit-growth-despite-funding-pressures-and-higher-provisions" },
    { t: "ACBS: Banking sector 2026F, growth slows down", u: "https://acbs.com.vn/acbsmedia/2026/06/Banking-sector-2026F-Growth-slows-down.pdf" },
    { t: "Chính phủ: FTSE Russell nâng hạng Việt Nam hiệu lực 21/9/2026", u: "https://en.baochinhphu.vn/ftse-russell-viet-nam-will-be-upgraded-from-a-frontier-market-to-an-emerging-market-in-september-111260408113219716.htm" },
    { t: "Vietstock: Deposit interest rates keep rising (3/2026)", u: "https://en.vietstock.vn/2026/03/deposit-interest-rates-keep-rising-37-629758.htm" }
  ]
});

/* =========================================================
   ĐỢT 2: VĨ MÔ 2023–2026 (tra 24/11/2026). Ghi đè `macro` của đợt 1.
   ========================================================= */
P("p10").macro = {
  sbvRate: "4,5 (giữ từ giữa 2023)",
  fedRate: "5,25–5,50 (giữ trên 1 năm, cao nhất 2 thập kỷ)",
  gold: 2062.9,
  credit: 13.71,
  m2: 10.03,
  gdp: 5.05,
  cpi: 3.25
};
P("p10").notes.push(
  "Vĩ mô 2023: GDP 5,05% (thấp hơn mục tiêu 6,5%); CPI bình quân 3,25%; tín dụng 13,71% (cuối 2022: 14,18%; số liệu giữa tháng 12 là 11,09%); M2 +10,03%; vàng thế giới đóng cửa năm 2.062,9 USD/oz (+13%).",
  "Fed giữ 5,25–5,50% từ tháng 7/2023 đến tháng 9/2024.",
  "Chưa tìm được: lãi suất tiền gửi 12 tháng và tỷ giá USD/VND cuối 2023."
);
P("p10").sources.push(
  { t: "Vietstock: Viet Nam achieves 5.05% economic growth in 2023 (GSO)", u: "https://en.vietstock.vn/2023/12/viet-nam-achieves-505-per-centeconomic-growth-in-2023-gso-38-533624.htm" },
  { t: "Hanoi Times: Vietnam credit growth hits 10.14% as of December 21", u: "https://hanoitimes.vn/vietnam-credit-growth-hits-1014-as-of-december-21.581509.html" },
  { t: "Axios: Fed delivers supersized half-point rate cut (9/2024, tham chiếu mức 5,25–5,50)", u: "https://www.axios.com/2024/09/18/fed-rate-cuts" },
  { t: "Macrotrends: Gold prices, 100 year historical chart", u: "https://www.macrotrends.net/1333/historical-gold-prices-100-year-chart" }
);

P("p11").macro = {
  sbvRate: 4.5,
  depositRate: "Khoảng 5,05 (đầu 2025, suy từ 4,89 tháng 8/2025). Bình quân toàn hệ thống cuối 2024 thấp hơn cuối 2023 khoảng 1,1 điểm %",
  fedRate: "Hạ 0,5 điểm % ngày 18/9/2024 còn 4,75–5,00 (hai lần hạ cuối năm chưa xác nhận)",
  gold: 2624.6,
  fx: "NHNN trung tâm cuối 2024 ≈ 24.327; thị trường (Vietcombank bán) ≈ 25.551; USD tăng ≈ 4,5% so với VND cả năm",
  credit: 15.08,
  m2: "≈ 11,9 (tự tính từ số liệu Trading Economics)",
  gdp: 7.09,
  cpi: 3.63
};
P("p11").notes.push(
  "Vĩ mô 2024: GDP 7,09% (ước tính ban đầu của GSO); CPI bình quân 3,63%; tín dụng 15,08% (vượt mục tiêu 15%); vàng đóng cửa năm 2.624,6 USD/oz (+27%).",
  "Tỷ giá: NHNN tăng tỷ giá trung tâm khoảng 1,9% trong năm; tỷ giá thị trường tăng khoảng 4,5%. Hai cách đo cho kết quả khác nhau.",
  "Dự báo đầu 2025: đồng mất giá khoảng 3% trong 2025 (VinaCapital).",
  "Fed: hạ 0,5 điểm % ngày 18/9/2024 là lần hạ đầu tiên kể từ 2020. Mức 4,25–4,50% cuối 2024 là suy luận từ quỹ đạo dự báo, chưa tìm được văn bản xác nhận."
);
P("p11").sources.push(
  { t: "VnExpress: Dollar gains 4.5% over dong in 2024", u: "https://e.vnexpress.net/news/business/markets/dollar-gains-4-5-over-dong-in-2024-4834062.html" },
  { t: "VietnamNet: SBV outlines plans for weak banks, highlights robust 2024 performance", u: "https://vietnamnet.vn/en/sbv-outlines-plans-for-weak-banks-and-highlights-robust-2024-performance-2361316.html" },
  { t: "VietnamNet: Vietnam's 2024 GDP and inflation, key metrics", u: "https://vietnamnet.vn/en/vietnam-s-2024-gdp-and-inflation-key-metrics-and-achievements-2360544.html" },
  { t: "Trading Economics: Vietnam money supply M2", u: "https://tradingeconomics.com/vietnam/money-supply-m2" },
  { t: "Axios: Fed delivers supersized half-point rate cut", u: "https://www.axios.com/2024/09/18/fed-rate-cuts" },
  { t: "Vietstock: Dong forecast to depreciate by 3% against dollar in 2025", u: "https://en.vietstock.vn/2025/01/dong-forecast-to-depreciate-by-3-against-dollar-in-2025-37-596703.htm" }
);

P("p12").macro = {
  sbvRate: 4.5,
  depositRate: "12 tháng bình quân ≈ 4,89 (đến 8/2025). Cuối 2025 khoảng 15 ngân hàng trả trên 6%, ngân hàng tư nhân tới 6,6%; NH quốc doanh tăng lãi suất 12/2025 sau gần một năm đi ngang",
  fedRate: "Hạ ba lần liên tiếp từ tháng 9/2025, còn 3,50–3,75 (cuối 2025)",
  gold: 4310,
  fx: "NHNN trung tâm cao kỷ lục 25.263 (8/2025); thị trường kỷ lục 26.401–26.457 (8/2025)",
  credit: 17.87,
  m2: "Chưa có số cuối năm (đến tháng 4/2025: +4,5% so với cuối 2024)",
  gdp: 8.02,
  cpi: 3.31
};
P("p12").notes.push(
  "Vĩ mô 2025: GDP 8,02% (cao thứ hai giai đoạn 2011–2025); CPI bình quân 3,31%; tín dụng 17,87% (24/12/2025, khoảng 18,4 triệu tỷ đồng); vàng đóng cửa năm khoảng 4.310 USD/oz (+65%, tăng mạnh nhất từ 1979).",
  "Tín dụng 6 tháng đầu 2025 mới đạt 9,9% so với cuối 2024, tức dồn mạnh vào nửa cuối năm.",
  "Đồng mất giá kỷ lục tháng 8/2025, sau đó hồi lại; cuối tháng 1/2026 tỷ giá liên ngân hàng về 26.025, thấp nhất từ giữa tháng 6/2025.",
  "Chưa có: M2 cả năm 2025, lãi suất tiền gửi 12 tháng đúng cuối năm."
);
P("p12").sources.push(
  { t: "VnExpress: Vietnam reports 8.02% GDP growth in 2025", u: "https://e.vnexpress.net/news/business/economy/vietnam-reports-8-02-gdp-growth-in-2025-5002078.html" },
  { t: "NSO: Socio-economic situation in Q4 and 2025", u: "https://www.nso.gov.vn/en/data-and-statistics/2026/01/socio-economic-situation-in-the-fourth-quarter-and-2025/" },
  { t: "VietnamNews: Credit growth surges 17.87% as of December 24", u: "https://vietnamnews.vn/economy/1732870/credit-growth-surges-17-87-per-cent-to-over-697-billion-as-of-december-24.html" },
  { t: "BullionVault: Gold and silver 2025 record price", u: "https://www.bullionvault.com/gold-news/gold-price-news/gold-silver-2025-record-price-123120251" },
  { t: "Vietstock: State banks break year-long rate freeze with deposit hikes", u: "https://en.vietstock.vn/2025/12/state-banks-break-year-long-rate-freeze-with-deposit-hikes-37-626449.htm" },
  { t: "Bloomberg: Dong weakness grows as Vietnam boosts infrastructure spending", u: "https://www.bloomberg.com/news/articles/2025-08-21/dong-weakness-grows-as-vietnam-boosts-infrastructure-spending" },
  { t: "Saigon Times: M2 đến tháng 4/2025", u: "https://english.thesaigontimes.vn/tag/money-supply" }
);

P("p13").macro = {
  sbvRate: "4,5 (chưa thấy nguồn xác nhận đã tăng; DBS từng kỳ vọng tăng 0,5 điểm % lên 5,0)",
  depositRate: "Đầu 2026 tăng mạnh, tới 9% kỳ hạn 6–12 tháng (4/2026); cao nhất 8% (8/2026, NHNN); cuối 10/2026 NHNN yêu cầu giảm ít nhất 0,5 điểm % ở kỳ hạn dài",
  fedRate: "Giữ 3,50–3,75 từ 1/2026; tăng 0,25 điểm % ngày 16/9/2026 lên 3,75–4,00; giữ nguyên 28/10/2026 (10 phiếu thuận, 2 chống)",
  gold: "Đỉnh khoảng 4.923,63 (đầu 2026, chưa rõ ngày); khoảng 4.730 (4/2026)",
  fx: "NHNN trung tâm 25.656 (19/11/2026), cao nhất 19 tháng; USD thị trường tự do khoảng 26.050; Vietcombank bán khoảng 25.730–25.880 (chưa rõ ngày)",
  credit: 11.59,
  m2: "Chưa có",
  gdp: 9.01,
  cpi: 4.52
};
P("p13").notes.push(
  "Vĩ mô 2026 (9 tháng đầu): GDP +9,01% (Q1 8,15%, Q2 8,81%, Q3 9,95%); CPI bình quân 4,52%, lõi 4,26%; tín dụng ước +11,59% so với cuối 2025 (cùng kỳ năm trước: 13,37%, một nguồn TCBS).",
  "Lạm phát tăng mạnh: CPI tháng 3 là 4,65%; tháng 4 là 5,5%; tháng 5 là 5,60% (cao nhất từ 1/2020); tháng 9 là 5,08% so cùng kỳ. Vượt mục tiêu 4,5% của NHNN. Đây là nguyên nhân chính khiến lãi suất tiền gửi tăng và dự báo tăng lãi suất điều hành.",
  "Fed chuyển sang tăng lãi suất (16/9/2026), áp lực lên tỷ giá và dòng vốn ngoại. Giá vàng thế giới từng đạt kỷ lục đầu 2026.",
  "NHNN siết tín dụng (hạn mức chặt hơn) và yêu cầu giảm lãi suất tiền gửi, lãi suất cho vay ưu tiên giảm 1,5–2 điểm % (cuối 10/2026).",
  "Dự báo lãi suất trong nước hạ rõ từ đầu 2027 (VietnamNews).",
  "Chưa có: M2 2026, lãi suất tiền gửi 12 tháng bình quân đúng cuối kỳ."
);
P("p13").sources.push(
  { t: "VietnamNet: GDP grows 9.01% in nine months as inflation rises 4.52%", u: "https://vietnamnet.vn/en/vietnam-gdp-grows-9-01-in-nine-months-as-inflation-rises-4-52-2561429.html" },
  { t: "TCBS: Vietnam macro update, first nine months of 2026", u: "https://www.tcbs.com.vn/wp-content/uploads/2026/10/20261005_Macro_Report_9M2026.pdf" },
  { t: "Fed: FOMC statement 16/9/2026", u: "https://federalreserve.gov/newsevents/pressreleases/monetary20260916a.htm" },
  { t: "Fed: FOMC statement 28/10/2026", u: "https://www.federalreserve.gov/newsevents/pressreleases/monetary20261028a.htm" },
  { t: "FXStreet (DBS): Vietnam inflation surge raises SBV hike odds", u: "https://www.fxstreet.com/news/vietnam-inflation-surge-raises-sbv-hike-odds-dbs-202605052039" },
  { t: "Trading Economics: Vietnam holds 2026 inflation target at 4.5%", u: "https://tradingeconomics.com/vietnam/inflation-cpi/news/548107" },
  { t: "Asia News Network: Vietnam struggles to keep interest rates low", u: "https://asianews.network/vietnam-struggles-to-keep-interest-rates-low-amid-funding-inflation-pressures/" },
  { t: "BigGo Finance: USD hits 19-month high, central rate 25,656", u: "https://finance.biggo.com/news/b470ebd0-8c24-4ee3-a319-0a603a625e03" }
);

/* =========================================================
   ĐỢT 3: HOÀN THIỆN Ô CÒN THIẾU 2023–2026 (tra 24/11/2026)
   Quy ước ranh giới: chia theo năm dương lịch để có mốc tháng thống nhất.
   Số "tự tính/tự ước tính/tự đánh giá" là của tôi, không phải số công bố.
   ========================================================= */

/* ---------- Giai đoạn 10: 2023 ---------- */
Object.assign(P("p10"), { from: "01/2023", to: "12/2023", vnFrom: 1007, vnTo: 1129.93 });
Object.assign(P("p10").flow, {
  margin: 170000,
});
P("p10").stock = {
  roe: "≈ 10 (đáy ROE của các CTCK đầu ngành năm 2023, Vietcap)",
  revMix: "Margin và tự doanh là hai nguồn thu chính của ngành"
};
P("p10").lessons = [
  "Nhịp hồi phục năm 2023 không đi một đường: tăng khoảng 20% từ 1.038,64 (14/2) lên 1.245,44, rồi giảm về gần 1.000 trước khi hồi lên khoảng 1.100 cuối năm.",
  "Khối ngoại bán ròng 22,8 nghìn tỷ nhưng chỉ số vẫn tăng 12,2%: dòng tiền trong nước đủ sức dẫn dắt khi lãi suất thấp (NHNN giữ 4,5%, Fed chưa hạ)."
];
P("p10").notes.push(
  "Mốc tháng/điểm đầu kỳ: VN-Index cuối 2022 ≈ 1.007 là số TỰ SUY RA từ mức đóng cửa 1.129,93 và mức tăng 12,2%, không phải số công bố.",
  "Diễn biến năm 2023: đóng cửa 14/2 là 1.038,64 (thấp nhất năm tại thời điểm đó); đỉnh 1.245,44 vào khoảng quý 3 (các nguồn không thống nhất ngày; 31/8 đóng cửa 1.224,05, +21,54% từ đầu năm); sau đó giảm về gần 1.000 rồi hồi lên khoảng 1.100 trong hai tháng cuối năm.",
  "Margin cuối quý 4/2023 trên 170 nghìn tỷ đồng (BSC ghi 168 nghìn tỷ, VnBusiness ghi 172 nghìn tỷ), tăng khoảng 50% so với cuối 2022.",
  "Ranh giới: giai đoạn này hiện đóng ở 12/2023 (tương đương nhãn 'đầu 2024'); đoạn 1–2/2024 tính vào giai đoạn 2024."
);
P("p10").sources.push(
  { t: "Vietstock: Outstanding events of stock market in 2023", u: "https://en.vietstock.vn/2024/01/outstanding-events-of-stock-market-in-2023-36-534462.htm" },
  { t: "VnExpress: VN-Index wraps up year 12% higher", u: "https://e.vnexpress.net/news/markets/vn-index-wraps-up-year-12-higher-4695026.html" },
  { t: "VnEconomy: Dư nợ cho vay 172.000 tỷ đồng, cao nhất 7 quý", u: "https://vneconomy.vn/du-no-cho-vay-172-000-ty-dong-cao-nhat-7-quy-co-dang-lo.htm" }
);

/* ---------- Giai đoạn 11: 2024 ---------- */
Object.assign(P("p11"), { from: "01/2024", to: "12/2024", vnFrom: 1129.93, vnTo: 1266.78 });
Object.assign(P("p11").flow, {
  pe: 13.42,
  pb: "1,7 (cuối 1/2025, Agriseco; trung bình 5 năm 2,0)",
  gtgd: "≈ 21.100 (tự suy từ 28.600 của 2025 và mức tăng 35,5%)",
  individual: "Mua ròng hơn 77,7 nghìn tỷ trên HOSE (FiinTrade), cao nhất tháng 5–6",
  domesticOrg: "Tự doanh mua ròng khoảng 8,7 nghìn tỷ (24hMoney); số tổ chức trong nước khác chưa có",
  margin: 245000
});
P("p11").flow.foreign = "Bán ròng 90,3–94,45 nghìn tỷ đồng (hai nguồn lệch), kỷ lục, vượt mức 58 nghìn tỷ của 2021";
P("p11").spread = {
  spreadLevel: "Vừa (tự đánh giá: chỉ số kẹp trong 1.165–1.300, chưa có số mã tăng/giảm)"
};
P("p11").bank = {
  roe: 16.7, npl: 1.6, llr: "≈ 100 (bình quân; trung vị ≈ 70, VinaCapital 1/2025)",
  ldr: 106, nim: 3.4, credit: 15.08,
  room: "Mục tiêu 15%, thực tế 15,08%"
};
P("p11").stock = {
  roe: "Cải thiện dần từ đáy ≈ 10% của 2023 (Vietcap)",
  revMix: "Margin tăng mạnh (TCBS +64%); tự doanh yếu ở quý 2/2024 do thị trường điều chỉnh",
  brokerShare: "Top 10 ≈ 68 (HOSE 2024)",
  gtgd: "≈ 21.100 (tự suy)"
};
P("p11").forecasts.push({
  turn: "06/2024", type: "peak", correct: false,
  before: { when: "đầu 2024 (bài chưa rõ ngày)",
    text: "Quỹ PYN Elite (Phần Lan) dự báo VN-Index có thể lập đỉnh lịch sử 1.700 điểm vào cuối 2024 (chỉ có tiêu đề bài, chưa đọc nội dung).",
    source: "The Investor" },
  after: { when: "06–12/2024",
    text: "VN-Index chạm đỉnh khoảng 1.301 giữa tháng 6 (hoặc kẹp trong 1.165–1.300), chạm vùng 1.300 sáu lần nhưng không giữ được; đóng cửa năm 1.266,78, thấp xa 1.700.",
    source: "The Investor, Lao Dong" }
});
P("p11").lessons = [
  "Vùng 1.300 bị thử sáu lần trong năm mà không vượt: kháng cự tâm lý và khối ngoại bán ròng kỷ lục kìm chỉ số.",
  "Dự báo mục tiêu cuối năm quá cao so với thực tế (1.700 so với 1.266,78): bài học giảm kỳ vọng vào các con số tròn."
];
P("p11").notes.push(
  "Ranh giới 2024: từ 01/2024 đến 12/2024 (VN-Index 1.129,93 đến 1.266,78, +12,11%). 9/1/2024 đóng cửa 1.158,59 (đỉnh 15 tuần).",
  "5/8/2024: VN-Index giảm 3,92% (48,53 điểm) còn 1.188,07, giảm mạnh nhất kể từ 15/4, trùng cú sốc thị trường Hàn Quốc.",
  "Định giá: P/E 2024 là 13,42 lần (số cuối năm, so 14,75 lần cuối 11/2025). P/B 1,7 lần là mốc cuối tháng 1/2025 (Agriseco), P/E khi đó khoảng 13; trung bình 5 năm là P/E 14,5 và P/B 2,0. Chưa có số tách riêng cuối 2023.",
  "Margin cuối 2024 khoảng 245 nghìn tỷ đồng (tăng 13 nghìn tỷ so với cuối quý 3).",
  "Ngân hàng 2024: NPL 1,6% (ACBS); LLR bình quân giảm từ trên 150% hai năm trước xuống khoảng 100%, trung vị khoảng 70% (VinaCapital); LDR ngành 106% ở H1/2024; NIM các ngân hàng niêm yết 3,4% quý 3/2024; ROE toàn ngành 16,7% (9 tháng 2024, theo HDS). Nợ nhóm 5 của 25 ngân hàng niêm yết đạt 118,9 nghìn tỷ, tăng 39,3% trong năm.",
  "Ghi chú dữ liệu cá nhân: số mua ròng 77,7 nghìn tỷ chỉ tính trên HOSE."
);
P("p11").sources.push(
  { t: "VnEconomy: FiinTrade, nhà đầu tư cá nhân mua ròng gần 78.000 tỷ năm 2024", u: "https://vneconomy.vn/fiintrade-nha-dau-tu-ca-nhan-mua-rong-gan-78-000-ty-nam-2024-nhung-phan-lon-du-dinh.htm" },
  { t: "Thị trường tài chính tiền tệ: Bán ròng kỷ lục 2024, khối ngoại có quay lại mua ròng 2025", u: "https://thitruongtaichinhtiente.vn/ban-rong-ky-luc-nam-2024-khoi-ngoai-lieu-co-quay-lai-mua-rong-nam-2025-65046.html" },
  { t: "24hMoney: Tổng kết 2024, chia sẻ 2025", u: "https://24hmoney.vn/news/tong-ket-2024-chia-se-2025-c30a2477658.html" },
  { t: "Vietstock: Market's margin debt hit new record-high", u: "https://en.vietstock.vn/2025/01/markets-margin-debt-hit-new-record-high-36-598758.htm" },
  { t: "ACBS: Báo cáo ngành ngân hàng (12/2024)", u: "https://acbs.com.vn/Files/Domains/ACBS/WFL-1585/241212013647-1015-1015000002.pdf" },
  { t: "VinaCapital: Positive outlook for Vietnam's banking sector in 2025", u: "https://vinacapital.com/wp-content/uploads/2025/01/20250109VinaCapital-Insights-Positive-Outlook-for-Vietnams-Banking-Sector-in-2025.pdf" },
  { t: "Vietcap: Brokerage sector update 10/2024", u: "https://www.vietcap.com.vn/api/cms-api/uploads/file/202410/BrokerageSectorUpdate-20241011.pdf" },
  { t: "The Investor: VN-Index may reach 1,700 by end-2024 (PYN Elite)", u: "https://theinvestor.vn/vn-index-may-reach-record-high-of-1700-by-end-2024-finish-fund-pyn-elite-d10346.html" },
  { t: "The Investor: VN-Index suffers sharpest fall in 4 months (8/2024)", u: "https://theinvestor.vn/vn-index-suffers-sharpest-fall-in-4-months-d11606.html" }
);

/* ---------- Giai đoạn 12: 2025 ---------- */
Object.assign(P("p12"), { from: "01/2025", to: "12/2025", vnFrom: 1266.78, vnTo: 1784.49 });
P("p12").macro.credit = "19,1 (cả năm, DTiNews; 17,87 tại 24/12/2025)";
P("p12").flow = {
  pe: "17,3 (Vietstock; bỏ nhóm Vingroup 14,6). Vietcap: 15,3 (đầu 1/2026)",
  pb: "1,7 (cuối 1/2025, Agriseco); chưa có số cuối 2025",
  gtgd: 28600,
  foreign: "Bán ròng 134,8–136 nghìn tỷ đồng, kỷ lục; bán ròng 9 tháng, mua ròng 3 tháng; sở hữu nước ngoài trên HOSE còn gần 15%, thấp nhất 13 năm",
  individual: "Chưa có số cả năm",
  domesticOrg: "Chưa có số cả năm (tự doanh đóng góp hơn nửa lợi nhuận gộp ngành CTCK 9 tháng)",
  margin: "≈ 370.000 (cuối Q3/2025); kỷ lục 280.000 (cuối Q1/2025); margin/VCSH toàn thị trường trên 100% (cuối Q2/2025)",
  newAcc: 2500,
  eps: "Lợi nhuận ròng niêm yết: +33,6% (Q2), +41,8% (Q3), HOSE +44,7% (Q4) so cùng kỳ"
};
P("p12").spread = {
  breadth: "Chưa có số cả năm (phiên cuối năm: 134 mã tăng, 185 mã giảm)",
  exTop: "VN-Index +40,9%; bỏ VIC và VHM: khoảng +11,5% (TỰ ƯỚC TÍNH từ điểm đóng góp, thô)",
  spreadLevel: "Cao (tự đánh giá: VIC và VHM chiếm khoảng 72% số điểm tăng cả năm)"
};
P("p12").bank = {
  roe: "17,0 (9 tháng 2025, HDS; cùng kỳ 2024: 16,7)",
  npl: "2,0–2,2 (HDS, 9 tháng 2025)",
  llr: "84,3 (cuối Q3/2025); đáy 79,8 (Q2/2025). Cả năm: SSI ghi 89,3, so 105 của 2024",
  ldr: "Tiền gửi 28 ngân hàng niêm yết +15%, tín dụng +19% (hết 2025): LDR tăng",
  nim: "Mở rộng thêm 10 điểm cơ bản so với quý trước ở Q4/2025 (SSI)",
  credit: "19,1",
  room: "Mục tiêu 16%, thực tế cả năm 19,1%",
  fromPeak: "Chưa có số cho 2025"
};
P("p12").stock = {
  roe: "ROE bình quân 5 năm ≈ 10; dự báo 2026: 15 (VNDirect). Lợi nhuận toàn ngành 2025 ≈ 39.200 tỷ đồng, cao nhất từ khi thị trường thành lập",
  pb: "≈ 1,9 bình quân ngành; nhóm đầu 2,1–2,8 (nguồn không ghi ngày)",
  marginRatio: "Trên 100 (cuối Q2/2025, toàn thị trường)",
  revMix: "Tự doanh đóng góp hơn một nửa lợi nhuận gộp 9 tháng đầu 2025; margin lập kỷ lục",
  brokerShare: "Top 10: 68,5; VPS 15,95 (đầu bảng), SSI 11,53 (cao nhất 5 năm), TCBS thứ 3",
  gtgd: 28600,
  fromPeak: "Chưa có số cho 2025"
};
P("p12").focus = {
  vingroupContribution: "VIC +280,6 điểm, VHM +91 điểm (cả nhóm Vin tới 396 điểm); VIC, VHM, VRE chiếm 21% vốn hóa nhưng 67% số điểm tăng",
  exVingroup: "≈ +11,5% (TỰ ƯỚC TÍNH, thô). Riêng tháng 11/2025: VN-Index +3,1%, bỏ nhóm Vingroup −1,2%",
  otherStocks: "Chưa có",
  bankGroupFromPeak: "Chưa có",
  stockGroupFromPeak: "Chưa có"
};
P("p12").lessons = [
  "Chỉ số tăng 40,9% nhưng khoảng 72% số điểm đến từ hai mã VIC và VHM: chỉ số không đại diện cho túi tiền của đa số cổ phiếu.",
  "Cú sập tháng 4 (xuống 1.132,79) hồi lại hết trong năm: người bán tháo ở đáy bỏ lỡ gần 58% mức hồi phục đến cuối năm.",
  "Khối ngoại bán ròng kỷ lục (khoảng 135 nghìn tỷ) mà chỉ số vẫn lập đỉnh: dòng tiền trong nước (cá nhân, margin) là động lực chính.",
  "Tháng 11/2025: chỉ số tăng 3,1% nhưng bỏ nhóm Vingroup thì giảm 1,2%: phân hóa lộ rõ ngay trong một tháng."
];
P("p12").notes.push(
  "Ranh giới 2025: 01/2025 đến 12/2025 (1.266,78 đến 1.784,49, +40,9%). Điểm ngoặt thực tế: đáy 8/4/2025 (1.132,79) rồi lên tới đỉnh khoảng tháng 12/2025 đến 1/2026.",
  "Diễn biến nửa cuối 2025: tháng 9 giảm 3,5%, tháng 10 giảm khoảng 1,6% (đóng cửa 31/10: 1.640). 20/10/2025: giảm 94,76 điểm (5,47%) còn 1.636,43, mức giảm điểm lớn nhất 25 năm theo The Investor (trước đó chỉ số ≈ 1.731). 7/11/2025: 1.599,10. Tháng 11 tăng 2,3–3,1% (hai nguồn lệch). Đáy 52 tuần 1.582,26 nhiều khả năng nằm trong tháng 11/2025. Hai nguồn cùng gọi là 'mức giảm lớn nhất': 3/4 (−6,68%) và 20/10 (−94,76 điểm); khác nhau ở cách tính (phần trăm hay điểm).",
  "Mức đỉnh 2025: 1.784,49 là điểm đóng cửa cuối năm; các nguồn ghi 1.788,40 (5/1/2026) và 1.805 (cuối tháng 12) cho đỉnh, chưa thống nhất.",
  "P/E cuối 2025: 17,3 lần (Vietstock, bỏ Vingroup 14,6), hay 15,3 lần (Vietcap, đầu 1/2026), 15,8 lần (25/12/2025). Chênh nhau do cách tính, chưa phân biệt trailing hay forward.",
  "Ngân hàng 2025: tiền gửi 28 ngân hàng niêm yết đạt khoảng 12,8 triệu tỷ (+15%), tín dụng +19%. NPL toàn ngành 2,0–2,2% (9 tháng). Cho cả năm, SSI ghi LLR 89,3% so với 105% của 2024, còn HDS ghi 84,3% ở Q3; hai nguồn khác thời điểm.",
  "Chứng khoán 2025: lợi nhuận toàn ngành khoảng 39.200 tỷ đồng (ước tính từ khoảng 80 doanh nghiệp). Một nguồn ghi ROE bình quân toàn ngành chỉ khoảng 3,2% do tăng vốn mạnh năm 2025 làm mẫu số phình to, trái với ROE bình quân 5 năm khoảng 10% ở nguồn khác; chưa xác nhận.",
  "Margin: kỷ lục 280 nghìn tỷ (cuối Q1/2025), khoảng 370 nghìn tỷ (cuối Q3/2025). Margin/vốn hóa thị trường: 12,8% (cuối 2025). Vốn chủ sở hữu CTCK toàn ngành: 287 nghìn tỷ (Q2/2025).",
  "Thanh khoản 2025 tăng khoảng 33% so với 2024.",
  "Điều còn thiếu: số mã tăng/giảm cả năm, dòng tiền cá nhân và tổ chức trong nước cả năm, mức giảm từ đỉnh của hai nhóm ngành trong 2025."
);
P("p12").sources.push(
  { t: "Vietstock: Record highs, structural change shape Việt Nam's stock market in 2025", u: "https://en.vietstock.vn/2025/12/record-highs-structural-change-shape-viet-nams-stock-market-in-2025-36-627252.htm" },
  { t: "Vietstock: Stock market posts resilient 2025 performance (P/E)", u: "https://en.vietstock.vn/2025/12/stock-market-posts-resilient-2025-performance-36-626618.htm" },
  { t: "The Investor: VN-Index records sharpest drop in 25-year history (20/10/2025)", u: "https://theinvestor.vn/vietnams-benchmark-vn-index-records-sharpest-drop-in-25-year-history-d17398.html" },
  { t: "Nhân Dân: VN-Index giảm 2,65% tuần đến 7/11/2025", u: "https://en.nhandan.vn/infographic-vn-index-closes-week-in-red-with-265-decline-post155159.html" },
  { t: "VCCI: VN-Index tăng 3,1% tháng 11, bỏ Vingroup giảm 1,2%", u: "https://en.vcci.com.vn/vcci-news/vn-index-rises-31-in-nov-finnish-fund-pyn-elite-records-58-113978" },
  { t: "Vietstock: Brokerage competition tightens as market shares narrow", u: "https://en.vietstock.vn/2026/01/brokerage-competition-tightens-as-market-shares-narrow-36-627861.htm" },
  { t: "Vietstock: HOSE announces Q4 brokerage rankings", u: "https://en.vietstock.vn/2026/01/hose-announces-q4-brokerage-rankings-vpbank-securities-breaks-into-top-10-36-628054.htm" },
  { t: "Vietstock: Margin lending soars to historic highs (4/2025)", u: "https://en.vietstock.vn/2025/04/margin-lending-soars-to-historic-highs-amid-market-volatility-36-610213.htm" },
  { t: "HDS: Ngành ngân hàng 9 tháng 2025 và triển vọng", u: "https://hdbs.vn/wp-content/uploads/2025/12/HDS_Nganh-Ngan-hang-9-thang-nam-2025-va-Trien-vong.pdf" },
  { t: "Vietstock: 2025 profits mixed amid strong energy and farming results", u: "https://en.vietstock.vn/2026/02/2025-profits-mixed-amid-strong-energy-and-farming-results-36-629105.htm" },
  { t: "DTiNews: Mục tiêu tín dụng 2026, thực tế 2025 đạt 19,1%", u: "https://dtinews.dantri.com.vn/print/20260303035453751.htm" },
  { t: "VnEconomy: Giá cổ phiếu nhóm ngân hàng, chứng khoán đã vượt tốc độ tăng lợi nhuận", u: "https://vneconomy.vn/gia-co-phieu-nhom-ngan-hang-chung-khoan-da-vuot-toc-do-tang-truong-loi-nhuan.htm" },
  { t: "24hMoney: Ngành chứng khoán Việt Nam, định giá, kỳ vọng và rủi ro", u: "https://24hmoney.vn/news/nganh-chung-khoan-viet-nam-dinh-gia-ky-vong-va-rui-ro-c30a2787957.html" }
);

/* ---------- Giai đoạn 13: 2026 ---------- */
Object.assign(P("p13"), { from: "01/2026", to: "11/2026", vnFrom: 1784.49, vnTo: 1697.14 });
Object.assign(P("p13").flow, {
  pe: "Chưa có số 2026",
  pb: "Chưa có số 2026 cho cả thị trường (VCB ≈ 1,7)",
  individual: "Chưa có số; nhiều chuyên gia nhận định nhà đầu tư cá nhân có tài khoản và tiền nhưng đứng ngoài (tài khoản mới vẫn 346 nghìn trong tháng 3)",
  domesticOrg: "Chưa có số",
  eps: "Lợi nhuận ròng niêm yết Q2/2026 +25,6% so cùng kỳ (HOSE Q2: khoảng 220 nghìn tỷ); dự báo cả năm +17,3% (MBS)"
});
P("p13").flow.foreign = "Tuần tới 20/11/2026: bán ròng hơn 3,38 nghìn tỷ; tháng 8/2026: bán ròng 1,74 nghìn tỷ; 6 nghìn tỷ trong tuần đầu tháng 2. Có nhịp mua ròng ngắn (một phiên 6/11, sau chuỗi 10 phiên bán ròng)";
P("p13").spread = {
  breadth: "27/27 cổ phiếu ngân hàng niêm yết dưới đỉnh năm 2026 (hết 10/2026)",
  exTop: "Chưa có",
  spreadLevel: "Cao (tự đánh giá: VN-Index −5% từ đầu năm nhưng BID −43%, VCB −36%, CTG −30% so với đỉnh)"
};
P("p13").bank = {
  pe: 10.9,
  pb: "1,4–1,54 cả ngành (Shinhan, KBSV; hai nguồn lệch). VCB ≈ 1,7, thấp nhất hơn 10 năm (từng trên 3 lần)",
  roe: "Dự báo 2026: 18 (một nguồn); chưa có số thực",
  npl: 2.0,
  llr: "≈ 80, thấp nhất 5 năm (FiinRatings)",
  ldr: "114,2 (LDR thuần Q1/2026, TAB). Bình quân 29 ngân hàng cuối Q3/2026: 91,68, cuối Q2 là 95,49 (thay đổi cách tính mẫu số)",
  nim: "Chưa có số ngành; Q3/2026 lợi nhuận ngành +20% so cùng kỳ",
  credit: 11.59,
  room: "Mục tiêu 15%. Quý 1 không vượt quá 25% mục tiêu năm; tín dụng bất động sản không vượt mức tăng tín dụng chung cuối 2025",
  fromPeak: "BID −43%, VCB −36%, CTG −30% so với đỉnh (đến 20/11/2026). 27/27 mã dưới đỉnh năm, giảm trung bình 18,72% (hết 10/2026)"
};
P("p13").stock = {
  pb: "Chưa có",
  roe: "Dự báo 2026: 15 (VNDirect). Quý 1/2026: lợi nhuận gộp ngành +39,3%, biên giảm do mảng đầu tư",
  marginRatio: "Margin/vốn hóa thị trường 14,1% (3/2026), cao hơn 12,8% cuối 2025",
  revMix: "Q2/2026: nhiều CTCK lãi kỷ lục nhờ margin và tự doanh, nhiều CTCK khác lãi giảm mạnh do đầu tư kém; phí 'zero fee' gây sức ép lên môi giới",
  brokerShare: "Top 10 CTCK nắm hơn 62% dư nợ margin toàn thị trường (cuối 9/2026)",
  gtgd: 29300,
  fromPeak: "Chưa có chỉ số ngành. SSI mất 22,7% vốn hóa trong tháng 8/2026 (một phần do chi cổ tức); ngày 21/7 SSI sát mức sàn (−1.550 đồng còn 22.700)"
};
P("p13").focus = {
  vingroupContribution: "VIC là điểm tựa nhiều phiên (27/10/2026 +1,35%); 3/11 VIC −3,31% làm chỉ số mất hơn 12 điểm. Chưa có đóng góp cả năm",
  exVingroup: "Chưa có",
  otherStocks: "Chưa có",
  bankGroupFromPeak: "BID −43%, VCB −36%, CTG −30% (nhóm Big 3, đến 20/11/2026); trung bình 27 mã −18,72% (hết 10/2026)",
  stockGroupFromPeak: "Chưa có chỉ số ngành. Vốn hóa các CTCK mất hơn 48 nghìn tỷ đồng ở một đợt giảm (chưa rõ thời điểm chính xác)"
};
P("p13").lessons = [
  "Lợi nhuận ngành ngân hàng tăng khoảng 20% trong Q3/2026 nhưng giá cổ phiếu vẫn giảm mạnh: khi Fed tăng lãi suất, lạm phát lên 5,5% và khối ngoại bán ròng, định giá co lại nhanh hơn lợi nhuận tăng.",
  "VCB giảm 36% từ đỉnh, P/B còn khoảng 1,7 (thấp nhất hơn 10 năm): cổ phiếu đầu ngành cũng không an toàn khi dòng vốn ngoại rút.",
  "Chất lượng tài sản đang xấu đi ở một số ngân hàng dù lợi nhuận vẫn tăng: nhìn LLR và nợ nhóm 2, không chỉ nhìn lợi nhuận.",
  "Chỉ số chỉ giảm 5% từ đầu năm nhưng nhiều cổ phiếu giảm 30–43% từ đỉnh: phân hóa che bớt mức thua lỗ thực tế của người cầm cổ phiếu ngân hàng."
];
P("p13").notes.push(
  "Ranh giới 2026: 01/2026 đến 11/2026 (1.784,49 đến 1.697,14 ngày 23/11, −4,9%).",
  "Diễn biến 2026: đầu năm lên trên 1.900 (tháng 1), rồi giảm gần 11% trong tháng 3 trong bối cảnh xung đột Trung Đông (SSI −6%, HCM −4,7% một phiên đầu tháng 3). Đỉnh khoảng 1.936,55 (15/5). Một nguồn ghi sau khi về 1.651 chỉ số hồi lên 1.776 trong sáu phiên (chưa rõ tháng). 20/7: VN-Index −3,58%, giảm lớn thứ ba năm 2026. 31/8: 1.831,56 (từ khoảng 1.720). 26/10: vượt 1.780 rồi quay đầu. 2/11: 1.710,72. 20/11: 1.688,79. 23/11: 1.697,14.",
  "Ngân hàng giảm: ngày 3/11 bị bán mạnh MBB, VCB, ACB; ngày 18/11 VPB, TCB, BID, MBB; khối ngoại bán ròng hơn 7,3 nghìn tỷ cổ phiếu VCB từ đầu năm. VCB giảm khoảng 31–36% từ đỉnh (các nguồn lệch do mốc đỉnh khác nhau).",
  "Quý 3/2026 ngành ngân hàng: lợi nhuận tăng khoảng 20% nhưng một số báo cáo ghi chất lượng tài sản suy giảm rõ rệt: nợ nhóm 2 toàn ngành tăng hai quý liên tiếp lên 1,38%. Tỷ lệ LDR bình quân 29 ngân hàng cuối Q3 là 91,68%, giảm so với 95,49% cuối Q2 (đổi cách tính mẫu số), không phải do tín dụng giảm.",
  "Chứng khoán 2026: Q3 dự báo nhiều áp lực. Margin cuối Q1/2026: 405–423,7 nghìn tỷ (hai nguồn). VPBankS đặt mục tiêu margin 50.000 tỷ cho riêng mình. Top 10 CTCK cầm 62% margin toàn thị trường.",
  "Định giá: VCB P/B khoảng 1,7 (thấp nhất hơn 10 năm). Chưa có P/B tách riêng ngành Chứng khoán 2026 và P/E VN-Index 2026.",
  "Điểm cần xác nhận từ số liệu: mô tả 'nhóm ngân hàng và chứng khoán điều chỉnh 30–70%' đúng với BID (−43%), VCB (−36%), CTG (−30%); chưa có số cho nhóm Chứng khoán."
);
P("p13").sources.push(
  { t: "CafeF: Cổ phiếu ngân hàng lớn nhất sàn chứng khoán rơi xuống đáy 19 tháng", u: "https://cafef.vn/co-phieu-ngan-hang-lon-nhat-san-chung-khoan-viet-nam-roi-xuong-day-19-thang-khoi-ngoai-ban-rong-hon-7300-ty-dong-thi-gia-giam-gan-31-tu-dinh-188261117153156458.chn" },
  { t: "Investing.com (Vietstock): Big 3 ngân hàng giảm hơn 30% từ đỉnh", u: "https://vn.investing.com/news/stock-market-news/big-3-ngan-hang-giam-hon-30-tu-dinh-nhom-tu-nhan-ap-sat-ve-quy-mo-von-hoa-2770926" },
  { t: "Dân Trí: Chứng khoán lại giảm mạnh, cổ phiếu ngân hàng bị bán tháo (2/11/2026)", u: "https://dantri.com.vn/kinh-doanh/chung-khoan-lai-giam-manh-co-phieu-ngan-hang-bi-ban-thao-20261102155021622.htm" },
  { t: "Investing.com (Vietstock): Tỷ lệ LDR sụt giảm cuối quý 3/2026", u: "https://vn.investing.com/news/economy-news/ty-le-ldr-sut-giam-cuoi-quy-32026-du-dia-thuc-hay-hieu-ung-chinh-sach-2769714" },
  { t: "Gia Huy: Triển vọng ngành ngân hàng Q3/2026", u: "https://chungkhoancoban123.substack.com/p/trien-vong-nganh-ngan-hang-q32026" },
  { t: "VantageCore: Kết quả kinh doanh ngành ngân hàng Q3/2026, chất lượng tài sản suy giảm", u: "https://vantagecore.substack.com/p/cap-nhat-ket-qua-kinh-doanh-nganh" },
  { t: "Vietnam.vn: Vốn hóa công ty chứng khoán mất hơn 48.000 tỷ đồng", u: "https://www.vietnam.vn/en/von-hoa-cong-ty-chung-khoan-mat-hon-48-000-ti-dong" },
  { t: "The Investor: Retail investors face changing Vietnam stock market landscape", u: "https://theinvestor.vn/retail-investors-face-changing-vietnam-stock-market-landscape-expert-d20303.html" },
  { t: "Vietstock: Q2 earnings grow over 25% driven by non-financial businesses", u: "https://en.vietstock.vn/2026/08/q2-earnings-grow-over-25-driven-by-non-financial-businesses-36-640325.htm" },
  { t: "Vietstock: Credit growth plans at 15% in 2026", u: "https://en.vietstock.vn/2026/01/credit-growth-plans-at-15-in-2026-focusing-on-macroeconomic-stability-37-628020.htm" },
  { t: "The Investor: SSI chairman questions 'panic' amid Middle East conflict (3/2026)", u: "https://theinvestor.vn/ssi-securities-chairman-questions-panic-in-vietnams-stock-market-amid-middle-east-conflict-d18553.html" }
);

/* =========================================================
   ĐỢT 4: BỔ SUNG 2023 VÀ 2024 (tra 24/11/2026)
   ========================================================= */
Object.assign(P("p10").flow, {
  newAcc: 395.29,
  margin: "Trên 170.000 cuối Q4/2023 (BSC: 168.000; VnBusiness: 172.000); cuối Q3/2023: 165.000"
});
P("p10").bank = {
  npl: "1,9 (VIS Rating, mức cao nhất 5 năm). Top 25 ngân hàng niêm yết: 2,24 cuối Q3/2023, cao nhất từ 2017",
  llr: "Từng ngân hàng cuối 2023: BIDV 192; CTG 167; VietinBank 160",
  ldr: "CTG 80,7 (từng ngân hàng, theo Thông tư 36)",
  nim: "Cải thiện khoảng 10 điểm cơ bản ở Q4/2023 do chi phí vốn giảm, nhưng nhiều ngân hàng vẫn thấp hơn cùng kỳ",
  casa: "Q4/2023 từng ngân hàng: MBB 40,2 (cao nhất nhóm theo dõi); VCB 35,2; CTG 22,2",
  cir: "≈ 41 (bình quân ngân hàng niêm yết, giảm khoảng 2 điểm %; nhiều ngân hàng lớn dưới 35)",
  credit: 13.71
};
P("p10").stock = {
  roe: "Vietcap (công ty): 7,1 cả 2023; bình quân CTCK đầu ngành chạm đáy ≈ 10",
  revMix: "Margin đóng góp 35–45% lợi nhuận gộp ngành trong 5 năm; HSC: margin 1.066 tỷ = 47% doanh thu. Môi giới Vietcap: lợi nhuận trước thuế −47%",
  brokerShare: "VPS 19,06 (HOSE 2023); SSI 9,84; HSC 5,35 (Q4); Vietcap 4,47 (hạng 8). Top 10 gần 70"
};
P("p10").notes.push(
  "Tài khoản mới 2023: 395.290 (đã trừ số lớn tài khoản không hoạt động bị đóng); tài khoản cá nhân trong nước cuối 2023 khoảng 7,23 triệu.",
  "Ngân hàng 2023: tất cả số liệu cấp ngành là ước tính của VIS Rating hoặc tổng hợp báo chí; các chỉ số theo từng ngân hàng (LLR, CASA, LDR) là của riêng ngân hàng đó, không phải bình quân ngành. Chưa có ROE, P/B toàn ngành 2023.",
  "Chứng khoán 2023: dư nợ margin toàn ngành 165 nghìn tỷ cuối Q3/2023. Chưa có P/B, ROE bình quân toàn ngành.",
  "Chưa có cho 2023: P/E, P/B VN-Index; GTGD bình quân; dòng tiền cá nhân, tổ chức trong nước; độ rộng và mức phân hóa; nhóm Vingroup; mức giảm từ đỉnh."
);
P("p10").sources.push(
  { t: "VIR: Asset quality notable in banks' 2023 business results", u: "https://vir.com.vn/asset-quality-notable-in-banks-2023-business-results-108816.html" },
  { t: "Vietstock: Banks containing threats of bad debt", u: "https://en.vietstock.vn/2024/01/banks-containing-threats-of-bad-debt-37-538048.htm" },
  { t: "Vietstock: Banks saw mixed 2023", u: "https://en.vietstock.vn/2024/01/banks-saw-mixed-2023-37-534625.htm" },
  { t: "The Investor: Vietnam welcomes 395,000 new securities accounts in 2023", u: "https://theinvestor.vn/vietnam-welcomes-395000-new-securities-accounts-in-2023-d8100.html" },
  { t: "Vietcap: Profit before tax VND571bn in full-year 2023", u: "https://www.vietcap.com.vn/en/news/vietcap-achieves-profit-before-tax-of-vnd571bn-in-full-year-2023" },
  { t: "HSC: Kết quả kinh doanh Q4/2023 và lũy kế 2023", u: "https://hsc.com.vn/en/thong-cao-bao-chi/hsc-cong-bo-ket-qua-kinh-doanh-q42023-va-luy-ke-nam-2023.html" },
  { t: "Vietstock: Amid margin boom, securities companies report impressive Q3 profits", u: "https://en.vietstock.vn/2023/10/amid-margin-boom-securities-companies-report-impressive-q3-profits-36-525715.htm" }
);

P("p11").flow.newAcc = "Gần 2.000 (tài khoản trong nước, tổng cộng hơn 9,2 triệu cuối 2024)";
P("p11").focus = {
  vingroupContribution: "Chưa có số điểm cả năm. Khối ngoại bán ròng mạnh VHM, FPT, VCB, BID trong năm",
  exVingroup: "Chưa có",
  otherStocks: "Chưa có",
  bankGroupFromPeak: "Chưa có",
  stockGroupFromPeak: "Chưa có"
};
P("p11").notes.push(
  "Tài khoản: tài khoản trong nước vượt 9,2 triệu cuối 2024 (cuối 2023: khoảng 7,23 triệu cá nhân); tài khoản khối ngoại 47.780. Trung bình mở mới hơn 166 nghìn mỗi tháng.",
  "VCB dẫn đầu vốn hóa cuối 2024 (509.725 tỷ đồng); khối ngoại bán ròng chủ yếu VCB, BID, VHM, FPT.",
  "Chưa có cho 2024: độ rộng thị trường cả năm, đóng góp điểm của từng mã lớn, mức giảm từ đỉnh của hai nhóm ngành, P/E và P/B ngành Chứng khoán."
);
P("p11").sources.push(
  { t: "Vietstock: Banks deliver bright profit picture (2024)", u: "https://en.vietstock.vn/2025/01/banks-deliver-bright-profit-picture-37-596599.htm" },
  { t: "VietnamNet: Vietnam's top banks hit record profits, 12 surpass 10 trillion VND in 2024", u: "https://vietnamnet.vn/en/vietnam-s-top-banks-hit-record-profits-12-surpass-10-trillion-vnd-in-2024-2368286.html" },
  { t: "The Investor: Securities accounts in Vietnam hit 9.3 mln, 99% owned by locals", u: "https://theinvestor.vn/securities-accounts-in-vietnam-hit-93-mln-99-owned-by-locals-d14061.html" },
  { t: "VnExpress: Stocks close 12% higher in 2024", u: "https://e.vnexpress.net/news/business/markets/stocks-close-12-higher-in-2024-4834171.html" }
);

/* =========================================================
   ĐỢT 5: RÚT GỌN GIÁ TRỊ THÀNH "NHÃN: SỐ" (2023–2026)
   Quy ước:
   - Nguồn mâu thuẫn: lấy TRUNG BÌNH các số.
   - "≈" là số suy ra từ số khác (sai số nhỏ). Cách suy ghi ở `notes`.
   - Chi tiết, khoảng giá trị gốc và nguồn nằm ở khối "Ghi chú dữ liệu".
   ========================================================= */
BLOCKS.macro = [
  { k: "gdp",         label: "GDP", unit: "%" },
  { k: "cpi",         label: "CPI bình quân", unit: "%" },
  { k: "sbvRate",     label: "Lãi suất điều hành", unit: "%" },
  { k: "fedRate",     label: "Lãi suất FED", term: "fed", unit: "%" },
  { k: "depositRate", label: "Lãi suất tiền gửi 12T", unit: "%" },
  { k: "credit",      label: "Tín dụng tăng", unit: "%" },
  { k: "m2",          label: "Cung tiền M2 tăng", term: "m2", unit: "%" },
  { k: "fx",          label: "USD/VND", term: "fx" },
  { k: "gold",        label: "Vàng thế giới (USD/oz)" }
];
BLOCKS.flow = [
  { k: "pe",         label: "P/E VN-Index", term: "pe" },
  { k: "pb",         label: "P/B VN-Index", term: "pb" },
  { k: "gtgd",       label: "GTGD bq/phiên (tỷ)", term: "gtgd" },
  { k: "foreign",    label: "Khối ngoại ròng (nghìn tỷ)" },
  { k: "individual", label: "Cá nhân ròng (nghìn tỷ)" },
  { k: "domesticOrg",label: "Tổ chức nội ròng (nghìn tỷ)" },
  { k: "margin",     label: "Dư nợ margin (nghìn tỷ)", term: "margin" },
  { k: "newAcc",     label: "Tài khoản mới (nghìn)" },
  { k: "eps",        label: "Lợi nhuận niêm yết tăng", term: "eps", unit: "%" }
];
BLOCKS.spread = [
  { k: "breadth",     label: "Mã tăng", term: "breadth", unit: "%" },
  { k: "exTop",       label: "VN-Index bỏ mã lớn", term: "exTop", unit: "%" },
  { k: "spreadLevel", label: "Mức phân hóa" }
];

/* ---------- 2023 ---------- */
P("p10").macro = { gdp: 5.05, cpi: 3.25, sbvRate: 4.5, fedRate: 5.375, depositRate: "≈ 5,4", credit: 13.71, m2: 10.03, fx: "≈ 24.450", gold: 2062.9 };
P("p10").flow  = { pe: "≈ 13", pb: "≈ 1,7", foreign: -22.8, margin: 170, newAcc: 395 };
P("p10").spread = {};
P("p10").bank = { roe: "≈ 16,5", npl: "≈ 2,1", llr: "≈ 150", ldr: "≈ 103", nim: "≈ 3,5", casa: "≈ 32", cir: 41, credit: 13.71 };
P("p10").stock = { roe: "≈ 10", marginRatio: "≈ 70", revMix: "Margin 35–45% LN gộp", brokerShare: "≈ 70 (top 10)" };
P("p10").notes.push(
  "Quy ước hiển thị: nguồn mâu thuẫn lấy trung bình; dấu ≈ là số suy ra.",
  "Cách suy 2023: Fed 5,375 là điểm giữa của biên 5,25–5,50. Tỷ giá ≈ 24.450 (Vietcombank bán) suy từ mức cuối 2024 là 25.551 và USD tăng 4,5% trong 2024. Lãi suất tiền gửi 12T ≈ 5,4 là suy từ 5,05 đầu 2025 cộng khoảng 0,35 điểm % (đã giảm trong 2024), sai số khoảng ±0,3. P/E ≈ 13 và P/B ≈ 1,7 suy ngược từ số cuối 2024 (13,42 và 1,7) theo chỉ số 1.129,93 và giả định lợi nhuận, giá trị sổ sách tăng khoảng 10% trong 2024, sai số khoảng ±1 lần.",
  "Ngân hàng 2023: NPL ≈ 2,1 là trung bình của 1,9 (VIS Rating) và 2,24 (top 25, Q3/2023). LLR ≈ 150 là mức 'trên 150%' VinaCapital nêu cho hai năm trước 2025. LDR ≈ 103 suy từ 104 (Q1/2024). NIM ≈ 3,5 suy từ 3,4 (Q3/2024, giảm 4 điểm cơ bản so cùng kỳ) cộng cải thiện Q4. ROE ≈ 16,5 suy từ 16,7 (9 tháng 2024). CASA ≈ 32 là trung bình của MBB 40,2, VCB 35,2, CTG 22,2, KHÔNG phải bình quân ngành.",
  "Chứng khoán 2023: margin/VCSH ≈ 70% là margin 170 nghìn tỷ chia vốn chủ sở hữu ngành suy ra khoảng 240 nghìn tỷ (265 cuối 2024 trừ tăng vốn năm 2024)."
);

/* ---------- 2024 ---------- */
P("p11").macro = { gdp: 7.09, cpi: 3.63, sbvRate: 4.5, fedRate: 4.375, depositRate: "≈ 5,0", credit: 15.08, m2: "≈ 11,9", fx: "≈ 25.550", gold: 2624.6 };
P("p11").flow  = { pe: 13.4, pb: "≈ 1,7", gtgd: "≈ 21.100", foreign: -92.4, individual: 77.7, domesticOrg: "≈ +8,7 (tự doanh)", margin: 245, newAcc: "≈ 1.970" };
P("p11").spread = { spreadLevel: "Vừa (tự đánh giá)" };
P("p11").bank = { roe: 16.7, npl: 1.6, llr: 100, ldr: 106, nim: 3.4, credit: 15.08, room: "15 (mục tiêu)" };
P("p11").stock = { roe: "≈ 11", marginRatio: "≈ 92", revMix: "Margin tăng mạnh, tự doanh yếu Q2", brokerShare: 68, gtgd: "≈ 21.100" };
P("p11").focus = {};
P("p11").notes.push(
  "Quy ước 2024: khối ngoại bán ròng −92,4 là trung bình của 90,3 và 94,45.",
  "Cách suy 2024: Fed 4,375 là điểm giữa biên 4,25–4,50 (mức cuối 2024, chưa có văn bản xác nhận trong tìm kiếm). Tỷ giá 25.550 là Vietcombank bán cuối 2024. Lãi suất tiền gửi 12T ≈ 5,0 suy từ 5,05 đầu 2025. M2 ≈ 11,9 tự tính từ Trading Economics. P/B ≈ 1,7 lấy mốc cuối 1/2025. GTGD ≈ 21.100 suy từ 28.600 của 2025 và mức tăng 35,5%. Tài khoản mới ≈ 1.970 nghìn là chênh lệch 9,2 triệu (cuối 2024) và 7,23 triệu (cuối 2023). Margin/VCSH ≈ 92% là 245 chia vốn chủ sở hữu ngành khoảng 265 nghìn tỷ. ROE CTCK ≈ 11 là suy từ đáy 10% năm 2023 và xu hướng cải thiện."
);

/* ---------- 2025 ---------- */
P("p12").macro = { gdp: 8.02, cpi: 3.31, sbvRate: 4.5, fedRate: 3.625, depositRate: "≈ 5,5", credit: 18.5, m2: "≈ 15", fx: "≈ 26.300", gold: 4310 };
P("p12").flow  = { pe: 16.1, pb: "≈ 2,1", gtgd: 29100, foreign: -135.4, margin: "≈ 390", newAcc: 2550, eps: 40 };
P("p12").spread = { exTop: 11.5, spreadLevel: "Cao (tự đánh giá)" };
P("p12").bank = { roe: 17.0, npl: 2.1, llr: 87, ldr: "≈ 110", nim: "≈ 3,4", credit: 18.5, room: "16 (mục tiêu)" };
P("p12").stock = { roe: "≈ 13,5", pb: 1.9, marginRatio: "≈ 120", revMix: "Tự doanh > 50% LN gộp", brokerShare: 68.5, gtgd: 29100 };
P("p12").focus = {};
P("p12").notes.push(
  "Quy ước 2025: khối ngoại −135,4 là trung bình của 134,8 và 136; tài khoản mới 2.550 là trung bình của 2,5 và 2,6 triệu; GTGD 29.100 là trung bình của 28.600 và 29.500; P/E 16,1 là trung bình của 17,3, 15,3 và 15,8; tín dụng 18,5 là trung bình của 17,87 (24/12) và 19,1 (cả năm); LLR 87 là trung bình của 84,3 (HDS, Q3) và 89,3 (SSI); NPL 2,1 là giữa của 2,0–2,2; Lợi nhuận niêm yết +40 là trung bình của 33,6 (Q2), 41,8 (Q3), 44,7 (Q4).",
  "Cách suy 2025: Fed 3,625 là điểm giữa biên 3,50–3,75. Tỷ giá ≈ 26.300 suy từ Vietcombank bán 26.376 (16/11/2025) và mức liên ngân hàng 26.025 cuối 1/2026. Lãi suất tiền gửi 12T ≈ 5,5 suy từ 4,89 (8/2025) và các ngân hàng tăng lãi suất cuối năm (nhiều nơi trên 6). M2 ≈ 15 suy từ tương quan với tín dụng (M2 thấp hơn tín dụng khoảng 3,5 điểm % ở 2023 và 2024); sai số khoảng ±3. P/B ≈ 2,1 suy từ 1,7 (cuối 1/2025) theo chỉ số tăng 41% và giá trị sổ sách tăng khoảng 12%. Margin ≈ 390 nằm giữa 370 (Q3/2025) và khoảng 414 (Q1/2026). LDR ≈ 110 suy từ 106 (2024) nhân tín dụng +19% chia tiền gửi +15%. NIM ≈ 3,4 theo dự báo Vietcap 3,42. ROE CTCK ≈ 13,5 là lợi nhuận 39.200 tỷ chia vốn chủ sở hữu trung bình khoảng 290 nghìn tỷ; một nguồn khác ghi 3,2% (có thể là chỉ số theo quý), chưa dùng. Margin/VCSH ≈ 120 suy từ 370 chia vốn chủ sở hữu khoảng 300 nghìn tỷ. Bỏ Vingroup +11,5% là tự tính: (517,71 − 371,6) / 1.266,78."
);

/* ---------- 2026 ---------- */
P("p13").macro = { gdp: 9.01, cpi: 4.52, sbvRate: 4.5, fedRate: 3.875, depositRate: "≈ 6,8", credit: 11.59, m2: "≈ 8", fx: "≈ 25.800", gold: "≈ 4.830" };
P("p13").flow  = { pe: "≈ 13,5", pb: "≈ 1,9", gtgd: "≈ 25.000", foreign: "≈ −91", margin: "≈ 440", newAcc: "≈ 2.400", eps: "≈ 21" };
P("p13").spread = { breadth: "0/27 NH trên đỉnh", spreadLevel: "Cao (tự đánh giá)" };
P("p13").bank = { pe: 10.9, pb: 1.47, roe: "≈ 18", npl: 2.0, llr: 80, ldr: "≈ 103", credit: 11.59, room: "15 (mục tiêu)", fromPeak: "−36 (Big 3), −19 (TB 27 mã)" };
P("p13").stock = { roe: "≈ 15", marginRatio: "≈ 130", revMix: "LN gộp Q1 +39%", brokerShare: "62 (top 10 margin)", gtgd: "≈ 25.000", fromPeak: "−23 (SSI, tháng 8)" };
P("p13").focus = {};
P("p13").notes.push(
  "Quy ước 2026: P/B ngân hàng 1,47 là trung bình của 1,4 (Shinhan) và 1,54 (KBSV); LDR ≈ 103 là trung bình của 114,2 (LDR thuần Q1) và 91,68 (bình quân 29 ngân hàng Q3, đổi cách tính); margin Q1/2026 là trung bình của 405 và 423,7 (≈ 414); lãi suất tiền gửi ≈ 6,8 là giữa của 6–7,5; vàng ≈ 4.830 là trung bình của 4.923 (đỉnh đầu 2026) và 4.730 (tháng 4); tỷ giá ≈ 25.800 là trung bình của Vietcombank bán 25.730 và 25.880; Big 3 giảm từ đỉnh −36 là trung bình của BID −43, VCB −36, CTG −30.",
  "Cách suy 2026: Fed 3,875 là điểm giữa biên 3,75–4,00 sau lần tăng ngày 16/9. M2 ≈ 8 suy từ tín dụng +11,59% trừ khoảng 3,5 điểm % (sai số ±3). P/E ≈ 13,5 suy từ 16,1 (cuối 2025) theo chỉ số giảm 5% và lợi nhuận trượt tăng khoảng 15%; P/B ≈ 1,9 suy từ 2,1 theo chỉ số và giá trị sổ sách tăng khoảng 10%; cả hai chưa có số công bố. GTGD ≈ 25.000 là bình quân gia quyền giữa 29.300 (6 tháng đầu) và khoảng 19.000 (các tháng còn lại, theo mức tháng 8 là 17.340). Khối ngoại ≈ −91 nghìn tỷ lấy từ một bản tin không ghi ngày, CHƯA kiểm chứng. Margin ≈ 440 suy từ 274,7 nghìn tỷ của top 10 là 62% toàn thị trường (cuối Q3/2026). Tài khoản mới ≈ 2.400 nghìn suy từ 1.780 (7 tháng) cộng khoảng 150 nghìn mỗi tháng cho 4 tháng còn lại. Lợi nhuận niêm yết ≈ 21 là trung bình của Q2 +25,6% và dự báo cả năm +17,3%. ROE ngân hàng ≈ 18 và ROE CTCK ≈ 15 là số dự báo 2026 (một nguồn). Margin/VCSH CTCK ≈ 130 là 440 chia vốn chủ sở hữu khoảng 340 nghìn tỷ (sau đợt tăng vốn)."
);

/* Nhãn cho số liệu CHƯA đủ năm (2026): hiện cạnh giá trị */
P("p13").partial = true;
P("p13").tags = {
  "macro.gdp": "9 tháng", "macro.cpi": "bq 9 tháng", "macro.credit": "đến T9", "macro.m2": "đến T9",
  "macro.fedRate": "24/11", "macro.fx": "T11", "macro.gold": "T1–T4",
  "flow.foreign": "đến T11", "flow.newAcc": "đến T11", "flow.gtgd": "T1–T11", "flow.margin": "cuối Q3", "flow.eps": "Q2 + dự báo",
  "flow.pe": "T11", "flow.pb": "T11",
  "bank.credit": "đến T9", "bank.npl": "Q1", "bank.ldr": "Q1–Q3", "bank.fromPeak": "đến 20/11", "bank.roe": "dự báo",
  "stock.gtgd": "T1–T11", "stock.marginRatio": "T11", "stock.roe": "dự báo"
};

/* =========================================================
   ĐỢT 6: KHỐI VINGROUP + 9 GIAI ĐOẠN TRƯỚC 2023 (tra 24/11/2026)
   Quy ước: nguồn mâu thuẫn lấy trung bình; ≈ là số suy ra.
   "Kiến thức nền" = số tôi nhớ, CHƯA tra được nguồn trực tiếp
   (các trang bảng số liệu bị chặn 403 hoặc không có kết quả).
   ========================================================= */

/* ---- Vàng: trung bình hai nguồn (macrotrends và meltvalue) ---- */
P("p10").macro.gold = 2066;
P("p11").macro.gold = 2615;
P("p12").macro.gold = 4332;

/* ---- Khối Vingroup ---- */
BLOCKS.focus = [
  { k: "vinPoints", label: "Đóng góp điểm (VIC + VHM)" },
  { k: "vinShare",  label: "Tỷ lệ số điểm tăng", unit: "%" },
  { k: "vinPrice",  label: "Giá VIC / VHM (%)" },
  { k: "vinWeight", label: "Tỷ trọng vốn hóa HOSE", unit: "%" },
  { k: "exVin",     label: "VN-Index bỏ Vingroup", unit: "%" }
];
P("p12").focus = { vinPoints: 372, vinShare: 69, vinPrice: "≈ +720 / +205", vinWeight: 21, exVin: 12 };
P("p12").spread.exTop = 12;
P("p13").focus = { vinPoints: "≈ 107 (VIC)", vinShare: "> 100", vinPrice: "≈ +30 / +25", vinWeight: 30, exVin: "≈ −13" };
P("p12").notes.push(
  "Vingroup 2025: điểm đóng góp = VIC 280,6 + VHM 91 = 371,6. Tỷ lệ số điểm tăng lấy trung bình của 67% (phân tích VIC, VHM, VRE) và 71,8% (tự tính 371,6 chia 517,71) = 69%. VN-Index bỏ Vingroup ≈ +12% là trung bình của +11,5% (bỏ VIC, VHM) và +12,5% (bỏ 69% số điểm tăng). Giá cổ phiếu 2025: VIC tăng khoảng 700–738% (trung bình ≈ 720%, chưa rõ đã điều chỉnh chia tách 1:1 hay chưa); VHM tăng khoảng 200–210% (≈ 205%, từ khoảng 40.000 lên 120.000–124.000). Tỷ trọng vốn hóa HOSE 21% là của VIC, VHM, VRE."
);
P("p13").notes.push(
  "Vingroup 2026: VIC đóng góp khoảng 107 điểm từ đầu năm (Vietstock qua DNSE, bài không ghi ngày; chỉ số cả năm đang âm nên tỷ lệ đóng góp lớn hơn 100%). Giá VIC khoảng +30%, VHM khoảng +25% từ đầu năm (DNSE, không rõ ngày, có thể đã cũ). Tỷ trọng cả nhóm (VIC, VHM, VRE, VPL) khoảng 28–33% vốn hóa HOSE, lấy 30. Nửa đầu 2026 bỏ Vingroup, VN-Index giảm 2,5% (Vietstock). Đến 11/2026 ≈ −13% là SUY RA: tỷ trọng đầu năm ≈ 21–22%, nhóm +25%, chỉ số −4,9%, sai số khoảng ±5.",
  "Đỉnh 2026 (lấy trung bình): 1.899,44 (27/2, Finhay); 1.915,37; 1.927,94; 1.936,55 (15/5, Trading Economics) cho ≈ 1.920, đỉnh nằm trong khoảng tháng 2–5/2026. Đáy gần nhất theo Finhay: 1.677,19 ngày 20/10/2026."
);
P("p13").forecasts[0] = {
  turn: "02–05/2026", type: "peak", correct: "partial",
  verdictText: "Gần đúng đỉnh giữa năm, lệch so với mục tiêu cuối năm",
  before: { when: "12/2025–01/2026",
    text: "Mục tiêu VN-Index 2026: SSI 1.920; ACBS 2.040; Vietcap 2.033; VPBankS 2.087; VNDirect 2.099; JP Morgan 2.000 (tích cực 2.200); MBS thấp nhất 1.670–1.750.",
    source: "Vietstock, The Investor, Vietnam News" },
  after: { when: "08–11/2026",
    text: "VN-Index chạm đỉnh khoảng 1.920 (trung bình 4 nguồn) rồi giảm; đóng cửa 1.697,14 ngày 23/11/2026, thấp hơn các mục tiêu cuối năm (trừ MBS). Năm chưa kết thúc.",
    source: "Finhay, Trading Economics, Nhân Dân" }
};

/* ---- Hàm gán nhanh cho giai đoạn cũ ---- */
const setP = (id, o) => Object.assign(P(id), o);
const KTN = "Các số GDP, CPI, Fed, tín dụng, M2, tỷ giá có dấu ≈ lấy từ kiến thức nền, chưa tra được nguồn trực tiếp (các bảng số liệu bị chặn truy cập hoặc không có kết quả).";

/* ---------- 1. 2000–2003 ---------- */
setP("p1", { from: "07/2000", to: "12/2003", vnFrom: 100, vnTo: 166.8 });
P("p1").macro = { gdp: 7.0, cpi: 1.2, fedRate: "6,5 → 1,0", gold: "288 → 417", fx: "≈ 15.700", credit: "≈ 25", m2: "≈ 25" };
P("p1").flow = {};
P("p1").sentiment = "Bong bóng đầu cơ do khan hiếm hàng (2000–2001): chỉ số từ 100 lên 571,04 rồi rơi về khoảng 200 trong 43 phiên; đáy lịch sử 130,91 ngày 24/10/2003.";
P("p1").lessons = [
  "Chỉ số lên gấp 5,7 lần trong khoảng 11 tháng (100 → 571) rồi mất khoảng 65% trong 43 phiên: hàng khan hiếm và đầu cơ dễ tạo bong bóng.",
  "Đáy thực sự đến muộn hơn nhiều so với cú sập đầu tiên (đỉnh 6/2001, đáy 10/2003)."
];
P("p1").notes.push(
  "Mốc chỉ số: khai trương 28/7/2000 với điểm gốc 100 và hai mã niêm yết; đỉnh 571,04 (25/6/2001); đáy 130,91 (24/10/2003). Điểm cuối 2003 ≈ 166,8 là kiến thức nền (Finhay ghi đỉnh năm 2003 khoảng 167).",
  KTN + " GDP/CPI bình quân 4 năm; Fed 6,5% (5/2000) đến 1,0% (2003); vàng cuối 1999 là 288, cuối 2003 là 417 (meltvalue); CPI 2000 là −1,71% (máy tính lạm phát).",
  "Chưa có: P/E, P/B, thanh khoản, khối ngoại, tài khoản, ngân hàng, chứng khoán (thị trường mới, ít mã niêm yết, chưa có thống kê đáng tin)."
);
P("p1").sources.push(
  { t: "Finhay: VN-Index qua các năm 2000–2026", u: "https://www.finhay.com.vn/en/chi-so-vnindex-qua-cac-nam" },
  { t: "VinaCapital: VVF factsheet (đỉnh 571 ngày 25/6/2001)", u: "https://vinacapital.com/wp-content/uploads/2025/07/20250721VinaCapital-VVF-Factsheet-June-2025-v2.pdf" },
  { t: "Baidu Baike: VN Index", u: "https://baike.baidu.com/en/item/VN%20Index/4167709" },
  { t: "Meltvalue: Gold price by year", u: "https://meltvalue.com/gold-price-by-year" }
);

/* ---------- 2. 2004–2006 ---------- */
setP("p2", { from: "01/2004", to: "12/2006", vnFrom: 166.8, vnTo: 751 });
P("p2").macro = { gdp: 8.1, cpi: 7.9, fedRate: "1,0 → 5,25", gold: "417 → 636", fx: "≈ 16.000", credit: "≈ 30", m2: "≈ 30" };
P("p2").flow = {};
P("p2").sentiment = "Chỉ số đứng khoảng 300 đầu 2006 rồi bứt lên 660 (11/2006) và hơn 1.100 chỉ một năm sau; dòng vốn ngoại và tiền cá nhân bắt đầu đổ vào.";
P("p2").lessons = [
  "Nhịp tăng nóng nhất nằm ở cuối giai đoạn (11/2006 trở đi): người vào sớm hưởng lợi, người vào cuối kỳ gặp đỉnh 3/2007."
];
P("p2").notes.push(
  "Mốc chỉ số: đầu 2006 hơn 300 (Finhay); 660 vào 11/2006 (nguồn báo quốc tế). Điểm cuối 2006 ≈ 751 là kiến thức nền.",
  KTN + " Fed 1,0% (cuối 2003) đến 5,25% (2006); vàng 417 đến 636 (meltvalue, đã có nguồn).",
  "Chưa có: P/E, P/B, thanh khoản, khối ngoại, tài khoản, ngân hàng, chứng khoán."
);
P("p2").sources.push(
  { t: "Finhay: VN-Index qua các năm 2000–2026", u: "https://www.finhay.com.vn/en/chi-so-vnindex-qua-cac-nam" },
  { t: "SCMP: A giddy ride in booming Vietnam", u: "https://www.scmp.com/article/583695/giddy-ride-booming-vietnam" },
  { t: "Meltvalue: Gold price by year", u: "https://meltvalue.com/gold-price-by-year" }
);

/* ---------- 3. 2007 ---------- */
setP("p3", { from: "01/2007", to: "12/2007", vnFrom: 751, vnTo: 927.02 });
P("p3").macro = { gdp: 8.5, cpi: 8.3, fedRate: "5,25 → 4,25", gold: "636 → 833", fx: "≈ 16.100", credit: 53, m2: 46.7 };
P("p3").flow = { pe: "≈ 35 (đỉnh 3/2007)" };
P("p3").bank = {};
P("p3").sentiment = "Thị trường được mô tả là đắt nhất thế giới nửa đầu 2007: cá nhân và khối ngoại tranh nhau mua, P/E vượt 35 lần; ước tính 5–6 tỷ USD vốn mới đổ vào chỉ trong khoảng 3 tháng.";
P("p3").lessons = [
  "Đỉnh 1.170,67 (12/3/2007) đi cùng P/E vượt 35 lần, tín dụng tăng 53% và M2 tăng 46,7%: định giá cao cộng tiền quá rẻ là tín hiệu bong bóng.",
  "Từ đỉnh chỉ 6 tuần chỉ số đã về 904 (24/4/2007); đỉnh cũ chỉ được vượt lại sau 11 năm (4/2018)."
];
P("p3").notes.push(
  "Mốc chỉ số: đỉnh 1.170,67 ngày 12/3/2007; giảm về 904 ngày 24/4/2007; đóng cửa năm 927,02. Điểm đầu năm ≈ 751 là kiến thức nền (đầu 2007 khoảng 750).",
  "P/E ≈ 35: một báo cáo của Viet Dragon ghi 35 lần và đỉnh 1.155; Finhay/vnexpress ghi 1.170,67 (số đỉnh dùng là 1.170,67). Tín dụng 53% và M2 46,7% (Vietnamnet, đã có nguồn); CEIC ghi M2 tăng đỉnh 50,5% tháng 10/2007.",
  KTN,
  "Chưa có: P/B, thanh khoản, khối ngoại ròng, tài khoản mới, ngân hàng và chứng khoán."
);
P("p3").sources.push(
  { t: "Finhay: VN-Index qua các năm 2000–2026", u: "https://www.finhay.com.vn/en/chi-so-vnindex-qua-cac-nam" },
  { t: "VnExpress: Những dấu mốc để đời của Vn-Index", u: "https://vnexpress.net/nhung-dau-moc-de-doi-cua-vn-index-2822965.html" },
  { t: "Viet Dragon: Decoding the 1200 of VN-Index after more than 20 years", u: "https://app.researchpool.com/provider/viet-dragon-securities/decoding-the-1200-of-vn-index-after-more-than-20-years-5qxtkuexCS" },
  { t: "CEIC: Vietnam M2 growth", u: "https://www.ceicdata.com/en/indicator/vietnam/m2-growth" },
  { t: "Meltvalue: Gold price by year", u: "https://meltvalue.com/gold-price-by-year" }
);

/* ---------- 4. 2008–2009 ---------- */
setP("p4", { from: "01/2008", to: "12/2009", vnFrom: 927.02, vnTo: 494.77 });
P("p4").macro = { gdp: 5.5, cpi: 14.2, fedRate: "→ 0,125", depositRate: 10.3, credit: "≈ 30", gold: "833 → 1.097" };
P("p4").flow = {};
P("p4").sentiment = "Đến 11/2008 chỉ số mất hơn 70% so với đỉnh; nhiều dự báo đầu 2008 quá lạc quan (HSBC 1.100, Mekong 1.140 cho cuối 2008) trong khi thực tế về 315,62.";
P("p4").lessons = [
  "Chỉ số đi từ 927 xuống 235,50 (−75%) rồi hồi lên 632,69 (22/10/2009): đáy và hồi phục đều rất nhanh.",
  "Cả dự báo lạc quan (1.100) lẫn bi quan (800) đầu 2008 đều lệch xa: dự báo điểm số cuối năm rất kém tin cậy ở thị trường biến động mạnh."
];
P("p4").notes.push(
  "Mốc chỉ số: 2008 kết thúc 315,62 (1stock1: giá bắt đầu 2009); 20/6/2008 ở 366; đáy 235,50 ngày 24/2/2009 (Finhay); đỉnh 2009: 632,69 (22/10, Finhay) hoặc 624,1 (VnExpress), lấy trung bình ≈ 628; cuối 2009 là 494,77 (+56,76%).",
  "Quy ước: lãi suất tiền gửi 10,3 là trung bình bình quân năm 2008 (12,73) và 2009 (7,91) theo chuỗi lãi suất tiền gửi. CPI 2008 các nguồn ghi 19,9 hoặc 23,12 (lấy 21,5), cộng 2009 là 6,9 cho bình quân ≈ 14,2. GDP 2008 là 5,7 (Worldometer), 2009 là 5,3 (kiến thức nền), bình quân 5,5. Tín dụng 2009 tăng 36% (Vietnamnet), 2008 ≈ 24 (kiến thức nền) nên bình quân ≈ 30.",
  "Fed cuối 2008: gần 0 (0–0,25) theo nguồn tìm kiếm. Vàng 833 (cuối 2007) đến 1.097 (cuối 2009) theo meltvalue.",
  KTN,
  "Chưa có: P/E, P/B, thanh khoản, khối ngoại, tài khoản, ngân hàng, chứng khoán."
);
P("p4").sources.push(
  { t: "Finhay: VN-Index qua các năm 2000–2026", u: "https://www.finhay.com.vn/en/chi-so-vnindex-qua-cac-nam" },
  { t: "1stock1: Vietnam VN Index yearly returns", u: "https://www.1stock1.com/1stock1_2625.htm" },
  { t: "VnEconomy: HSBC dừng mua vào thêm cho đến khi", u: "https://vneconomy.vn/hsbc-dung-mua-vao-them-cho-den-khi.htm" },
  { t: "VnEconomy: Chứng khoán nhìn 2007 nghĩ 2008", u: "https://vneconomy.vn/chung-khoan-nhin-2007-nghi-2008.htm" },
  { t: "Vietnamnet: Vietnam credit growth (2007–2009)", u: "https://vietnamnet.vn/en/vietnam-s-credit-to-gdp-hits-134-raising-systemic-risk-concerns-2414167.html" },
  { t: "Meltvalue: Gold price by year", u: "https://meltvalue.com/gold-price-by-year" }
);

/* ---------- 5. 2010–2013 ---------- */
setP("p5", { from: "01/2010", to: "12/2013", vnFrom: 494.77, vnTo: 504.63 });
P("p5").macro = { gdp: 5.9, cpi: 10.8, sbvRate: "15 (đỉnh 2/2012)", depositRate: 12.6, gold: "1.097 → 1.203" };
P("p5").flow = {};
P("p5").bank = { npl: 9.0 };
P("p5").sentiment = "Nợ xấu, lạm phát và siết tín dụng đè nặng thị trường; chỉ số lên 549,51 (5/2010), về 336 (1/2012) rồi hồi dần lên 504,63 cuối 2013.";
P("p5").lessons = [
  "Bốn năm đi ngang quanh 350–550 (cuối kỳ ≈ đầu kỳ): lạm phát cao (CPI 2011 khoảng 18%) và lãi suất điều hành lên 15% (2/2012) giữ thị trường trong biên độ hẹp.",
  "Đáy 2012 (≈ 336) đến sớm hơn lúc ngân hàng công bố nợ xấu cao nhất: thị trường định giá trước."
];
P("p5").notes.push(
  "Mốc chỉ số: cuối 2010: 484,66 (−2,04%); cuối 2011: 351,55 (−27,49%); cuối 2012: 413,73 (+17,69%); cuối 2013: 504,63 (+21,97%). Đỉnh 2010: 549,51; đáy: khoảng 336 (1/2012, Finhay; một nguồn viết khoảng 350). Mốc 2010 do 1stock1 và VnExpress.",
  "Quy ước: CPI 2011 ghi 18,1 hoặc 18,68 (lấy 18,4); bình quân 4 năm 10,8. Lãi suất tiền gửi 12,6 là trung bình bình quân năm 2010 (11,19) và 2011 (13,99). Nợ xấu ≈ 9 là trung bình các ước tính: 4,14% (chính thức, 4/2012), 10% (thống đốc, 6/2012), 13% (Fitch, 2011).",
  "Lãi suất tái cấp vốn đỉnh 15% tháng 2/2012 (CEIC); trần lãi suất huy động giảm 6 lần trong 2012 xuống 8%; VAMC thành lập 2013 (nguồn ghi 2012 hoặc 2013). Lãi suất cho vay giảm 14% còn 9% cuối 2011.",
  "Vàng 1.097 (cuối 2009) đến 1.203 (cuối 2013), đỉnh cuối 2012: 1.676 (meltvalue).",
  KTN,
  "Chưa có: P/E, P/B, thanh khoản, khối ngoại, tài khoản, ROE, LDR, chứng khoán."
);
P("p5").sources.push(
  { t: "1stock1: Vietnam VN Index yearly returns", u: "https://www.1stock1.com/1stock1_2625.htm" },
  { t: "Finhay: VN-Index qua các năm 2000–2026", u: "https://www.finhay.com.vn/en/chi-so-vnindex-qua-cac-nam" },
  { t: "CEIC: Vietnam refinancing rate", u: "https://www.ceicdata.com/en/vietnam/prime-rate-refinancing-rates-and-discount-rate/refinancing-rate" },
  { t: "Vietstock: Bad debts stand at 10pct of 2011 GDP, on the rise", u: "https://en.vietstock.vn/2012/06/bad-debts-stand-at-10pct-of-2011-gdp-on-the-rise-cbank-37-128475.htm" },
  { t: "YCharts: Vietnam deposit interest rate", u: "https://ycharts.com/indicators/viet_nam_deposit_interest_rate" },
  { t: "Meltvalue: Gold price by year", u: "https://meltvalue.com/gold-price-by-year" }
);

/* ---------- 6. 2014–2016 ---------- */
setP("p6", { from: "01/2014", to: "12/2016", vnFrom: 504.63, vnTo: 664.87 });
P("p6").macro = { gdp: 6.3, cpi: 2.5, fedRate: "→ 0,625", gold: "1.203 → 1.152", fx: "21.388 → ≈ 22.400" };
P("p6").flow = {};
P("p6").sentiment = "Hồi phục chậm, lạm phát thấp (CPI bình quân khoảng 2,5%); chỉ số +8,12% (2014), +6,12% (2015), +14,82% (2016).";
P("p6").lessons = [
  "Ba năm tăng tổng cộng khoảng 32% (504,63 → 664,87), chậm hơn nhiều so với 2006 và 2017: giai đoạn tích lũy sau khi nợ xấu được xử lý."
];
P("p6").notes.push(
  "Mốc chỉ số: cuối 2014: 545,63; cuối 2015: 579,03; cuối 2016: 664,87 (1stock1).",
  "Tỷ giá: 21.388 (khoảng 2014, FocusEconomics) và khoảng 22.400 (2016–2017; IMF 22.425 cuối 2017).",
  KTN + " Fed cuối 2016: biên 0,50–0,75 (lấy 0,625). Vàng 1.203 (cuối 2013) đến 1.152 (cuối 2016), đáy 2015 là 1.062 (meltvalue).",
  "Chưa có: P/E, P/B, thanh khoản, khối ngoại, tài khoản, ngân hàng, chứng khoán."
);
P("p6").sources.push(
  { t: "1stock1: Vietnam VN Index yearly returns", u: "https://www.1stock1.com/1stock1_2625.htm" },
  { t: "Meltvalue: Gold price by year", u: "https://meltvalue.com/gold-price-by-year" }
);

/* ---------- 7. 2017–2018 ---------- */
setP("p7", { from: "01/2017", to: "12/2018", vnFrom: 664.87, vnTo: 892.54 });
P("p7").macro = { gdp: 7.0, cpi: 3.5, fedRate: "→ 2,375", gold: "1.152 → 1.282", fx: 22425 };
P("p7").flow = { pe: "≈ 22 (đỉnh 4/2018)", gtgd: "≈ 4.300", foreign: "+41,8 (riêng 2018)", newAcc: "≈ 261 (2018)" };
P("p7").dominant = "Nhóm ngân hàng (VCB, CTG, BID, MBB, EIB) tạo đỉnh nhiều năm và kéo VN-Index +22,4% trong hơn 4 tháng đến đỉnh 9/4/2018; nhóm dầu khí biến động mạnh theo giá dầu; VHM lên sàn năm 2018.";
P("p7").sentiment = "Hưng phấn đầu 2018: nhiều CTCK dự báo 1.300–1.500, một lãnh đạo doanh nghiệp cho rằng chỉ số có thể chạm 2.000; hàng nghìn nhà đầu tư ngoại mở tài khoản ngay vùng đỉnh 1.200.";
P("p7").forecasts = [{
  turn: "04/2018", type: "peak", correct: false,
  before: { when: "12/2017–01/2018",
    text: "HSC: kịch bản chính 1.320–1.360 sau khi chạm 1.200; báo cáo khác: đỉnh 1.350 trong 6–7/2018 và 1.500 trong năm; tổng hợp: 1.300–1.600 nếu thuận lợi; kịch bản điều chỉnh về ≈ 1.050 chỉ có xác suất 20%.",
    source: "Vietstock, Vietnam News, Nhà đầu tư" },
  after: { when: "07–12/2018",
    text: "VN-Index đỉnh 1.204,33 (9/4/2018) rồi giảm 24% về dưới 920 (21/12/2018), đóng cửa 892,54, thấp hơn mọi mục tiêu cuối năm.",
    source: "VnExpress, Diễn đàn Doanh nghiệp, 1stock1" }
}];
P("p7").lessons = [
  "Đỉnh 1.204 (4/2018) vượt đỉnh 2007 sau 11 năm, P/E ≈ 22, và đúng lúc mọi dự báo đều nói 1.300 trở lên: đồng thuận lạc quan là dấu hiệu đỉnh.",
  "Khối ngoại mua ròng kỷ lục năm 2018 (+41,8 nghìn tỷ) nhưng chỉ số vẫn giảm 8,62% cả năm: dòng ngoại không bảo vệ được đỉnh."
];
P("p7").notes.push(
  "Mốc chỉ số: cuối 2017: 976,72 (1stock1) hoặc 984 (Finhay, VnExpress), lấy trung bình ≈ 980,4, +46,9% đến +48%; đỉnh 1.204,33 (9/4/2018); đáy 2018: 888,82; cuối 2018: 892,54 (−8,62%).",
  "Quy ước: GTGD ≈ 4.300 gồm 4.200 (2017, HOSE) và 2018 chỉ biết là lớn hơn 4.128 (2019) nên lấy ≈ 4.400. Tài khoản mới 2018 ≈ 261 nghìn suy từ tổng 2.182.327 (+13,6% so cuối 2017). Khối ngoại 2018: mua ròng 41,78 nghìn tỷ (tổng hợp 2017 đến 8/2019 là +80,5 nghìn tỷ).",
  "Margin cuối 2017 và 2018 chỉ ≈ 1,5% vốn hóa (một nguồn), chưa có số tuyệt đối. Tỷ giá 22.425 là mốc cuối 2017 (IMF qua CEIC). Fed cuối 2018: biên 2,25–2,50 (kiến thức nền).",
  KTN,
  "Chưa có: P/B, ROE/NPL ngành ngân hàng, chứng khoán."
);
P("p7").sources.push(
  { t: "1stock1: Vietnam VN Index yearly returns", u: "https://www.1stock1.com/1stock1_2625.htm" },
  { t: "Finhay: VN-Index qua các năm 2000–2026", u: "https://www.finhay.com.vn/en/chi-so-vnindex-qua-cac-nam" },
  { t: "VnExpress: 2018, a turbulent year for Vietnam stock market", u: "https://e.vnexpress.net/news/business/economy/2018-a-turbulent-year-for-vietnam-stock-market-3860533.html" },
  { t: "Vietstock: VN Index expected to surpass 1,300 points in 2018", u: "https://en.vietstock.vn/2018/01/vn-index-expected-to-surpass-1300-points-in-2018-36-303826.htm" },
  { t: "Nhà đầu tư: Ba kịch bản cho thị trường chứng khoán 2018", u: "https://nhadautu.vn/ba-kich-ban-cho-thi-truong-chung-khoan-2018-d5726.html" },
  { t: "Nhà đầu tư: Hàng nghìn NĐT nước ngoài mở tài khoản ngay vùng đỉnh 1.200", u: "https://nhadautu.vn/hang-nghin-nha-dau-tu-nuoc-ngoai-dua-nhau-mo-tai-khoan-mua-co-phieu-viet-nam-ngay-tai-vung-dinh-1200-diem-d17726.html" },
  { t: "Nhà đầu tư: [Chart] VN-Index qua các con số", u: "https://nhadautu.vn/chart-vn-index-qua-cac-con-so-d11872.html" },
  { t: "VnBusiness: Đấu ấn nhà đầu tư ngoại (2018 mua ròng 41,78 nghìn tỷ)", u: "https://vnbusiness.vn/dau-an-nha-dau-tu-ngoai-tren-thi-truong-chung-khoan-viet.html" }
);

/* ---------- 8. 2019–2020 ---------- */
setP("p8", { from: "01/2019", to: "12/2020", vnFrom: 892.54, vnTo: 1103.87 });
P("p8").macro = { gdp: 5.0, cpi: 3.0, sbvRate: "6,0 → 4,0", fedRate: "1,625 → 0,125", gold: "1.282 → 1.896", fx: "≈ 23.100", credit: "≈ 12,8" };
P("p8").flow = { gtgd: "≈ 5.200", foreign: "−18,8 (riêng 2020)", margin: "≈ 88 (cuối 2020)", newAcc: "≈ 581" };
P("p8").sentiment = "Covid gây đợt giảm nhanh và mạnh nhất kể từ 2008 (đáy 659,21 ngày 24/3/2020), sau đó F0 vào thị trường: tài khoản mới 2020 tăng 108% so với 2019.";
P("p8").lessons = [
  "Đáy Covid 659,21 (24/3/2020) hồi lên 1.103,87 cuối năm (+67%): hồi phục chữ V nhờ lãi suất giảm về 4,0% và dòng tiền cá nhân.",
  "Khối ngoại bán ròng 18,8 nghìn tỷ (2020) nhưng chỉ số vẫn tăng: dòng tiền trong nước bắt đầu đủ mạnh để bù."
];
P("p8").notes.push(
  "Mốc chỉ số: cuối 2019: 960,99 (+7,67%); đáy 659,21 (24/3/2020); cuối 2020: 1.103,87 (+14,87%).",
  "Quy ước: khối ngoại 2020 bán ròng 18,794 nghìn tỷ (một nguồn) hoặc gần 18,9 nghìn tỷ (nguồn khác), lấy 18,8. Tài khoản mới 2020 là 392.527 (+108% so 2019) nên 2019 ≈ 188,7 nghìn, tổng ≈ 581. GTGD ≈ 5.200 là trung bình 4.128 (2019) và ≈ 6.200 (2020, suy từ 21.593 của 2021 tăng 247,27%). Margin cuối 2020 ≈ 88 nghìn tỷ suy từ cuối 2021 ≈ 193 nghìn tỷ là 'hơn gấp đôi cuối 2020'.",
  "Tổng tài khoản cuối 2020: 2.771.409. Lãi suất tái cấp vốn 4,0% (mức thấp nhất được CEIC ghi, kéo dài đến 8/2022). Vàng 1.282 (cuối 2018) đến 1.896 (cuối 2020). Fed cuối 2019: biên 1,50–1,75; cuối 2020: 0–0,25 (kiến thức nền).",
  KTN,
  "Chưa có: P/E, P/B, ngân hàng, chứng khoán. Chưa tìm được dự báo CTCK 3–4 tháng trước đáy 3/2020 (kết quả tìm kiếm chỉ có dự báo cho 2021)."
);
P("p8").sources.push(
  { t: "1stock1: Vietnam VN Index yearly returns", u: "https://www.1stock1.com/1stock1_2625.htm" },
  { t: "Finhay: VN-Index qua các năm 2000–2026", u: "https://www.finhay.com.vn/en/chi-so-vnindex-qua-cac-nam" },
  { t: "Nhà đầu tư: Khối ngoại bán ròng kỷ lục gần 822 triệu USD năm 2020", u: "https://nhadautu.vn/giao-dich-chung-khoan-khoi-ngoai-nam-2020-ban-rong-ky-luc-gan-822-trieu-usd-d47081.html" },
  { t: "VnEconomy: Tài khoản chứng khoán cá nhân mở mới (2020–2021)", u: "https://vneconomy.vn/1-5-trieu-tai-khoan-ca-nhan-mo-moi-ky-luc-chua-tung-co-tren-san-chung-khoan-viet-nam.htm" },
  { t: "Thị trường tài chính tiền tệ: Giá trị giao dịch bình quân HOSE 2021 (21.593 tỷ)", u: "https://thitruongtaichinhtiente.vn/print/38662.html" },
  { t: "Meltvalue: Gold price by year", u: "https://meltvalue.com/gold-price-by-year" }
);

/* ---------- 9. 2021–2022 ---------- */
setP("p9", { from: "01/2021", to: "12/2022", vnFrom: 1103.87, vnTo: 1007.09 });
P("p9").macro = { gdp: 5.4, cpi: 2.5, sbvRate: "4,0 → 6,0", fedRate: "0,125 → 4,375", depositRate: 3.6, credit: "≈ 13,9", fx: "22.850 → 23.603", gold: "1.829 → 1.824" };
P("p9").flow = {
  pe: "≈ 17 → 11", pb: "≈ 2,8 → 1,6", gtgd: "≈ 21.000",
  foreign: "−62,4 (2021); +29,5 (2022)", individual: "−35,9 (riêng 2022)",
  margin: "194 → 113", newAcc: "≈ 4.100"
};
P("p9").stock = { roe: "30,4 (2021)", revMix: "2021: môi giới và margin chiếm phần lớn lợi nhuận" };
P("p9").dominant = "2021: dòng tiền F0, margin kỷ lục; HPG bị khối ngoại bán ròng mạnh nhất 2021 (18,9 nghìn tỷ). 2022: bất động sản và trái phiếu doanh nghiệp bị bán mạnh sau vụ Tân Hoàng Minh (4/2022) và Vạn Thịnh Phát/SCB (10/2022).";
P("p9").sentiment = "Năm 2021 F0 ồ ạt vào thị trường (1,5 triệu tài khoản mới, bằng cả bốn năm 2017–2020); 2022 mở mới 2,6 triệu tài khoản, kỷ lục 22 năm, nhưng chỉ số rơi 43% từ đỉnh và margin bị giải chấp hàng loạt.";
P("p9").forecasts = [{
  turn: "01/2022", type: "peak", correct: false,
  before: { when: "11–12/2021 (cuối năm 2021)",
    text: "Mục tiêu VN-Index cuối 2022: VCSC và Mirae 1.700; VNDirect 1.700–1.760; Maybank 1.800 (P/E 16,5, EPS +27%); BSC 1.782 (kịch bản tích cực); VCBS 1.580–1.600; ABS 1.372–1.724; sau đó có bài nâng lên 1.950.",
    source: "Nhà đầu tư, VnBusiness, VnEconomy" },
  after: { when: "04–12/2022",
    text: "VN-Index đỉnh 1.536,24 (6/1/2022) rồi giảm về 873,78 (16/11/2022), đóng cửa 1.007,09 (−32,78%), thấp xa mọi mục tiêu kể cả mức thấp nhất (1.372).",
    source: "Finhay, 1stock1" }
}];
P("p9").lessons = [
  "Đỉnh 1.536,24 trùng với số tài khoản mới kỷ lục, margin cao nhất lịch sử (khoảng 194–202 nghìn tỷ) và thanh khoản đỉnh: đúng các dấu hiệu đỉnh của bài học 2007 và 2018.",
  "Mọi dự báo cuối 2021 đều nói chỉ số ≥ 1.372 cho 2022; thực tế đáy 873,78 thấp hơn 36% mức thấp nhất: dự báo đầu năm không tính đến Fed tăng lãi suất và khủng hoảng trái phiếu.",
  "Khối ngoại mua ròng 29,5 nghìn tỷ năm 2022 đúng vào lúc cá nhân bán ròng 35,9 nghìn tỷ: dòng ngoại đã bắt đáy trước tiền cá nhân."
];
P("p9").notes.push(
  "Mốc chỉ số: cuối 2021: 1.498,28 (+35,73%); đỉnh 2021: 1.500,80 (25/11/2021, Finhay); đỉnh tuyệt đối 1.536,24 (6/1/2022; một nguồn ghi 1.538); đáy 873,78 (16/11/2022); cuối 2022: 1.007,09 (−32,78%).",
  "Quy ước: khối ngoại 2021 bán ròng 62.358, 62.325 và 62.600 tỷ, lấy ≈ 62,4 nghìn tỷ; 2022 mua ròng gần 29,5 nghìn tỷ (mạnh thứ hai trong 10 năm sau 2018), cá nhân bán ròng 35,9 nghìn tỷ. Margin: cuối 2021 từ 193 đến 195 nghìn tỷ (lấy 194), cuối Q1/2022 đạt 201,8 (đỉnh), cuối 2022 từ 104 đến 122,3 (lấy ≈ 113). GTGD: 2021 là 21.593 tỷ/phiên (+247%), tháng 1/2022 là 27.569, cả 2022 ≈ 20.000 (tự ước tính) nên bình quân ≈ 21.000. Tài khoản mới: 1,5 triệu (2021) cộng 2,6 triệu (2022) ≈ 4,1 triệu; tổng cá nhân cuối 2022 vượt 6,8 triệu. GDP 2022 ghi 8,0 (World Bank) hoặc 8,5 (Fermor), lấy 8,25; bình quân với 2,6 (2021) là 5,4. Lãi suất tiền gửi 3,6 là trung bình bình quân năm 2021 (3,38) và 2022 (3,82). Tín dụng 2022 tăng 14,2%.",
  "P/E và P/B ở dạng 'đầu → cuối' (≈ 17 → 11; ≈ 2,8 → 1,6) là kiến thức nền, chưa tra được nguồn; sai số có thể 10–15%. Lãi suất điều hành: 4,0% đến 9/2022, tăng lên 5,0% ngày 22/9/2022 (lần tăng đầu tiên từ 11/2011), lên 6,0% cuối 10/2022 (kiến thức nền). Fed bắt đầu tăng lãi suất từ 3/2022, cuối 2022 ở biên 4,25–4,50.",
  "ROE ngành chứng khoán 2021: 30,4% (VDS); SSI lợi nhuận trước thuế hợp nhất 2021 là 2.734 hoặc 3.350 tỷ (hai số lệch). Tỷ giá 22.850 (2021), 23.603 (2022). Vàng 1.829 và 1.824 (meltvalue).",
  KTN,
  "Chưa có: ngân hàng (NPL, ROE...), P/B ngành chứng khoán, độ rộng thị trường, đóng góp Vingroup."
);
P("p9").sources.push(
  { t: "Finhay: VN-Index qua các năm 2000–2026", u: "https://www.finhay.com.vn/en/chi-so-vnindex-qua-cac-nam" },
  { t: "1stock1: Vietnam VN Index yearly returns", u: "https://www.1stock1.com/1stock1_2625.htm" },
  { t: "VnBusiness: Khối ngoại bán ròng 62.358 tỷ đồng trong năm 2021", u: "https://vnbusiness.vn/khoi-ngoai-ban-rong-62358-ty-dong-trong-nam-2021.html" },
  { t: "VnEconomy: Nhà đầu tư cá nhân bán ròng 35,9 nghìn tỷ năm 2022", u: "https://vneconomy.vn/nha-dau-tu-ca-nhan-ban-rong-35-9-nghin-ty-nam-2022-mat-bang-lai-suat-cao-la-tro-ngai-trong-2023.htm" },
  { t: "Tin nhanh chứng khoán: Khối ngoại mua ròng gần 1,25 tỷ USD năm 2022", u: "https://www.tinnhanhchungkhoan.vn/thi-truong-nhieu-song-gio-khoi-ngoai-mua-rong-toi-gan-125-ty-usd-trong-nam-2022-post312820.html" },
  { t: "Báo Đấu thầu: 1,5 triệu tài khoản chứng khoán mở mới năm 2021", u: "https://baodauthau.vn/15-trieu-tai-khoan-chung-khoan-mo-moi-trong-nam-2021-post118662.html" },
  { t: "Báo Đấu thầu: Năm 2022 gần 2,6 triệu tài khoản mở mới", u: "https://baodauthau.vn/nam-2022-gan-26-trieu-tai-khoan-chung-khoan-mo-moi-post133309.html" },
  { t: "VnEconomy: Cho vay mua chứng khoán lao dốc Q4/2022 (margin)", u: "https://vneconomy.vn/cho-vay-mua-chung-khoan-lao-doc-manh-chi-con-104-nghin-ty-dong-trong-quy-4-2022.htm" },
  { t: "Thị trường tài chính tiền tệ: GTGD bình quân HOSE 2021", u: "https://thitruongtaichinhtiente.vn/print/38662.html" },
  { t: "FocusEconomics: SBV hikes rates for the first time since 2011", u: "https://www.focus-economics.com/countries/vietnam/news/monetary-policy/central-bank-hikes-rates-for-the-first-time-since-2011/" },
  { t: "Nhà đầu tư: VN-Index có thể lên mức 1.900 điểm (dự báo 2022)", u: "https://nhadautu.vn/vn-index-co-the-len-muc-1900-diem-d63286.html" },
  { t: "VnBusiness: VN-Index có thể đạt 1.700–1.800 điểm trong năm 2022", u: "https://vnbusiness.vn/vn-index-co-the-dat-1700-1800-diem-trong-nam-2022.html" },
  { t: "Nhà đầu tư: BSC, VN-Index có thể lên gần 1.800 điểm", u: "https://nhadautu.vn/bsc-vn-index-co-the-len-gan-1800-diem-d63654.html" },
  { t: "Meltvalue: Gold price by year", u: "https://meltvalue.com/gold-price-by-year" }
);

/* Chưa tìm được dự báo CTCK 3–4 tháng trước các điểm ngoặt 2007, 2/2009, 2012: ghi ở notes */
P("p3").notes.push("Chưa tìm được dự báo CTCK 3–4 tháng trước đỉnh 3/2007.");
P("p5").notes.push("Chưa tìm được dự báo CTCK 3–4 tháng trước đáy 2012.");

/* =========================================================
   ĐỢT 7: BỔ SUNG KHỐI NGOẠI THEO NĂM, P/E, NGÂN HÀNG 2022 (tra 24/11/2026)
   Khối ngoại mua/bán ròng theo năm (nghìn tỷ, bảng Tuổi Trẻ + các nguồn khác):
   2010 +16,1 | 2014 +4,744 | 2015 +2,973 | 2016 −4,150 | 2017 +28,868
   2018 +44,097 và +41,78 (TB 42,9) | 2019 +7,423
   2020 −18,270, −18,794, −18,9 (TB −18,65) | 2021 −60,684, −62,358, −62,325, −62,6 (TB −62,0) | 2022 +29,5
   ========================================================= */
P("p10").stock.roe = "≈ 8,9";
P("p10").notes.push("ROE CTCK 2023 ≈ 8,9 là trung bình của 7,7 (KBSV, 9 tháng 2023) và ≈ 10 (đáy của các CTCK đầu ngành, Vietcap).");

P("p5").flow = { foreign: "+16,1 (riêng 2010)" };
P("p5").notes.push(
  "Khối ngoại 2010 mua ròng khoảng 16,1 nghìn tỷ (các nguồn ghi hơn 16.000, 16.145,87 và 16.200 tỷ). Giai đoạn 2010–2017 chỉ có năm 2016 khối ngoại bán ròng qua khớp lệnh. Chưa có số 2011–2013.",
  "Cuối 2011: 351,55 (1stock1) hoặc 346,84 (nguồn khác), lấy ≈ 349,2; đáy cuối 12/2011 rồi hồi lên 490 (giữa 5/2012) và quay xuống 408 (7/2012): đáy 2012 không phải một điểm duy nhất."
);
P("p5").sources.push(
  { t: "CafeF: Năm 2010 khối ngoại mua ròng hơn 16.200 tỷ đồng", u: "https://cafef.vn/thi-truong-chung-khoan/nam-2010-khoi-ngoai-mua-rong-hon-16200-ty-dong-tren-thi-truong-niem-yet-20110110120143478.chn" },
  { t: "VietnamNet: A tough year for Vietnam equities (2011)", u: "https://vietnamnet.vn/en/a-tough-year-for-vietnam-equities-E16955.html" },
  { t: "Bloomberg: Vietnam's stocks seen gaining 65% as rates fall (5/2012)", u: "https://www.bloomberg.com/news/articles/2012-05-28/vietnam-s-stocks-seen-gaining-65-as-rates-fall-southeast-asia" }
);

P("p6").flow = { foreign: "+3,6 (2014–16)" };
P("p6").notes.push("Khối ngoại: 2014 mua ròng 4,744; 2015 mua ròng 2,973; 2016 bán ròng 4,150 nghìn tỷ (bảng Tuổi Trẻ), tổng ≈ +3,6.");
P("p6").sources.push(
  { t: "Tuổi Trẻ: Khối ngoại rút tiền mạnh nhất lịch sử chứng khoán Việt (bảng 2014–2021)", u: "https://tuoitre.vn/khoi-ngoai-rut-tien-manh-nhat-lich-su-chung-khoan-viet-nhieu-co-phieu-bam-dap-20250104090018988.htm" }
);

Object.assign(P("p7").flow, { pe: "≈ 21,5 (đỉnh 4/2018)", foreign: "+71,8 (2017–18)" });
P("p7").stock = { revMix: "LNTT ngành 2017 > 7.000 tỷ (gấp 2 lần 2016)" };
P("p7").notes.push(
  "Khối ngoại: 2017 mua ròng 28,868; 2018 mua ròng 42,9 (trung bình 44,097 và 41,78) nghìn tỷ; tổng ≈ +71,8. P/E đỉnh 2018 ghi 21 hoặc 22 (lấy 21,5). LNTT toàn ngành CTCK 2017 trên 7.000 tỷ, gấp 2 lần 2016 (UBCKNN)."
);
P("p7").sources.push(
  { t: "Thời báo Tài chính: Lãi trước thuế 2017 của công ty chứng khoán gấp 2 lần năm trước", u: "https://thoibaotaichinhvietnam.vn/lai-truoc-thue-2017-cua-cong-ty-chung-khoan-gap-2-lan-nam-truoc-35444.html" },
  { t: "Tuổi Trẻ: Khối ngoại rút tiền mạnh nhất lịch sử chứng khoán Việt (bảng 2014–2021)", u: "https://tuoitre.vn/khoi-ngoai-rut-tien-manh-nhat-lich-su-chung-khoan-viet-nhieu-co-phieu-bam-dap-20250104090018988.htm" },
  { t: "VnExpress: Vietnam stock market valuation at its lowest in four years", u: "https://e.vnexpress.net/news/business/economy/stock-market-valuation-falls-to-4-year-low-4068163.html" }
);

Object.assign(P("p8").flow, { pe: "15,5 (cuối 2019)", foreign: "−11,2 (2019–20)" });
P("p8").notes.push(
  "Khối ngoại: 2019 mua ròng 7,423; 2020 bán ròng 18,65 (trung bình 18,270; 18,794; 18,9) nghìn tỷ; tổng ≈ −11,2. P/E cuối 2019 ≈ 15,5; tháng 3/2020 giảm xuống 13, thấp nhất từ giữa 2016 (VnExpress). Tổng tài khoản cuối 2019 ≈ 2,39 triệu (suy từ 2,77 triệu cuối 2020, +16%)."
);

Object.assign(P("p9").flow, { pe: "≈ 17,3 → 10,5", pb: "≈ 2,8 → 1,7", foreign: "−62,0 (2021); +29,5 (2022)" });
P("p9").bank = { npl: 2.03, nim: 3.63, casa: 20.4, credit: 14.2 };
P("p9").notes.push(
  "P/E: cuối 2021 ≈ 17,3 là trung bình của 16,7 (VCBS, 6/12/2021, Bloomberg) và 17,84 (Mirae, đầu 2022); cuối 2022 ≈ 10,5 là trung bình của 10,5 (DSC) và 10,4 (CafeF, 11/2022). P/B: 1,71 ngày 14/10/2022 (thấp thứ 5 lịch sử); đầu kỳ ≈ 2,8 là kiến thức nền. Khối ngoại 2021 bán ròng trung bình 62,0 (60,684; 62,358; 62,325; 62,6).",
  "Ngân hàng cuối 2022: NPL 2,03% (NHNN, nội bảng); NIM bình quân nhóm niêm yết 3,63% (Mirae, +25 điểm cơ bản); CASA toàn hệ thống 20,4% (VCBS, Q4/2022); tín dụng +14,2%. Tín dụng bán lẻ của ngân hàng niêm yết tăng từ 34% (2016) lên 47% (cuối 2022)."
);
P("p9").sources.push(
  { t: "The Investor: Vietnam's bad debt ratio (NHNN 2022: 2,03%)", u: "https://theinvestor.vn/vietnams-bad-debt-ratio-surges-to-69-as-covid-casts-shadow-sbv-d11389.html" },
  { t: "MAS (Mirae Asset): Báo cáo ngành ngân hàng Q4/2022 (NIM 3,63%)", u: "https://masvn.com/api/attachment/file/1677732674399-20230302VNBankingOutlook4Q22.pdf" },
  { t: "Mirae Asset Daily 31/12/2021 (P/E 17,84)", u: "https://masvn.com/api/attachment/file/1641550210865-MiraeAsset_Daily_20211231.pdf" },
  { t: "DSC: Nhận diện những nhóm cổ phiếu hấp dẫn (P/E cuối 2022)", u: "https://www.dsc.com.vn/bao-cao-phan-tich/nhan-dien-nhung-nhom-co-phieu-hap-dan" }
);

/* =========================================================
   ĐỢT 8: CHUỖI VĨ MÔ THEO NĂM 2000 → 2026 (tra 24/11/2026)
   Nguồn đã đọc trực tiếp:
   - GDP: World Bank API (NY.GDP.MKTP.KD.ZG), 2000–2025
   - CPI: World Bank qua FRED (FPCPITOTLZGVNM), 2000–2025
   - Fed: FRED RIFSPFFNA (lãi suất quỹ liên bang hiệu lực, bình quân năm), 2000–2025
   - Lãi suất tiền gửi: IMF IFS qua IndexMundi (bình quân năm), 2000–2021
   - USD/VND: Penn World Table 11 qua FRED (bình quân năm), 2000–2023
   - Vàng: meltvalue (giá cuối năm), 2000–2025
   2026 và các ô null: suy ra hoặc chưa có (xem MACRO_NOTE).
   ========================================================= */
const MACRO_SERIES = {
  years: [2000,2001,2002,2003,2004,2005,2006,2007,2008,2009,2010,2011,2012,2013,2014,2015,2016,2017,2018,2019,2020,2021,2022,2023,2024,2025,2026],
  gdp:   [6.79,6.19,6.32,6.90,7.54,7.55,6.98,7.13,5.66,5.40,6.42,6.41,5.50,5.55,6.42,6.99,6.69,6.94,7.47,7.36,2.87,2.55,8.54,4.98,7.04,8.02,9.01],
  cpi:   [-1.71,-0.43,3.83,3.23,7.75,8.28,7.42,8.34,23.12,6.72,9.21,18.68,9.09,6.59,4.08,0.63,2.67,3.52,3.54,2.80,3.22,1.83,3.16,3.25,3.62,3.31,4.52],
  fed:   [6.24,3.88,1.67,1.13,1.35,3.22,4.97,5.02,1.92,0.16,0.18,0.10,0.14,0.11,0.09,0.13,0.39,1.00,1.83,2.16,0.37,0.08,1.69,5.03,5.14,4.21,3.7],
  sbv:   [null,null,null,null,null,6.0,6.0,6.0,9.5,8.0,9.0,15.0,9.0,7.0,6.5,6.5,6.5,6.25,6.25,6.0,4.0,4.0,6.0,4.5,4.5,4.5,4.5],
  deposit:[3.65,5.30,6.45,6.62,6.17,7.15,7.63,7.49,12.73,7.91,11.19,13.99,10.50,7.14,5.76,4.75,5.04,4.81,4.74,4.98,4.12,3.38,3.82,4.78,4.9,5.0,6.5],
  credit:[31.9,21.4,22.2,28.2,42,31.7,25.4,53,22.6,36,32.43,12.0,8.9,12.5,14.3,17.3,18.25,18.28,13.89,13.7,12.15,13.53,14.2,13.71,15.08,18.5,11.59],
  fx:    [14168,14725,15280,15510,15746,15859,15994,16105,16302,17065,18613,20510,20828,20933,21148,21698,21935,22370,22602,23050,23208,23160,23271,23787,25000,26000,26000],
  gold:  [272,279,343,417,438,517,636,833,879,1097,1421,1565,1676,1203,1183,1062,1152,1302,1282,1518,1896,1829,1824,2069,2605,4354,4830]
};
const MACRO_NOTE = {
  gdp: "GDP: World Bank, 2000–2025 (2023: GSO 5,05 so với World Bank 4,98; 2024: 7,09 so với 7,04). 2026: 9,01 là số 9 tháng đầu năm.",
  cpi: "CPI bình quân năm: World Bank qua FRED, 2000–2025. 2026: 4,52 là bình quân 9 tháng đầu.",
  fed: "Fed: lãi suất quỹ liên bang hiệu lực, bình quân năm (FRED), 2000–2025. 2026 ≈ 3,7 là suy ra từ các quyết định (3,50–3,75 đến giữa 9/2026, sau đó 3,75–4,00).",
  sbv: "Lãi suất điều hành NHNN (lãi suất tái cấp vốn), mốc cuối năm. Có nguồn: 2005 (6,0), 2008 (9,5), 2011 (15), 2019 (6,0), 2020–2021 (4,0), 2023–2026 (4,5). Suy ra hoặc kiến thức nền: 2006–2007, 2009–2010, 2012–2018, 2022. 2000–2004 chưa có số đáng tin.",
  deposit: "Lãi suất tiền gửi: IMF IFS, bình quân năm, 2000–2021; 2022–2023 từ chuỗi lãi suất tiền gửi (3,82; 4,78); 2024–2026 ≈ là suy ra từ lãi suất 12 tháng (chỉ mang tính tham khảo).",
  credit: "Tăng trưởng tín dụng: có nguồn 2007, 2009, 2010, 2016–2018, 2020–2025; 2008 ≈ 22,6 tự suy từ trung bình 36% giai đoạn 2007–2010; 2011–2015, 2019 là kiến thức nền. 2000 ≈ 31,9 (trung bình IMF 38,1 và TCTK 25,7), 2001 = 21,4, 2002 = 22,2, 2003 ≈ 28,2 (IMF 28,4 và 28,0), 2004 = 42, 2005 = 31,7, 2006 = 25,4 (IMF). 2026: 11,59 là lũy kế đến hết tháng 9.",
  fx: "USD/VND: Penn World Table qua FRED, bình quân năm 2000–2023. 2024–2026 ≈ là suy ra từ mốc đầu và cuối năm.",
  gold: "Vàng thế giới: meltvalue, giá cuối năm 2000–2025. 2026 ≈ 4.830 là trung bình đỉnh đầu năm (4.923) và 4.730 (tháng 4)."
};
const MACRO_SOURCES = [
  { t: "IMF: Public Information Notice 2005–2006 (tín dụng 2004–2006; 28% cuối 2003)", u: "https://www.imf.org/external/np/sec/pn/2006/pn06129.htm" },
  { t: "IMF: 2004 Article IV, Vietnam (bảng chỉ số 2000–2004)", u: "https://www.elibrary.imf.org/view/journals/002/2005/148/article-A002-en.xml" },
  { t: "Tổng cục Thống kê: Tình hình kinh tế xã hội năm 2000", u: "https://www.nso.gov.vn/du-lieu-va-so-lieu-thong-ke/2019/04/tinh-hinh-kinh-te-xa-hoi-nam-2000/" },
  { t: "World Bank API: GDP growth (NY.GDP.MKTP.KD.ZG), Vietnam", u: "https://api.worldbank.org/v2/country/VNM/indicator/NY.GDP.MKTP.KD.ZG?format=json&per_page=100" },
  { t: "FRED: Inflation, consumer prices for Viet Nam (FPCPITOTLZGVNM)", u: "https://fred.stlouisfed.org/data/FPCPITOTLZGVNM.txt" },
  { t: "FRED: Federal Funds Effective Rate, annual (RIFSPFFNA)", u: "https://fred.stlouisfed.org/data/RIFSPFFNA.txt" },
  { t: "IndexMundi (IMF IFS): Vietnam deposit interest rate", u: "https://www.indexmundi.com/facts/vietnam/indicator/FR.INR.DPST" },
  { t: "FRED (Penn World Table 11): Exchange rate for Viet Nam", u: "https://fred.stlouisfed.org/data/XRNCUSVNA618NRUG.txt" },
  { t: "Meltvalue: Gold price by year", u: "https://meltvalue.com/gold-price-by-year" },
  { t: "Vietstock: Những lần thay đổi lãi suất điều hành của NHNN", u: "https://vietstock.vn/2020/03/nhung-lan-thay-doi-lai-suat-dieu-hanh-cua-nhnn-757-738146.htm" },
  { t: "Bovagau (VietnamBiz): Nhìn lại những lần Việt Nam thắt chặt rồi nới lỏng tiền tệ", u: "https://bovagau.vn/nhin-lai-nhung-lan-viet-nam-that-chat-roi-noi-long-tien-te-lai-suat-dieu-hanh-tung-len-15-lam-phat-van-gan-23-5242" },
  { t: "Thư viện pháp luật: Quyết định 1870/QĐ-NHNN 2019 (tái cấp vốn 6,0%)", u: "https://thuvienphapluat.vn/van-ban/Tien-te-Ngan-hang/Quyet-dinh-1870-QD-NHNN-2019-lai-suat-tai-cap-von-chiet-khau-cua-Ngan-hang-Nha-nuoc-doi-voi-cac-ngan-hang-437242.aspx" },
  { t: "Thư viện pháp luật: Quyết định 1728/QĐ-NHNN 2020 (tái cấp vốn 4,0%)", u: "https://thuvienphapluat.vn/van-ban/Tien-te-Ngan-hang/Quyet-dinh-1728-QD-NHNN-2020-lai-suat-tai-cap-von-lai-suat-tai-chiet-khau-trong-thanh-toan-dien-tu-455188.aspx" },
  { t: "Thư viện pháp luật: Tăng trưởng tín dụng của Việt Nam qua các năm", u: "https://thuvienphapluat.vn/chinh-sach-phap-luat-moi/vn/ho-tro-phap-luat/tai-chinh/55710/tang-truong-tin-dung-la-gi-muc-tang-truong-tin-dung-cua-viet-nam-qua-cac-nam" }
];

/* ---- Cập nhật khối vĩ mô của từng giai đoạn theo chuỗi có nguồn ---- */
BLOCKS.macro = [
  { k: "gdp",         label: "GDP bình quân", unit: "%" },
  { k: "cpi",         label: "CPI bình quân", unit: "%" },
  { k: "sbvRate",     label: "Lãi suất điều hành (NHNN)" },
  { k: "fedRate",     label: "Lãi suất FED (bq năm)", term: "fed" },
  { k: "depositRate", label: "Lãi suất tiền gửi (bq năm)" },
  { k: "credit",      label: "Tín dụng tăng" },
  { k: "m2",          label: "Cung tiền M2 tăng", term: "m2" },
  { k: "fx",          label: "USD/VND (bq năm)", term: "fx" },
  { k: "gold",        label: "Vàng thế giới (USD/oz)" }
];
const KTN2 = "GDP, CPI (World Bank), lãi suất tiền gửi (IMF), Fed (FRED), tỷ giá (Penn World Table) lấy trực tiếp từ các chuỗi có nguồn, hiển thị bình quân giai đoạn hoặc 'đầu → cuối'. Lãi suất điều hành, tín dụng, M2 có dấu ≈ hoặc không có nguồn riêng là suy ra / kiến thức nền.";
const setMacro = (id, o) => { Object.assign(P(id).macro, o); P(id).notes.push(KTN2); };
setMacro("p1", { gdp: 6.6, cpi: 1.2, sbvRate: null, fedRate: "6,24 → 1,13", depositRate: 5.5, fx: "14.168 → 15.510" });
setMacro("p2", { gdp: 7.4, cpi: 7.8, sbvRate: 6.0, fedRate: "1,35 → 4,97", depositRate: 7.0, fx: "15.746 → 15.994" });
setMacro("p3", { gdp: 7.1, cpi: 8.3, sbvRate: 6.0, fedRate: 5.02, depositRate: 7.5, fx: 16105 });
setMacro("p4", { gdp: 5.5, cpi: 14.1, sbvRate: "9,5 → 8,0", fedRate: "1,92 → 0,16", depositRate: 10.3, credit: "≈ 22,6 → 36", fx: "16.302 → 17.065" });
setMacro("p5", { gdp: 6.0, cpi: 10.8, sbvRate: "9,0 → 7,0 (đỉnh 15)", fedRate: "0,18 → 0,11", depositRate: 10.7, credit: "32,4 → ≈ 12,5", fx: "18.613 → 20.933" });
setMacro("p6", { gdp: 6.7, cpi: 2.5, sbvRate: 6.5, fedRate: "0,09 → 0,39", depositRate: 5.2, credit: "≈ 14,3 → 18,3", fx: "21.148 → 21.935", gold: "1.183 → 1.152" });
setMacro("p7", { gdp: 7.2, cpi: 3.5, sbvRate: 6.25, fedRate: "1,00 → 1,83", depositRate: 4.8, credit: "18,3 → 13,9", fx: "22.370 → 22.602" });
setMacro("p8", { gdp: 5.1, cpi: 3.0, sbvRate: "6,0 → 4,0", fedRate: "2,16 → 0,37", depositRate: 4.6, credit: "≈ 13,7 → 12,2", fx: "23.050 → 23.208" });
setMacro("p9", { gdp: 5.4, cpi: 2.5, sbvRate: "4,0 → 6,0", fedRate: "0,08 → 1,69", depositRate: 3.6, credit: "13,5 → 14,2", fx: "23.160 → 23.271" });
P("p10").macro.fedRate = 5.03; P("p11").macro.fedRate = 5.14; P("p12").macro.fedRate = 4.21; P("p13").macro.fedRate = "≈ 3,7";
P("p10").macro.gdp = 5.0; P("p11").macro.gdp = 7.1;
P("p12").macro.sbvRate = 4.5; P("p13").macro.sbvRate = 4.5;
[P("p10"), P("p11"), P("p12"), P("p13")].forEach(p => p.notes.push("Fed trong khối vĩ mô là lãi suất hiệu lực bình quân năm (FRED); mốc cuối năm xem ghi chú ở trên. GDP 2023 và 2024 lấy trung bình GSO và World Bank (5,01 và 7,06). Tỷ giá 2023–2026 là cuối năm hoặc mốc gần nhất (khác bình quân năm của các giai đoạn trước)."));
P("p10").macro.gdp = 5.01; P("p11").macro.gdp = 7.06;

/* =========================================================
   ĐỢT 9: TỔNG QUAN 26 NĂM (10 câu). Số lấy từ các giai đoạn bên dưới.
   ========================================================= */
const OVERVIEW = [
  "<b>2000–2003, bong bóng đầu tiên:</b> VN-Index từ 100 lên 571 (+471% trong 11 tháng) vì hàng khan hiếm, rồi mất 65% chỉ trong 43 phiên và tổng cộng 77% đến đáy 130,91 (10/2003); tâm lý \"mua gì cũng lên\" sụp ngay lập tức.",
  "<b>2006–2007, bong bóng lớn:</b> từ khoảng 300 lên 1.170,67 (+290%, 3/2007) khi tín dụng tăng 53%, M2 tăng 46,7%, P/E vượt 35 lần; cá nhân và khối ngoại cùng đổ tiền, ai cũng tin \"đắt vẫn mua\".",
  "<b>2008–2009, sụp đổ rồi hồi nhanh:</b> mất 80% xuống 235,50 (2/2009) khi CPI vọt 23,1%, lãi suất điều hành lên 13–15% và Fed hạ về 0 vì khủng hoảng toàn cầu; sau đáy chỉ 8 tháng chỉ số hồi +169% lên 632,69 nhờ tín dụng tăng 36%.",
  "<b>2010–2013, đi ngang chán nản:</b> chỉ số kẹp 350–550, năm 2011 giảm 27,5%; CPI 18,7%, lãi suất điều hành 15%, nợ xấu bị phanh phui, đáy khoảng 336 (1/2012) lúc thanh khoản cạn và không ai muốn nhìn cổ phiếu.",
  "<b>2014–2017, tích lũy rồi bùng nổ:</b> CPI dưới 4%, lãi suất điều hành xuống 6,25%, chỉ số từ 505 lên khoảng 980 (+94%, riêng 2017 +47%) cùng khối ngoại mua ròng 28,9 nghìn tỷ.",
  "<b>2018, đỉnh 1.204 rồi giảm 26%:</b> đỉnh ngày 9/4/2018 khi P/E khoảng 21,5 và gần như mọi công ty chứng khoán dự báo 1.300–1.500; sau đó về 888,82 dù khối ngoại vẫn mua ròng kỷ lục 42,9 nghìn tỷ và Fed đang tăng lãi suất.",
  "<b>2020, Covid chữ V:</b> giảm 31% từ 960,99 xuống 659,21 (24/3/2020, nhanh nhất từ 2008) trong hoảng loạn; lãi suất điều hành 6,0% xuống 4,0%, Fed về 0 nên chỉ số hồi +67% lên 1.103,87 cuối năm.",
  "<b>2021, tiền rẻ và FOMO:</b> +35,7% lên 1.498,28 (đỉnh 1.536,24 ngày 6/1/2022); 1,5 triệu tài khoản mới, margin khoảng 194 nghìn tỷ, thanh khoản gấp 3,5 lần 2020, CPI chỉ 1,8% và Fed ở 0: tâm lý hưng phấn cực độ.",
  "<b>2022, vỡ bong bóng tín dụng:</b> mất 43% về 873,78 (11/2022) khi Fed tăng từ 0,1% lên 4,4%, lãi suất điều hành 4% lên 6%, khủng hoảng trái phiếu doanh nghiệp, margin rơi từ 194 xuống khoảng 113 nghìn tỷ, cá nhân bán ròng 35,9 nghìn tỷ: đáy đến đúng lúc ai cũng tuyệt vọng.",
  "<b>2023–2026, hồi phục phân hóa:</b> +12,2% (2023), +12,1% (2024), +40,9% (2025, sau cú sập tháng 4 xuống 1.132,79), đỉnh khoảng 1.920 (2026) rồi còn 1.697 (−12%); VIC và VHM chiếm khoảng 69% số điểm tăng 2025, còn BID −43%, VCB −36%, CTG −30% từ đỉnh khi Fed tăng lại và CPI chạm 5,6%: chỉ số xanh nhưng danh mục đỏ."
];
const OVERVIEW_RULE = "<b>Quy luật lặp lại:</b> đỉnh (2001, 2007, 2018, 2022) đều đi cùng định giá cao hoặc tín dụng, margin, tài khoản mới ở mức cực đại và dự báo đồng thuận lạc quan; đáy (2003, 2009, 2012, 2020, 2022) đến lúc lãi suất ở đỉnh hoặc khủng hoảng lên cao nhất, thanh khoản cạn và tâm lý bi quan nhất. Chu kỳ lãi suất của Fed và NHNN dẫn trước chỉ số khoảng 3–6 tháng.";

/* =========================================================
   ĐỢT 10: BỔ SUNG SỐ NĂM CŨ (tra 24/11/2026)
   ========================================================= */
Object.assign(P("p2").flow, { gtgd: "< 8 (đầu 2005)" });
P("p2").notes.push("Đầu 2005 thanh khoản bình quân dưới 0,5 triệu USD/phiên (≈ dưới 8 tỷ đồng) và vốn hóa chỉ khoảng 0,2% GDP (1.424 tỷ đồng); đến 2006 vốn hóa khoảng 17–22% GDP (các nguồn không thống nhất). Chưa có P/E, P/B 2000–2006.");
P("p2").sources.push({ t: "Vietnam Embassy USA: Vietnam's Economic Performance Round-up (1/2007)", u: "https://vietnamembassy-usa.org/news/2007/01/vietnams-economic-performance-round" });

Object.assign(P("p4").flow, { pe: "≈ 10,5 (2/2009)", pb: "≈ 1,24 (2/2009)", gtgd: "≈ 2.520 (2009)" });
P("p4").notes.push("P/E 10,46 và P/B 1,24 là mốc đáy ngày 25/2/2009 (BSC). Giá trị giao dịch bình quân toàn thị trường 2009 ≈ 2.520 tỷ/phiên (HSC). Chưa có số P/E, P/B cuối 2008.");

Object.assign(P("p5").flow, { pe: "≈ 7,4 (1/2012)", pb: "≈ 1,25 (1/2012)", gtgd: "2.415 (2010) → 850 (2012)" });
P("p5").notes.push("P/E 7,41 và P/B 1,25 ngày 10/1/2012 (BSC). Giá trị giao dịch bình quân 2010 ≈ 2.415 tỷ/phiên (HSC, toàn thị trường); 2012 ≈ 850 tỷ (trung bình 800–900 khi triển khai VN30).");
P("p5").sources.push(
  { t: "Mekong ASEAN: Biên niên sử VN-Index, các lần bật tăng ở vùng định giá thấp (P/E, P/B 2009, 2012)", u: "https://mekongasean.vn/aposbien-nien-suapos-vn-index-nhin-lai-nhung-lan-thi-truong-bat-tang-khi-o-muc-dinh-gia-thap-12365.html" },
  { t: "HSC: Bản cáo bạch 2011 (GTGD bình quân 2009–2010)", u: "http://static2.vietstock.vn/data/HOSE/2011/BAN%20CAO%20BACH/VN/HCM_BCB_2011_PHT.pdf" }
);

Object.assign(P("p6").flow, { gtgd: "≈ 2.050 (2014–15)" });
P("p6").notes.push("Giá trị giao dịch bình quân HOSE: 2014 = 2.172 tỷ/phiên, 2015 = 1.934 tỷ, trung bình ≈ 2.050. Đáy định giá 25/1/2016 chưa có số P/E, P/B cụ thể.");
P("p6").sources.push({ t: "Thời báo/Kinh tế chứng khoán: Tháng 10/2016 triển khai chỉ số chứng khoán chung (GTGD HOSE 2014–2016)", u: "https://kinhtechungkhoan.vn/thang-10-2016-se-trien-khai-chi-so-chung-khoan-chung-1042584.html" });

Object.assign(P("p7").flow, { margin: "≈ 42,1 → 33,3" });
P("p7").bank.pb = "3,42 (đỉnh 4/2018)";
P("p7").stock.pb = "≈ 1,6 (đỉnh 4/2018)";
P("p7").notes.push(
  "P/B ngân hàng đạt đỉnh lịch sử 3,42 lần tháng 4/2018 rồi về 2,41 chỉ sau khoảng một tháng (MBS). P/B ngành chứng khoán đỉnh 4/2018 ≈ 1,6 và P/E 14 lần (SSI).",
  "Dư nợ margin toàn khối CTCK cuối 2018 = 33,278 nghìn tỷ, giảm 21% so với đầu năm, suy ra cuối 2017 ≈ 42,1 nghìn tỷ (≈, tự tính)."
);
P("p7").sources.push(
  { t: "CafeF: Định giá ngành ngân hàng Việt cao hơn hẳn khu vực (MBS: P/B đỉnh 3,42 tháng 4/2018)", u: "https://cafef.vn/dinh-gia-nganh-ngan-hang-viet-cao-hon-han-so-voi-cac-nuoc-trong-khu-vuc-p-e-gap-doi-gap-ba-trung-quoc-han-quoc-20211214213450453.chn" },
  { t: "Vietstock: Môi giới và cho vay margin của CTCK năm 2018", u: "https://vietstock.vn/2019/02/moi-gioi-va-cho-vay-margin-cua-ctck-di-qua-thang-tram-nam-2018-the-nao-737-653012.htm" }
);

P("p8").bank.pb = "≈ 2,3 (cuối 2019)";
P("p8").stock.pb = "0,76 (2019)";
P("p8").notes.push("P/B ngành ngân hàng cuối 2019 ≈ 2,3 (FiinPro); P/B ngành chứng khoán 2019 = 0,76 và P/E 9,6 (SSI). Dư nợ margin giữa 2019 ≈ 54,7 nghìn tỷ (một nguồn, khác phạm vi với số 33,3 cuối 2018).");
P("p8").sources.push({ t: "FiinPro Data Digest 1/2020 (P/B ngân hàng cuối 2019)", u: "https://fiinpro.com/upload/data/FiinPro_Data_Digest_Issue_1_20200113_VN_Final_Revised.pdf" });

P("p9").bank.pb = "2,26 (11/2021)";
P("p9").stock.pb = "≈ 1,6 (đầu 2021); nhiều mã > 3 (11/2021)";
P("p9").notes.push("P/B ngành ngân hàng 11/2021 = 2,26, cao hơn trung bình 2016–2021 (1,93). Ngành chứng khoán đầu 2021 P/B ≈ 1,59 (SSI), tháng 11/2021 nhiều mã trên 3 nhưng chưa có số bình quân ngành.");
P("p9").sources.push({ t: "CafeF: Cổ phiếu ngành chứng khoán đồng loạt lập đỉnh mới, nhiều mã P/B trên 3 (11/2021)", u: "https://cafef.vn/co-phieu-nganh-chung-khoan-dong-loat-lap-dinh-moi-nhieu-co-phieu-co-dinh-gia-p-b-tren-3-20211108155243719.chn" });

/* Đang ở đâu hôm nay: cập nhật biên */
Object.assign(TODAY[0], { hi: 3.42, hiAt: "4/2018", note: "Hiện 1,47 = ≈ 43% đỉnh 3,42 (MBS, 4/2018); đáy 1,29 (4/2020)" });
Object.assign(TODAY[1], { lo: 0.76, loAt: "2019", note: "Hiện ≈ 1,75 (VNDIRECT, giữa 2026), TB 5 năm 1,9. Đỉnh ngành 2021 chưa có số (nhiều mã > 3); đỉnh 4/2018 ≈ 1,6" });
Object.assign(TODAY[1], { hi: 3.2, hiAt: "2021", note: "Hiện ≈ 1,75 (VNDIRECT, giữa 2026) ≈ 55% đỉnh 3,2 (2021, Vietstock); TB 5 năm 1,9; đáy 0,76 (2019, SSI)" });
P("p9").stock.pb = "≈ 3,2 (đỉnh 2021)";
P("p9").sources.push({ t: "Vietstock: Giải mã mức định giá cho các công ty chứng khoán (P/B ngành 3,2x năm 2021)", u: "https://vietstock.vn/2025/07/giai-ma-muc-dinh-gia-cho-cac-cong-ty-chung-khoan-737-1323934.htm" });

/* =========================================================
   ĐỢT 11: BỔ SUNG LẦN 2 (tra 24/11/2026)
   ========================================================= */
Object.assign(P("p3").flow, { pb: "≈ 8,5 (một nguồn)", gtgd: "≈ 980 (2007, gồm trái phiếu)" });
P("p3").notes.push(
  "P/E đỉnh 2007 các nguồn không thống nhất: 34 (một bài phân tích), 35 (Rồng Việt), 40–50 (Finhay, VnExpress), 73 (IMF, gây tranh cãi); giữ ≈ 35. P/B ≈ 8,5 là lời một chuyên gia trên VnExpress, chỉ một nguồn. Rồng Việt cho rằng mức hợp lý lúc đó ≈ 15 lần, tức VN-Index chỉ 350–500 điểm.",
  "Giá trị giao dịch 2007 ≈ 980 tỷ/phiên (248 phiên, ≈ 244.000 tỷ, gồm cả trái phiếu). Vốn hóa từ khoảng 22% GDP (2006) lên trên 40% GDP (2007)."
);
P("p3").sources.push(
  { t: "Vietnambiz: Đỉnh lịch sử VN-Index 12/3/2007 và bong bóng 2007–2008", u: "https://vietnambiz.vn/dinh-lich-su-vnindex-ngay-1232007-va-bong-bong-thi-truong-chung-khoan-2007-2008-48177.htm" },
  { t: "VnExpress: 1.100 điểm hiện tại của VN-Index khác gì 17 năm trước?", u: "https://vnexpress.net/1-100-diem-hien-tai-cua-vn-index-khac-gi-17-nam-truoc-4698690.html" }
);

Object.assign(P("p6").flow, { margin: "≈ 26,1 (9/2016)" });
P("p6").notes.push("Dư nợ margin: 26,067 nghìn tỷ cuối quý 3/2016 (khoảng 40 CTCK lớn nhất, không phải toàn thị trường). Cuối 2015 VN-Index 579,03 (+6,1%), cuối 2016 664,87 (+15,75%); vốn hóa cuối 2016 ≈ 42% GDP. Chưa tìm được P/E, P/B cuối năm 2014–2016 (chỉ biết 25/1/2016 là vùng định giá thấp).");
P("p6").sources.push({ t: "Vietstock: Margin, đâu mới là con số thực? (11/2016)", u: "https://vietstock.vn/2016/11/margin-dau-moi-la-con-so-thuc-830-505965.htm" });

P("p7").spread = { spreadLevel: "Cao (top 10: 51 → 59% vốn hóa)" };
P("p7").notes.push("Độ phân hóa: 10 cổ phiếu lớn nhất chiếm 51,47% vốn hóa HOSE (đầu 5/2017) lên 59,4% (18/5/2018); nhóm Vingroup 22,7% vượt 9 ngân hàng (20,6%); VIC 10,4%, VHM 9,5%, VCB 6,6%. Cuối 2018 VIC vốn hóa 304.160 tỷ (+49,2%).");
P("p7").sources.push(
  { t: "TNCK: Trật tự mới trong Top 10 định vị VN-Index (top 10 chiếm 51,47% → 59,4%)", u: "https://www.tinnhanhchungkhoan.vn/trat-tu-moi-trong-top-10-dinh-vi-vn-index-post187122.html" },
  { t: "CafeF: Tỷ trọng rổ VN-Index thay đổi sau khi Vinhomes lên sàn (5/2018)", u: "https://cafef.vn/ty-trong-ro-vn-index-thay-doi-nhu-the-nao-sau-khi-vinhomes-len-san-20180518095038804.chn" }
);

Object.assign(P("p8").flow, { margin: "≈ 54,7 (giữa 2019) → 88 (cuối 2020)" });
P("p8").notes.push("Dư nợ margin giữa 2019 ≈ 54,7 nghìn tỷ (một nguồn khác ghi 44; ghi 54,7), cuối quý 3/2020 gần 66 nghìn tỷ rồi ≈ 88 cuối 2020.");

Object.assign(P("p10").flow, { gtgd: "15.120 (2023)", margin: "≈ 171 (cuối 2023)" });
P("p10").notes.push("Giá trị giao dịch bình quân HOSE 2023 = 15.120 tỷ/phiên (−11,07% so với 2022). Dư nợ margin cuối 2023 ≈ 172 nghìn tỷ (một nguồn) so với 170: lấy ≈ 171. Cuối quý 3/2023 ≈ 159 nghìn tỷ.");
P("p10").sources.push({ t: "Báo Đấu thầu: HOSE năm 2023, giá trị giao dịch bình quân phiên 15.120 tỷ", u: "https://baodauthau.vn/hose-nha-dau-tu-nuoc-ngoai-ban-rong-19512-ty-dong-trong-nam-2023-post148821.html" });

/* =========================================================
   ĐỢT 12: BỔ SUNG CÁC TAB GIAI ĐOẠN (tra 24/11/2026)
   ========================================================= */
// 2016–2020: ngân hàng
Object.assign(P("p6").bank, { npl: "2,46 (cuối 2016)" });
P("p6").notes.push("Nợ xấu nội bảng cuối 2016 = 2,46% (NHNN). Nợ xấu 2012 gây tranh cãi: số công bố 8,82% hoặc 17,21% (30/9/2012 theo đánh giá lại), nhà băng công bố 4,47% (5/2012); chưa tìm được số 2013–2015.");
Object.assign(P("p7").bank, { npl: "1,99 → 1,89 (2017–18)", nim: "≈ 3,2 (2018)", roe: "≈ 19,8 (TB 2018–20)" });
P("p7").notes.push("Nợ xấu nội bảng: 1,99% (cuối 2017), 1,89% (cuối 2018, NHNN); nếu cộng VAMC và nợ tiềm ẩn ≈ 6,5% (2018). NIM 2018 ≈ 3,2% (BVSC). ROE TB 2018–2020 ≈ 19,8% (VDSC, là trung bình ba năm). LNST toàn ngành CTCK 2018 ≈ 7,7 nghìn tỷ (suy từ 7,184 giảm 6,3%).");
P("p7").sources.push(
  { t: "Tin nhanh chứng khoán: Cận cảnh bức tranh nợ xấu ngân hàng năm 2018", u: "https://www.tinnhanhchungkhoan.vn/can-canh-buc-tranh-no-xau-ngan-hang-nam-2018-post206757.html" },
  { t: "Vietnambiz: NIM toàn ngành ngân hàng 2019 dự báo duy trì 3,2%", u: "https://vietnambiz.vn/nim-toan-nganh-ngan-hang-2019-du-bao-duy-tri-32-111678.htm" }
);
Object.assign(P("p8").bank, { npl: "1,89 (cuối 2019)", nim: "≈ 3,2 (2019); 3,67 (Q3/2020)", roe: "≈ 19,8 (TB 2018–20)" });
Object.assign(P("p8").stock, { roe: "≈ 24 (TB 2020–21)" });
P("p8").notes.push("Nợ xấu nội bảng 1,89% (12/2019, NHNN). NIM bình quân Q3/2020 = 3,67%, cao nhất 12 quý. ROE ngân hàng TB 2018–2020 ≈ 19,8% (VDSC). ROE ngành CTCK 2020–2021 ≈ 24% (trung bình hai năm); LNST CTCK 2019 = 7,184 nghìn tỷ (−6,3%), 2020 tăng 55,4% (FiinGroup, nhóm niêm yết).");
P("p8").sources.push(
  { t: "Vietstock: Nợ xấu ngân hàng, bao giờ mới thôi bận lòng (2/2019)", u: "https://vietstock.vn/2019/02/no-xau-ngan-hang-bao-gio-moi-thoi-ban-long-757-653323.htm" },
  { t: "Fili/Vietstock: Giải mã mức định giá cho các công ty chứng khoán (ROE 2020–21 ≈ 24%)", u: "https://fili.vn/2025/07/giai-ma-muc-dinh-gia-cho-cac-cong-ty-chung-khoan-737-1323934.htm" }
);

// 2022
Object.assign(P("p9").stock, { fromPeak: "≈ −45 (SSI, HCM, VCI đến 5/2022)" });
P("p9").notes.push("Cổ phiếu chứng khoán giảm so với đầu 2022 (đến 5/2022): SSI −44%, HCM −47%, VCI −46%, SHS −45%, MBS −41% (CafeF), lấy ≈ −45. LNST toàn khối CTCK 2021 = 25,5 nghìn tỷ, 2022 = 13,2 nghìn tỷ (−48%).");
P("p9").sources.push({ t: "CafeF: Chiết khấu sâu từ đỉnh, cổ phiếu chứng khoán đã đủ hấp dẫn? (5/2022)", u: "https://cafef.vn/chiet-khau-sau-tu-dinh-co-phieu-chung-khoan-da-du-hap-dan-20220525174102132.chn" });

// 2023
Object.assign(P("p10").flow, { individual: "≈ +18 (đến giữa 12/2023)", domesticOrg: "≈ +8,8 (tự doanh 2023)" });
Object.assign(P("p10").bank, { pe: "≈ 11,2 (cuối 2023)", pb: "≈ 1,5 (cuối 2023)" });
P("p10").notes.push("2023: cá nhân mua ròng khớp lệnh ≈ 18 nghìn tỷ (đến giữa 12/2023, chưa chốt năm); tự doanh mua ròng 8,8 nghìn tỷ (8,825 toàn thị trường; 7,956 riêng HOSE). Khối ngoại bán ròng 22,6 nghìn tỷ toàn thị trường (24,8 riêng HOSE); tháng 12/2023 tổ chức trong nước mua ròng 6,15 nghìn tỷ. P/E ngành ngân hàng 31/12/2023 = 11,2 (NSI); P/B 1,5 (Shinhan).");
P("p10").sources.push(
  { t: "VnEconomy: Dòng tiền cá nhân cân gần như toàn bộ lệnh bán của khối ngoại (2023)", u: "https://vneconomy.vn/dong-tien-ca-nhan-can-gan-nhu-toan-bo-lenh-ban-cua-khoi-ngoai-tung-18-000-ty-gom-rong-tu-dau-nam.htm" },
  { t: "Báo Đầu tư: Khối tự doanh cân lực bán khối ngoại năm 2023", u: "https://baodautu.vn/khoi-tu-doanh-can-luc-ban-khoi-ngoai-chi-nghin-ty-mua-chung-chi-quy-etf-nam-2023-d206670.html" },
  { t: "NSI: Báo cáo ngành ngân hàng Q4/2023 (P/E 11,2)", u: "https://nsi.com.vn/brain/uploads/file/202405/B%C3%A1o%20c%C3%A1o%20ng%C3%A0nh%20ng%C3%A2n%20h%C3%A0ng%20qu%C3%BD%20IV,2023.pdf" }
);

// 2024
Object.assign(P("p11").flow, { individual: "≈ +79,4 (77,7–81)" });
Object.assign(P("p11").bank, { pe: "≈ 10 (18 NH HOSE)", pb: "≈ 1,3 (dự phóng cuối 2024)" });
P("p11").notes.push("Cá nhân mua ròng 2024: 77,7 nghìn tỷ (FiinTrade, HOSE) và 81 (VPBankS), lấy ≈ 79,4. Tổ chức trong nước mua ròng ≈ 9,8 nghìn tỷ (VPBankS) cùng cỡ với tự doanh ≈ 8,7. P/E trung bình 18 ngân hàng HOSE ≈ 10; P/B 1,3 là dự phóng cuối 2024 của Shinhan, không phải số thực.");
P("p11").sources.push({ t: "DNSE/FiinTrade: Nhà đầu tư cá nhân mua ròng gần 78.000 tỷ năm 2024", u: "https://www.dnse.com.vn/senses/tin-tuc/fiintrade-nha-au-tu-ca-nhan-mua-rong-gan-78000-ty-nam-2024-nhung-phan-lon-u-inh-34079461" });

// 2025
Object.assign(P("p12").flow, { individual: "≈ +61 (54–68)", domesticOrg: "+43,8 (2025)" });
P("p12").notes.push("2025: cá nhân mua ròng 54 nghìn tỷ (báo cuối năm) hoặc ≈ 68 (một nguồn khác), lấy ≈ 61; tổ chức trong nước mua ròng 43,8; tự doanh 6,8.");
P("p12").sources.push({ t: "VnEconomy: Nhà đầu tư cá nhân lại ồ ạt mở tài khoản trong tháng cuối năm 2025", u: "https://vneconomy.vn/nha-dau-tu-ca-nhan-lai-o-at-mo-tai-khoan-chung-khoan-trong-thang-cuoi-nam-2025.htm" });

// 2026
Object.assign(P("p13").flow, { individual: "+53,5 (đến 9/2026)", domesticOrg: "≈ +35 (đến 6/2026)", foreign: "≈ −126 (đến 19/11, HOSE)" });
P("p13").notes.push("2026: khối ngoại bán ròng kỷ lục ≈ 126 nghìn tỷ trên HOSE đến 19/11 (102,2 toàn thị trường đến 7/10; số cũ ≈ −91 đã thay). Cá nhân mua ròng lũy kế 53,452 nghìn tỷ đến 9/9, 8 tháng liên tục; tổ chức trong nước ≈ 35 nghìn tỷ đến đầu 6. Các mốc không cùng ngày nên không so trực tiếp.");
P("p13").sources.push({ t: "DocNhanh: Khối ngoại bán ròng 126.000 tỷ từ đầu năm 2026", u: "https://docnhanh.vn/kinh-te/khoi-ngoai-ban-rong-126000-ty-tu-dau-nam-2026-tintuc1058053" });

/* ĐỢT 13 */
Object.assign(P("p11").bank, { pb: "≈ 1,49 (suy từ 1,51 Q1/2025)" });
P("p11").notes.push("P/B ngành ngân hàng cuối 2024 ≈ 1,49: suy ra từ 1,51 cuối Q1/2025 (WiChart, 27 ngân hàng, tăng 1% so với cuối 2024); thay cho số dự phóng 1,3.");
Object.assign(P("p12").bank, { pb: "≈ 1,59 (9T/2025)", pe: "≈ 9,8 (9T/2025)", casa: "21,4 (cuối 2025)" });
P("p12").notes.push("Ngân hàng 9T/2025: P/E ≈ 9,8 và P/B ≈ 1,59 (HDBS), thấp hơn trung bình lịch sử 11,1 và 1,77; CASA bình quân 28 ngân hàng cuối 2025 = 21,4%. VIC + VHM đóng góp ≈ 372 điểm của mức tăng +517,71 điểm năm 2025 (≈ 72%); bỏ VIC, VHM chỉ tăng ≈ 11,5%, bỏ cả VRE, VPL ≈ 14,8% (PYN, 12/2025).");
P("p12").sources.push({ t: "HDBS: Báo cáo ngành ngân hàng 9 tháng 2025 (P/E 9,8; P/B 1,59)", u: "https://hdbs.vn/wp-content/uploads/2025/12/HDS_Nganh-Ngan-hang-9-thang-nam-2025-va-Trien-vong.pdf" });
Object.assign(P("p13").bank, { casa: "19,4 (Q3/2026, 28 NH)", nim: "≈ 3,04 (Q3/2026)", cir: "≈ 29,4 (Q3/2026, ước)" });
Object.assign(P("p13").stock, { pb: "≈ 1,89 (7/2026)", pe: "≈ 14,6 (7/2026)" });
Object.assign(P("p13").flow, { pe: "≈ 12,1 (10,7–13,5)" });
Object.assign(TODAY[2], { now: 12.1 });
P("p13").notes.push("P/E thị trường 11/2026: VDSC ghi 10,7 (thấp nhất từ cuối 2022, TB 2021–2026 = 14,3); số cũ 13,5: lấy trung bình ≈ 12,1. Nhóm môi giới chứng khoán 7/2026: P/E 14,63, P/B 1,89 (Smoney). Ngân hàng Q3/2026: CASA 19,38% (28 NH; VietstockFinance 13,32% do khác phạm vi), NIM toàn ngành ≈ 3,04%, CIR ước 29,4%. Lợi nhuận CTCK Q3/2026 phân hóa: SSI −27% còn ≈ 1.043 tỷ, TCBS cao kỷ lục.");
P("p13").sources.push(
  { t: "Vietstock: CASA toàn ngành sụt giảm (11/2026)", u: "https://vietstock.vn/2026/11/casa-toan-nganh-sut-giam-khi-dong-tien-nhan-roi-tim-duong-dich-chuyen-757-1514075.htm" },
  { t: "Smoney: Phân tích ngành Môi giới chứng khoán (P/E 14,63, P/B 1,89)", u: "https://smoney.com.vn/phan-tich-nganh/chung-khoan" }
);

/* =========================================================
   ĐỢT 14: TRA TIẾP (24/11/2026): dự báo, ngân hàng, margin
   ========================================================= */
P("p3").forecasts = [{
  turn: "03/2007", type: "peak", correct: "partial",
  before: { when: "12/2006–01/2007 (ngày bài chưa xác nhận)",
    text: "Một chuyên gia (VnExpress): năm 2007 sẽ không có chuyện chỉ số lên 1.500 hay 2.000 điểm như nhiều người nói, VN-Index quanh 900–1.100 đến cuối năm; blog cá nhân: kịch bản về ≈ 900 đến 6/2007 có xác suất cao nhất. Thị trường lúc đó đã tăng từ 521 (1/11/2006) lên trên 1.100 (2–3/2007).",
    source: "VnExpress (Ngôi sao), Tin nhanh chứng khoán" },
  after: { when: "07–12/2007",
    text: "Đỉnh 1.170,67 (12/3/2007) rồi về 927,02 cuối 2007 (nằm trong vùng 900–1.100); đỉnh thật sự chỉ bị nhận ra sau khi đã qua.",
    source: "Finhay, 1stock1" }
}];
P("p4").forecasts = [{
  turn: "02/2009", type: "bottom", correct: "partial",
  before: { when: "01/2009",
    text: "Vietstock: kịch bản 1 chạm khoảng 250 trong Q2/2009 rồi quanh 300 cuối năm; kịch bản 2 cuối năm 380 (xác suất 50%). Bài thừa nhận hàng loạt dự báo năm 2008 đã thất bại.",
    source: "Vietstock (1/2009)" },
  after: { when: "02–10/2009",
    text: "Đáy 235,50 (24/2/2009), gần mức 250 dự báo; nhưng sau đó chỉ số vượt 500 trong 9/2009 và đỉnh 632,69 (22/10/2009), gấp 1,7–2,1 lần mục tiêu cuối năm.",
    source: "Tiền Phong, Tin nhanh chứng khoán" }
}];
P("p8").forecasts = [{
  turn: "03/2020", type: "bottom", correct: false,
  before: { when: "12/2019–01/2020",
    text: "Everest: tiệm cận 1.200 (cơ sở 1.150); VNDIRECT: 1.160; VDSC: dao động 950–1.120; VCBS: 1.076–1.127. Không CTCK nào nêu kịch bản giảm sâu dưới 800.",
    source: "VnExpress, Tin nhanh chứng khoán" },
  after: { when: "03–12/2020",
    text: "VN-Index giảm 31% về 659,21 (24/3/2020) rồi hồi +67% đóng cửa 1.103,87: cuối năm rơi vào vùng dự báo của VDSC và VCBS, nhưng nhịp đáy 3/2020 không ai dự báo.",
    source: "Finhay, Tin nhanh chứng khoán" }
}];
P("p9").notes.push("Dự báo cho năm 2021 (đưa ra 12/2020–1/2021): VNDIRECT 1.180, MBS 965–1.165 (lạc quan 1.230), VDSC 1.029–1.271, Yuanta 1.364, VCBS +8–15%; VCSC nâng từ 1.350 lên 1.450 (8/2021). Thực tế cuối 2021 = 1.498,28: hầu hết CTCK dự báo thấp hơn thực tế, kể cả mức cao nhất 1.364.");
P("p9").sources.push({ t: "Cafef: VN-Index năm 2021 dưới góc nhìn các công ty chứng khoán", u: "https://cafef.vn/vn-index-nam-2021-duoi-goc-nhin-cac-cong-ty-chung-khoan-20210118093557916.chn" });
P("p10").notes.push("Dự báo đầu 2023: VNDIRECT 1.300–1.350 (P/E 12–12,5, EPS +14%), ACBS 1.300, BSC 1.200 (xấu <1.000), KBSV 1.240 rồi hạ 1.160; thực tế cuối 2023 = 1.129: các CTCK lớn đều dự báo cao hơn thực tế.");
P("p10").sources.push({ t: "CafeF: Loạt CTCK việt vị với dự báo VN-Index năm 2023", u: "https://cafef.vn/loat-cong-ty-chung-khoan-viet-vi-voi-du-bao-vn-index-trong-nam-2023-188231229192633963.chn" });

Object.assign(P("p5").bank, { roe: "11,6 → 10,4 (2010→11, toàn HT)" });
P("p5").notes.push("ROE toàn hệ thống ngân hàng: 11,64% (2010) → 10,4% (2011, đến T10); chuỗi khác: 7,82 (2012), 6,09 (2013). Nợ xấu NHNN công bố: 2,52% (2010), 3,3% (2011); nhiều đánh giá cho thấy số thật cao hơn (Fitch ≈ 13% năm 2008).");
Object.assign(P("p6").bank, { roe: "≈ 6,1 → 7,5 (2014→16, toàn HT)" });
P("p6").notes.push("ROE toàn hệ thống: 6,12 (2014), 6,03 (2015), 7,05 (2016) theo một bảng nghiên cứu; nguồn khác 6,42 (2015) và 7,87 (2016): lấy trung bình ≈ 6,2 (2015) và ≈ 7,5 (2016). Chưa tách riêng nhóm niêm yết.");
Object.assign(P("p9").bank, { roe: "≈ 19,5 (19 → ≈ 20)", ldr: "97,9 → 105,3 (toàn HT)", llr: "≈ 142 → 123" });
P("p9").flow.margin = "194 → ≈ 118";
P("p9").notes.push("Ngân hàng niêm yết: ROE ≈ 19% (2021), gần 20% (2022); VCBS ghi 16,3% (2022, khác phạm vi). LDR toàn hệ thống 97,9% (cuối 2021) → 105,3% (cuối 2022); LLR ≈ 142% (cuối 2021) → ≈ 123% (cuối 2022). Dư nợ margin cuối 2022 = 122,3 nghìn tỷ (Vietstock) so với 113: lấy ≈ 118; đỉnh Q1/2022 ≈ 202–230 nghìn tỷ; top 10 CTCK chiếm ≈ 65% dư nợ cho vay cuối 2021.");
P("p9").sources.push(
  { t: "Tuổi Trẻ: Tỉ suất sinh lời ngân hàng cao gần gấp đôi bất động sản (ROE 2021–2022)", u: "https://tuoitre.vn/ti-suat-sinh-loi-ngan-hang-cao-gan-gap-doi-bat-dong-san-nha-bang-nao-roe-khung-nhat-20230831211453026.htm" },
  { t: "Vietstock: Mảng cho vay margin hạ nhiệt, CTCK giảm vay nợ (2/2023)", u: "https://vietstock.vn/2023/02/mang-cho-vay-margin-ha-nhiet-cong-ty-chung-khoan-giam-vay-no-737-1042067.htm" }
);
P("p13").notes.push("Tài khoản chứng khoán trong nước vượt 13 triệu (6/2026), tăng gần 1,3 triệu từ đầu năm đến cuối 5/2026; tài khoản nước ngoài 51.843.");

/* ĐỢT 15: các năm đầu (tra 24/11/2026) */
P("p2").flow.newAcc = "≈ 95 (2006)";
P("p2").notes.push("Tài khoản giao dịch tăng từ 31.316 lên 349.402 trong hai năm 2006–2007; mở mới 95.000 tài khoản trong năm 2006. IMF: vốn hóa từ 0,6 tỷ USD (1% GDP) cuối 2005 lên đỉnh 23 tỷ USD (34% GDP) cuối tháng 2/2007.");
P("p3").flow.foreign = "+24,2 (2007)";
P("p3").flow.newAcc = "≈ 318 (2007; 31 → 349 nghìn TK)";
P("p3").notes.push("Khối ngoại mua ròng 2007 ≈ 24,2 nghìn tỷ (các nguồn 23.000, 24.216, hơn 24.200), kỷ lục khi gia nhập WTO. Tài khoản giao dịch cuối 2007 ≈ 349 nghìn, tăng ≈ 318 nghìn so với cuối 2006 (31 nghìn). IMF: nhiều ngân hàng cổ phần nhỏ có dư nợ liên quan chứng khoán tới 30–40% tổng dư nợ; NHNN ban hành QĐ 03/2007 hạn chế cho vay mua cổ phiếu.");
P("p3").sources.push(
  { t: "Tin nhanh chứng khoán: Khối ngoại 10 năm mua ròng trên TTCK Việt Nam", u: "https://www.tinnhanhchungkhoan.vn/khoi-ngoai-10-nam-mua-rong-tren-ttck-viet-nam-post48430.html" },
  { t: "VnEconomy: Năm 2007, tốc độ gia tăng tài khoản giao dịch chứng khoán đạt kỷ lục", u: "https://vneconomy.vn/nam-2007-toc-do-gia-tang-tai-khoan-giao-dich-chung-khoan-dat-ky-luc.htm" },
  { t: "IMF Country Report 07/385 (Vietnam: Selected Issues)", u: "https://www.imf.org/external/pubs/ft/scr/2007/cr07385.pdf" }
);
P("p4").flow.foreign = "+5,1 (2008); +3,1 (2009)";
P("p4").notes.push("Khối ngoại mua ròng trên HOSE: 2008 ≈ +5,1 nghìn tỷ (dù bán mạnh cuối 2008–đầu 2009), 2009 ≈ +3,1 nghìn tỷ (trung bình 2,792 và 3,407).");
P("p5").flow.foreign = "+16,1 (2010); +7,7 (2013)";
P("p5").notes.push("Khối ngoại 2013 mua ròng ≈ 7,667 nghìn tỷ (6,33 HOSE + 1,34 HNX); tháng 1/2012 bán ròng 2,057 nghìn tỷ trên HOSE (kỷ lục 28 tháng), tháng 2/2012 mua ròng 1,5. Chưa có số cả năm 2011–2012.");
P("p5").sources.push({ t: "CafeF: Thị trường chứng khoán năm 2013 và các con số", u: "https://cafef.vn/thi-truong-chung-khoan/thi-truong-chung-khoan-nam-2013-va-cac-con-so-201401021607595036.chn" });
P("p1").notes.push("Năm 2000 chỉ có 5 mã niêm yết (REE, SAM… tăng gấp 6 lần trong một năm), giá trị giao dịch những ngày đầu khoảng 100 triệu đồng/phiên, 6 công ty chứng khoán; trước 1/3/2002 chỉ giao dịch cách ngày. VN-Index cuối 2001 = 235,4. Chưa có số P/E, tài khoản, khối ngoại 2000–2003.");
