# Báo cáo sử dụng AI (AI Usage Disclosure)

> **Task:** TASK-30 · **Nhánh:** `docs/final` · **Phụ trách:** Cả nhóm
> **Yêu cầu:** Mỗi sinh viên khai báo đầy đủ **Công cụ**, **Prompt chính**, **Phần AI sinh**, **Phần tự sửa**, **Cách kiểm chứng**, **Điều học được** (và **Lỗi gặp phải** nếu có) cho từng lần sử dụng AI đáng kể.

Các dòng có đánh dấu **`[SV tự bổ sung]`** là phần cá nhân mà công cụ AI không thể tự suy diễn từ lịch sử Git — mỗi thành viên vui lòng tự điền trung thực trước khi gộp `docs/final` → `dev` → `main`.

---

## 1. Bảng tổng hợp khai báo sử dụng AI

| Thành viên | Task | Nguồn / Nhánh | Công cụ | Prompt chính | Phần AI sinh | Phần tự chỉnh sửa | Lỗi gặp phải | Cách kiểm chứng | Điều học được |
|---|---|---|---|---|---|---|---|---|---|
| Cả nhóm | TASK-01 | `dev` | Claude Code | Khởi tạo repo, cấu trúc thư mục, README quy tắc Git | Cấu trúc thư mục, README, mẫu PR, các file docs khởi tạo | `[SV tự bổ sung]` | `[SV tự bổ sung]` | `[SV tự bổ sung]` | `[SV tự bổ sung]` |
| Cả nhóm | TASK-02 | `dev` | Claude Code | Lập bảng kiểm kê màn hình, sơ đồ trang, luồng người dùng từ đề bài | `screen-list.md`, `sitemap.md`, `user-flows.md` (sơ đồ Mermaid) | `[SV tự bổ sung]` | `[SV tự bổ sung]` | `[SV tự bổ sung]` | `[SV tự bổ sung]` |
| SV1 – Lã Anhduy | TASK-04 | `design/sv1-mockups` (PR #5) | `[SV tự bổ sung]` | `[SV tự bổ sung]` | `[SV tự bổ sung]` | `[SV tự bổ sung]` | `[SV tự bổ sung]` | `[SV tự bổ sung]` | `[SV tự bổ sung]` |
| SV1 – Lã Anhduy | TASK-11 | `feature/index` (PR #6) | ChatGPT Codex | Làm tiếp task sau TASK-04 theo Trello | HTML, CSS, JS, JSON, kiểm thử và tài liệu trang chủ (`index.html`, `assets/data/home.json`) | Chưa ghi nhận — `[SV1 tự bổ sung]` | Chưa có dữ liệu khóa học và trang đăng ký trên `dev` | Edge 320–1440 px, lọc không dấu, câu hỏi, biểu mẫu, lỗi và tải lại | `[SV1 tự bổ sung]` |
| SV2 – Đúc Phạm Minh | TASK-02 (bổ sung) | `docs/task-02-screen-flows` (PR #2) | OpenAI Codex | Bổ sung các điểm thiếu của Task 2 | Quyền xem trước trong S09, điều hướng, trạng thái lỗi S11, `enrollments` và `lessonProgress` | `[SV2 tự bổ sung]` | `[SV2 tự bổ sung]` | Đối chiếu bảng màn hình, sơ đồ trang, luồng người dùng và `db.json` | `[SV2 tự bổ sung]` |
| SV2 – Đúc Phạm Minh | TASK-03 (bổ sung) | `design/task-03-completion` (PR #8) | OpenAI Codex | Hoàn thiện TASK-03, bổ sung bảng màu nguyên tố và thư viện Figma | Màu H/O/C/N, màu lỗi nền tối, bảng SVG, tệp `.fig` dự phòng và tài liệu | `[SV2 tự bổ sung]` | Chưa thử nhập tệp dự phòng vào Figma; bản trực tuyến dùng Inter, CSS dùng Arial | Đối chiếu 4 mã màu với Figma, xem sáng/tối, kiểm tra 52 lớp chữ bằng OpenPencil | `[SV2 tự bổ sung]` |
| SV2 – Đúc Phạm Minh | TASK-05 | `design/sv2-mockups` (PR #1) | OpenAI Codex | Dựng 4 mockup giảng viên và đưa lên GitHub | Bố cục S09–S12 (desktop & mobile), dữ liệu mẫu, tệp `.fig`, ảnh PNG và `prototype.html` | `[SV2 tự bổ sung]` | Không đọc được checklist Trello riêng; chưa mở kiểm tra trực tiếp trong Figma | Đối chiếu bảng màn hình và luồng L3, L4; xem ảnh PNG xuất ở 1440×900 và 375×812 | `[SV2 tự bổ sung]` |
| SV2 – Đúc Phạm Minh | TASK-07 | `feature/mock-api` (PR #7) | Codex | Làm task tiếp theo theo thẻ Trello | Dữ liệu mẫu 63 bản ghi (`db.json`), `js/api.js` và hướng dẫn tích hợp trong README | `[SV2 tự bổ sung]` | Chưa kiểm tra tích hợp trực tiếp trên trình duyệt | Chạy JSON Server với bản sao trong bộ nhớ; kiểm tra số lượng, liên kết, lọc, CRUD, lỗi 404, hủy và tải đồng thời | `[SV2 tự bổ sung]` |
| SV2 – Đúc Phạm Minh | TASK-08 | `feature/layout-nav` (PR #9) | OpenAI Codex | Làm và đồng bộ TASK-08 | Khung header/sidebar/footer/breadcrumb, CSS responsive, `pages/layout-demo.html` và hướng dẫn tích hợp | `[SV2 tự bổ sung]` | Chuyển vai trò mới ở mức mô phỏng (xác thực thuộc TASK-26) | Chạy thử trên Chrome ở 320, 375, 768 và 1440 px với 4 vai trò; kiểm tra 23 tuyến điều hướng | `[SV2 tự bổ sung]` |
| SV2 – Đúc Phạm Minh | TASK-09 | `dev` | Claude Code | Làm module vẽ mô hình phân tử theo dữ liệu molecules của TASK-07, mockup S10 và design system TASK-03 | js/modules/molecule.js, css/molecule.css, pages/molecule-demo.html, docs/molecule-module.md | | Thứ tự nguyên tố trong thông báo hóa trị chưa theo công thức; vẽ lại vào cùng khung làm gắn trùng sự kiện nút phóng to | Kiểm thử góc liên kết, hóa trị, công thức bằng Node; chạy thử trang demo với json-server và ChemLayout | |
| SV2 – Đúc Phạm Minh | TASK-10 | `dev` | Claude Code | Làm module bảng tuần hoàn 118 nguyên tố, tìm kiếm, lọc nhóm, tính khối lượng mol, dùng dữ liệu elements của TASK-07 | assets/data/elements.js, js/modules/periodic-table.js, css/periodic-table.css, pages/periodic-table-demo.html, docs/periodic-table-module.md | | Ô quá rộng làm bảng tràn khung chi tiết; chọn nguyên tố làm cuộn cả trang | Kiểm thử dữ liệu, công thức, khối lượng mol bằng Node; chạy thử với json-server trên Chrome ở 375, 1000, 1536 px và chế độ tối | |
| SV3 – Nguyễn Đức An | TASK-03 | `design/design-system` (PR #3 – merged) | `[SV3 tự xác nhận]` | Thiết lập Design System dùng chung (`css/style.css`, `docs/design-system.md`) | Biến CSS màu/font/spacing/radius, component `.btn`/`.card`/`.form-control`/`.badge`/`.table`/`.toast`, trạng thái Loading/Empty/Error và Light/Dark mode | `[SV3 tự bổ sung]` | Ban đầu thiếu biến màu nguyên tố H/O/C/N và màu lỗi nền tối (đã bổ sung ở PR #8) | Đối chiếu `css/style.css`, `docs/design-system.md` và thư viện Figma (`node-id=2-116`) | `[SV3 tự bổ sung]` |
| SV3 – Nguyễn Đức An | TASK-06 (bản đầu) | `design/sv3-mockups` (PR #10 – merged) | `[SV3 tự xác nhận]` | Tạo khung wireframe/mockup cho 11 màn hình Admin & dùng chung | Khởi tạo cấu trúc `design/mockups/sv3/` và `README.md` | `[SV3 tự bổ sung]` | 12 tệp HTML/CSS bị đẩy nhầm dưới dạng rỗng `1 byte` (đã thay thế hoàn toàn ở PR #28) | Rà soát kích thước tệp qua GitHub API, phát hiện 12 tệp 1-byte | Cần kiểm tra `git diff` / kích thước tệp trước khi merge PR |
| SV3 – Nguyễn Đức An | TASK-06 (hoàn thiện) | `design/sv3-mockups-fix` (PR #28 – merged) | Antigravity (Gemini) | "Hoàn thiện TASK-06" (thay thế 12 tệp 1-byte bằng wireframe + mockup thực tế) | 11 trang HTML wireframe/mockup, `mockups.css`, `mockups.js`, cập nhật `README.md` (14 tệp, hỗ trợ Mockup/Wireframe, Desktop/Mobile 375px, Light/Dark, State panel) | `[SV3 tự bổ sung]` | Trình duyệt/máy cục bộ chưa chạy kiểm thử `json-server`; cần bổ sung file SVG/Figma riêng (đã làm tiếp ở PR #38) | Kiểm tra tĩnh 0 liên kết hỏng, cân bằng thẻ `div`, đủ `viewport`/CSS/JS; đối chiếu khớp 14/14 byte trên GitHub | Tách rõ Design System dùng chung và chế độ Wireframe/Mockup giúp review nhanh |
| SV3 – Nguyễn Đức An | TASK-06 / Figma-Canva | `design/sv3-figma-board` (PR #38 – merged) | Antigravity (Gemini) | "Làm nốt phần Bản mô phỏng Figma/Canva task 23, 24, 25, 26, 27 và tích vào" | `design/mockups/sv3/task-06.svg` (`2400×1930`, 48 KB), cập nhật `design/mockups/sv3/README.md` và `design/figma-link.txt` | `[SV3 tự bổ sung]` | Giới hạn độ dài lệnh PowerShell khi sinh SVG trực tiếp (chuyển sang script `.ps1` và sửa thuộc tính `cy`) | Kiểm tra chuẩn XML (`XmlDocument.Load`, `root=svg`), đối chiếu khớp 3/3 byte trên GitHub | Dùng mã màu hex trực tiếp trong SVG giúp nhập Figma/Canva không mất màu |
| SV3 – Nguyễn Đức An | TASK-23 | `feature/admin-users` (PR #29 – merged) | Antigravity (Gemini) | "Làm task 23 và tích vào những phần đã làm trên trello" | `pages/admin-users.html`, `css/admin-users.css`, `js/modules/admin-users.js` (CRUD, KPI, tìm không dấu, lọc, duyệt/từ chối/vô hiệu hóa, modal `<dialog>` xác nhận, bảo vệ admin cuối) | Sửa lỗi nút `✕` đóng hộp xác nhận chưa hoàn tác `<select>` vai trò trước khi đẩy | Chưa có `node`/`npm` cục bộ để chạy trực tiếp `json-server` | Kiểm tra tĩnh 41 ID khớp HTML, `456/456` ngoặc tròn, `159/159` ngoặc nhọn, `78/78` CSS, khớp byte trên GitHub | Cần hoàn tác trạng thái `<select>` ở mọi nhánh đóng modal (`cancel`, backdrop, nút `✕`) |
| SV3 – Nguyễn Đức An | TASK-24 | `feature/admin-topics` (PR #30 – merged) | Antigravity (Gemini) | "Hoàn thiện task 24 và tích trên trello" | `pages/admin-topics.html`, `css/admin-topics.css`, `js/modules/admin-topics.js` (CRUD chương, lưu trữ/khôi phục, kéo thả + `↑/↓` sắp xếp chương & bài giảng, rollback khi lỗi API) | `[SV3 tự bổ sung]` | Chưa chạy runtime với `json-server` cục bộ | Kiểm tra tĩnh 34 ID khớp HTML, `654/654` ngoặc tròn, `176/176` ngoặc nhọn, `97/97` CSS, khớp byte trên GitHub | Khóa kéo thả chương khi đang lọc giúp không làm lệch thứ tự `order` |
| SV3 – Nguyễn Đức An | TASK-25 | `feature/admin-dashboard` (PR #32 – merged) | Antigravity (Gemini) | "Hoàn thiện task 25 và tích vào phần đã làm" | `pages/admin-dashboard.html`, `css/admin-dashboard.css`, `js/modules/admin-dashboard.js` (4 KPI, biểu đồ thanh vai trò, biểu đồ cột SVG 2 chế độ, 5 lượt làm gần đây, `PUT /settings`) | `[SV3 tự bổ sung]` | Chưa chạy runtime với `json-server` cục bộ | Kiểm tra tĩnh 33 ID khớp HTML, `396/396` ngoặc tròn, `122/122` ngoặc nhọn, `84/84` CSS, khớp byte trên GitHub | Vẽ biểu đồ bằng SVG thuần nhẹ, tự thích ứng Dark Mode qua biến CSS |
| SV3 – Nguyễn Đức An | TASK-26 | `feature/auth` (PR #33 – merged) | Antigravity (Gemini) | "Hoàn thiện task 26 và tích chỗ đã hoàn thành" | `pages/login.html`, `register.html`, `forgot-password.html`, `403.html`, `css/auth.css`, `js/modules/auth.js` (`window.ChemAuth`, lưu phiên `localStorage`, ma trận phân quyền) | `[SV3 tự bổ sung]` | Chưa có backend xác thực thật (chỉ mô phỏng trên `db.json` cục bộ) | Kiểm tra tĩnh 0 ID thiếu trên 4 trang, `344/344` ngoặc tròn, `117/117` ngoặc nhọn, `62/62` CSS, khớp 6/6 byte trên GitHub | Không lưu mật khẩu trong `localStorage`, chỉ lưu thông tin phiên và hạn `expiresAt` |
| SV3 – Nguyễn Đức An | TASK-27 | `feature/shared-pages` (PR #34 – merged) | Antigravity (Gemini) | "Hoàn thiện task 27 và tích chỗ đã hoàn thành" | `pages/profile.html`, `settings.html`, `notifications.html`, `404.html`, `css/shared-pages.css`, `js/modules/shared-pages.js` (hồ sơ, đổi mật khẩu, Dark Mode, thông báo, 404 SVG H₂O) | `[SV3 tự bổ sung]` | Chưa chạy runtime với `json-server` cục bộ | Kiểm tra tĩnh 0 ID thiếu trên 4 trang, `449/449` ngoặc tròn, `137/137` ngoặc nhọn, `87/87` CSS, khớp 6/6 byte trên GitHub | Có fallback tài khoản mẫu `#3` giúp xem thử giao diện ngay cả khi chưa đăng nhập |
| SV3 – Nguyễn Đức An | TASK-29 | `release/v1` (PR #35 – merged) & PR #39 (`dev → main`) | Antigravity (Gemini) | "Hoàn thành task 29" (rà soát kiểm thử, báo cáo lỗi, merge `dev → main`) | `docs/qa-report-v1.md` (BUG-01..08, ma trận trình duyệt/thiết bị, checklist phát hành), merge sạch PR `#37`, `#38` → `dev` và PR `#39` `dev → main` | `[SV3 tự bổ sung]` | Tài khoản Collaborator không vào được `/settings/pages` (HTTP 404) — cần chủ repo `pduc88368` bật GitHub Pages; `js/api.js` trỏ `localhost:3000` trên HTTPS Pages | Kiểm tra tĩnh 13 trang HTML trên `dev`, phát hiện sớm BUG-01 (`molecule-editor.html` lệch nhánh) & BUG-02 (`login.html`), xác minh `main` có 28 tệp HTML và `0` PR mở | Phải kiểm tra liên kết chéo và nhánh đích của PR trước khi phát hành |
| Cả nhóm (do SV3 yêu cầu) | TASK-30 | `docs/final` (PR #11 – merged) & `docs/update-sv3-inventory` (PR #37 – merged) | Antigravity (Gemini) | "Làm TASK-30" & "Làm phần README / bảng kiểm kê cập nhật task 23, 24, 25, 26, 27" | Cập nhật `README.md`, `docs/screen-list.md`, `docs/ai-usage-report.md`, kiểm kê 0/23 video OBS chuẩn `SVx-yy-screen-name.mp4` | Đối chiếu sửa thiếu từ `chạy` trong `README.md` và khôi phục cột `Nguồn / Nhánh` ở `docs/ai-usage-report.md` trước khi merge | Máy cục bộ chưa có `git`, `gh`, `node`, `npm`; repo chưa có video OBS | Gọi GitHub API rà soát toàn bộ nhánh, PR, kích thước tệp, đối chiếu `exactMatch=True` | Luôn kiểm tra lại diff và UTF-8 sau khi đẩy tệp qua trình duyệt web |

---

## 2. Khai báo cá nhân theo từng thành viên

### SV1 – Lã Anhduy (`la-anhduy`)

- **Công cụ đã dùng:** ChatGPT Codex (ghi nhận tại PR #6 – TASK-11); `[SV1 tự bổ sung nếu có công cụ khác cho TASK-04, TASK-12..18]`.
- **Prompt chính:**
  - TASK-11: *"Làm tiếp task sau TASK-04 theo Trello"*
  - TASK-04 / các task khác: `[SV1 tự bổ sung]`
- **Phần AI sinh:** HTML, CSS, JS, JSON (`assets/data/home.json`), tài liệu và kiểm thử cho trang chủ S01 (`index.html`).
- **Phần tự sửa:** `[SV1 tự bổ sung]`
- **Cách kiểm chứng:** Đã kiểm thử Edge ở 320, 375, 768, 920, 1024 và 1440 px; menu, chuyển mô hình H₂O/CO₂/O₂, đáp án đúng/sai, lọc không dấu, email, JSON rỗng/lỗi và thử lại.
- **Điều học được:** `[SV1 tự bổ sung]`

### SV2 – Đúc Phạm Minh (`pduc88368`)

- **Công cụ đã dùng:** OpenAI Codex / Codex (ghi nhận tại PR #1, #2, #7, #8, #9).
- **Prompt chính:**
  - TASK-02 (PR #2): *"Bổ sung các điểm thiếu của Task 2"*
  - TASK-03 (PR #8): *Hoàn thiện TASK-03, bổ sung bảng màu nguyên tố H/O/C/N và thư viện Figma*
  - TASK-05 (PR #1): *"Dựng 4 mockup giảng viên và đưa lên GitHub"*
  - TASK-07 (PR #7): *"Làm task tiếp theo theo thẻ Trello"*
  - TASK-08 (PR #9): *Làm và đồng bộ TASK-08*
- **Phần AI sinh:** Tài liệu bổ sung luồng dữ liệu, mockup S09–S12 (`.fig`, PNG, `prototype.html`), dữ liệu mẫu 63 bản ghi & `js/api.js`, khung bố cục responsive & điều hướng 4 vai trò.
- **Phần tự sửa:** `[SV2 tự bổ sung]`
- **Cách kiểm chứng:** Đối chiếu bảng màn hình/luồng với `db.json`; kiểm tra JSON Server trong bộ nhớ cho CRUD/lọc/lỗi 404/hủy/đồng thời; kiểm tra Chrome ở 320, 375, 768 và 1440 px; kiểm tra 52 lớp chữ tệp `.fig` dự phòng bằng OpenPencil.
- **Điều học được:** `[SV2 tự bổ sung]`

### SV3 – Nguyễn Đức An (`nguyenducan2007bg-rgb`)

- **Công cụ đã dùng:** Antigravity (Gemini) cho TASK-06 (PR #28, #38), TASK-23..27 (PR #29, #30, #32, #33, #34), TASK-29 (PR #35, #39), TASK-30 (PR #11, #37); `[SV3 tự xác nhận công cụ đã dùng cho PR #3 và bản đầu PR #10]`.
- **Prompt chính:**
  - TASK-06: *"Hoàn thiện TASK-06"* & *"Làm nốt phần Bản mô phỏng Figma/Canva task 23, 24, 25, 26, 27"*
  - TASK-23 → TASK-27: *"Làm/hoàn thiện task 23, 24, 25, 26, 27 và tích vào những phần đã làm trên Trello"*
  - TASK-29: *"Hoàn thành task 29"*
  - TASK-30: *"Làm TASK-30"*, *"Làm phần README / bảng kiểm kê cập nhật task 23, 24, 25, 26, 27"*, *"Bổ sung Báo cáo sử dụng AI"*
- **Phần AI sinh:** 14 tệp wireframe/mockup SV3 + bảng vector `task-06.svg`, mã nguồn HTML/CSS/JS cho 11 màn hình (S13–S23), báo cáo kiểm thử `docs/qa-report-v1.md`, cập nhật `README.md`, `docs/screen-list.md`, `design/figma-link.txt`, `docs/ai-usage-report.md`.
- **Phần tự sửa:** Rà soát và sửa lỗi nút `✕` hoàn tác vai trò ở `admin-users.js`; sửa lỗi thiếu từ trong `README.md` và khôi phục cột `Nguồn / Nhánh` trong bảng `docs/ai-usage-report.md`; thay thế script sinh `task-06.svg` để hợp lệ XML; `[SV3 tự bổ sung thêm chỉnh sửa cá nhân nếu có]`.
- **Cách kiểm chứng:** Kiểm tra tĩnh ID/thẻ HTML/ngoặc CSS-JS cho cả 5 module SV3; xác thực XML `task-06.svg`; đối chiếu byte-exact từng tệp qua GitHub API sau khi đẩy; kiểm tra chéo nhánh, PR và ảnh chụp Trello sau khi cập nhật.
- **Điều học được:** Luôn kiểm tra kích thước tệp & diff thực tế trước khi merge PR (tránh lỗi tệp 1-byte như PR #10), giữ nguyên dữ liệu nhập khi API lỗi, đồng bộ mã màu hex trong SVG để nhập Figma/Canva không mất style, và hoàn tác state khi đóng hộp thoại xác nhận bằng mọi cách (`Escape`, backdrop, nút `✕`). `[SV3 tự bổ sung thêm bài học cá nhân nếu có]`

---

## TASK-08 · Bố cục chung

Theo yêu cầu làm và đồng bộ TASK-08, OpenAI Codex hỗ trợ viết khung điều hướng, CSS responsive, trang minh họa và hướng dẫn tích hợp. Đã chạy thử trên Chrome ở 320, 375, 768 và 1440 px với bốn vai trò. Chuyển vai trò chỉ mô phỏng trong trang xem thử. Thành viên phụ trách bổ sung phần tự chỉnh sửa và bài học sau khi kiểm tra.

## TASK-19 · Soạn bài giảng

Codex hỗ trợ triển khai S09 theo Trello và tài liệu luồng người dùng, kết nối API và mô hình 3D. Đã kiểm tra bằng Chrome với json-server trong bộ nhớ, sửa lỗi tràn mô hình ở 320 px, thử mất kết nối khi lưu và kiểm tra trạng thái đóng bài. SV2 cần tự rà soát và ghi hình OBS.

### TASK-03 · Bổ sung thư viện

OpenAI Codex hỗ trợ bổ sung màu H, O, C, N, tài liệu và bản thiết kế Figma theo yêu cầu hoàn thiện TASK-03. Đã đối chiếu bảng màu với CSS, xem ảnh xuất từ Figma và mở lại tệp dự phòng bằng OpenPencil để kiểm tra 52 lớp chữ. Chưa thử nhập tệp dự phòng vào Figma. Thành viên phụ trách tự ghi nhận phần chỉnh sửa và kinh nghiệm sau khi kiểm tra.

### TASK-10 · Bổ sung bảng tuần hoàn

Codex hỗ trợ đối chiếu thẻ Trello với PR #15, thêm hóa trị, gợi ý liên kết, tính số mol và tích hợp vào bài học cùng bài luyện tập về nước. Có kiểm thử Node và Chrome. Cần rà soát dữ liệu hóa trị trước khi mở rộng ra ngoài các ví dụ phổ thông.

## TASK-28 · Tích hợp và rà soát

Theo yêu cầu hoàn thiện TASK-28, OpenAI Codex hỗ trợ đối chiếu các PR với `dev`, gộp thử TASK-20, giải quyết xung đột tài liệu ở PR #11 và kiểm tra bảng màn hình. Sáu bộ kiểm thử trong `tests/` đạt khi gộp thử `9b13d09` với `e2afd0c`. Phần đánh giá cá nhân do sinh viên bổ sung.

## 3. Tính năng mock và thật

| Tính năng | Mock (giả lập) | Thật |
|---|---|---|
| Dữ liệu & API | JSON Server (`db.json` – dữ liệu mẫu cục bộ) | Giao tiếp HTTP thật qua `fetch()` (`window.api` ở PR #7) |
| Trang chủ (PR #6) | Dữ liệu tĩnh `assets/data/home.json`, lưu tên khóa học đăng ký trong `localStorage` | Lọc tiếng Việt không dấu, tương tác mô hình, câu hỏi phản hồi, kiểm tra hợp lệ email |
| Bố cục & điều hướng (PR #9) | Chuyển vai trò mô phỏng trong `pages/layout-demo.html` | CSS responsive 320–1440 px, header/sidebar/footer/breadcrumb |
| Xác thực & phân quyền | Tài khoản mẫu và phân quyền phía trình duyệt | Có giao diện TASK-26, cần máy chủ xác thực khi triển khai |
| Sinh câu hỏi (TASK-32) | Chế độ mẫu | Tích hợp Ollama tùy chọn, kiểm thử bằng phản hồi giả lập |

---

## 4. Checklist hoàn thiện TASK-30 trước khi nộp

- [x] `README.md` có hướng dẫn chạy `json-server`, kiểm tra API, lưu ý Live Server và xử lý sự cố.
- [x] `README.md` cập nhật bảng kiểm kê 23 màn hình và trạng thái PR thực tế.
- [x] `README.md` tổng hợp link GitHub, Trello, Figma (phần có sẵn) và ghi rõ chỗ còn thiếu.
- [x] `docs/ai-usage-report.md` tổng hợp khai báo từ dev và docs/final.
- [x] Đã kiểm tra video OBS theo quy tắc `SVx-yy-screen-name.mp4` trên dev tại e2afd0c (**0/23 video**).
- [ ] SV1 bổ sung khai báo TASK-04, *Phần tự sửa*, *Điều học được*.
- [ ] SV2 bổ sung *Phần tự sửa*, *Điều học được*, link Figma trực tuyến cho TASK-05.
- [x] SV3 đã bổ sung khai báo chi tiết cho TASK-03, TASK-06 (PR #28, #38), TASK-23..27, TASK-29, TASK-30 (còn xác nhận công cụ PR #3/#10 ban đầu nếu khác).
- [x] Đã tích hợp PR #36 (S10) và phát hành v1.0 sang `main` qua PR #39.
- [ ] Cả nhóm bổ sung liên kết 23 video OBS và nhờ chủ repo `pduc88368` bật GitHub Pages.
