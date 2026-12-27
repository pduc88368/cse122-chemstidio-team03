# TASK-21 · Quản lý bài tập, đề và chấm bài (S11)

Cài phụ thuộc với `npm install`, chạy `npm run api` và mở [trang quản lý](../pages/assignment-manager.html). Đường dẫn kết thúc bằng `#attempts` mở thẳng danh sách chấm bài. Dùng dữ liệu giả. Trình đơn giảng viên chưa kiểm soát quyền truy cập (TASK-26).

## Thao tác

- Ngân hàng câu hỏi hỗ trợ tìm kiếm, lọc chương, thêm và sửa câu hỏi 2–4 phương án. Nếu đã có lượt làm trong danh sách tải về, chỉnh sửa câu hỏi tạo bản sao sau khi xác nhận để giữ đáp án cũ.
- Chọn chương, lớp, câu hỏi và hạn nộp cho bài tập. Đề kiểm tra có thời lượng tính bằng phút và hạn nộp tùy chọn. Giờ địa phương chuyển sang ISO khi lưu. Bài mới dùng published, đề mới dùng open theo luồng S11. Dữ liệu mẫu published vẫn hiển thị.
- Chấm bài hiển thị lựa chọn và đáp án. Nhập điểm từ 0 đến 10 và nhận xét. Lưu thành công cập nhật score, feedback và status graded. Lỗi lưu giữ nguyên dữ liệu nhập. Thông báo trong JSON Server có thể thử lại riêng.
- Hủy bài chuyển các lượt in_progress và submitted sang cancelled, giữ nguyên graded. Các lệnh API độc lập. Nếu có lỗi, dùng nút thử lại trước khi rời trang. Nên tải lại trước khi chấm để có danh sách mới nhất.

## Kiểm thử và OBS

Với Node 18+, Playwright và Chromium, chạy `node tests/assignment-manager.cjs`. Đặt CHROME_PATH nếu dùng Chrome có sẵn. Kiểm thử chạy trên JSON Server trong bộ nhớ, không ghi db.json.

Gợi ý quay SV2-03-assignment-manager.mp4 trên dữ liệu mẫu. Thêm câu hỏi, giao bài, tạo đề 15 phút và chọn lớp. Mở Chấm bài, lọc Đang chờ, đối chiếu đáp án, nhập điểm và nhận xét, lưu và kiểm tra Đã chấm. Hủy một đề thử và kiểm tra trạng thái.

Codex hỗ trợ triển khai giao diện, kết nối API và kiểm thử lỗi mạng trên dữ liệu mẫu. SV2 rà soát và thực hiện ghi hình.
