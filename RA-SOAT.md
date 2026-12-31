# Rà soát tài liệu tham khảo

Ba tháng một lần, vào ngày 28 các tháng 3, 6, 9 và 12. Lịch này rơi sau kỳ công bố hướng dẫn EAU hằng năm.

## Nguồn được dùng

1. Hướng dẫn: EAU, NCCN (bản cho người bệnh, vì bản chuyên môn cần tài khoản), AUA, ESTRO, ASCO, ESMO.
2. Thử nghiệm ngẫu nhiên giai đoạn 3 và phân tích gộp trên tạp chí có bình duyệt.
3. Mô hình tiên lượng đã được kiểm định trên nhóm người bệnh khác, ưu tiên nghiên cứu ở châu Á và Việt Nam.

Không dùng bản thảo chưa bình duyệt, tóm tắt hội nghị, bài bình luận, trang tin hay số liệu không tìm lại được ở nguồn gốc. Mỗi tài liệu phải mở được tóm tắt hoặc toàn văn, có DOI hoặc PMID đúng bài.

## Các bước

1. Chạy `node ra-soat.mjs`. Công cụ kiểm tài liệu đang dùng có bị rút hay đính chính không, EAU, NCCN và MSKCC có bản mới không, rồi liệt kê bài mới trên PubMed từ lần rà soát trước.
2. Đọc từng bài đính chính và bài mới có liên quan. So mã đăng ký thử nghiệm (NCT) với bài đang dẫn, để không tính một thử nghiệm thành hai bằng chứng. Khi có bản EAU hoặc NCCN mới, đối chiếu từng khuyến cáo trang đang dẫn, kể cả mức mạnh hay yếu.
3. Xếp mỗi thay đổi vào một trong hai nhóm dưới đây.
4. Chạy `node sw-hash.mjs`, `node test.mjs`, rồi `node kiem-dinh/chay.js` nếu có sửa kết luận, màu hay ngưỡng (cần Playwright, khoảng 10 phút); mở trang kiểm cả ba phần Trước mổ, Điều trị và Tái khám.
5. Ghi vào Sổ rà soát ở cuối tệp này, đổi `RA_SOAT` trong `index.html`.

## Việc được tự cập nhật

- Ngày rà soát và sổ rà soát.
- Thông tin thư mục: số in, số trang, đường dẫn hỏng, bài đăng trực tuyến nay đã có số in.

## Việc phải chờ bác sĩ duyệt

- Mọi thay đổi về khuyến cáo, mức khuyến cáo, kết luận, màu, ngưỡng, hệ số mô hình, công thức, lịch theo dõi.
- Thêm, thay hoặc bỏ một tài liệu làm căn cứ cho nội dung lâm sàng, kể cả khi bài đang dùng bị rút.
- Các thay đổi này nằm ở nhánh `ra-soat` cho tới khi bác sĩ đồng ý. Mỗi đề xuất ghi: nội dung đang có, nội dung đề nghị, lý do, tài liệu và đường dẫn.

## Sổ rà soát

### 28/12/2026

- 51 tài liệu; 45 bài có DOI đều tìm thấy trên PubMed, không bài nào bị rút.
- EAU 2026, NCCN 5.2026 và 3.2026, MSKCC 12/12/2024: không đổi.
- Đính chính: [7] thay Hình 1 cho dễ đọc; [43] đổi sang truy cập mở. Cả hai không ảnh hưởng nội dung. [26] có đính chính ngày 21/08/2025 (doi:10.1056/NEJMx250003), chưa đọc được nội dung; số liệu sống còn của EMBARK trên trang lấy từ [27].
- Bác sĩ đã duyệt ngày 28/12/2026: thêm báo cáo 5 năm của PSMAgRT thành [52], phần xạ cứu vớt theo PSMA PET. Đây là cùng thử nghiệm với [46] (NCT03525288); [46] là phân nhóm tái phát sau mổ. Khuyến cáo giữ nguyên. PMID 42829266.
- Bài mới từ 28/09/2026, chờ đọc toàn văn, chưa đưa vào trang:
  - Báo cáo đồng thuận APCCC 2026 về bệnh nguy cơ cao, tiến triển tại chỗ và tái phát sinh hóa. Eur Urol, 01/2027. PMID 42934071.
  - Đồng thuận ESTRO-EAU-EANM về PSMA PET-CT trong xạ trị. Lancet Oncol, 12/2026. PMID 43112873.

## Sổ kiểm định

### 31/12/2026

Bác sĩ phụ trách yêu cầu kiểm mọi tổ hợp tình huống bệnh và sửa cho kết quả phù hợp. Đã chạy 964.352 tổ hợp trên trang thật (`kiem-dinh/`). Phần Trước mổ khớp bảng tra EAU 2026 ở mọi ca; các mâu thuẫn dưới đây đã sửa.

- Đã mổ mà trước mổ có M1: trước đây có thể ghi “Chưa cần, theo dõi PSA”. Nay ghi “Bệnh di căn, cần điều trị toàn thân”, và Tái khám theo bệnh di căn.
- cN1 chưa nạo hạch, PSMA PET trước mổ thấy hạch chậu hoặc nghi di căn xa: nay được nhắc ở phần Điều trị sau mổ.
- PSA đo khi mổ chưa đủ 4 tuần: phần Điều trị nay ghi “Đo quá sớm, cần đo lại”, giống phần Tái khám.
- PSA-DT kéo dài do một lần đo cao trước đó: không còn được dùng để xếp tái phát nguy cơ thấp. Công thức PSA-DT không đổi.
- Tái khám khi không mổ: hướng không nằm trong khuyến cáo không còn hiện “Tiếp tục theo dõi” màu xanh.
- Xạ trị không kèm ADT, hoặc thời gian ADT lệch khuyến cáo của nhóm nguy cơ: nay có cảnh báo.
- Kỳ vọng sống dưới 10 năm: nhắc trước khi bàn xạ bổ trợ và xạ cứu vớt.
- Số liệu nhập không khớp nhau: PI-RADS với vị trí u trên MRI, ISUP cao nhất với mẫu hệ thống, số tháng chưa tái phát với ngày mổ.

Các mức nâng lên màu hồng do trang tự đặt, ghi ở mục Màu của kết luận trong `index.html`.
