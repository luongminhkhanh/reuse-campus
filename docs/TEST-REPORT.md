# Báo cáo kiểm thử – ReUse Campus

> Tạo: 2026-12-04. Mỗi lần chạy lại, thêm một dòng vào mục 4, không ghi đè kết quả cũ.

## 1. Cách chạy

```bash
npm test          # 24 ca kiểm thử API
npm run test:ui   # 9 ca kiểm thử giao diện trên Microsoft Edge, chụp ảnh vào docs/evidence/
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

## 3. Kiểm thử giao diện (E2E)

**Cách thực hiện.** Các ca giao diện được chạy **tự động** bằng script [tests/e2e/ui-check.js](../tests/e2e/ui-check.js) (`npm run test:ui`), không phải thao tác tay. Script dùng `playwright-core` điều khiển **Microsoft Edge 158** có sẵn trên máy, dùng nhiều tài khoản như người dùng thật (đăng nhập, bấm nút, điền form, xác nhận hộp thoại). Mỗi ca vừa kiểm tra những gì hiện trên giao diện, vừa đối chiếu với CSDL. Server chạy với CSDL tạm có dữ liệu mẫu. Ảnh chụp lưu trong [docs/evidence/](evidence/), kết quả máy đọc được ở [evidence/ui-results.json](evidence/ui-results.json).

**Giới hạn:** M-08 là **giả lập** màn hình iPhone 13 (390×844, cảm ứng) trên Edge, **chưa thử trên điện thoại thật**. Chưa thử trên Firefox, Safari.

Kết quả lần chạy 2026-12-04 (sau khi sửa B-04…B-06): **9/9 đạt**, 0 lỗi console ngoài dự kiến.

| Mã | Bước thực hiện | Kết quả mong đợi | Kết quả thực tế | Ảnh |
|---|---|---|---|---|
| M-01 | Trang chủ: bấm "Dưới 100k", sắp xếp giá giảm dần, chọn chip "Sách & Giáo trình" | URL đổi theo bộ lọc; giá ≤ 100.000, giảm dần; số tin khớp CSDL | **Đạt.** URL `?category=sach&max=100000&sort=price_desc`; 2 tin, khớp CSDL | M-01a, M-01b |
| M-02 | Chi đăng tin bán "Giáo trình CTDL&GT", giá 70.000 đ, kèm ảnh | Xem trước ảnh; sang trang chi tiết có thông báo thành công, ảnh hiển thị | **Đạt.** Tin #13 lưu giá 70000, ảnh tải được | M-02a, M-02b |
| M-03 | Chi đề xuất đổi Casio (#9) lấy bàn phím của An (#3); An mở "Đề xuất nhận được" (có cả đề xuất của Bình), bấm "Đồng ý đổi" với Chi | Hai tin chuyển "Đã giao dịch"; đề xuất cạnh tranh của Bình bị từ chối | **Đạt.** #3 và #9 `done`, `partner_id` đúng hai chiều; đề xuất của Bình → "Bị từ chối" | M-03a…d |
| M-04 | An mở tab "Chờ đánh giá", chọn 5 sao, viết nhận xét, gửi | Hồ sơ người được đánh giá hiện nhận xét, điểm khớp CSDL | **Đạt.** Hồ sơ Chi: 5 điểm, 2 đánh giá, khớp CSDL | M-04a, M-04b |
| M-05 | Tin #4 đã có 1 báo cáo; Chi báo cáo, rồi một tài khoản mới đăng ký và báo cáo | Sau báo cáo thứ 2 tin vẫn hiện; sau báo cáo thứ 3 tin biến khỏi trang chủ | **Đạt.** Khách mở link thấy "đã bị ẩn" | M-05a, M-05b |
| M-06 | Admin mở "Kiểm duyệt", bấm "Bỏ qua & hiện tin" cho tin #4 | Tin hiện lại trên trang chủ | **Đạt** | M-06a |
| M-07 | Đăng tin có tiêu đề `<img src=x onerror=alert("XSS")>` | Hiện đúng nguyên văn chữ, không chèn thẻ `<img>`, không bật hộp thoại | **Đạt** ở cả trang chi tiết và trang chủ | M-07 |
| M-08 | Giả lập iPhone 13: trang chủ, mở menu ☰; đăng nhập, mở 4 trang khác | Không tràn ngang; menu nền đặc, đọc rõ; nút chính cao ≥ 44px | **Đạt.** 5 trang không tràn ngang; nút "Đăng tin" cao 44px | M-08a…d |
| M-09 | Nhấn Tab 14 lần trên trang chủ | Mỗi phần tử được focus có vòng focus màu `#831843` (ô nhập: viền đỏ + quầng hồng) | **Đạt.** 14/14 phần tử có vòng focus | M-09 |

