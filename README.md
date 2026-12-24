# Lịch Vạn Niên Việt (Android + Web PWA)

Ứng dụng **Lịch Vạn Niên Việt** chạy **100% offline, không quảng cáo**, đóng gói bằng **Capacitor + Android** (`vn.lichvannien.app`).

## Tính năng chính
- **Tờ lịch bloc vuốt trái/phải**, song song Dương – Âm, câu ca dao / tục ngữ / châm ngôn cố định theo từng ngày, **chia sẻ ảnh PNG**.
- **Chi tiết ngày tốt/xấu**: Can Chi năm/tháng/ngày, Nạp Âm, **24 Tiết khí**, **12 Giờ Hoàng đạo**, **12 Trực**, **Nhị Thập Bát Tú (28 sao)**, hướng xuất hành (Hỷ/Tài/Hạc Thần), tuổi xung.
- **Lịch tháng** song song Dương – Âm, đánh dấu ngày Hoàng đạo / Lễ / Sự kiện, **chọn ngày tốt theo việc** (Cưới hỏi, Khai trương, Động thổ, Xuất hành, Ký hợp đồng...).
- **Đổi ngày Âm ↔ Dương** (hỗ trợ tháng nhuận), tính khoảng cách giữa 2 ngày, đếm ngược Tết & lễ lớn.
- **Phong thủy & Tuổi**: Hợp tuổi/hợp mệnh (60 Hoa Giáp / 30 Nạp Âm), Xem tuổi làm nhà (Tam Tai – Kim Lâu – Hoang Ốc), Cung Phi Bát Trạch & **La bàn phong thủy**, Sao hạn Cửu Diệu, Nhịp sinh học, Gieo quẻ đầu ngày, Hồ sơ bản thân & người thân.
- **Tiện ích**: Sự kiện / ngày giỗ lặp theo **Lịch Âm**, Kho Văn khấn cổ truyền (tìm kiếm + chỉnh cỡ chữ), **3 giao diện (Cổ điển / Hiện đại / Tối)**, **Chế độ chữ to cho người lớn tuổi**, sao lưu/phục hồi JSON.

## 1. Build file APK bằng GitHub Actions (giống dự án `vpn-video-call`)
1. Push thư mục `lich-van-nien` lên repo GitHub (`main` hoặc `master`).
2. Vào tab **Actions** → workflow **Build Android Debug APK** sẽ tự động chạy `npm test`, `npm run build`, `npx cap sync android` và build `app-debug.apk`.
3. Tải file **`app-debug.apk`** từ mục **Releases (latest)** hoặc **Artifacts** và cài trực tiếp lên điện thoại Android.

## 2. Build APK trực tiếp bằng Android Studio
1. Mở thư mục `d:\Project\AI\lich-van-nien\android` bằng **Android Studio**.
2. Chờ Gradle Sync hoàn tất → chọn **Build → Build Bundle(s) / APK(s) → Build APK(s)**.

## 3. Chạy thử trên trình duyệt / phát triển
```powershell
cd d:\Project\AI\lich-van-nien
npm run dev           # chạy web dev server
npm test              # chạy unit test độc lập
npm run android:sync  # build lại web + đồng bộ vào thư mục android/
```
