# Báo cáo kiểm thử – ReUse Campus

> Tạo: 2026-12-04. Mỗi lần chạy lại, thêm một dòng vào mục 4, không ghi đè kết quả cũ.

## 1. Cách chạy

```bash
npm test
```

Kiểm thử dùng `node:test` có sẵn trong Node. Mỗi lần chạy tạo một CSDL tạm có dữ liệu mẫu, khởi động server ở cổng ngẫu nhiên, gọi API như trình duyệt (có giữ cookie đăng nhập), rồi xoá CSDL tạm. Dữ liệu thật trong `data/reuse.db` không bị ảnh hưởng.

Mã nguồn ca thử: [tests/api.test.js](../tests/api.test.js).

## 2. Ca kiểm thử API tự động

| Mã | User story | Nội dung kiểm tra | Loại | Kết quả 2026-12-04 |
|---|---|---|---|---|
| TC-01 | US-01 | Đăng ký thành công, tự đăng nhập, email chuẩn hoá chữ thường | Chức năng | Đạt |
| TC-02 | US-01 | Đăng ký trùng email → 409 | Dữ liệu | Đạt |
| TC-03 | US-01 | Mật khẩu < 6 ký tự, email sai định dạng → 400 | Dữ liệu | Đạt |
| TC-04 | US-01 | Sai mật khẩu → 401; mật khẩu lưu dạng băm `salt:hash` | Bảo mật | Đạt |
| TC-05 | US-02 | Chưa đăng nhập đăng tin → 401 | Quyền | Đạt |
| TC-06 | US-02/03/04 | Bán thiếu giá, trao đổi thiếu "muốn đổi", sai danh mục → 400; giá "45.000" → 45000; tin tặng giá = 0 | Dữ liệu | Đạt |
| TC-07 | US-02 | Nhận ảnh PNG; từ chối tệp text → 400 | Dữ liệu | Đạt |
| TC-08 | US-05 | Lọc danh mục + hình thức trả đúng tin | Chức năng | Đạt |
| TC-09 | US-05 | Lọc khoảng giá 50.000–400.000, sắp xếp giá tăng dần | Chức năng | Đạt |
| TC-10 | US-05 | Tìm từ khoá; chỉ trả tin `active`, không có tin đã giao dịch | Chức năng | Đạt |
| TC-11 | US-05 | Chuỗi `' OR 1=1; DROP TABLE users; --` không gây lỗi, bảng còn nguyên | Bảo mật | Đạt |
| TC-12 | US-06 | Đề xuất với tin "bán", đem đồ người khác, đổi với tin của mình → 400; gửi trùng → 409 | Dữ liệu/Quyền | Đạt |
| TC-13 | US-07 | Người không phải chủ tin chấp nhận/từ chối → 403 | Quyền | Đạt |
| TC-14 | US-07 | Chấp nhận: hai tin `done`, `partner_id` đúng hai chiều, đề xuất cạnh tranh → `rejected`; xử lý lại → 400 | Tích hợp | Đạt |
| TC-15 | US-06 | Chỉ người gửi huỷ được đề xuất (người khác → 403) | Quyền | Đạt |
| TC-16 | US-08 | Không phải chủ tin → 403; email không tồn tại / chính mình → 400; đánh dấu thành công; không đánh dấu 2 lần; không xoá tin đã giao dịch | Chức năng/Quyền | Đạt |
| TC-17 | US-09 | Đánh giá tin chưa giao dịch → 400; người ngoài giao dịch → 403; 6 sao → 400 | Quyền/Dữ liệu | Đạt |
| TC-18 | US-09/12 | Đánh giá thành công, điểm trung bình (4+3)/2 = 3.5; đánh giá lần 2 → 409 | Chức năng | Đạt |
| TC-19 | US-13 | Khách không thấy SĐT; đã đăng nhập thì thấy | Quyền | Đạt |
| TC-20 | US-10 | Tự báo cáo tin mình → 400; báo cáo trùng → 409; lý do sai / "khác" không mô tả → 400 | Dữ liệu | Đạt |
| TC-21 | US-10 | Báo cáo thứ 3 → tin tự ẩn; khách xem → 404; chủ tin vẫn xem được | Tích hợp | Đạt |
| TC-22 | US-11 | Khách và người dùng thường gọi API admin → 403 | Quyền | Đạt |
| TC-23 | US-11 | Admin bỏ qua → tin hiện lại, báo cáo `dismissed`; admin ẩn → `hidden`; thao tác sai → 400 | Chức năng | Đạt |
| TC-24 | – | API không tồn tại / id không hợp lệ → 404 kèm JSON lỗi | Lỗi | Đạt |

