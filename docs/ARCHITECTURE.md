# Thiết kế phần mềm – ReUse Campus

> Tạo: 2026-12-04 · Mô tả đúng mã nguồn tại thời điểm tạo. Khi sửa code, cập nhật file này cùng commit.

## 1. Kiến trúc tổng thể

Ứng dụng web 3 lớp chạy trên một máy chủ Node.js: trình duyệt gọi REST API (JSON), server xử lý nghiệp vụ và lưu vào SQLite.

```mermaid
flowchart LR
  U[Trình duyệt<br/>HTML + CSS + JS thuần] -- HTTPS --> CF[Cloudflare<br/>tên miền sv27.bcse-vju.com]
  CF --> NG[nginx :80<br/>reverse proxy]
  NG --> APP[Node.js + Express :3000<br/>chạy bằng PM2]
  APP -- node:sqlite --> DB[(SQLite<br/>data/reuse.db)]
  APP -- multer --> UP[/public/uploads<br/>ảnh tin đăng/]
```

| Thành phần | Tệp | Trách nhiệm |
|---|---|---|
| Giao diện | `public/*.html`, `public/css/style.css` | Bố cục từng trang; giao diện theo `DESIGN.md` |
| Logic giao diện | `public/js/common.js` | Gọi API, header/footer, thẻ tin, định dạng giá/thời gian, escape HTML, thông báo |
| | `public/js/<trang>.js` | Logic riêng: `index` (tìm kiếm), `post` (đăng tin), `listing` (chi tiết, đề xuất, báo cáo), `me` (quản lý), `user` (hồ sơ), `auth`, `admin` |
| API & nghiệp vụ | `server.js` | Định tuyến, xác thực phiên, kiểm tra dữ liệu, phân quyền, quy tắc nghiệp vụ |
| Dữ liệu | `db.js` | Mở CSDL, tạo bảng/chỉ mục, hàm `transaction()`, nạp dữ liệu mẫu lần đầu |
| Danh mục cố định | `constants.js` | Danh mục, loại tin, tình trạng, lý do báo cáo, ngưỡng tự ẩn |
| Bảo mật | `security.js` | Băm và kiểm tra mật khẩu (scrypt) |
| Dữ liệu mẫu | `seed.js` | 4 tài khoản giả, 12 tin, 1 đề xuất, 2 đánh giá, 1 báo cáo |
| Kiểm thử | `tests/api.test.js` | 24 ca kiểm thử API tự động |
| Triển khai | `deploy.sh` | Cài Node/PM2/nginx, tải code, chạy app, cấu hình proxy |

## 2. Lý do chọn công nghệ

| Lựa chọn | Lý do | Đánh đổi |
|---|---|---|
| Node.js + Express | Một ngôn ngữ (JavaScript) cho cả frontend và backend; Express nhẹ, phổ biến | Phải tự tổ chức cấu trúc (không có framework đầy đủ) |
| SQLite qua `node:sqlite` có sẵn trong Node ≥ 22.13 | Không phải cài máy chủ CSDL hay thư viện biên dịch; một tệp dễ sao lưu | Một máy chủ ghi; không hợp khi mở rộng nhiều server |
| HTML/CSS/JS thuần | Không cần bước build; thấy rõ cách DOM, fetch, sự kiện hoạt động | Phải tự escape HTML và lặp lại một số đoạn render |
| express-session (bộ nhớ) | Đăng nhập bằng cookie httpOnly, đơn giản | Khởi động lại server thì mất phiên |
| multer | Nhận ảnh multipart, giới hạn kích thước, lọc loại tệp | Ảnh lưu trên đĩa VPS |
| PM2 + nginx trên VPS Ubuntu | Giữ app chạy nền, tự khởi động lại; nginx chuyển cổng 80 → 3000 | Phụ thuộc VPS của lab |

## 3. Thiết kế dữ liệu

```mermaid
erDiagram
  users ||--o{ listings : "đăng"
  users ||--o{ offers : "gửi"
  listings ||--o{ offers : "được đề xuất (listing_id)"
  listings ||--o{ offers : "đem đổi (offered_listing_id)"
  users ||--o{ reviews : "viết / nhận"
  listings ||--o{ reviews : "thuộc giao dịch"
  users ||--o{ reports : "báo cáo"
  listings ||--o{ reports : "bị báo cáo"
  users |o--o{ listings : "partner_id (người giao dịch cùng)"
```

| Bảng | Cột chính | Ràng buộc đáng chú ý |
|---|---|---|
| `users` | name, email, password_hash, school, phone, role | email UNIQUE (không phân biệt hoa thường); role ∈ {user, admin} |
| `listings` | user_id, title, description, category, type, price, item_condition, wanted, location, image, status, partner_id, done_at | type ∈ {sell, exchange, give}; status ∈ {active, done, hidden}; chỉ mục (status, category, type, price) |
| `offers` | listing_id, offered_listing_id, from_user_id, message, status | status ∈ {pending, accepted, rejected, cancelled} |
| `reviews` | reviewer_id, reviewee_id, listing_id, rating, comment | rating 1–5; UNIQUE (reviewer_id, listing_id) |
| `reports` | listing_id, reporter_id, reason, details, status | UNIQUE (listing_id, reporter_id); status ∈ {open, resolved, dismissed} |

Vòng đời một tin: `active` → `done` (đánh dấu / chấp nhận trao đổi) hoặc `hidden` (≥ 3 báo cáo / admin ẩn) → `active` (admin bỏ qua báo cáo).

