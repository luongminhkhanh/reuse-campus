# Kế hoạch và theo dõi tiến độ – ReUse Campus

> Tạo: 2026-12-04. Ghi ngày thật mỗi lần cập nhật; **không sửa lại các dòng cũ**, chỉ thêm dòng mới, để giữ dấu vết kế hoạch ban đầu.
> Mục ✍️ do sinh viên điền theo thực tế.

## 1. Ghi chú trung thực về tiến trình

- Kế hoạch này được **viết lần đầu ngày 2026-12-04**, sau khi phần lớn mã nguồn đã được tạo ngày 2026-11-27. Trước đó không có kế hoạch bằng văn bản trong repo.
- Mã nguồn được tạo với sự hỗ trợ của công cụ AI (xem [AI-USAGE.md](AI-USAGE.md)).
- Lịch sử Git dưới đây là lịch sử thật, không chỉnh ngày, không tạo commit hồi tố.

## 2. Mốc đã diễn ra (lấy từ Git và nhật ký làm việc)

| Ngày | Việc đã làm | Commit / bằng chứng | Kết quả kiểm chứng |
|---|---|---|---|
| 2026-11-27 | Xác định đề tài và 5 chức năng chính; xây dựng backend (Express + SQLite), frontend 7 trang, dữ liệu mẫu | `fb5ba50` | Đã chạy thử các luồng API bằng curl (đăng nhập, đăng tin, tìm kiếm, trao đổi, đánh giá, báo cáo, admin): đạt |
| 2026-11-27 | Viết `deploy.sh`, tạo repo GitHub, triển khai lên VPS sv27 | `2e2bb7b`; https://sv27.bcse-vju.com | Trang chủ và `/api/meta` trả về 200 qua tên miền: đạt |
| 2026-11-27 | Đổi giao diện theo `DESIGN.md` (Rose, Liquid Glass) | `b6ea02d` | Đo tương phản WCAG 21 cặp màu: đạt sau khi chỉnh 3 cặp. Kiểm tra trực quan trên trình duyệt: ✍️ |
| 2026-11-27 | Phát hiện trình duyệt giữ CSS cũ do Cloudflare đặt cache 4 giờ | – | Ghi vào [RISKS.md](RISKS.md) (R-05) |
| 2026-12-04 | Thêm 24 ca kiểm thử API tự động, bộ hồ sơ `docs/` | `f825da6`, `777f9b3` | `npm test`: 24/24 đạt |
| 2026-12-04 | Bổ sung mục ý tưởng / lý do chọn đề tài theo trả lời của sinh viên | (commit kèm đợt này) | Ghi nhận chưa khảo sát nhu cầu (R-10) |
| 2026-12-04 | Kiểm thử giao diện E2E trên Edge, chụp 19 ảnh; phát hiện và sửa B-04 (favicon), B-05 (menu điện thoại trong suốt), B-06 (mất vòng focus), B-07 (test đạt giả) | (commit kèm đợt này) | Giao diện 9/9, API 24/24 đạt |

## 3. WBS / backlog

Ước lượng tính bằng giờ. Phần đã xong ghi theo thực tế; phần còn lại là **đề xuất**, sinh viên điều chỉnh.