## 3. Kiểm thử thủ công giao diện

Chưa thực hiện. Sinh viên chạy trên bản demo, ghi kết quả thật và ảnh chụp (lưu ở `docs/evidence/`).

| Mã | Bước thực hiện | Kết quả mong đợi | Thiết bị | Kết quả | Ngày |
|---|---|---|---|---|---|
| M-01 | Trang chủ: chọn danh mục, bấm "Dưới 100k", đổi sắp xếp | Danh sách cập nhật, URL đổi theo bộ lọc | Desktop | ✍️ | ✍️ |
| M-02 | Đăng tin bán có ảnh | Chuyển tới trang chi tiết, thấy ảnh và thông báo thành công | Desktop | ✍️ | ✍️ |
| M-03 | Bình gửi đề xuất đổi; An vào "Đề xuất nhận được" bấm "Đồng ý đổi" | Hai tin hiện "Đã giao dịch", tab "Chờ đánh giá" có mục mới | Desktop | ✍️ | ✍️ |
| M-04 | Chấm sao và gửi đánh giá | Hồ sơ người được đánh giá cập nhật điểm | Desktop | ✍️ | ✍️ |
| M-05 | Báo cáo tin bằng 3 tài khoản khác nhau | Tin biến mất khỏi trang chủ | Desktop | ✍️ | ✍️ |
| M-06 | Admin vào "Kiểm duyệt", bấm "Bỏ qua & hiện tin" | Tin hiện lại | Desktop | ✍️ | ✍️ |
| M-07 | Nhập tiêu đề `<img src=x onerror=alert(1)>` khi đăng tin | Hiển thị đúng chữ, không bật hộp thoại | Desktop | ✍️ | ✍️ |
| M-08 | Mở trang trên điện thoại: menu ☰, đăng tin, xem chi tiết | Không vỡ bố cục, bấm được mọi nút | Điện thoại | ✍️ | ✍️ |
| M-09 | Dùng phím Tab đi qua trang chủ | Thấy rõ vòng focus trên từng nút/ô nhập | Desktop | ✍️ | ✍️ |

## 4. Lịch sử chạy kiểm thử

| Ngày | Phiên bản (commit) | Môi trường | Kết quả | Ghi chú |
|---|---|---|---|---|
| 2026-11-27 | `fb5ba50` | Windows 11, Node 26 | Kiểm thử bằng tay qua curl: các luồng chính đạt | Chưa có bộ test tự động |
| 2026-12-04 | commit thêm kiểm thử | Windows 11, Node 26.13.1 | 24/24 đạt, ~4,8 giây | Lần chạy đầu của bộ test tự động |

## 5. Lỗi đã ghi nhận

| Mã | Mô tả | Phát hiện | Cách sửa | Kiểm tra lại |
|---|---|---|---|---|
| B-01 | Nhãn chữ trắng trên nút chính và chip đang chọn chỉ đạt tương phản 3.67:1; placeholder 3.40:1 | 2026-11-27, khi đo tương phản sau đổi giao diện | Đổi gradient nút về `#e11d48 → #be123c`, placeholder độ đậm 62% | Đo lại: 4.70:1 / 4.95:1, đạt |
| B-02 | Trên Windows, heredoc trong Git Bash lỗi khi tạo file chứa emoji | 2026-11-27 | Tạo file bằng trình soạn thảo thay vì heredoc | Không ảnh hưởng sản phẩm |
| B-03 | Sau khi cập nhật VPS, trình duyệt vẫn hiện giao diện cũ | 2026-11-27 | Tạm thời: Ctrl + F5. Xem R-05 | Chưa khắc phục triệt để |
