# TASK-20 · Thiết kế phân tử (S10)

Chạy `npm install` và `npm run api`. Mở [trình thiết kế](../pages/molecule-editor.html) hoặc chọn **Tạo mô hình** trong [trang soạn bài](../pages/lesson-editor.html).

## Thao tác

1. Chọn **Mô hình mới**, nhập tên, thêm O rồi H. Kiểm tra A là O và B là H, chọn liên kết đơn và **Áp dụng**. Thêm H thứ hai rồi nối với O.
2. Chọn **Gấp khúc** hoặc để tự động. Kéo hình để xoay. Có thể chọn A và B trên hình hoặc từ danh sách. Đổi bậc, gỡ liên kết hoặc xóa A. Hoàn tác phục hồi tối đa 50 bước dựng hình.
3. Lưu mô hình. Khi mở từ S09, **Lưu và chèn vào bài** giữ nguyên phần đang soạn. Lưu bài riêng để ghi liên kết vào lessons. Chỉnh một mẫu từ S09 sẽ tạo bản sao khi lưu.
4. S10 cập nhật mô hình dùng chung sau xác nhận. Đóng mô hình đặt status thành closed, giữ liên kết trong bài cũ. Để mở lại, chọn mô hình đã đóng trong thư viện của S10 và lưu.

## Phạm vi

Dùng API elements và molecules. Mô hình thiếu status vẫn được coi là đang mở. TASK-09 tự xếp tọa độ, kiểm tra hóa trị theo dữ liệu mẫu và đưa ra hình dạng gợi ý. Đây là công cụ minh họa, không xác nhận cấu trúc thực nghiệm. Quyền giảng viên cần TASK-26.

## Kiểm thử và ghi hình

Với Playwright, Chromium và Node 18+, chạy `node tests/molecule-editor.cjs` và `node tests/lesson-editor.cjs`. Có thể khai báo CHROME_PATH để dùng Chrome. Dữ liệu thử lưu trong bộ nhớ. Khi quay SV2-02-molecule-editor.mp4, minh họa bốn bước trên trên dữ liệu thử, thêm ví dụ đổi liên kết đôi sang ba của N₂ rồi kiểm tra cảnh báo.

## Sử dụng AI

Codex hỗ trợ triển khai, tích hợp S09, kiểm thử bằng Chrome và viết hướng dẫn. Người phụ trách cần rà soát mô hình và tự ghi hình OBS.