| ID | Công việc | Phụ thuộc | Ước lượng | Trạng thái | Ngày xong |
|---|---|---|---|---|---|
| W1 | Ý tưởng, user story, yêu cầu ([PROJECT.md](PROJECT.md)) | – | 4 | Xong (mục 1.1 ý tưởng bổ sung theo trả lời của sinh viên) | 2026-12-04 |
| W2 | Thiết kế dữ liệu, API, kiến trúc ([ARCHITECTURE.md](ARCHITECTURE.md)) | W1 | 4 | Xong | 2026-12-04 |
| W3 | Backend: tài khoản, tin đăng, tìm kiếm | W2 | – | Xong | 2026-11-27 |
| W4 | Backend: trao đổi, đã giao dịch, đánh giá, báo cáo, admin | W3 | – | Xong | 2026-11-27 |
| W5 | Frontend 7 trang | W3, W4 | – | Xong | 2026-11-27 |
| W6 | Triển khai VPS (`deploy.sh`, PM2, nginx) | W5 | – | Xong | 2026-11-27 |
| W7 | Giao diện theo DESIGN.md | W5 | – | Xong | 2026-11-27 |
| W8 | Kiểm thử API tự động | W4 | 3 | Xong | 2026-12-04 |
| W9 | Kiểm thử giao diện (desktop + điện thoại) theo [TEST-REPORT.md](TEST-REPORT.md) mục 3 | W7 | 3 | Xong bằng script E2E trên Edge, 9/9 đạt; còn thử trên điện thoại thật | 2026-12-04 |
| W10 | Đọc hiểu toàn bộ mã nguồn, ghi chú giải thích | – | 8 | Chưa làm | ✍️ |
| W11 | Sửa lỗi phát hiện ở W9; cập nhật bản trên VPS | W9 | 3 | Chưa làm | ✍️ |
| W12 | Đổi mật khẩu admin trên bản demo (R-03) | W6 | 0.5 | Xong: code (`e0e2e9c`, sinh viên tự làm) + đặt mật khẩu trên VPS | 2026-12-04 |
| W13 | Gắn tag phiên bản nộp, cập nhật [RELEASE.md](RELEASE.md) | W9–W12 | 0.5 | Chưa làm | ✍️ |
| W14 | Viết báo cáo 20–30 trang | W1–W13 | 16 | Chưa làm | ✍️ |
| W15 | Slide + kịch bản demo + diễn tập trả lời câu hỏi | W14 | 6 | Chưa làm | ✍️ |
| W16 | Khảo sát nhu cầu sinh viên (Google Form ~10 câu), tổng hợp kết quả vào PROJECT.md (R-10) | W1 | 3 | Chưa làm | ✍️ |

## 4. Lịch 4 tuần

*Lập 2026-12-04.* Ngày thi: **2026-12-05**. Bốn tuần dự án tính lùi từ ngày thi: **2026-11-07 → 2026-12-04**. Quỹ thời gian sinh viên tự đặt: khoảng **5 giờ/tuần**.

Cột "Kết quả thực tế" chỉ ghi những gì có bằng chứng (commit, bản chạy, kết quả test). Không có kế hoạch bằng văn bản từ đầu, nên bảng này **không dựng lại** một kế hoạch ban đầu cho các tuần đã qua (xem mục 1).

| Tuần / thời gian | Công việc và mục tiêu | Đầu ra | Thời lượng / phụ thuộc | Kết quả thực tế và điều chỉnh |
|---|---|---|---|---|
| Tuần 1 (07/11 – 13/11) | Hình thành ý tưởng, chọn đề tài | Đề tài, danh sách chức năng | – | Không có hoạt động nào được ghi nhận trong repo. Ý tưởng và lý do chọn đề tài được ghi lại sau, ngày 04/12 ([PROJECT.md](PROJECT.md) mục 1.1) |
| Tuần 2 (14/11 – 20/11) | – | – | – | Không có hoạt động nào được ghi nhận trong repo |
| Tuần 3 (21/11 – 27/11) | Xây dựng sản phẩm và triển khai | Mã nguồn, bản chạy trên VPS | Phụ thuộc: chốt 5 chức năng | **27/11:** tạo toàn bộ backend, frontend với hỗ trợ AI (`fb5ba50`); viết `deploy.sh`, triển khai lên sv27 (`2e2bb7b`); đổi giao diện theo DESIGN.md (`b6ea02d`). Kiểm tra API bằng curl và tên miền trả 200: đạt. **Điều chỉnh:** dồn toàn bộ phần lập trình vào một ngày, chưa có kiểm thử tự động, chưa có hồ sơ |
| Tuần 4 (28/11 – 04/12) | Hồ sơ, kiểm thử, sửa lỗi, tự làm phần cải tiến | `docs/`, test API + giao diện, bản sửa lỗi | Phụ thuộc: bản chạy tuần 3 | **04/12:** 24 ca test API (`f825da6`); bộ hồ sơ `docs/` (`777f9b3`); 9 ca test giao diện trên Edge, phát hiện và sửa B-04…B-07 (`b47dfe1`, `c9016f0`); cập nhật VPS. **Đang làm:** (a) mật khẩu admin qua biến môi trường, (b) chống cache CSS/JS, do sinh viên tự làm |
| Tối 04/12 – sáng 05/12 | Việc còn lại trước khi nộp | Tag `v1.0.0`, báo cáo, slide | (a) 0.5 giờ → (b) 0.5 giờ → báo cáo + slide → (c) sửa tin nếu còn thời gian | ✍️ ghi khi xong |
| **Ngày thi 05/12** | Nộp dự án, báo cáo; thuyết trình và demo | Repo + tag, báo cáo, slide, link demo | Theo lịch thi | ✍️ |

