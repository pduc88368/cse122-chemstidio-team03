# 🧪 ChemStudio – Hệ thống hỗ trợ giảng dạy và học tập môn Hóa học

Bài tập lớn **BTL-05 · CSE122 – Phát triển ứng dụng Web cơ bản** · Nhóm 03

ChemStudio giúp giảng viên dựng học liệu Hóa học trực quan (mô hình phân tử, mô phỏng phản ứng, cân bằng phương trình) và giúp sinh viên học dễ hiểu, sinh động. Sản phẩm là **website frontend nhiều trang, nhiều vai trò**, dữ liệu qua **mock API (JSON Server)**.

## Thành viên & phân công

| Mã | Thành viên | Phụ trách | Trách nhiệm chéo |
|---|---|---|---|
| SV1 | Lã Anhduy | Khách + Sinh viên (8 màn hình) | Giao diện dùng chung, responsive |
| SV2 | Đúc Phạm Minh | Giảng viên (4 màn hình) | JavaScript, dữ liệu, mock API; review PR |
| SV3 | Nguyễn Đức An | Quản trị viên (3 màn hình) + bố cục, điều hướng, xác thực | Nhất quán toàn dự án, kiểm thử, phát hành |

Chi tiết: [docs/team-assignment.md](docs/team-assignment.md) · Bảng kiểm kê màn hình: [docs/screen-list.md](docs/screen-list.md) · Sơ đồ trang: [docs/sitemap.md](docs/sitemap.md) · Luồng người dùng: [docs/user-flows.md](docs/user-flows.md)

## Liên kết

- Bảng công việc Trello: https://trello.com/b/ihLLrFIX
- Figma: xem [design/figma-link.txt](design/figma-link.txt)
- Bản demo (GitHub Pages): _cập nhật khi phát hành_

## Cấu trúc thư mục

```
se122-chemstudio--team03/
├── README.md
├── index.html            # Trang chủ (SV1 – TASK-11)
├── db.json               # Dữ liệu mock API (JSON Server)
├── package.json          # Script chạy mock API
├── docs/                 # project-proposal, screen-list, sitemap, user-flows, team-assignment, ai-usage-report
├── design/               # figma-link.txt, mockups/
├── pages/                # Các trang HTML còn lại
├── assets/               # images/, icons/, data/
├── css/                  # style.css, responsive.css
└── js/                   # main.js, api.js, modules/
```

## Chạy dự án

