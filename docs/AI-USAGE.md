# Phần tự thực hiện, nguồn tái sử dụng và công cụ AI

> Tạo: 2026-12-04. Hướng dẫn học phần yêu cầu ghi rõ phần tự làm và nguồn, công cụ đã dùng. File này ghi lại đúng những gì đã diễn ra; sinh viên bổ sung ở mục ✍️ và chịu trách nhiệm về tính trung thực.

## 1. Công cụ AI đã dùng

| Công cụ | Thời gian | Dùng để |
|---|---|---|
| Claude Code (model Claude Opus 5.5) trong VS Code | 2026-11-27 → 2026-12-04 | Sinh mã nguồn, script triển khai, giao diện, kiểm thử và hồ sơ (chi tiết ở mục 2) |
| ✍️ (công cụ khác nếu có) | | |

## 2. Phân định công việc

| Hạng mục | Do AI tạo | Do sinh viên thực hiện |
|---|---|---|
| Đề tài và danh sách chức năng | Sắp xếp câu trả lời của sinh viên thành mục 1.1 PROJECT.md | Đưa ra tên dự án "ReUse Campus – Chợ đồ cũ sinh viên" và 5 nhóm chức năng (2026-11-27); nêu vấn đề, các ý tưởng đã cân nhắc, lý do chọn đề tài (2026-12-04) |
| Chọn công nghệ | Đề xuất và chọn Node.js + Express + SQLite (`node:sqlite`) + HTML/CSS/JS thuần | ✍️ |
| Backend (`server.js`, `db.js`, `seed.js`, `security.js`, `constants.js`) | Toàn bộ mã | ✍️ |
| Frontend (`public/`) | Toàn bộ mã | ✍️ |
| Hệ thiết kế | Chuyển `DESIGN.md` thành CSS | Cung cấp `DESIGN.md` (✍️ nguồn của file này), chọn cách bo góc và màu nhãn |
| Triển khai | Viết `deploy.sh`, hướng dẫn | Truy cập VPS sv27 qua cổng lab, chạy script, kiểm tra trang trên tên miền, phát hiện lỗi giao diện chưa cập nhật |
| Git / GitHub | Khởi tạo repo, 2 commit đầu, tạo repo GitHub (với sự đồng ý) | Chọn chế độ public; commit và push thay đổi giao diện (`b6ea02d`) |
| Kiểm thử | `tests/api.test.js` (24 ca); `tests/e2e/ui-check.js` (9 ca giao diện chạy tự động trên Edge, 19 ảnh); phát hiện và sửa B-04…B-07; ghi kết quả | Chọn làm kiểm thử giao diện trước (2026-12-04). ✍️ Thử trên điện thoại thật nếu có |
| Hồ sơ `docs/` | Bản đầu tiên (2026-12-04) | ✍️ Brainstorm, lịch 4 tuần, theo dõi hằng tuần, phần kết quả thủ công |
| Báo cáo, slide, thuyết trình | Không | ✍️ |

### Phần sinh viên tự làm thêm ✍️
Liệt kê theo ngày, kèm commit, ví dụ: đọc hiểu module nào, tự sửa / thêm chức năng gì, lỗi tự tìm và sửa.

| Ngày | Việc đã tự làm | Commit |
|---|---|---|
| 2026-12-04 | (a) Mật khẩu admin lấy từ biến môi trường `ADMIN_PASSWORD`: sửa `seed.js`, thêm khối cập nhật mật khẩu trong `db.js`, tự thử đăng nhập, commit. AI hướng dẫn từng bước và review code; sinh viên tự gõ code, chạy thử và commit | `e0e2e9c` |

## 3. Thư viện và nguồn tái sử dụng

| Thành phần | Giấy phép | Dùng để |
|---|---|---|
| [Express](https://expressjs.com) 5 | MIT | Máy chủ web, định tuyến |
| [express-session](https://github.com/expressjs/session) | MIT | Phiên đăng nhập |
| [multer](https://github.com/expressjs/multer) 2 | MIT | Nhận ảnh tải lên |
| `node:sqlite`, `node:crypto`, `node:test` (có sẵn trong Node.js) | MIT | CSDL, băm mật khẩu, kiểm thử |
| [PM2](https://pm2.keymetrics.io) | AGPL-3.0 | Chạy app nền trên VPS (cài trên VPS, không nằm trong repo) |
| nginx, NodeSource (gói Node.js cho Ubuntu) | BSD-2 / MIT | Reverse proxy, cài Node trên VPS |
| `DESIGN.md` | ✍️ | Quy tắc thiết kế giao diện |

Không dùng template giao diện hay mã nguồn sao chép từ dự án khác ngoài các thư viện trên.

## 4. Cam kết ✍️

Sinh viên xác nhận đã đọc và có thể giải thích: ✍️ (liệt kê phần đã nắm được, ví dụ luồng chấp nhận trao đổi trong `server.js`, cách `common.js` gọi API...).
