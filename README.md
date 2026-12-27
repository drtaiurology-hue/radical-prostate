# radical-prostate

Trang web hỗ trợ bác sĩ tiết niệu tư vấn cắt tuyến tiền liệt tận gốc cho người bệnh ung thư tuyến tiền liệt. Trang có ba phần:

- Trước mổ: mức phù hợp để mổ theo EAU 2026, kỳ vọng sống, xác suất không tái phát sinh hóa sau 5 và 10 năm nếu chỉ mổ, giải phẫu bệnh dự kiến.
- Sau mổ: có cần điều trị bổ trợ không, tiên lượng tính lại theo giải phẫu bệnh, điểm CAPRA-S.
- Theo dõi PSA: PSA không đo được, tồn dư hay tái phát sinh hóa; thời gian nhân đôi PSA, nhóm nguy cơ EAU, lịch khám.

## Cách dùng

Tải kho về, giữ `index.html` và `engine.js` trong cùng thư mục, rồi mở `index.html` bằng trình duyệt. Trang tính ngay trên máy, không lưu và không gửi dữ liệu người bệnh. Trình duyệt chỉ tải phông chữ từ Google Fonts; không có mạng thì trang vẫn tính được.

## Các tệp

| Tệp | Nội dung |
|---|---|
| `index.html` | Giao diện, phần diễn giải và 27 tài liệu tham khảo |
| `engine.js` | Hệ số mô hình, công thức và luật phân nhóm |
| `test.mjs` | 145 phép kiểm, chạy bằng `node test.mjs` |
| `mskcc-fixtures.json` | 13 ca giả định và kết quả từ máy tính chính thức của MSKCC, lấy ngày 27/12/2026 |

Kho không chứa dữ liệu người bệnh thật. Đừng đưa hồ sơ hay kết quả xét nghiệm của người bệnh vào đây.

## Giới hạn

- Tìm trên PubMed ngày 27/12/2026 chưa thấy nghiên cứu kiểm định các mô hình này ở Việt Nam.
- Tỷ lệ tái phát sinh hóa là số gần đúng cho nhu cầu điều trị đa mô thức; mô hình không tính trực tiếp nhu cầu đó.
- Các xác suất không áp dụng khi đã điều trị nội tiết, xạ trị hoặc hóa trị trước hay ngay sau mổ, hoặc khi có cT4.
- Trang chưa xét MRI, PSMA PET, dạng sàng (cribriform) và xét nghiệm gen.
- Đây không phải thiết bị y tế và không thay quyết định của bác sĩ điều trị hoặc hội chẩn đa chuyên khoa.

## Nguồn số liệu và điều khoản

- Hệ số nomogram trước và sau mổ: Memorial Sloan Kettering Cancer Center, cập nhật 12/12/2024, [mskcc.org/nomograms/prostate](https://www.mskcc.org/nomograms/prostate). MSKCC chỉ cho dùng để học tập và nghiên cứu, không cho dùng vào mục đích thương mại hoặc đưa vào sản phẩm thương mại. Kho này không phải bản chính thức của MSKCC.
- CAPRA-S: Cooperberg MR, Hilton JF, Carroll PR. Cancer. 2011;117(22):5039-5046. [doi:10.1002/cncr.26169](https://doi.org/10.1002/cncr.26169)
- Phân nhóm nguy cơ và khuyến cáo: EAU-EANM-ESTRO-ESUR-ISUP-SIOG Guidelines on Prostate Cancer, bản 2026. [uroweb.org/guidelines/prostate-cancer](https://uroweb.org/guidelines/prostate-cancer)
- Tỷ suất tử vong nam Việt Nam 2023: United Nations, World Population Prospects 2024, CC BY 3.0 IGO. [github.com/PPgp/wpp2024](https://github.com/PPgp/wpp2024)
