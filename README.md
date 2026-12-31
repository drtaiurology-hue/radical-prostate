# radical-prostate

Trang web hỗ trợ bác sĩ tiết niệu tư vấn cắt tuyến tiền liệt tận gốc cho người bệnh ung thư tuyến tiền liệt. Trang có các phần sau:

- Trước mổ: mức phù hợp để mổ theo EAU 2026, nhóm nguy cơ EAU và NCCN, kỳ vọng sống, xác suất không tái phát sinh hóa sau 5 và 10 năm nếu chỉ mổ, giải phẫu bệnh dự kiến.
- MRI, PSMA PET và gen (có thể bỏ trống): nguy cơ ngoài vỏ bao từng bên, nguy cơ hạch chậu trước và sau PSMA PET, nhóm lâm sàng–gen theo Decipher, tiêu chuẩn xét nghiệm gen di truyền.
- Điều trị, khi mổ: có cần điều trị bổ trợ không, tiên lượng tính lại theo giải phẫu bệnh, kế hoạch theo dõi kèm ngày hẹn, điểm CAPRA-S, nguy cơ di căn theo Decipher trên bệnh phẩm.
- Điều trị, khi không mổ: so sánh theo dõi tích cực, xạ trị kèm ADT, theo dõi chờ đợi và điều trị toàn thân theo EAU 2026; kế hoạch theo dõi kèm ngày hẹn cho hướng đã chọn; tái khám đọc PSA theo từng hướng (Phoenix sau xạ trị, PSA-DT khi theo dõi, tiêu chuẩn tiến triển khi dùng ADT).
- Tái khám: theo dõi PSA (không đo được, tồn dư hay tái phát sinh hóa; thời gian nhân đôi PSA, nhóm nguy cơ EAU, hướng xử trí theo vị trí thấy trên PSMA PET); triệu chứng, tiểu không kiểm soát, cương dương và tâm lý; lịch tái khám.

## Cách dùng

Tải kho về, giữ `index.html` và `engine.js` trong cùng thư mục, rồi mở `index.html` bằng trình duyệt. Trang tính ngay trên máy. Khi không bật lưu vào Google Drive, trang không lưu và không gửi dữ liệu người bệnh. Trình duyệt chỉ tải phông chữ từ Google Fonts; không có mạng thì trang vẫn tính được.

### Cài trên iPhone hoặc iPad

1. Mở https://drtaiurology-hue.github.io/radical-prostate/ bằng Safari.
2. Bấm nút Chia sẻ, chọn Thêm vào Màn hình chính (Add to Home Screen), để bật mục mở dạng ứng dụng web nếu có, rồi bấm Thêm.
3. Mở biểu tượng "Cắt tận gốc" một lần khi có mạng. Từ lần sau trang chạy được khi không có mạng.

Khi có bản mới, trang hiện thanh thông báo kèm nút Tải lại. Trang chỉ giữ sẵn tệp của trang và phông chữ trên máy, không giữ số liệu đã nhập.

### Màu của kết luận

| Màu | Trước mổ | Điều trị và Tái khám |
|---|---|---|
| Xanh lá | Mổ được | Ổn, đi tiếp theo lịch |
| Trắng | Nguy cơ thấp, nên theo dõi tích cực trước | Chỉ cần theo dõi |
| Vàng | Mổ kèm đa mô thức | Thận trọng: đo lại, hoặc bàn điều trị phối hợp |
| Hồng | PSMA PET nghi di căn xa | Cần thăm dò hoặc hội chẩn trước khi chọn hướng |
| Đỏ | Không nên mổ | Cần bàn điều trị ngay |

Cách chia màu do trang tự đặt, không phải thang phân loại của EAU hay NCCN. Khi màu được nâng lên vì còn điểm chưa chắc, trang ghi lý do dưới kết luận.

### Lưu hồ sơ vào Google Drive

Mỗi lần mở, trang hỏi bác sĩ có muốn lưu dữ liệu để theo dõi về sau không. Chọn "Không" thì trang không liên hệ với Google Drive. Chọn "Có" thì trang chuyển sang Google để xin quyền `drive.file`, rồi tạo bảng tính "Hồ sơ cắt tuyến tiền liệt tận gốc" trong Drive của người đăng nhập. Quyền này chỉ cho trang mở tệp do chính nó tạo.

