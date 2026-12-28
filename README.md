# 🧪 ChemStudio – Hệ thống hỗ trợ giảng dạy và học tập môn Hóa học

Bài tập lớn **BTL-05 · CSE122 – Phát triển ứng dụng Web cơ bản** · Nhóm 03

ChemStudio giúp giảng viên dựng học liệu Hóa học trực quan (mô hình phân tử, mô phỏng phản ứng, cân bằng phương trình) và giúp sinh viên học dễ hiểu, sinh động. Sản phẩm là **website frontend nhiều trang, nhiều vai trò**, sử dụng **mock API (JSON Server)**.

> Cập nhật bảng kiểm kê sau khi toàn bộ 23/23 màn hình (bao gồm PR #36 – S10) đã được gộp vào nhánh `dev` (28/12/2026). Việc có tệp HTML chưa xác nhận mọi chức năng đã qua kiểm thử runtime đa trình duyệt.

## Mục lục

- [Thành viên & phân công](#thành-viên--phân-công)
- [Liên kết dự án](#liên-kết-dự-án)
- [Cấu trúc thư mục](#cấu-trúc-thư-mục)
- [Hướng dẫn chạy dự án (JSON Server)](#hướng-dẫn-chạy-dự-án-json-server)
- [Bảng kiểm kê màn hình (cập nhật)](#bảng-kiểm-kê-màn-hình-cập-nhật)
- [Kiểm tra video OBS (`SVx-yy-screen-name.mp4`)](#kiểm-tra-video-obs-svx-yy-screen-namemp4)
- [Tình trạng Pull Request](#tình-trạng-pull-request)
- [Quy tắc làm việc với Git](#quy-tắc-làm-việc-với-git)
- [Khai báo sử dụng AI](#khai-báo-sử-dụng-ai)

## Thành viên & phân công

| Mã | Thành viên | GitHub | Phụ trách chính | Trách nhiệm chéo |
|---|---|---|---|---|
| SV1 | Lã Anhduy | `la-anhduy` | Khách + Sinh viên (8 màn hình: S01–S08) | Giao diện dùng chung, responsive |
| SV2 | Đúc Phạm Minh | `pduc88368` | Giảng viên (4 màn hình: S09–S12) | JavaScript, dữ liệu, mock API; review PR |
| SV3 | Nguyễn Đức An | `nguyenducan2007bg-rgb` | Quản trị viên (S13–S15) + dùng chung & xác thực (S16–S23) | Nhất quán toàn dự án, kiểm thử, phát hành |

Tài liệu chi tiết: [docs/team-assignment.md](docs/team-assignment.md) · [docs/project-proposal.md](docs/project-proposal.md) · [docs/screen-list.md](docs/screen-list.md) · [docs/sitemap.md](docs/sitemap.md) · [docs/user-flows.md](docs/user-flows.md) · [docs/design-system.md](docs/design-system.md)

## Liên kết dự án

| Hạng mục | Liên kết | Trạng thái |
|---|---|---|
| GitHub Repository | https://github.com/pduc88368/se122-chemstudio--team03 | Hoạt động |
| Bảng công việc Trello | https://trello.com/b/ihLLrFIX | Hoạt động |
| Figma – Design System (TASK-03) | https://www.figma.com/design/DhQTm7bmYsMsuelvJCQWWL/ChemStudio?node-id=2-116 | Xem design/figma-link.txt |
| Figma – Khách & Sinh viên (TASK-04, SV1) | https://www.figma.com/design/VnnNO4kCYEaryOn7X02Eap/ChemStudio---TASK-04-Mockups--SV1--Kh%C3%A1ch---Sinh-vi%C3%AAn-?node-id=32-5 | Đã có link ([design/mockups/sv1/README.md](design/mockups/sv1/README.md)) |
| Giảng viên (TASK-05) | [Tệp Figma](design/mockups/sv2/ChemStudio-TASK-05.fig) · [Bản mẫu](design/mockups/sv2/prototype.html) | Chưa xác nhận link trực tuyến |
| Quản trị và dùng chung (TASK-06) | [Mockup HTML](design/mockups/sv3/README.md) | Chưa xác nhận link Figma |
| Video OBS | Chưa có danh sách liên kết trong bảng dưới | Cần bổ sung |

Tham khảo [danh mục thiết kế](design/figma-link.txt).

## Cấu trúc thư mục

```text
se122-chemstudio--team03/
├── README.md                 # Hướng dẫn chạy, bảng kiểm kê, link, kiểm tra video
├── package.json              # Script npm run api (json-server 0.17.4)
├── db.json                   # Dữ liệu mock API (JSON Server)
├── .github/
│   └── pull_request_template.md
├── docs/
│   ├── project-proposal.md   # Đề xuất dự án BTL-05
│   ├── team-assignment.md    # Phân công nhóm & task Trello
│   ├── screen-list.md        # Bảng kiểm kê chi tiết 23 màn hình
│   ├── sitemap.md            # Sơ đồ trang & ma trận phân quyền
│   ├── user-flows.md         # Luồng người dùng (Mermaid)
│   ├── design-system.md      # Hệ thống thiết kế dùng chung
│   └── ai-usage-report.md    # Báo cáo khai báo sử dụng AI (TASK-30)
├── design/
│   ├── figma-link.txt        # Tập hợp link Figma
│   └── mockups/
│       ├── sv1/              # Mockup Khách + Sinh viên (TASK-04)
│       ├── sv2/              # Mockup Giảng viên (PR #1 – TASK-05)
│       └── sv3/              # Mockup Admin + Dùng chung (TASK-06)
├── assets/
│   ├── data/                 # Dữ liệu tĩnh bổ sung (vd: home.json ở PR #6)
│   ├── icons/                # Biểu tượng
│   └── images/               # Hình ảnh
├── css/
│   ├── style.css             # CSS Variables & component dùng chung
│   └── responsive.css        # Responsive breakpoints
├── js/
│   ├── api.js                # Wrapper gọi mock API
│   ├── main.js               # Script khởi tạo chung
│   └── modules/              # Các module chức năng (phân tử, bảng tuần hoàn, ...)
├── pages/                    # Các trang HTML S02–S23
└── index.html                # Trang chủ S01 (PR #6 – TASK-11)
```

## Hướng dẫn chạy dự án (JSON Server)

### 1. Yêu cầu môi trường

- [Node.js](https://nodejs.org) phiên bản **18+** (đi kèm `npm`).
- [VS Code](https://code.visualstudio.com) kèm extension **Live Server** (hoặc bất kỳ HTTP server tĩnh nào, ví dụ `npx serve`).
- Trình duyệt hiện đại (Chrome / Edge / Firefox).

### 2. Cài đặt & khởi chạy Mock API

Mở terminal tại thư mục gốc của repository:

```bash
# 1. Cài đặt json-server (chỉ cần chạy lần đầu)
npm install

# 2. Khởi chạy mock API tại http://localhost:3000
npm run api
```

Script `api` trong `package.json` chạy lệnh:

```json
"api": "json-server --watch db.json --port 3000"
```

> Lưu ý: Repo khóa phiên bản `"json-server": "0.17.4"` để tương thích đầy đủ các cú pháp lọc/quan hệ cũ. Các thao tác `POST`, `PUT`, `PATCH`, `DELETE` sẽ ghi trực tiếp vào tệp `db.json`.

### 3. Kiểm tra nhanh API

Khi `npm run api` đang chạy, mở trình duyệt hoặc chạy `curl` để kiểm tra:

```bash
curl http://localhost:3000/lessons
curl http://localhost:3000/courses
curl http://localhost:3000/molecules
```

### 4. Mở giao diện Frontend

1. Giữ terminal chạy `npm run api` hoạt động song song.
2. Mở thư mục dự án trong VS Code → chuột phải vào `index.html` (hoặc trang trong `pages/`) → chọn **Open with Live Server**.
3. **Không mở trực tiếp bằng `file://`**, vì trình duyệt sẽ chặn các yêu cầu `fetch()` tới `db.json` / tệp JSON tĩnh (`assets/data/home.json`).

### 5. Trạng thái dữ liệu `db.json` & `js/api.js`

Dữ liệu mẫu trong [db.json](db.json) gồm 15 nhóm. Xem [API dùng chung](#api-dùng-chung-task-07) để gọi API và xử lý lỗi.

**Tài khoản thử cục bộ**

| Email | Vai trò | Mật khẩu mẫu |
|---|---|---|
| `demo1@example.test` | Admin | `Demo123!` |
| `demo2@example.test` | Giảng viên | `Demo123!` |
| `demo3@example.test` | Sinh viên | `Demo123!` |

> Chỉ dùng các tài khoản này cho dữ liệu giả lập cục bộ; JSON Server không có cơ chế xác thực/phân quyền phía server.

### 6. Xử lý sự cố thường gặp

| Lỗi | Cách khắc phục |
|---|---|
| `Port 3000 is already in use` | Tắt tiến trình cũ đang dùng cổng 3000, hoặc chạy `npx json-server --watch db.json --port 3001` và đặt `window.CHEM_API_URL = "http://localhost:3001"` trước khi nạp `js/api.js`. |
| `json-server` không được nhận diện | Chạy lại `npm install` tại thư mục gốc (nơi có `package.json`). |
| Không tải được JSON / lỗi CORS | Đảm bảo mở trang qua Live Server (`http://127.0.0.1:5500`), không mở bằng `file://`. |
| Đã ghi nhầm dữ liệu | Dừng API, sao lưu `db.json` và so sánh bằng `git diff -- db.json` trước khi sửa. |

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

## Bảng kiểm kê màn hình (cập nhật)

Tổng cộng **23 màn hình** (SV1: 8 · SV2: 4 · SV3: 11). Chi tiết thành phần, trạng thái bắt buộc và liên kết dữ liệu xem tại [docs/screen-list.md](docs/screen-list.md).

| Mã | Vai trò | Màn hình | Tệp HTML | CRUD | Phụ trách | Trello | Trên `dev` (28/12/2026) |
|---|---|---|---|---|---|---|---|
| S01 | Khách | Trang chủ | `index.html` | R | SV1 | [TASK-11](https://trello.com/c/t8kLKzA9) | [Có tệp](index.html) |
| S02 | Khách | Danh sách khóa học | `pages/courses.html` | R/C | SV1 | [TASK-12](https://trello.com/c/1yiNMQvf) | [Có tệp](pages/courses.html) |
| S03 | Khách | Thư viện phân tử | `pages/molecule-library.html` | R | SV1 | [TASK-13](https://trello.com/c/c18OXbKB) | [Có tệp](pages/molecule-library.html) |
| S04 | Sinh viên | Học bài tương tác | `pages/lesson-view.html` | R/C/U | SV1 | [TASK-14](https://trello.com/c/sP3vTUzU) | [Có tệp](pages/lesson-view.html) |
| S05 | Sinh viên | Cân bằng phương trình | `pages/equation-balancer.html` | R/C/U | SV1 | [TASK-15](https://trello.com/c/w3YypBSL) | [Có tệp](pages/equation-balancer.html) |
| S06 | Sinh viên | Làm bài tập | `pages/practice.html` | R/C | SV1 | [TASK-16](https://trello.com/c/ogaiZR6H) | [Có tệp](pages/practice.html) |
| S07 | Sinh viên | Làm đề kiểm tra | `pages/exam-taking.html` | R/C | SV1 | [TASK-17](https://trello.com/c/VXYOdJSP) | [Có tệp](pages/exam-taking.html) |
| S08 | Sinh viên | Bảng điểm & tiến độ | `pages/my-progress.html` | R | SV1 | [TASK-18](https://trello.com/c/jfXc4UTs) | [Có tệp](pages/my-progress.html) |
| S09 | Giảng viên | Soạn bài giảng | `pages/lesson-editor.html` | C/R/U/D | SV2 | TASK-19 | [Có tệp](pages/lesson-editor.html) |
| S10 | Giảng viên | Thiết kế phân tử | `pages/molecule-editor.html` | C/R/U/D | SV2 | TASK-20 | [Có tệp](pages/molecule-editor.html) (PR #36) |
| S11 | Giảng viên | Quản lý bài & chấm | `pages/assignment-manager.html` | C/R/U | SV2 | TASK-21 | [Có tệp](pages/assignment-manager.html) |
| S12 | Giảng viên | Thống kê lớp học | `pages/class-stats.html` | R | SV2 | TASK-22 | [Có tệp](pages/class-stats.html) |
| S13 | Quản trị viên | Quản lý tài khoản | `pages/admin-users.html` | C/R/U/D | SV3 | [TASK-23](https://trello.com/c/7GSF13h1) | [Có tệp](pages/admin-users.html) (PR #29) |
| S14 | Quản trị viên | Quản lý chương | `pages/admin-topics.html` | C/R/U/D | SV3 | [TASK-24](https://trello.com/c/BebJLvnW) | [Có tệp](pages/admin-topics.html) (PR #30) |
| S15 | Quản trị viên | Bảng điều khiển admin | `pages/admin-dashboard.html` | R/U | SV3 | [TASK-25](https://trello.com/c/c4sSFqZv) | [Có tệp](pages/admin-dashboard.html) (PR #32) |
| S16 | Dùng chung | Đăng nhập | `pages/login.html` | R | SV3 | [TASK-26](https://trello.com/c/cadTpCs8) | [Có tệp](pages/login.html) (PR #33) |
| S17 | Dùng chung | Đăng ký | `pages/register.html` | C | SV3 | [TASK-26](https://trello.com/c/cadTpCs8) | [Có tệp](pages/register.html) (PR #33) |
| S18 | Dùng chung | Quên mật khẩu | `pages/forgot-password.html` | C | SV3 | [TASK-26](https://trello.com/c/cadTpCs8) | [Có tệp](pages/forgot-password.html) (PR #33) |
| S19 | Dùng chung | 403 Không có quyền | `pages/403.html` | – | SV3 | [TASK-26](https://trello.com/c/cadTpCs8) | [Có tệp](pages/403.html) (PR #33) |
| S20 | Dùng chung | Hồ sơ cá nhân | `pages/profile.html` | R/U | SV3 | [TASK-27](https://trello.com/c/5DpfKpNj) | [Có tệp](pages/profile.html) (PR #34) |
| S21 | Dùng chung | Cài đặt | `pages/settings.html` | R/U | SV3 | [TASK-27](https://trello.com/c/5DpfKpNj) | [Có tệp](pages/settings.html) (PR #34) |
| S22 | Dùng chung | Thông báo | `pages/notifications.html` | R/U | SV3 | [TASK-27](https://trello.com/c/5DpfKpNj) | [Có tệp](pages/notifications.html) (PR #34) |
| S23 | Dùng chung | 404 Không tìm thấy trang | `pages/404.html` | – | SV3 | [TASK-27](https://trello.com/c/5DpfKpNj) | [Có tệp](pages/404.html) (PR #34) |

Xem [hướng dẫn soạn bài](docs/lesson-editor.md), [quản lý bài](docs/assignment-manager.md), [thống kê](docs/class-stats.md), [sinh câu hỏi](docs/ai-question-gen.md) và [báo cáo kiểm thử v1](docs/qa-report-v1.md).

### Nhóm màn hình Quản trị viên & Dùng chung (SV3 · TASK-23 → TASK-27)

Chạy `npm run api` và mở từng trang bằng Live Server trên localhost. Tất cả trang dùng `ChemLayout`, `window.api`, biến màu TASK-03 và hỗ trợ **chế độ sáng / tối** (`data-theme="dark"` lưu `localStorage`).

- **TASK-23 · Quản lý tài khoản ([`pages/admin-users.html`](pages/admin-users.html)):** kèm `css/admin-users.css`, `js/modules/admin-users.js`. Thử tìm kiếm tiếng Việt không dấu, lọc vai trò/trạng thái, thêm/sửa tài khoản (`POST`/`PATCH /users`), gán vai trò, duyệt / từ chối / vô hiệu hóa / kích hoạt lại qua hộp thoại xác nhận `<dialog>`, bảo vệ admin cuối cùng và xóa vĩnh viễn chỉ cho tài khoản `disabled`/`rejected`. ([PR #29](https://github.com/pduc88368/se122-chemstudio--team03/pull/29) · [Trello](https://trello.com/c/7GSF13h1))
- **TASK-24 · Quản lý chương ([`pages/admin-topics.html`](pages/admin-topics.html)):** kèm `css/admin-topics.css`, `js/modules/admin-topics.js`. Thử lọc theo khóa học/trạng thái, thêm/sửa chương (`POST`/`PATCH /chapters`), hủy/lưu trữ/khôi phục có xác nhận, kéo thả hoặc bấm `↑ / ↓` để sắp xếp thứ tự chương và bài giảng trong từng chương (`PATCH /lessons/:id`). ([PR #30](https://github.com/pduc88368/se122-chemstudio--team03/pull/30) · [Trello](https://trello.com/c/BebJLvnW))
- **TASK-25 · Bảng điều khiển quản trị ([`pages/admin-dashboard.html`](pages/admin-dashboard.html)):** kèm `css/admin-dashboard.css`, `js/modules/admin-dashboard.js`. Xem 4 thẻ KPI, thanh tỷ lệ người dùng theo vai trò, biểu đồ cột SVG (**Bài nộp** / **Học liệu**), 5 lượt làm bài gần đây và chỉnh cấu hình hệ thống (`PUT /settings`) có validation và khôi phục đã lưu. ([PR #32](https://github.com/pduc88368/se122-chemstudio--team03/pull/32) · [Trello](https://trello.com/c/c4sSFqZv))
- **TASK-26 · Xác thực & phân quyền ([`pages/login.html`](pages/login.html), [`register.html`](pages/register.html), [`forgot-password.html`](pages/forgot-password.html), [`403.html`](pages/403.html)):** kèm `css/auth.css`, `js/modules/auth.js` (`window.ChemAuth`). Dùng 5 chip tài khoản mẫu (`Demo123!`) để thử đăng nhập theo vai trò / chờ duyệt / bị khóa; lưu phiên vào `localStorage` (`chemstudio-session`); đăng ký kiểm tra email trùng & tạo tài khoản chờ duyệt; quên mật khẩu gửi thông báo cho Admin; chặn sai vai trò chuyển tới `403.html`. ([PR #33](https://github.com/pduc88368/se122-chemstudio--team03/pull/33) · [Trello](https://trello.com/c/cadTpCs8))
- **TASK-27 · Màn hình dùng chung ([`pages/profile.html`](pages/profile.html), [`settings.html`](pages/settings.html), [`notifications.html`](pages/notifications.html), [`404.html`](pages/404.html)):** kèm `css/shared-pages.css`, `js/modules/shared-pages.js`. Xem/sửa hồ sơ cá nhân (`PATCH /users/:id`), đổi mật khẩu, công tắc Dark Mode & tùy chọn thông báo, lọc & đánh dấu đã đọc thông báo (`PATCH /notifications/:id`), trang lỗi 404 kèm minh họa phân tử H₂O SVG. Khi chưa đăng nhập, trang tự dùng tài khoản mẫu `#3` để xem thử. ([PR #34](https://github.com/pduc88368/se122-chemstudio--team03/pull/34) · [Trello](https://trello.com/c/5DpfKpNj))

## Kiểm tra video OBS (`SVx-yy-screen-name.mp4`)

Quy tắc đặt tên bắt buộc: **`SVx-yy-screen-name.mp4`**, trong đó:

- `SVx`: mã sinh viên phụ trách (`SV1`, `SV2`, `SV3`).
- `yy`: số thứ tự màn hình 2 chữ số (`01` → `23`, khớp `S01` → `S23`).
- `screen-name`: tên tệp màn hình viết thường, nối bằng dấu gạch ngang (`kebab-case`).

Trên `dev` tại `e2afd0c` chưa có tệp MP4 nào trong 23 video cần nộp. Chưa kiểm tra kho video bên ngoài.

| Mã | Phụ trách | Tên tệp chuẩn | Trello | Có trên dev tại e2afd0c? | Link video |
|---|---|---|---|---|---|
| S01 | SV1 | `SV1-01-index.mp4` | TASK-11 | ❌ Chưa | _cập nhật_ |
| S02 | SV1 | `SV1-02-courses.mp4` | TASK-12 | ❌ Chưa | _cập nhật_ |
| S03 | SV1 | `SV1-03-molecule-library.mp4` | TASK-13 | ❌ Chưa | _cập nhật_ |
| S04 | SV1 | `SV1-04-lesson-view.mp4` | TASK-14 | ❌ Chưa | _cập nhật_ |
| S05 | SV1 | `SV1-05-equation-balancer.mp4` | TASK-15 | ❌ Chưa | _cập nhật_ |
| S06 | SV1 | `SV1-06-practice.mp4` | TASK-16 | ❌ Chưa | _cập nhật_ |
| S07 | SV1 | `SV1-07-exam-taking.mp4` | TASK-17 | ❌ Chưa | _cập nhật_ |
| S08 | SV1 | `SV1-08-my-progress.mp4` | TASK-18 | ❌ Chưa | _cập nhật_ |
| S09 | SV2 | `SV2-09-lesson-editor.mp4` | TASK-19 | ❌ Chưa | _cập nhật_ |
| S10 | SV2 | `SV2-10-molecule-editor.mp4` | TASK-20 | ❌ Chưa | _cập nhật_ |
| S11 | SV2 | `SV2-11-assignment-manager.mp4` | TASK-21 | ❌ Chưa | _cập nhật_ |
| S12 | SV2 | `SV2-12-class-stats.mp4` | TASK-22 | ❌ Chưa | _cập nhật_ |
| S13 | SV3 | `SV3-13-admin-users.mp4` | TASK-23 | ❌ Chưa | _cập nhật_ |
| S14 | SV3 | `SV3-14-admin-topics.mp4` | TASK-24 | ❌ Chưa | _cập nhật_ |
| S15 | SV3 | `SV3-15-admin-dashboard.mp4` | TASK-25 | ❌ Chưa | _cập nhật_ |
| S16 | SV3 | `SV3-16-login.mp4` | TASK-26 | ❌ Chưa | _cập nhật_ |
| S17 | SV3 | `SV3-17-register.mp4` | TASK-26 | ❌ Chưa | _cập nhật_ |
| S18 | SV3 | `SV3-18-forgot-password.mp4` | TASK-26 | ❌ Chưa | _cập nhật_ |
| S19 | SV3 | `SV3-19-403.mp4` | TASK-26 | ❌ Chưa | _cập nhật_ |
| S20 | SV3 | `SV3-20-profile.mp4` | TASK-27 | ❌ Chưa | _cập nhật_ |
| S21 | SV3 | `SV3-21-settings.mp4` | TASK-27 | ❌ Chưa | _cập nhật_ |
| S22 | SV3 | `SV3-22-notifications.mp4` | TASK-27 | ❌ Chưa | _cập nhật_ |
| S23 | SV3 | `SV3-23-404.mp4` | TASK-27 | ❌ Chưa | _cập nhật_ |

**Tổng hợp tiến độ video OBS:** SV1: `0/8` · SV2: `0/4` · SV3: `0/11` · **Cả nhóm: `0/23`**.

> Mẹo nộp video: Nếu dung lượng video lớn, không nên commit trực tiếp tệp `.mp4` nặng vào Git; hãy tải lên Google Drive / YouTube (quyền xem công khai/bất kỳ ai có link) giữ đúng tên tệp `SVx-yy-screen-name.mp4` và dán liên kết vào bảng trên.

## Tình trạng Pull Request

Theo dõi [PR đang mở](https://github.com/pduc88368/se122-chemstudio--team03/pulls) và [lịch sử tích hợp vào dev](https://github.com/pduc88368/se122-chemstudio--team03/commits/dev/). PR #20 đã vào nhánh soạn bài sau khi #19 được gộp. [PR #36](https://github.com/pduc88368/se122-chemstudio--team03/pull/36) đưa S10 vào `dev`.

## Quy tắc làm việc với Git

### Nhánh

| Nhánh | Mục đích |
|---|---|
| `main` | Bản ổn định để nộp / phát hành. **Không commit trực tiếp.** |
| `dev` | Nơi gộp code của cả nhóm để chạy thử. **Không commit trực tiếp.** |
| `feature/<tên>` | Mỗi task một nhánh, tạo từ `dev`. Tên nhánh lấy theo ô "Nhánh" trên thẻ Trello. Ví dụ: `feature/lesson-editor` |

Các tiền tố nhánh khác: `fix/` (sửa lỗi), `docs/` (tài liệu), `design/` (mockup), `chore/` (cấu hình), `release/` (phát hành).

### Quy trình cho mỗi task

```text
task → branch → code → commit → push → PR → review → merge dev → test → merge main
```

1. **Task:** nhận thẻ trên Trello, kéo sang **ĐANG LÀM**.
2. **Branch:** tạo nhánh từ `dev` mới nhất:
   ```bash
   git checkout dev
   git pull
   git checkout -b docs/final
   ```
3. **Commit:** commit từng phần nhỏ, có ý nghĩa (xem quy tắc bên dưới).
4. **Push + PR:**
   ```bash
   git push -u origin docs/final
   ```
   Mở Pull Request **vào `dev`** trên GitHub, điền mẫu PR, dán link PR vào thẻ Trello và kéo thẻ sang **CHỜ DUYỆT**.
5. **Review:** SV2 review PR của SV1 và SV3; SV3 review PR của SV2. Người review chạy thử trước khi duyệt.
6. **Merge dev:** duyệt xong thì merge vào `dev`, xóa nhánh feature, kéo thẻ sang **HOÀN THÀNH**.
7. **Merge main:** khi `dev` đã đủ chức năng và qua kiểm thử (TASK-29), mở PR `dev → main`.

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

Mỗi thành viên khai báo đầy đủ công cụ, prompt chính, phần AI sinh, phần tự chỉnh sửa, cách kiểm chứng và điều học được tại [docs/ai-usage-report.md](docs/ai-usage-report.md).