Ảnh nằm trong `docs/evidence/`, tên bắt đầu bằng mã ca, ví dụ `M-03b-de-xuat-nhan-duoc.jpg`.

## 4. Lịch sử chạy kiểm thử

| Ngày | Phiên bản (commit) | Môi trường | Kết quả | Ghi chú |
|---|---|---|---|---|
| 2026-11-27 | `fb5ba50` | Windows 11, Node 26 | Kiểm thử bằng tay qua curl: các luồng chính đạt | Chưa có bộ test tự động |
| 2026-12-04 | `f825da6` | Windows 11, Node 26.13.1 | API: 24/24 đạt, ~4,8 giây | Lần chạy đầu của bộ test tự động |
| 2026-12-04 | `777f9b3` + script E2E bản đầu | Edge 158 | Giao diện: 9/9 "đạt", 3 lỗi console | Ảnh cho thấy lỗi menu điện thoại (B-05) mà script **không bắt được**; M-09 "đạt" là **đạt giả** (B-07); 1 lỗi console là favicon 404 (B-04), 2 lỗi là 404 có chủ đích ở M-05 |
| 2026-12-04 | Script E2E đã chặt lại, chạy trên **CSS cũ** | Edge 158 | Giao diện: 7/9 đạt | Xác nhận test mới bắt được lỗi: M-08 (nền menu alpha 0.95), M-09 (thiếu vòng focus ở "Khám phá", "Đăng nhập"…) |
| 2026-12-04 | Sau khi sửa B-04…B-06 | Edge 158, Node 26.13.1 | Giao diện: **9/9 đạt**, 0 lỗi console ngoài dự kiến; API: 24/24 đạt | Kiểm tra lại bằng mắt ảnh M-08b, M-09: đã đúng |

## 5. Lỗi đã ghi nhận

| Mã | Mô tả | Phát hiện | Cách sửa | Kiểm tra lại |
|---|---|---|---|---|
| B-01 | Nhãn chữ trắng trên nút chính và chip đang chọn chỉ đạt tương phản 3.67:1; placeholder 3.40:1 | 2026-11-27, khi đo tương phản sau đổi giao diện | Đổi gradient nút về `#e11d48 → #be123c`, placeholder độ đậm 62% | Đo lại: 4.70:1 / 4.95:1, đạt |
| B-02 | Trên Windows, heredoc trong Git Bash lỗi khi tạo file chứa emoji | 2026-11-27 | Tạo file bằng trình soạn thảo thay vì heredoc | Không ảnh hưởng sản phẩm |
| B-03 | Sau khi cập nhật VPS, trình duyệt vẫn hiện giao diện cũ | 2026-11-27 | Tạm thời: Ctrl + F5. Xem R-05 | Chưa khắc phục triệt để |
| B-04 | Mọi trang báo 404 cho `/favicon.ico` (không có biểu tượng tab) | 2026-12-04, lỗi console khi chạy E2E | Thêm `public/favicon.svg` và `<link rel="icon">` vào 7 trang | E2E: 0 lỗi console ngoài dự kiến |
| B-05 | Trên điện thoại, menu ☰ trong suốt nên tiêu đề hero lộ qua, chữ khó đọc. Nguyên nhân: `backdrop-filter` lồng trong header cũng có `backdrop-filter`, Chromium không làm mờ được | 2026-12-04, khi xem ảnh M-08b | Menu dùng nền đặc `--surface` và bóng đậm hơn (`style.css`, media ≤ 720px) | M-08 kiểm tra alpha nền ≥ 0.98: đạt; ảnh M-08b đọc rõ |
| B-06 | Không thấy vòng focus bàn phím trên nút chính, chip/tab/menu đang chọn: `box-shadow` trang trí của `.btn.primary`, `.nav a.active`… ghi đè `:focus-visible` | 2026-12-04, ca M-09 sau khi chặt lại | Thêm nhóm quy tắc `:focus-visible` có độ ưu tiên cao cho các thành phần này; ô nhập có quầng focus đậm hơn | M-09: 14/14 có vòng focus; ảnh M-09 thấy rõ vòng quanh "Đăng nhập" |
| B-07 | **Lỗi của chính test**: M-09 bản đầu chỉ kiểm tra "box-shadow khác none" nên luôn đạt (nút luôn có bóng trang trí), và đọc kiểu khi hiệu ứng chuyển chưa xong | 2026-12-04, khi xem ảnh M-09 | Kiểm tra đúng màu vòng focus `rgb(131, 24, 67)`; chờ 300ms sau mỗi lần Tab | Chạy trên CSS cũ → M-09 không đạt (bắt được B-06); CSS mới → đạt |
