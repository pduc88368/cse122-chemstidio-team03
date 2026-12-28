# TASK-31 · Trợ lý cân bằng và giải thích phương trình

[Thẻ Trello](https://trello.com/c/GXufAPTB) · [Trang S05](../pages/equation-balancer.html?demo=student)

## Chạy thử

1. Cài các gói bằng `npm install`, chạy `npm run api` và mở trang S05 bằng Live Server trên localhost. Dùng tài khoản sinh viên hoặc tham số `?demo=student` khi chưa đăng nhập.
2. Chọn mẫu Fe + O₂ → Fe₂O₃. Mở **Trợ lý giải thích phương trình** và chọn nguồn. Chế độ quy tắc chạy ngay trên trình duyệt. Để dùng AI, chạy Ollama cục bộ với một mô hình văn bản hỗ trợ JSON có cấu trúc và nhập đúng tên mô hình đã cài.
3. Chọn **Cân bằng và giải thích**. Kiểm tra hệ số 4, 3, 2 và số nguyên tử Fe, O tương ứng 4, 6 ở mỗi vế. Fe nhường electron, O₂ nhận electron. Thử mẫu Ca(OH)₂ với HCl để xem trường hợp không đổi số oxi hóa.
4. Chọn **Chỉnh sửa** để sửa hoặc khôi phục nhận xét. **Từ chối** bỏ bản nháp. **Chấp nhận và lưu** ghi phương trình và lời giải vào `balancerHistory`. Mở **Xem lời giải đã lưu** trong lịch sử để đọc lại. Nút **Cân bằng** của TASK-15 vẫn tự lưu riêng kết quả tính.

## Dữ liệu và giới hạn

- Bộ giải TASK-15 kiểm tra công thức và tính hệ số, bảng nguyên tử. AI không quyết định kết quả số. Chỉ xét bài tập lý thuyết dùng công thức trung hòa có một tỉ lệ cân bằng duy nhất. Bảo toàn nguyên tử chưa đủ để khẳng định phản ứng xảy ra.
- Chế độ AI gửi phương trình, công thức chất tham gia và số nguyên tử đến `http://127.0.0.1:11434/api/chat`. Không gửi thông tin sinh viên hoặc nội dung lịch sử. Nếu lỗi, kiểm tra dịch vụ, quyền truy cập từ localhost và tên mô hình. Thời gian chờ tối đa 60 giây.
- Đối chiếu vai trò chất oxi hóa và chất khử với tập số oxi hóa giới hạn. Khi mâu thuẫn, hiển thị cảnh báo và chỉ đưa phần đối chiếu nếu có. Khi thiếu dữ liệu, đánh dấu cần kiểm chứng. Lời giải bằng văn bản vẫn cần người học kiểm tra.
- Trường tùy chọn `review` lưu nguồn, tên mô hình, cờ chưa chắc chắn, trạng thái chỉnh sửa, giải thích bảo toàn và nhận xét đã duyệt. Bản ghi cũ vẫn đọc được. JSON Server là API mô phỏng, không thực thi quyền truy cập ở máy chủ.

## Kiểm thử

Chạy `node tests/ai-balancer.cjs` sau khi chuẩn bị Playwright và Chromium. Có thể đặt `CHROME_PATH` trỏ đến trình duyệt đã cài. Bài thử dùng API trong bộ nhớ và phản hồi Ollama giả lập, không ghi vào db.json. Cần thử riêng với mô hình cục bộ để đánh giá chất lượng câu trả lời.

Codex hỗ trợ viết mã, tài liệu và kiểm thử TASK-31.