**Nhận xét về tiến độ.** Hai tuần đầu không có hoạt động được ghi nhận, phần lớn công việc dồn vào tuần 3 và tuần 4. Kế hoạch chỉ được lập thành văn bản ở cuối tuần 4. Đây là hạn chế chính về quản lý dự án và được ghi trung thực trong báo cáo.

## 5. Theo dõi tiến độ hằng tuần

Mỗi tuần thêm một mục, không sửa mục cũ.

```text
### YYYY-MM-DD
- Đã làm:
- Commit:
- Kết quả kiểm chứng (đạt / chưa đạt / chưa kiểm tra):
- Vướng mắc / rủi ro mới:
- Thay đổi so với kế hoạch và lý do:
- Việc tuần tới:
```

## 6. Nhật ký thay đổi phạm vi

| Ngày | Thay đổi | Lý do | Ảnh hưởng |
|---|---|---|---|
| 2026-11-27 | Áp dụng `DESIGN.md` cho toàn bộ giao diện | Yêu cầu thiết kế thống nhất | Chỉ đổi CSS, không đổi chức năng |
| 2026-12-04 | Thêm biến môi trường `DB_PATH`, `UPLOAD_DIR`; `server.js` export `app` | Để kiểm thử tự động không đụng dữ liệu thật | Không đổi hành vi khi chạy `npm start` |
| 2026-12-04 | Thêm `playwright-core` (devDependency), lệnh `npm run test:ui`; server phục vụ `/uploads` từ `UPLOAD_DIR` | Kiểm thử giao diện tự động | Không ảnh hưởng bản triển khai (`deploy.sh` cài `--omit=dev`) |
| 2026-12-04 | **Bỏ** (b) chống cache CSS/JS và (c) sửa tin khỏi phạm vi bản nộp | Ngày thi là 05/12; ưu tiên báo cáo, slide | R-05 vẫn mở (dùng Ctrl + F5 khi demo); "sửa tin" giữ trong hướng phát triển |
| 2026-12-04 | Menu điện thoại dùng nền đặc thay vì kính mờ | Lỗi B-05; DESIGN.md yêu cầu menu có độ phủ mạnh | Lệch nhẹ khỏi phong cách Liquid Glass ở menu điện thoại, đổi lại dễ đọc |

## 7. Quy ước Git (quản lý cấu hình)

- Nhánh `main` luôn chạy được; thay đổi lớn làm trên nhánh `feature/<tên>` rồi gộp vào.
- Mỗi commit là một thay đổi có ý nghĩa; thông điệp tiếng Việt, bắt đầu bằng động từ: `Thêm …`, `Sửa lỗi …`, `Cập nhật hồ sơ …`, `Kiểm thử …`.
- Chạy `npm test` trước khi commit thay đổi ở `server.js`, `db.js`.
- Không commit: `node_modules/`, `data/*.db`, `public/uploads/*`, mật khẩu thật (đã có trong `.gitignore`).
- Phiên bản nộp được đánh dấu bằng tag `vX.Y.Z` (xem [RELEASE.md](RELEASE.md)).
