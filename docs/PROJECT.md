# Khởi tạo dự án và yêu cầu – ReUse Campus

> Học phần CSE3045 · Dự án cá nhân cuối kỳ
> Tạo: 2026-12-04 · Cập nhật lần cuối: 2026-12-04
> Các mục đánh dấu ✍️ là nội dung sinh viên tự viết; không điền thay bằng nội dung giả định.
> 2026-12-04: bổ sung mục 1.1 (ý tưởng, lý do chọn đề tài) theo trả lời của sinh viên.

## 1. Bài toán

Sinh viên thường xuyên phải mua mới giáo trình, đồ dùng phòng trọ, đồ điện tử, rồi bỏ đi hoặc để không khi hết kỳ, chuyển trọ hay ra trường. Việc mua bán, cho tặng hiện diễn ra rời rạc trên các nhóm mạng xã hội: khó tìm theo danh mục và mức giá, không có cách trao đổi đồ lấy đồ, không biết người bán có uy tín không, và tin lừa đảo (đòi chuyển khoản trước) khó bị gỡ.

**ReUse Campus** là chợ đồ cũ dành cho sinh viên: đăng tin bán, trao đổi hoặc tặng; tìm theo danh mục và khoảng giá; đề xuất đổi đồ giữa hai người; đánh dấu tin đã giao dịch; đánh giá người dùng và báo cáo tin giả.

### 1.1 Hình thành ý tưởng

*Ghi lại 2026-12-04 theo trả lời của sinh viên.*

**Vấn đề quan sát được.** Sau mỗi kỳ học, sinh viên thường còn giáo trình, quần áo và đồ dùng cá nhân không dùng nữa, nhưng không biết bán hoặc trao đổi ở đâu. Hiện nay việc mua bán chủ yếu diễn ra trên Facebook Marketplace, các nhóm Facebook hoặc Zalo. Cách này có ba bất tiện:
- thông tin phân tán ở nhiều nơi;
- khó tìm kiếm theo loại đồ và mức giá;
- khó kiểm chứng người mua, người bán.

**Các ý tưởng đã cân nhắc**

| Ý tưởng | Nhận xét | Chọn |
|---|---|---|
| Website quản lý công việc | Đề tài phổ biến, khó tạo điểm khác biệt | Không |
| Hệ thống thi trắc nghiệm online | Đề tài phổ biến, khó tạo điểm khác biệt | Không |
| Website quản lý thư viện | Đề tài phổ biến, khó tạo điểm khác biệt | Không |
| **ReUse Campus – chợ đồ cũ sinh viên** | Giải quyết vấn đề thực tế của sinh viên; có nghiệp vụ riêng (trao đổi đồ, đánh giá uy tín, báo cáo tin giả) | **Có** |

**Lý do chọn đề tài**
1. Có tính ứng dụng thực tế, phù hợp với nhu cầu của sinh viên.
2. Các chức năng mua bán, trao đổi và tặng đồ triển khai được trong khoảng 4 tuần.
3. Giúp sinh viên tiết kiệm chi phí và góp phần bảo vệ môi trường nhờ tái sử dụng đồ.

**Kiểm tra nhu cầu.** **Chưa khảo sát trực tiếp sinh viên.** Nhu cầu hiện dựa trên quan sát cá nhân, nên đây là một giả định chưa được kiểm chứng (xem rủi ro R-10 trong [RISKS.md](RISKS.md)). Việc tiếp theo là khảo sát sinh viên để đánh giá nhu cầu thực tế và điều chỉnh chức năng.

## 2. Người dùng và bên liên quan

| Vai trò | Nhu cầu chính |
|---|---|
| Khách (chưa đăng nhập) | Xem và tìm tin |
| Sinh viên (đã đăng nhập) | Đăng tin, đề xuất trao đổi, liên hệ, đánh dấu đã giao dịch, đánh giá, báo cáo tin |
| Quản trị viên | Xem báo cáo, ẩn tin vi phạm hoặc bỏ qua báo cáo sai |
| Giảng viên / người chấm | Chạy thử, xem repo, hồ sơ và bản demo |

## 3. Mục tiêu và tiêu chí thành công

| Mục tiêu | Tiêu chí đo được |
|---|---|
| Luồng mua bán / trao đổi / tặng chạy trọn vẹn | Đăng tin → tìm thấy → đề xuất/liên hệ → đánh dấu đã giao dịch → hai bên đánh giá nhau, thực hiện được trên bản demo |
| Dữ liệu và quyền đúng | Toàn bộ ca kiểm thử API trong [TEST-REPORT.md](TEST-REPORT.md) đạt |
| Giảm tin lừa đảo | Tin đủ 3 báo cáo tự ẩn; quản trị viên xử lý được |
| Triển khai được | Bản chạy công khai tại https://sv27.bcse-vju.com, cài lại được bằng 1 lệnh (`deploy.sh`) |

## 4. Phạm vi

**Trong phạm vi:** tài khoản (đăng ký/đăng nhập), đăng tin có ảnh, tìm kiếm & lọc, đề xuất trao đổi, đánh dấu đã giao dịch, đánh giá, báo cáo & kiểm duyệt, giao diện web responsive, triển khai lên VPS.

**Ngoài phạm vi (phiên bản này):** nhắn tin trong web, thanh toán online, sửa tin sau khi đăng, nhiều ảnh cho một tin, xác thực email/tài khoản sinh viên, thông báo đẩy, ứng dụng di động.

**Ràng buộc:** làm một mình trong 4 tuần; VPS của lab chỉ dùng theo slot giờ (13:00–19:00); không dùng dịch vụ trả phí.

## 5. User story

Ưu tiên theo MoSCoW (M = bắt buộc, S = nên có, C = có thì tốt). Cột "Kiểm chứng" trỏ tới ca kiểm thử.

