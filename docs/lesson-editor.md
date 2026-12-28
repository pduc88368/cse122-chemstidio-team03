# S09 · Soạn bài giảng

Cài phụ thuộc bằng `npm install`, chạy `npm run api` rồi mở [trang soạn bài](../pages/lesson-editor.html). Thêm `?id=2` để chọn trước bài 2. Giao diện dùng menu giảng viên của TASK-08, chưa xác thực hay phân quyền phía máy chủ (TASK-26).

- Chọn chương hoặc tìm theo tiêu đề. Tạo bài mới lấy chương đang lọc làm mặc định.
- Điền tiêu đề (tối đa 150 ký tự), chương, nội dung. Có thể chọn một mô hình đã lưu. Xem trước hiển thị văn bản và mô hình tương tác, không ghi dữ liệu.
- Lưu nháp hoặc xuất bản tạo bài qua POST /lessons. Sửa bài qua PATCH /lessons/{id}. Đóng bài chuyển sang `closed` theo luồng S09, giữ nguyên ID và tiến độ. Có thể mở lại bằng cách lưu nháp hoặc xuất bản.
- Dữ liệu đến từ courses, chapters, lessons, molecules và elements. Giao diện sinh viên S04 cần lọc theo trạng thái published. S10 phụ trách tạo mô hình mới.

## Kiểm tra

Chạy `node tests/lesson-editor.cjs` với Node 18+, Playwright và Chromium đã cài. Có thể đặt CHROME_PATH trỏ đến Chrome. Test khởi chạy json-server trong bộ nhớ trên cổng ngẫu nhiên, kiểm tra tải lại, tạo, sửa, xác nhận đóng, kiểm tra dữ liệu, lỗi lưu, xem trước và kích thước màn hình.

## Kịch bản OBS cho SV2

Ghi hình bằng dữ liệu thử. Chọn chương, tạo bài mới, thử bỏ trống tiêu đề, nhập nội dung, nhúng CO₂ và xoay mô hình trong bản xem trước. Lưu nháp, tìm lại bài, chỉnh sửa và xuất bản. Đóng bài và tải lại để xác nhận trạng thái. Tên tệp dự kiến là SV2-01-lesson-editor.mp4.