Yêu cầu: [Node.js](https://nodejs.org) 18+ và VS Code (extension **Live Server**).

```bash
npm install        # cài json-server (chỉ cần lần đầu)
npm run api        # chạy mock API tại http://localhost:3000
```

Sau đó mở `index.html` bằng Live Server.

### Trang chủ TASK-11

Mở [index.html](index.html) bằng Live Server từ thư mục gốc. Trang đọc [dữ liệu mẫu](assets/data/home.json) qua HTTP, độc lập với JSON Server. Mở trực tiếp bằng file:// có thể khiến trình duyệt chặn tải JSON.

- Chọn H₂O, CO₂ hoặc O₂ để xem cấu trúc. Mở bài học thử, chọn đáp án và đọc phản hồi.
- Tìm “huu co” để lọc không dấu. Tìm “xyz” rồi xóa bộ lọc để kiểm tra trạng thái rỗng. Nếu tải dữ liệu thất bại, chọn **Thử lại**.
- Mở đề cương và chọn **Đăng ký học**. Biểu mẫu kiểm tra email và chỉ lưu tên khóa trong localStorage. Chức năng tạo tài khoản thuộc TASK-26.
- [Thẻ Trello](https://trello.com/c/t8kLKzA9) · [Thiết kế](https://www.figma.com/design/VnnNO4kCYEaryOn7X02Eap?node-id=32-5)

### Danh sách khóa học TASK-12

Chạy npm run api rồi mở [Danh sách khóa học](pages/courses.html) bằng Live Server. Thử tìm “huu co”, chọn học kỳ và mở đề cương. Dữ liệu lấy từ courses và chapters. Khi thiếu semester, 5 khóa mẫu dùng học kỳ minh họa (1, 2, 5 thuộc kỳ 1, còn lại kỳ 2).

Trên localhost, [thử vai trò sinh viên mẫu](pages/courses.html?demo=student) với ID 3. Đánh dấu xác nhận rồi đăng ký. JSON Server ghi vào enrollments trong db.json. Tải lại để kiểm tra nút Vào học. Dùng bản sao dữ liệu khi thử, không commit dữ liệu thử nghiệm.

Tích hợp TASK-26 bằng cách cung cấp window.ChemSession gồm user (id, role, status) và logout trước courses.js. Khách đến login.html hoặc register.html, sinh viên đã đăng ký đến lesson-view.html?courseId=… (TASK-14). Các trang đích và xác thực do task riêng triển khai. JSON Server chỉ dùng để mô phỏng, chưa đảm bảo phân quyền hoặc tính duy nhất giữa các thiết bị.

[Thẻ TASK-12](https://trello.com/c/1yiNMQvf) · [Mockup S02](design/mockups/sv1/task-04.svg)

### Làm đề kiểm tra TASK-17

Chạy `npm run api` và mở [Làm đề](pages/exam-taking.html?demo=student) bằng Live Server trên localhost. Khi chưa có ChemSession, demo cục bộ dùng sinh viên 3 thuộc HH01. Chọn đề chưa nộp. Trong db.json ban đầu, đề 1 đã chấm và đề 5 đang chờ chấm.

- Trang đọc exams, questions và attempts. Chỉ mở đề published hoặc open đúng lớp, trong thời gian cho phép. Đồng hồ dùng hạn sớm hơn giữa thời lượng và hạn đóng đề.
- Chọn đáp án, chuyển câu và tải lại để thử khôi phục bản nháp trên cùng trình duyệt. Mỗi sinh viên có một bản nháp đang làm. Khi trang đóng, đồng hồ vẫn tính theo thời gian thực và bài hết giờ được gửi lúc mở lại.
- Xác nhận nộp hoặc để hết giờ. Trang gửi POST attempts với examId, studentId, answers, submittedAt, score null và status submitted. Câu bỏ trống có optionIndex null. Khi giảng viên chấm, tải lại để xem điểm và nhận xét.
- Nếu mất phản hồi, thử lại để kiểm tra lượt đã nộp trước khi gửi. Web Locks phối hợp các tab cùng nguồn khi trình duyệt hỗ trợ. JSON Server mô phỏng không thể bảo đảm duy nhất giữa nhiều thiết bị. Máy chủ thực tế cần xác thực, kiểm soát thời hạn, loại đáp án đúng khỏi dữ liệu đề và ràng buộc duy nhất theo sinh viên và đề.

[Thẻ TASK-17](https://trello.com/c/VXYOdJSP) · [Mockup S07](design/mockups/sv1/task-04.svg)

## Quy tắc làm việc với Git

### Nhánh

| Nhánh | Mục đích |
|---|---|
| `main` | Bản ổn định để nộp / phát hành. **Không commit trực tiếp.** |
| `dev` | Nơi gộp code của cả nhóm để chạy thử. **Không commit trực tiếp.** |
| `feature/<tên>` | Mỗi task một nhánh, tạo từ `dev`. Tên nhánh lấy theo ô "Nhánh" trên thẻ Trello. Ví dụ: `feature/lesson-editor` |

Các tiền tố nhánh khác: `fix/` (sửa lỗi), `docs/` (tài liệu), `design/` (mockup), `chore/` (cấu hình), `release/` (phát hành).

### Quy trình cho mỗi task

```
task → branch → code → commit → push → PR → review → merge dev → test → merge main
```

1. **Task:** nhận thẻ trên Trello, kéo sang **ĐANG LÀM**.
2. **Branch:** tạo nhánh từ `dev` mới nhất:
   ```bash
   git checkout dev
   git pull
   git checkout -b feature/lesson-editor
   ```
3. **Commit:** commit từng phần nhỏ, có ý nghĩa (xem quy tắc bên dưới).
4. **Push + PR:**
   ```bash
   git push -u origin feature/lesson-editor
   ```
   Mở Pull Request **vào `dev`** trên GitHub, điền mẫu PR, dán link PR vào thẻ Trello và kéo thẻ sang **CHỜ DUYỆT**.
5. **Review:** SV2 review PR của SV1 và SV3; SV3 review PR của SV2. Người review chạy thử trước khi duyệt.
6. **Merge dev:** duyệt xong thì merge vào `dev`, xóa nhánh feature, kéo thẻ sang **HOÀN THÀNH**.
7. **Merge main:** khi `dev` đã đủ chức năng và qua kiểm thử (TASK-29), mở PR `dev → main`.

Trước khi mở PR, cập nhật nhánh với `dev` để tránh xung đột:

```bash
git checkout dev
git pull
git checkout feature/lesson-editor
git merge dev
```

### Quy tắc commit (Conventional Commit)

Cú pháp: `<loại>: <mô tả ngắn, viết thường, nói rõ làm gì>`

| Loại | Dùng khi | Ví dụ |
|---|---|---|
| `feat` | Thêm chức năng mới | `feat: thêm form tạo bài giảng trong lesson-editor` |
| `fix` | Sửa lỗi | `fix: sửa lỗi không lưu hệ số khi cân bằng phương trình` |
| `style` | Chỉ sửa giao diện / CSS | `style: chỉnh khoảng cách card trên mobile` |
| `refactor` | Viết lại code, không đổi chức năng | `refactor: tách hàm vẽ phân tử ra molecule.js` |
| `docs` | Sửa tài liệu | `docs: cập nhật bảng kiểm kê màn hình` |
| `chore` | Cấu hình, công cụ | `chore: thêm script chạy json-server` |

**Không chấp nhận:** `update`, `done`, `final`, `fix code`, `abc`… và không spam nhiều commit vô nghĩa liên tiếp.

## Khai báo sử dụng AI

Mỗi thành viên ghi lại việc dùng AI trong [docs/ai-usage-report.md](docs/ai-usage-report.md).

## API dùng chung (TASK-07)

Sau khi chạy `npm run api`, nạp `js/api.js` trước script của trang.
Nếu cần đổi máy chủ, đặt `window.CHEM_API_URL` trước khi nạp.
Ví dụ trong thư mục `pages/`

```html
<p id="status" role="status"></p>
<script src="../js/api.js"></script>
<script type="module">
  const status = document.querySelector("#status");
  window.addEventListener("api:loading", ({ detail }) => {
    status.setAttribute("aria-busy", String(detail.loading));
    if (detail.loading) status.textContent = "Đang tải…";
  });
  try {
    const lessons = await window.api.get("lessons?chapterId=1");
    status.textContent = lessons.length ? lessons[0].title : "Chưa có bài giảng";
  } catch (error) {
    status.textContent = error.status ? error.message : "Kiểm tra kết nối đến API";
  }
</script>
```

- `api.post("lessons", data)` tạo mới. Dùng `api.put("lessons/1", data)` để thay toàn bộ hoặc `api.patch("lessons/1", changes)` để sửa một phần. `api.delete("lessons/1")` xóa bản ghi. Các thao tác ghi làm thay đổi trực tiếp `db.json`.
- Mỗi hàm trả về Promise, nhận thêm tùy chọn cuối `{ signal }` để hủy. Sự kiện `api:loading` kết thúc khi mọi yêu cầu đã xong. `api:error` chứa `detail.error`, `method` và `path`, bỏ qua thao tác hủy.
- ID dạng số. `correctIndex` và `optionIndex` tính từ 0. Điểm theo thang 10, `null` khi chờ chấm.
- Tài khoản thử gồm `demo1@example.test` (admin), `demo2@example.test` (teacher), `demo3@example.test` (student), mật khẩu mẫu `Demo123!`. Chỉ dùng dữ liệu giả trên máy cá nhân vì JSON Server không kiểm soát quyền truy cập.

### Làm bài tập TASK-16

Chạy `npm run api`, mở [Luyện tập](pages/practice.html?demo=student) bằng Live Server trên localhost. Khi chưa có ChemSession, demo cục bộ sử dụng sinh viên 3, lớp HH01.

- Tự luyện có 3 câu nhập số và lời giải, không gửi điểm. Nhập 0,10 cho bài NaCl đầu tiên. Máy tính dùng ChemPeriodicTable của TASK-10. Thử NaCl, 5,844 g và 250 mL để nhận 0,1 mol và 0,4 mol/L.
- Chọn chương để làm bài đã công bố cho lớp và còn hạn. Trang đọc chapters, assignments, questions và elements. Sau câu cuối, trang gửi POST attempts gồm studentId, assignmentId, answers, score (0–10), status graded và submittedAt. Làm lại tạo lượt mới. Đổi bài sẽ bỏ câu trả lời chưa lưu.
- Thử bỏ trống, nhập công thức sai hoặc thể tích 0. Tắt API để thử tải lỗi, bật lại và chọn Thử lại. Nếu lỗi lưu, chọn Thử lưu lại trước khi đổi bài.
- Phần lọc theo lớp và chấm điểm chạy trên trình duyệt cho bản mô phỏng. Khi triển khai thực tế, máy chủ cần xác thực, kiểm tra quyền, hạn và chấm điểm.

[Thẻ TASK-16](https://trello.com/c/ogaiZR6H) · [Mockup S06](design/mockups/sv1/task-04.svg)

### Thư viện phân tử TASK-13

Chạy npm run api, mở [thư viện](pages/molecule-library.html) bằng Live Server hoặc chọn Thư viện phân tử trên trang chủ. Trang dùng API molecules và elements, ChemLayout và [module TASK-09](docs/molecule-module.md). Năm bản ghi mẫu chưa có trường công khai nên được hiển thị. Bộ lọc phía trình duyệt không thay cho kiểm soát quyền ở máy chủ.

- Thử nước, nuoc, H2O hoặc H₂O. Chọn Thẳng để so sánh CO₂ và O₂. Xóa bộ lọc để xem đủ năm mẫu.
- Chọn 2D để xem sơ đồ liên kết, dùng Tab hoặc chạm vào nguyên tử. Mô hình 3D hỗ trợ kéo, phím mũi tên, phóng to và đặt lại. Sơ đồ phẳng minh họa liên kết, không dùng để đo góc.
- Thử từ khóa không khớp, tắt API rồi tải lại, bật lại và chọn Thử lại. Đăng nhập chờ TASK-26. Học bài do TASK-14 cung cấp.

[Thẻ TASK-13](https://trello.com/c/c18OXbKB) · [Mockup S03](design/mockups/sv1/task-04.svg)

### Học bài tương tác · TASK-14

Chạy npm run api và Live Server. Trên localhost, mở [khóa học mẫu](pages/courses.html?demo=student), đăng ký một khóa rồi chọn Vào học. Phiên sinh viên mẫu dùng ID 3. Đăng ký và tiến độ ghi vào db.json, nên dùng bản sao khi thử. Khi tích hợp TASK-26, cung cấp window.ChemSession.user và logout như TASK-12. JSON Server không thay thế kiểm soát quyền trên máy chủ.

- [Trang bài học](pages/lesson-view.html) chỉ hiển thị bài đã xuất bản của khóa đã đăng ký. Chọn chương và bài, xoay phân tử, tra nguyên tố và xem hai thí nghiệm ảo từng bước.
- Chọn Đánh dấu đã học và tải lại. Trang lưu completedAt trong lessonProgress theo studentId và lessonId. Chỉ tính bài đang xuất bản, mỗi bài một lần. Mở [bài liên kết trong nước và máy tính mol](pages/lesson-water.html) từ đầu trang để dùng học liệu TASK-10.
- [Trello TASK-14](https://trello.com/c/sP3vTUzU) · [Thiết kế S04](design/mockups/sv1/task-04.svg)

### Cân bằng phương trình TASK-15

Chạy `npm run api` và mở [trang S05](pages/equation-balancer.html?demo=student) bằng Live Server trên localhost. Khi chưa tích hợp ChemSession, tham số demo=student chỉ dùng trên máy cục bộ với sinh viên mẫu 3. JSON Server giả lập không kiểm soát quyền ở máy chủ.

- Chọn Fe + O₂ → Fe₂O₃ rồi bấm Cân bằng. Kiểm tra tỉ lệ 4 : 3 : 2 và số nguyên tử mỗi vế (4 Fe, 6 O). Thử sao chép và dùng lại từ lịch sử.
- Nhập tối đa 8 chất trung hòa mỗi vế, không kèm hệ số. Hỗ trợ ngoặc tròn, ngoặc vuông và chỉ số Unicode. Chưa hỗ trợ ion, hiđrat hoặc hệ có nhiều tỉ lệ độc lập. Công cụ kiểm tra bảo toàn nguyên tử, không dự đoán phản ứng có xảy ra hay không.
- Thử Xx, ngoặc sai hoặc thiếu nguyên tố ở một vế. Tắt API để kiểm tra lỗi lưu, bật lại rồi thử lại. GET và POST balancerHistory dùng studentId, left, right, result, createdAt. Trang hiển thị 5 kết quả mới nhất của sinh viên.

[Thẻ TASK-15](https://trello.com/c/w3YypBSL) · [Mockup S05](design/mockups/sv1/task-04.svg)
