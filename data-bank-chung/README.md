# Data Bank Chung — Ngân hàng & Chứng khoán

Web tĩnh cá nhân xem và so sánh chỉ số của 27 ngân hàng và 15 công ty chứng khoán có vốn chủ lớn nhất. Nguồn dữ liệu: DNSE Senses.

## Mở web
Mở trực tiếp `index.html` bằng trình duyệt, không cần server. Nếu muốn chạy qua server: `npx serve .`

Gồm 5 màn:
- **Định giá** (màn mặc định): P/B hiện tại so với lịch sử từng mã, mã ưu tiên, bản đồ ROE / vị trí P/B, bảng sàng lọc. Màn **Từng mã** có thêm biểu đồ P/B lịch sử và các đỉnh, đáy kèm sự kiện.
- **Giới thiệu**: thời gian lập dữ liệu và danh sách mã theo nhóm ngành Ngân hàng / Chứng khoán (bấm mã để xem chi tiết).
- **Từng mã**: chỉ số hiện tại, chỉ số kinh doanh và báo cáo tài chính theo 5 hoặc 10 kỳ, Quý hoặc Năm. Menu trái luôn hiện để nhảy tới mục bất kỳ.
- **So sánh 2 mã**: có cột chênh lệch và % chênh lệch, ghi rõ tên mã.
- **So sánh nhiều mã**: chọn tối đa 12 mã cùng nhóm ngành.

Trạng thái đang xem lưu trên URL (`#mode=single&s=CTG&c=quy&n=10`…), nên có thể bookmark từng màn.

## Cập nhật dữ liệu mỗi quý
```powershell
node scripts/fetch-data.mjs            # toàn bộ mã đang có (Node 18+, mất 8–12 phút)
node scripts/fetch-data.mjs TCB SSI    # một vài mã, hoặc thêm mã mới
node scripts/fetch-data.mjs --all      # danh sách mặc định 42 mã
node scripts/fetch-data.mjs --from dnse-fresh-2027-02-15.json   # gộp file tải từ trình duyệt
```
Dữ liệu mới được **gộp theo kỳ** với dữ liệu cũ: lịch sử được giữ, nên sau vài năm sẽ có nhiều hơn 10 kỳ.

Muốn nhờ Claude cập nhật hộ: paste nội dung `UPDATE_GUIDE.md` vào cuộc trò chuyện mới.

Dữ liệu P/B lịch sử (VNDirect): đặt file `pb_ngan_hang_chung_khoan_<ngày>.json` vào `data/` rồi chạy `node scripts/build-pb.mjs` để sinh lại `data/pb.js`. Biểu đồ P/B mặc định theo ngày, chọn được Tuần / Tháng / Năm.

## Cấu trúc
- `data/data.json` là dữ liệu gốc. `data/data.js` là bản sao để mở được qua file://. Cả hai file do script tự sinh.
- `scripts/dnse-core.js` là lõi lấy và gộp dữ liệu, dùng chung cho Node và trình duyệt.
- `scripts/fetch-data.mjs` là CLI. `scripts/browser-runner.js` chạy lõi trên tab dnse.com.vn.
- `assets/app.js`, `assets/style.css` là giao diện. Chart.js 4 có sẵn trong `assets/vendor`.

## Đơn vị
- Báo cáo tài chính: tỷ đồng. Giá: nghìn đồng. EPS, BVPS: đồng.
- Nhóm "Kết quả kinh doanh" và "Chi phí kinh doanh" là % tăng trưởng so với cùng kỳ.
- P/E, P/B, vốn hoá tính theo giá đóng cửa đã lưu. ROE, ROA, NIM… là số 12 tháng gần nhất do DNSE tính.