- Mỗi mã người bệnh có một dòng ở trang "Hồ sơ". Nhập mã đã lưu rồi rời ô thì số liệu cũ và các lần đo PSA trước hiện lại; số liệu mới được thêm vào chính dòng đó khi bấm "Lưu hồ sơ". Chữ hoa, chữ thường và khoảng trắng thừa không tạo mã mới.
- Trang không xóa dòng nào. Trước mỗi lần cập nhật, bản cũ được chép nguyên sang trang "Lịch sử" của cùng bảng tính.
- Nếu đang nhập dở mà gõ mã đã có hồ sơ, hoặc hồ sơ vừa được lưu thêm từ máy khác, trang ghép hai phần lại. Mục nào khác nhau thì hỏi bác sĩ dùng số nào.
- Nếu một mã còn nhiều dòng do các bản trước để lại, trang lấy dòng mới nhất, bổ sung ô trống và các lần đo PSA còn thiếu từ các dòng cũ hơn. Các dòng cũ giữ nguyên.
- Khi cập nhật, các cột bác sĩ tự thêm được giữ nguyên. Các cột của trang được ghi lại theo số liệu trên trang, nên cần sửa số liệu trên trang, không sửa trong bảng tính.
- Bảng PSA có nút "+" dưới dòng cuối để thêm lần đo, tối đa 60 lần cho một người bệnh. Mở hồ sơ cũ thì bảng tự có đủ dòng cho các lần đã lưu.
- Có thể đổi thứ tự cột hoặc thêm cột riêng. Không đổi tên cột "Thời điểm lưu", "Mã người bệnh" và cột dữ liệu cuối.
- Mã đăng nhập Google có hiệu lực khoảng 1 giờ và chỉ nằm trong bộ nhớ của trang. Khi hết hạn giữa chừng, số liệu đang nhập được giữ tạm trong thẻ trình duyệt để đăng nhập lại, rồi xóa ngay.
- Nên dùng mã tự đặt, không ghi họ tên hay số căn cước. Cần có sự đồng ý của người bệnh trước khi lưu.

Để bật tính năng này cần một Client ID của Google, điền vào `CLIENT_ID` trong `luu.js`; để trống thì trang không hỏi. Client ID không phải mật khẩu. Không đưa Client secret vào kho này.

1. Tạo dự án mới tại https://console.cloud.google.com/projectcreate, rồi bật Google Drive API và Google Sheets API trong API Library.
2. Mở https://console.cloud.google.com/auth/overview, bấm Get started, chọn Audience là External để mọi tài khoản Google đăng nhập được.
3. Mục Branding: trang chủ `https://drtaiurology-hue.github.io/radical-prostate/`, chính sách quyền riêng tư `https://drtaiurology-hue.github.io/radical-prostate/rieng-tu.html`, Authorized domains `drtaiurology-hue.github.io`.
4. Mục Data Access: thêm quyền `https://www.googleapis.com/auth/drive.file`.
5. Mục Clients: tạo client loại Web application, Authorized JavaScript origins `https://drtaiurology-hue.github.io`, Authorized redirect URIs `https://drtaiurology-hue.github.io/radical-prostate/`.
6. Mục Audience: bấm Publish app để chuyển sang In production. Ở trạng thái Testing, chỉ tài khoản có trong danh sách thử đăng nhập được và quyền hết hạn sau 7 ngày.

Mỗi bác sĩ đăng nhập bằng tài khoản của mình và có bảng tính riêng trong Drive của mình; các bảng tính không gộp với nhau.

## Các tệp

| Tệp | Nội dung |
|---|---|
| `index.html` | Giao diện, phần diễn giải và 52 tài liệu tham khảo |
| `engine.js` | Hệ số mô hình, công thức và luật phân nhóm |
| `pwa.js`, `sw.js`, `manifest.webmanifest`, `icon-*.png` | Cài lên màn hình chính, chạy khi không có mạng, báo bản mới |
| `sw-hash.mjs` | Ghi lại mã kiểm tra tệp vào `sw.js`; chạy `node sw-hash.mjs` sau mỗi lần sửa |
| `luu.js` | Hỏi lưu dữ liệu, đăng nhập Google, ghi và mở hồ sơ trong bảng tính |
| `rieng-tu.html` | Quyền riêng tư và điều khoản sử dụng, có tóm tắt tiếng Anh |
| `test.mjs` | 259 phép kiểm, chạy bằng `node test.mjs` |
| `kiem-dinh/` | Sinh mọi tổ hợp tình huống bệnh trên trang thật và so với bảng tra viết độc lập từ EAU 2026; chạy bằng `node kiem-dinh/chay.js`, cần Playwright |
| `ra-soat.mjs`, `RA-SOAT.md` | Công cụ, quy trình và sổ rà soát tài liệu tham khảo, 3 tháng một lần |
| `mskcc-fixtures.json` | 13 ca giả định và kết quả từ máy tính chính thức của MSKCC, lấy ngày 27/12/2026 |

Kho không chứa dữ liệu người bệnh thật. Đừng đưa hồ sơ hay kết quả xét nghiệm của người bệnh vào đây.

## Giới hạn

