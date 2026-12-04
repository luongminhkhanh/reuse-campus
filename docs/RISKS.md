# Rủi ro và chất lượng – ReUse Campus

> Tạo: 2026-12-04. Cập nhật trạng thái khi rủi ro thay đổi; thêm dòng mới thay vì xoá dòng cũ.

Mức độ: Xác suất (T/TB/C) × Ảnh hưởng (T/TB/C).

| ID | Rủi ro | XS / AH | Dấu hiệu | Ứng phó | Trạng thái (2026-12-04) |
|---|---|---|---|---|---|
| R-01 | Không giải thích được mã nguồn khi thuyết trình (mã tạo với hỗ trợ AI) | C / C | Không trả lời được "hàm này làm gì", "dữ liệu đi đâu" | Đọc lần lượt `server.js` → `db.js` → `common.js` → từng trang; tự sửa thử một chức năng nhỏ; ghi phần tự làm trong [AI-USAGE.md](AI-USAGE.md) | Mở: việc W10 trong [PLAN.md](PLAN.md) |
| R-02 | Lịch sử Git không thể hiện quá trình 4 tuần (3 commit trong 1 ngày) | C / C | Người chấm hỏi về tiến trình | Từ nay commit theo từng thay đổi thật, ghi tiến độ hằng tuần; giải trình trung thực trong báo cáo, **không** dựng commit hồi tố | Mở |
| R-03 | Tài khoản admin mẫu (`admin123`) trên bản demo công khai | TB / C | Có người lạ đăng nhập admin, ẩn tin | Đổi mật khẩu admin trên VPS trước khi chia sẻ link; về lâu dài lấy mật khẩu admin từ biến môi trường | Mở: việc W12 |
| R-04 | VPS của lab dùng theo slot giờ; có thể bị cấp lại / cài lại, mất dữ liệu | TB / C | Mất kết nối, dữ liệu trống | Sao lưu `data/` và `public/uploads/` (lệnh trong README); `deploy.sh` cài lại được trong vài phút; chuẩn bị chạy demo ở máy cá nhân làm phương án dự phòng | Mở |
| R-05 | Cloudflare cho trình duyệt giữ CSS/JS cũ 4 giờ | C / TB | Cập nhật xong nhưng giao diện chưa đổi | Ctrl + F5 khi demo; thêm số phiên bản vào đường dẫn CSS/JS | Đã gặp 2026-11-27; chưa khắc phục triệt để |
| R-06 | Phiên đăng nhập lưu trong bộ nhớ, mất khi khởi động lại server | C / T | Người dùng bị đăng xuất sau khi cập nhật | Chấp nhận cho phiên bản học phần; ghi trong hạn chế | Chấp nhận |
| R-07 | Tìm kiếm tiếng Việt có dấu chưa phân biệt hoa/thường tốt (SQLite `LIKE` chỉ không phân biệt hoa/thường với ký tự ASCII) | TB / T | Gõ "giáo trình" không thấy "Giáo Trình" | Ghi trong hạn chế; hướng cải tiến: cột tìm kiếm chuẩn hoá bỏ dấu | Chấp nhận |
| R-08 | Ảnh tải lên không được kiểm duyệt nội dung | T / TB | Ảnh không phù hợp | Cơ chế báo cáo + admin ẩn tin | Chấp nhận |
| R-09 | Thiếu thời gian cho báo cáo và diễn tập | TB / C | Gần ngày thi chưa có bản nháp | Bắt đầu báo cáo sớm (W14), chốt tag trước ngày thi ít nhất 2 ngày | Mở |

## Tiêu chí chất lượng

| Tiêu chí | Ngưỡng | Kết quả hiện tại |
|---|---|---|
| Kiểm thử API tự động | 100% ca đạt | 24/24 (2026-12-04) |
| Mỗi user story bắt buộc (M) có ít nhất 1 ca kiểm thử | 100% | 10/10 ([PROJECT.md](PROJECT.md) mục 5) |
| Kiểm thử thủ công giao diện | 100% ca đạt trên Chrome desktop + 1 điện thoại | Chưa kiểm tra |
| Tương phản màu chữ/nền | ≥ 4.5:1 (WCAG AA) | Đạt với 21 cặp màu chính đã đo |
| Không có mật khẩu thật / dữ liệu cá nhân thật trong repo | 0 | Đạt (chỉ có tài khoản mẫu giả) |
