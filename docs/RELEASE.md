# Bàn giao – ReUse Campus

> Tạo: 2026-12-04. Cập nhật khi chốt phiên bản nộp.

## 1. Phiên bản

| Mục | Giá trị |
|---|---|
| Phiên bản nộp | ✍️ Chưa gắn tag. Khi chốt: `git tag -a v1.0.0 -m "Bản nộp cuối kỳ" && git push origin v1.0.0` |
| Repo | https://github.com/luongminhkhanh/reuse-campus |
| Demo | https://sv27.bcse-vju.com (VPS của lab, chỉ chắc chắn hoạt động trong slot được cấp) |
| Yêu cầu | Node.js ≥ 22.13 |

## 2. Cách chạy

**Trên máy cá nhân**

```bash
git clone https://github.com/luongminhkhanh/reuse-campus.git
cd reuse-campus
npm install
npm start          # http://localhost:3000
npm test           # 24 ca kiểm thử API
```

**Trên VPS Ubuntu:** `curl -fsSL https://raw.githubusercontent.com/luongminhkhanh/reuse-campus/main/deploy.sh -o deploy.sh && bash deploy.sh`. Cập nhật: `bash ~/reuse-campus/deploy.sh`.

**Sao lưu dữ liệu trên VPS:** `cd ~/reuse-campus && tar -czf ~/backup-$(date +%F).tar.gz data public/uploads`

## 3. Dữ liệu thử

Tạo tự động lần chạy đầu (`seed.js`). Đều là tài khoản giả.

| Vai trò | Email | Mật khẩu |
|---|---|---|
| Sinh viên | an@sv.edu.vn, binh@sv.edu.vn, chi@sv.edu.vn | 123456 |
| Quản trị viên | admin@reusecampus.vn | admin123 (✍️ đổi trên bản demo công khai, xem R-03) |

Có sẵn: 12 tin (đủ 3 hình thức, 8 danh mục), 1 đề xuất trao đổi đang chờ (Bình → An), 1 giao dịch đã đánh giá hai chiều, 1 tin bị báo cáo.

## 4. Tính năng

| Yêu cầu của đề tài | Trạng thái | Kiểm chứng |
|---|---|---|
| Đăng tin bán, trao đổi, tặng đồ | Đạt | TC-05…07 |
| Tìm kiếm theo danh mục và khoảng giá | Đạt | TC-08…11 |
| Đề xuất trao đổi đồ giữa hai người | Đạt | TC-12…15 |
| Đánh dấu tin đã giao dịch | Đạt | TC-14, TC-16 |
| Đánh giá người dùng | Đạt | TC-17, TC-18 |
| Báo cáo tin giả | Đạt | TC-20…23 |
| Giao diện trên điện thoại | Đạt trên màn hình giả lập iPhone 13; chưa thử máy thật | M-08 |
| Dùng được bằng bàn phím (vòng focus) | Đạt | M-09 |

## 5. Hạn chế và lỗi còn lại

- Chưa có nhắn tin trong web; liên hệ qua SĐT/email.
- Không sửa được tin sau khi đăng; mỗi tin chỉ 1 ảnh.
- Phiên đăng nhập mất khi khởi động lại server (R-06).
- Tìm kiếm tiếng Việt chưa xử lý tốt chữ hoa có dấu (R-07).
- Trình duyệt có thể giữ CSS/JS cũ tới 4 giờ sau khi cập nhật (R-05).
- Mật khẩu admin mẫu nằm trong mã nguồn dữ liệu mẫu (R-03).
- Kiểm thử giao diện mới chạy tự động trên Edge và màn hình điện thoại giả lập; chưa thử Firefox, Safari và điện thoại thật (TEST-REPORT mục 3).