- Tìm trên PubMed ngày 27/12/2026 chưa thấy nghiên cứu kiểm định các mô hình này ở Việt Nam.
- Tỷ lệ tái phát sinh hóa là số gần đúng cho nhu cầu điều trị đa mô thức; mô hình không tính trực tiếp nhu cầu đó.
- Các xác suất không áp dụng khi đã điều trị nội tiết, xạ trị hoặc hóa trị trước hay ngay sau mổ, hoặc khi có cT4.
- MRI, PSMA PET và gen được tính bằng mô hình riêng, không làm đổi xác suất của MSKCC. Trang không tự nhân hệ số nguy cơ vào nhau.
- Nguy cơ hạch sau PSMA PET là ước tính theo công thức Bayes, giả định độ nhạy như nhau ở mọi mức nguy cơ.
- Nội dung NCCN lấy từ bản dành cho người bệnh, soạn theo bản chuyên môn 5.2026; bản chuyên môn cần tài khoản nên chưa đối chiếu trực tiếp.
- Trang chưa xét dạng sàng (cribriform), điểm Prolaris và Oncotype DX.
- Đây không phải thiết bị y tế và không thay quyết định của bác sĩ điều trị hoặc hội chẩn đa chuyên khoa.

## Nguồn số liệu và điều khoản

- Hệ số nomogram trước và sau mổ: Memorial Sloan Kettering Cancer Center, cập nhật 12/12/2024, [mskcc.org/nomograms/prostate](https://www.mskcc.org/nomograms/prostate). MSKCC chỉ cho dùng để học tập và nghiên cứu, không cho dùng vào mục đích thương mại hoặc đưa vào sản phẩm thương mại. Kho này không phải bản chính thức của MSKCC.
- CAPRA-S: Cooperberg MR, Hilton JF, Carroll PR. Cancer. 2011;117(22):5039-5046. [doi:10.1002/cncr.26169](https://doi.org/10.1002/cncr.26169)
- Phân nhóm nguy cơ và khuyến cáo: EAU-EANM-ESTRO-ESUR-ISUP-SIOG Guidelines on Prostate Cancer, bản 2026. [uroweb.org/guidelines/prostate-cancer](https://uroweb.org/guidelines/prostate-cancer)
- Ngoài vỏ bao từng bên: Soeterik TFW, et al. Eur Urol Oncol. 2022;5(3):328-337. [doi:10.1016/j.euo.2020.08.008](https://doi.org/10.1016/j.euo.2020.08.008). Hệ số lấy từ phụ lục của Sweere V, et al. Eur Urol Open Sci. 2026;94:52-63. [doi:10.1016/j.euros.2026.10.003](https://doi.org/10.1016/j.euros.2026.10.003)
- Hạch chậu, mô hình Briganti 2019: Gandaglia G, et al. Eur Urol. 2019;75(3):506-514. [doi:10.1016/j.eururo.2018.10.012](https://doi.org/10.1016/j.eururo.2018.10.012). Hệ số lấy từ phụ lục của Peyrottes A, et al. Int Braz J Urol. 2026;52(4):e20260023. [doi:10.1590/S1677-5538.IBJU.2026.0023](https://doi.org/10.1590/S1677-5538.IBJU.2026.0023). Ca tính tay dùng để kiểm thử lấy từ Chilukuri S, et al. Clin Transl Radiat Oncol. 2027;62:101377. [doi:10.1016/j.ctro.2026.101377](https://doi.org/10.1016/j.ctro.2026.101377)
- Độ nhạy và độ đặc hiệu của PSMA PET: Hope TA, et al. JAMA Oncol. 2021;7(11):1635-1642. [doi:10.1001/jamaoncol.2021.3771](https://doi.org/10.1001/jamaoncol.2021.3771); Van Bergen TD, et al. Eur J Nucl Med Mol Imaging. 2025;52(10):3744-3756. [doi:10.1007/s00259-025-07241-y](https://doi.org/10.1007/s00259-025-07241-y)
- Nhóm lâm sàng–gen và Decipher: Spratt DE, et al. J Clin Oncol. 2018;36(6):581-590. [doi:10.1200/JCO.2017.74.2940](https://doi.org/10.1200/JCO.2017.74.2940); Spratt DE, et al. J Clin Oncol. 2017;35(18):1991-1998. [doi:10.1200/JCO.2016.70.2811](https://doi.org/10.1200/JCO.2016.70.2811)
- Nhóm nguy cơ và tiêu chuẩn xét nghiệm gen di truyền: NCCN Guidelines for Patients, Early-Stage Prostate Cancer 2026 và Genetic Testing 2026. [nccn.org/patientguidelines](https://www.nccn.org/patientguidelines)
- Tỷ suất tử vong nam Việt Nam 2023: United Nations, World Population Prospects 2024, CC BY 3.0 IGO. [github.com/PPgp/wpp2024](https://github.com/PPgp/wpp2024)
