# TASK-06 · Wireframe & Mockup – 11 màn hình Admin & Dùng chung (SV3)

- **Phụ trách:** SV3 – Nguyễn Đức An
- **Mã task:** TASK-06
- **Đồng bộ Design System (TASK-03):** Sử dụng đúng bộ biến màu (`--color-primary: #2563eb`, `--color-success: #16a34a`, `--color-warning: #f59e0b`, `--color-danger: #dc2626`, `--color-bg: #f8fafc`, `--color-surface: #ffffff`, `--color-text: #1e293b`, `--color-muted: #64748b`, `--color-border: #e2e8f0`), màu nguyên tố (`--atom-h`, `--atom-o`, `--atom-c`, `--atom-n`), spacing (`4/8/12/16/24/32px`), font `Arial, sans-serif` (`14/16/20px`), radius (`6/10/16px`) và Dark Mode (`[data-theme="dark"]`, `--color-danger: #fca5a5`).

## Cách xem bản thiết kế

Mở bất kỳ tệp `.html` nào trong thư mục này trực tiếp trên trình duyệt hoặc bằng Live Server (mỗi trang tự hoạt động độc lập, liên kết chéo với nhau). Thanh công cụ phía trên cho phép:

- Chuyển **Mockup / Wireframe** (chế độ Wireframe hiển thị khung nét đứt đơn sắc).
- Chuyển **Desktop / Mobile 375px** để xem trước bố cục đáp ứng.
- Chuyển **Light / Dark Mode** (`data-theme="dark"`).
- Chuyển các **trạng thái UI bắt buộc** của từng màn hình theo `docs/screen-list.md`.

## Danh sách 11 màn hình

| Mã | Nhóm | Tệp | Trạng thái bao phủ |
|---|---|---|---|
| S15 | Quản trị viên | `admin-dashboard.html` | Mặc định, Đang tải, Lỗi, Thành công |
| S13 | Quản trị viên | `admin-users.html` | Mặc định, Đang tải, Rỗng, Lỗi, Chờ duyệt, Bị từ chối, Vô hiệu hóa |
| S14 | Quản trị viên | `admin-topics.html` | Mặc định, Đang tải, Rỗng, Lỗi, Đã hủy / Lưu trữ |
| S16 | Xác thực | `login.html` | Mặc định, Lỗi (sai thông tin), Chờ duyệt, Vô hiệu hóa |
| S17 | Xác thực | `register.html` | Mặc định, Lỗi (validation/email trùng), Chờ duyệt |
| S18 | Xác thực | `forgot-password.html` | Mặc định, Lỗi (email không tồn tại), Thành công |
| S19 | Trang lỗi | `403.html` | Thông báo sai vai trò, nút về trang chính / đổi tài khoản |
| S20 | Dùng chung | `profile.html` | Mặc định, Đang tải, Lỗi, Thành công |
| S21 | Dùng chung | `settings.html` | Mặc định, Lỗi (mật khẩu cũ sai), Thành công |
| S22 | Dùng chung | `notifications.html` | Mặc định, Đang tải, Rỗng, Lỗi |
| S23 | Trang lỗi | `404.html` | Minh họa phân tử H₂O (`--atom-o`, `--atom-h`), nút về trang chủ |

## Tệp dùng chung

- `mockups.css`: Biến màu sáng/tối, layout shell (header, sidebar, drawer mobile, breadcrumb, footer), auth/error layout, component dùng chung (`.btn`, `.card`, `.form-control`, `.badge`, `.table`, `.toast`, `.modal`), state panel (`.loading`, `.empty-state`, `.error-message`) và chế độ Wireframe.
- `mockups.js`: Xử lý chuyển đổi Mockup/Wireframe, Light/Dark, Desktop/Mobile, State panel, mobile drawer, modal xác nhận và toast mô phỏng.

> **Lưu ý:** Các tệp này là bản wireframe & mockup tương tác tĩnh (dữ liệu mô phỏng), làm đầu vào cho các task triển khai thực tế TASK-23 → TASK-27. Nếu nhóm có bản vẽ Figma trực tuyến cho SV3, vui lòng bổ sung liên kết tại `design/figma-link.txt`.