| ID | Là… | Tôi muốn… | Để… | Ưu tiên | Tiêu chí chấp nhận | Kiểm chứng |
|---|---|---|---|---|---|---|
| US-01 | Sinh viên | đăng ký / đăng nhập | có danh tính khi giao dịch | M | Email không trùng, mật khẩu ≥ 6 ký tự, mật khẩu được băm | TC-01…04 |
| US-02 | Sinh viên | đăng tin **bán** kèm giá và ảnh | bán lại đồ không dùng | M | Bắt buộc tiêu đề ≥ 3 ký tự, danh mục, giá > 0; ảnh JPG/PNG/WEBP/GIF ≤ 3MB | TC-05…07 |
| US-03 | Sinh viên | đăng tin **trao đổi** và ghi món muốn đổi | đổi đồ lấy đồ | M | Bắt buộc mô tả món muốn đổi | TC-06 |
| US-04 | Sinh viên | đăng tin **tặng** | cho lại đồ miễn phí | M | Giá luôn = 0 | TC-06 |
| US-05 | Người tìm đồ | lọc theo **danh mục, hình thức, khoảng giá**, từ khoá, sắp xếp | nhanh chóng thấy món phù hợp | M | Chỉ trả về tin đang hiển thị, đúng bộ lọc; có nút giá nhanh | TC-08…11 |
| US-06 | Sinh viên | **đề xuất đổi** một món của mình lấy tin trao đổi của người khác | trao đổi mà không cần tiền | M | Chỉ với tin "trao đổi" của người khác, đem đồ của chính mình đang hiển thị, không gửi trùng | TC-12, TC-15 |
| US-07 | Chủ tin trao đổi | chấp nhận / từ chối đề xuất | chốt trao đổi | M | Chỉ chủ tin; khi chấp nhận, cả hai tin chuyển "đã giao dịch", đề xuất khác bị từ chối | TC-13, TC-14 |
| US-08 | Người đăng | **đánh dấu đã giao dịch** (ghi email người mua nếu có) | tin không còn hiện, lưu lịch sử | M | Chỉ chủ tin; email phải là tài khoản khác; tin đã giao dịch không xoá được | TC-16 |
| US-09 | Người đã giao dịch | **đánh giá** đối phương 1–5 sao | xây dựng uy tín | M | Chỉ hai người trong giao dịch đã xong, mỗi người 1 lần / giao dịch; điểm trung bình cập nhật | TC-17, TC-18 |
| US-10 | Sinh viên | **báo cáo tin giả** | cộng đồng an toàn hơn | M | Không tự báo cáo, không báo cáo trùng; ≥ 3 báo cáo thì tin tự ẩn | TC-20, TC-21 |
| US-11 | Quản trị viên | xem báo cáo, ẩn tin hoặc bỏ qua | xử lý vi phạm | S | Chỉ admin truy cập; bỏ qua thì tin hiện lại | TC-22, TC-23 |
| US-12 | Người xem | xem hồ sơ & đánh giá của người đăng | quyết định có giao dịch không | S | Hồ sơ có điểm trung bình, phân bố sao, tin đang đăng | TC-18 |
| US-13 | Sinh viên | thấy SĐT/email người đăng sau khi đăng nhập | liên hệ giao dịch | S | Khách không thấy thông tin liên hệ | TC-19 |
| US-14 | Người dùng điện thoại | dùng web trên màn hình nhỏ | tiện thao tác | S | Bố cục co giãn, menu gọn, vùng bấm ≥ 44px | Kiểm thử thủ công M-08 |

## 6. Luồng sử dụng chính

1. **Bán:** đăng ký → đăng tin bán → người mua tìm theo danh mục/giá → xem chi tiết, lấy SĐT → gặp trực tiếp → người bán đánh dấu đã giao dịch (nhập email người mua) → hai bên đánh giá nhau.
2. **Trao đổi:** A đăng tin "trao đổi" → B tìm thấy, chọn một món của mình, gửi đề xuất → A chấp nhận → hai tin tự chuyển "đã giao dịch" → hai bên đánh giá.
3. **Báo cáo:** người dùng thấy tin đáng ngờ → báo cáo kèm lý do → đủ 3 báo cáo tin tự ẩn → admin xác nhận ẩn hoặc bỏ qua.

## 7. Yêu cầu phi chức năng

| Nhóm | Yêu cầu | Cách đáp ứng |
|---|---|---|
| Bảo mật | Mật khẩu không lưu dạng rõ; chống SQL injection, XSS; phân quyền | scrypt + salt; truy vấn tham số; escape HTML ở frontend; kiểm tra quyền ở từng API (TC-04, TC-11, TC-13, TC-22) |
| Toàn vẹn dữ liệu | Trao đổi không để trạng thái nửa vời | Giao dịch CSDL (BEGIN/COMMIT/ROLLBACK) khi chấp nhận đề xuất, báo cáo, kiểm duyệt |
| Khả năng dùng | Giao diện tiếng Việt, dùng được trên điện thoại, đạt tương phản WCAG AA | Thiết kế theo `DESIGN.md`; đã đo tương phản các cặp màu chính |
| Hiệu năng | Trang tìm kiếm phản hồi nhanh với vài nghìn tin | Chỉ mục `idx_listings_search`, giới hạn 60 kết quả / lần |
| Vận hành | Cài/cập nhật bằng 1 lệnh, tự chạy lại khi VPS khởi động | `deploy.sh`, PM2, nginx |
| Dữ liệu cá nhân | Không đưa dữ liệu thật vào repo | Dữ liệu mẫu là tài khoản giả; `data/` và `uploads/` nằm trong `.gitignore` |
