# TASK-22 · Thống kê lớp học (S12)

Chạy `npm install` và `npm run api`, sau đó mở [Thống kê lớp học](../pages/class-stats.html). Trang chỉ đọc API mẫu. Phân quyền thật thuộc TASK-26. Liên kết Chấm bài trỏ tới `assignment-manager.html#attempts` của TASK-21 (PR #21).

## Cách đọc số liệu

- Lọc theo lớp nhận bài, sau đó chọn bài tập hoặc đề. Bấm Làm mới để lấy điểm vừa chấm. Mã bài tập và mã đề có thể trùng nhau nên hai loại được phân biệt riêng.
- Mỗi lượt graded có điểm số hợp lệ từ 0 đến 10 và có sinh viên, bài tương ứng được tính một lần. Điểm đã lưu của đề bị hủy vẫn được giữ theo S11. Lượt submitted được đếm riêng khi đề chưa hủy. Bài đang làm và lượt bị hủy không đóng góp vào điểm.
- Biểu đồ chia khoảng rộng hai điểm, lấy cận dưới và loại cận trên, riêng khoảng cuối gồm cả 10. Chiều dài cột so với nhóm đông nhất.
- Tỷ lệ sai bằng số lượt chọn sai hoặc bỏ trống chia cho số bài đã chấm có chứa câu hỏi. Bỏ qua câu thiếu đáp án chuẩn. Xem cả số lượt để tránh kết luận từ mẫu nhỏ.
- Danh sách hỗ trợ tính điểm trung bình của từng sinh viên theo từng chương trong phạm vi lọc. Ngưỡng mặc định dưới 5/10 có thể thay đổi. Chọn chương chỉ tác động đến danh sách này. Sinh viên chưa có điểm không được tính là 0.

## Kiểm thử và video

Với Node 18+, Playwright và Chromium, chạy `node tests/class-stats.cjs`. Có thể đặt CHROME_PATH trỏ tới Chrome. Test dùng JSON Server trong bộ nhớ và kiểm tra trang chỉ đọc dữ liệu.

Kịch bản SV2-04-class-stats.mp4 trên dữ liệu mẫu. Mở tổng quan, lọc lớp HH01 và đề đầu tiên, xem phân bố điểm và tỷ lệ sai. Chọn chương và điều chỉnh ngưỡng. Mở đề chờ chấm, chuyển sang S11 rồi quay về làm mới số liệu sau khi chấm.

Codex hỗ trợ viết giao diện, công thức thống kê và kiểm thử dữ liệu mẫu. SV2 rà soát và ghi hình OBS.
