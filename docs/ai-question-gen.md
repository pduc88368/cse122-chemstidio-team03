# TASK-32 · Gợi ý câu hỏi Hóa học

Mở [Quản lý bài tập](../pages/assignment-manager.html) tại Ngân hàng câu hỏi sau khi chạy `npm install` và `npm run api`. Tính năng mở rộng S11 từ PR #21.

## Cách dùng

1. Chọn chương, cân bằng phương trình hoặc tính toán và một trong ba mức khó.
2. Chọn nguồn. Mẫu có sẵn chạy ngay trên trình duyệt cho năm chương mẫu trong db.json. Chế độ này dùng phương trình đã cân bằng và công thức số học, không gọi AI.
3. Với AI cục bộ, chạy Ollama trên máy có mô hình văn bản hỗ trợ đầu ra JSON. Phục vụ trang bằng Live Server trên localhost, chọn Ollama và nhập tên mô hình đã cài. Kiểm tra dịch vụ và quyền truy cập từ trang localhost nếu kết nối bị từ chối. Không cần khóa API.
4. Bấm Tạo câu hỏi. Kiểm tra tính đúng đắn, đơn vị, đáp án, độ khó và mức phù hợp với chương. Sửa trực tiếp rồi chọn Chấp nhận và lưu hoặc Từ chối. Lỗi lưu giữ bản sửa. Ngân hàng chỉ nhận câu đã duyệt qua POST /questions.

## Giới hạn

- Chế độ mẫu liên hệ chương qua chất minh họa. Chương mới ngoài danh sách cần Ollama hoặc bổ sung mẫu. Kết quả có thể lặp, hệ thống so sánh nội dung với câu đã tải trong cùng chương.
- Trình duyệt gửi hướng dẫn cố định, tên chương, dạng bài và độ khó đến [API chat Ollama](https://docs.ollama.com/api/chat) tại 127.0.0.1:11434. Chọn mô hình cục bộ. Không gửi dữ liệu sinh viên. Quá 60 giây có thể thử lại. Không tự chuyển sang mẫu nếu AI lỗi.
- Kiểm tra JSON, bốn lựa chọn khác nhau, chỉ số đáp án và lời giải. Kiểm tra cấu trúc không đảm bảo câu AI đúng về hóa học. Trường generation lưu nguồn, dạng bài, độ khó và việc chỉnh sửa trước khi chấp nhận.

## Kiểm thử

Với Node 18+, Playwright, Chromium và json-server, chạy `node tests/question-generator.cjs` và `node tests/assignment-manager.cjs`. Có thể đặt CHROME_PATH để dùng Chrome. Dùng dữ liệu trong bộ nhớ và giả lập phản hồi Ollama. Chưa chạy mô hình thật. Codex hỗ trợ viết mã và kiểm thử, giảng viên chịu trách nhiệm duyệt nội dung.