## 4. API

| Phương thức & đường dẫn | Quyền | Mô tả |
|---|---|---|
| `GET /api/meta` | Mọi người | Danh mục, loại tin, tình trạng, lý do báo cáo |
| `POST /api/auth/register` · `login` · `logout`, `GET /api/auth/me` | Mọi người | Tài khoản & phiên |
| `GET /api/listings?q&category&type&min&max&sort` | Mọi người | Tìm kiếm tin đang hiển thị |
| `GET /api/listings/:id` | Mọi người (tin ẩn: chủ tin/admin) | Chi tiết; kèm liên hệ khi đã đăng nhập, đề xuất khi là chủ tin, báo cáo khi là admin |
| `POST /api/listings` (multipart) | Đăng nhập | Đăng tin kèm ảnh |
| `DELETE /api/listings/:id` | Chủ tin / admin | Xoá (trừ tin đã giao dịch) |
| `POST /api/listings/:id/done` | Chủ tin | Đánh dấu đã giao dịch, tuỳ chọn `buyer_email` |
| `POST /api/listings/:id/offers` | Đăng nhập | Gửi đề xuất trao đổi |
| `POST /api/offers/:id/accept` · `reject` | Chủ tin | Phản hồi đề xuất |
| `POST /api/offers/:id/cancel` | Người gửi | Huỷ đề xuất |
| `GET /api/me/dashboard` | Đăng nhập | Tin của tôi, đề xuất nhận/gửi, giao dịch chờ đánh giá |
| `POST /api/reviews` | Người trong giao dịch | Đánh giá 1–5 sao |
| `GET /api/users/:id` | Mọi người | Hồ sơ, đánh giá, tin đang đăng |
| `POST /api/listings/:id/report` | Đăng nhập (không phải chủ tin) | Báo cáo tin |
| `GET /api/admin/reports`, `POST /api/admin/listings/:id/moderate` | Admin | Xem & xử lý báo cáo |

Lỗi luôn trả JSON dạng `{ "error": "thông báo tiếng Việt" }` với mã 400 / 401 / 403 / 404 / 409 / 500.

## 5. Luồng xử lý tiêu biểu: chấp nhận đề xuất trao đổi

```mermaid
sequenceDiagram
  actor A as Chủ tin (A)
  participant FE as listing.js / me.js
  participant API as server.js
  participant DB as SQLite
  A->>FE: Bấm "Đồng ý đổi" + xác nhận
  FE->>API: POST /api/offers/:id/accept
  API->>DB: Đọc đề xuất + trạng thái hai tin
  API-->>FE: 403 nếu không phải chủ tin / 400 nếu đã xử lý hoặc một tin hết hiệu lực
  API->>DB: BEGIN
  API->>DB: offer → accepted
  API->>DB: hai tin → done, partner_id = đối phương
  API->>DB: các đề xuất pending khác liên quan hai tin → rejected
  API->>DB: COMMIT (lỗi giữa chừng → ROLLBACK)
  API-->>FE: { ok: true }
  FE->>A: Thông báo + tải lại danh sách
```

## 6. Giao diện

| Trang | Tệp | Nội dung |
|---|---|---|
| Khám phá | `index.html` | Hero, bộ lọc (từ khoá, danh mục, hình thức, khoảng giá, sắp xếp), chip danh mục, nút giá nhanh, lưới tin |
| Đăng tin | `post.html` | Chọn hình thức, form, xem trước ảnh |
| Chi tiết tin | `listing.html` | Ảnh, mô tả, người đăng & đánh giá, đề xuất trao đổi, đánh dấu đã giao dịch, báo cáo, khu kiểm duyệt (admin) |
| Quản lý của tôi | `me.html` | Tab: tin của tôi, đề xuất nhận/gửi, chờ đánh giá |
| Hồ sơ | `user.html` | Điểm đánh giá, phân bố sao, nhận xét, tin đang đăng |
| Đăng nhập / ký | `auth.html` | Hai tab, nút tài khoản dùng thử |
| Kiểm duyệt | `admin.html` | Thống kê, báo cáo gom theo tin |

Hệ thiết kế: [DESIGN.md](../DESIGN.md) (màu Rose, chữ hệ thống, phong cách Liquid Glass).

## 7. Bảo mật

- Mật khẩu: `scrypt` + salt ngẫu nhiên 16 byte, so sánh bằng `timingSafeEqual`.
- Phiên: cookie `httpOnly`, `sameSite=lax`; tạo lại phiên khi đăng nhập (chống session fixation).
- SQL: mọi truy vấn dùng tham số `?`; tên cột sắp xếp lấy từ danh sách cố định.
- XSS: frontend escape mọi dữ liệu người dùng (`esc()` trong `common.js`) trước khi chèn HTML.
- Upload: chỉ nhận 4 loại ảnh, ≤ 3MB, tên tệp do server sinh ngẫu nhiên.
- Chuyển hướng sau đăng nhập chỉ cho đường dẫn nội bộ (chống open redirect).

## 8. Triển khai

Xem [RELEASE.md](RELEASE.md) và `deploy.sh`. Biến môi trường: `PORT` (mặc định 3000), `SESSION_SECRET` (deploy.sh tự sinh và lưu ở `~/.reuse-campus-secret`), `DB_PATH`, `UPLOAD_DIR` (dùng khi kiểm thử).
