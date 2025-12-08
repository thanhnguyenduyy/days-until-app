# My Calendar Extension

## Mô tả
**My Calendar Extension** là một tiện ích mở rộng Chrome giúp quản lý các sự kiện và ngày lễ Việt Nam.

Ứng dụng có các tính năng chính:
- Hiển thị **Tết âm lịch, Tết dương lịch** và các ngày lễ khác.
- Hiển thị countdown thời gian đến từng sự kiện.
- Hỗ trợ **thêm, chỉnh sửa, xóa** sự kiện cá nhân.
- Hỗ trợ **lọc theo category** (holiday, work, tất cả).
- Hiển thị **GIF minh họa theo ngày trong tuần**.
- **Thông báo**: các sự kiện có thể được lập lịch thông báo thông qua background script của Chrome.
---

## Cài đặt

### 1. Chuẩn bị
- Trình duyệt Chrome.
- Tải toàn bộ thư mục project (gồm các file JS, HTML, CSS, ảnh).

### 2. Cài đặt extension
1. Mở Chrome → `chrome://extensions/`.
2. Bật **Chế độ dành cho nhà phát triển** (Developer mode).
3. Nhấn **Load unpacked** (Tải tiện ích đã giải nén).
4. Chọn **thư mục chứa project**.
5. Extension sẽ xuất hiện trên thanh công cụ Chrome.

---

## Sử dụng

### Mở popup
- Nhấn vào biểu tượng extension trên Chrome để mở popup.

### Quản lý sự kiện
- **Xem sự kiện**: popup hiển thị các sự kiện trong tháng.
- **Thêm sự kiện**:
  1. Nhập tên, chọn thời gian, chọn category.
  2. Có thể thêm hình ảnh minh họa.
  3. Nhấn **Thêm sự kiện**.
- **Chỉnh sửa sự kiện**:
  1. Nhấn nút ✎ bên sự kiện (chỉ với sự kiện tự thêm, không phải fixed).
  2. Chỉnh sửa thông tin → nhấn **Cập nhật sự kiện**.
- **Xóa sự kiện**: nhấn nút × bên sự kiện (chỉ với sự kiện tự thêm).

### Lọc sự kiện
- Nhấn vào các nút category (`Tất cả`, `Lễ hội`, `Cá nhân`, `Công việc`) để lọc.

### Pagination
- Nếu số lượng sự kiện nhiều, sử dụng **Prev/Next** để chuyển trang.
