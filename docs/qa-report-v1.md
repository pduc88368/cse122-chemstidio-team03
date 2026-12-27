# Báo cáo Kiểm thử & Phát hành v1 (TASK-29)

- **Mã task:** TASK-29 · **Nhánh:** `release/v1`
- **Phụ trách:** SV3 – Nguyễn Đức An
- **Ngày kiểm tra:** 28/12/2026
- **Trạng thái nhánh `dev` kiểm tra:** 23 PR đã merge · **11 PR đang mở** · `has_pages = false`
- **Kết luận phát hành (`dev → main`):** **🔴 CHƯA SẴN SÀNG (BLOCKED)** — còn các hạng mục chặn bên dưới cần xử lý trước khi merge `dev → main` và bật GitHub Pages.

---

## 1. Danh sách lỗi & hạng mục chặn (dùng để tạo thẻ lỗi mới trên Trello)

| Mã lỗi | Mức độ | Mô tả vấn đề | Vị trí / PR | Hướng xử lý |
|---|---|---|---|---|
| BUG-01 | 🔴 Cao (Blocker) | `pages/molecule-editor.html` (S10 – TASK-20) bị merge nhầm vào nhánh `feature/lesson-editor` (PR #20) thay vì `dev`. Nhánh `feature/lesson-editor` hiện đi trước `dev` 2 commit (thiếu `pages/molecule-editor.html`, `css/molecule-editor.css`, `js/modules/molecule-editor.js`, `docs/molecule-editor.md`, `tests/molecule-editor.cjs`). | PR #20 / `feature/lesson-editor` | Mở PR mới `feature/lesson-editor` → `dev` (hoặc cherry-pick 2 commit sang `dev`). |
| BUG-02 | 🔴 Cao (Blocker) | Liên kết hỏng trên `dev`: `pages/molecule-library.html` trỏ tới `login.html` chưa tồn tại trên `dev`. | `pages/molecule-library.html` | Review & merge **PR #33** (`feature/auth` → `dev`). |
| BUG-03 | 🔴 Cao (Blocker) | 12 tệp trong `design/mockups/sv3/` (`mockups.css` + 11 `.html`) trên `dev` và `main` đang rỗng (`1 byte`). | `design/mockups/sv3/*` | Review & merge **PR #28** (`design/sv3-mockups-fix` → `dev`). |
| BUG-04 | 🔴 Cao (Blocker) | `pages/lesson-view.html` (1.6 KB) và `pages/practice.html` (1.7 KB) trên `dev` hiện mới chỉ là bản bài học bảng tuần hoàn từ PR #18, chưa có đủ luồng S04/S06. | PR #24, PR #26 | Review & merge **PR #24** (`feature/lesson-view`) và **PR #26** (`feature/practice`) vào `dev`. |
| BUG-05 | 🟡 Trung bình | `js/api.js` trỏ mặc định `http://localhost:3000`. Khi deploy tĩnh lên **GitHub Pages (HTTPS)**, trình duyệt sẽ chặn/không kết nối được `localhost:3000` (lỗi mạng / mixed content). | `js/api.js` / Deploy | Bổ sung tài liệu chạy cục bộ song song hoặc host JSON Server HTTPS (vd: Render/Railway) và cấu hình `window.CHEM_API_URL`, hoặc fallback đọc JSON tĩnh trên Pages. |
| BUG-06 | 🟡 Trung bình | 7 trang trên `dev` chưa có sẵn phần tử `role="alert"` / từ khóa báo lỗi tĩnh trong HTML (`index.html`, `class-stats.html`, `exam-taking.html`, `layout-demo.html`, `lesson-view.html`, `molecule-library.html`, `practice.html`). | `dev` HTML | Kiểm thử runtime khi tắt `json-server` để xác nhận JS tự chèn thông báo lỗi `role="alert"` rõ ràng + nút Thử lại. |
| BUG-07 | 🟡 Trung bình | PR #13 đã merge thẳng `feature/molecule-module` vào `main` trước đó (bỏ qua `dev`), làm lịch sử `main` lệch với quy tắc Git. | PR #13 / `main` | Đảm bảo chỉ đồng bộ `dev → main` sau khi cả nhóm duyệt xong; kiểm tra diff khi mở PR phát hành. |
| BUG-08 | 🟡 Trung bình | Chưa có video OBS (`SVx-yy-screen-name.mp4`) trên repo (**0/23 video**). | Toàn repo | Các thành viên quay video, giữ đúng tên file và dán link vào `README.md` (PR #11 – TASK-30). |

---

## 2. Kết quả kiểm tra tĩnh (Static QA) trên `dev`

| Tệp | Kích thước | `lang="vi"` & `viewport` | Liên kết cục bộ | Trạng thái / A11y tĩnh |
|---|---:|---|---|---|
| `index.html` | 7,729 B | ✅ | ✅ OK | ⚠️ Không thấy `role="alert"` tĩnh trong HTML |
| `pages/assignment-manager.html` | 2,011 B | ✅ | ✅ OK | ✅ OK |
| `pages/class-stats.html` | 2,178 B | ✅ | ✅ OK | ⚠️ Không thấy `role="alert"` tĩnh trong HTML |
| `pages/courses.html` | 2,308 B | ✅ | ✅ OK | ✅ OK |
| `pages/equation-balancer.html` | 3,713 B | ✅ | ✅ OK | ✅ OK |
| `pages/exam-taking.html` | 3,327 B | ✅ | ✅ OK | ⚠️ Không thấy `role="alert"` tĩnh trong HTML |
| `pages/layout-demo.html` | 5,850 B | ✅ | ✅ OK | ⚠️ Demo layout (không cần API) |
| `pages/lesson-editor.html` | 2,942 B | ✅ | ✅ OK | ✅ OK |
| `pages/lesson-view.html` | 1,618 B | ✅ | ✅ OK | ⚠️ Chưa gộp bản đầy đủ PR #24 |
| `pages/molecule-demo.html` | 16,924 B | ✅ | ✅ OK | ✅ OK |
| `pages/molecule-library.html` | 3,101 B | ✅ | ❌ Hỏng `login.html` | ⚠️ Chờ merge PR #33 |
| `pages/periodic-table-demo.html` | 7,753 B | ✅ | ✅ OK | ✅ OK |
| `pages/practice.html` | 1,688 B | ✅ | ✅ OK | ⚠️ Chưa gộp bản đầy đủ PR #26 |

---

## 3. Tình trạng 11 PR đang mở (cần gộp trước khi phát hành)

| PR | Nhánh nguồn → đích | Task | Phụ trách | Trạng thái |
|---|---|---|---|---|
| #11 | `docs/final` → `dev` | TASK-30 (README, AI report, OBS) | SV3 | Open (cần đồng bộ với `dev` mới) |
| #23 | `feature/ai-question-gen` → `feature/assignment-manager` | TASK-32 (tùy chọn) | SV2 | Open (base không phải `dev`) |
| #24 | `feature/lesson-view` → `dev` | TASK-14 (`lesson-view.html`) | SV1 | Open |
| #26 | `feature/practice` → `dev` | TASK-16 (`practice.html`) | SV1 | Open |
| #28 | `design/sv3-mockups-fix` → `dev` | TASK-06 (SV3 mockups 14/14) | SV3 | Open (`mergeable: true`) |
| #29 | `feature/admin-users` → `dev` | TASK-23 (`admin-users.html`) | SV3 | Open (`mergeable: true`) |
| #30 | `feature/admin-topics` → `dev` | TASK-24 (`admin-topics.html`) | SV3 | Open (`mergeable: true`) |
| #31 | `feature/my-progress` → `dev` | TASK-18 (`my-progress.html`) | SV1 | Open |
| #32 | `feature/admin-dashboard` → `dev` | TASK-25 (`admin-dashboard.html`) | SV3 | Open (`mergeable: true`) |
| #33 | `feature/auth` → `dev` | TASK-26 (login/register/forgot/403) | SV3 | Open (`mergeable: true`) |
| #34 | `feature/shared-pages` → `dev` | TASK-27 (profile/settings/notifications/404) | SV3 | Open (`mergeable: true`) |

---

## 4. Ma trận kiểm thử đa trình duyệt & thiết bị (chờ thực hiện sau khi merge PR vào `dev`)

> Ghi chú trung thực: Phiên kiểm tra tĩnh hiện tại chưa có `node`/`npm` (`json-server`), Edge hoặc Firefox trên máy để chạy runtime. Các ô `[ ]` dưới đây cần người kiểm thử xác nhận thực tế trước khi merge `dev → main`.

| Trình duyệt | Mobile (`375px`) | Tablet (`768px`) | Desktop (`1440px`) | Trạng thái Tải / Rỗng / Lỗi | Console không lỗi |
|---|:---:|:---:|:---:|:---:|:---:|
| Google Chrome | [ ] | [ ] | [ ] | [ ] | [ ] |
| Microsoft Edge | [ ] | [ ] | [ ] | [ ] | [ ] |
| Mozilla Firefox | [ ] | [ ] | [ ] | [ ] | [ ] |

---

## 5. Checklist phát hành `dev → main` & GitHub Pages

- [ ] Xử lý **BUG-01** (`pages/molecule-editor.html` từ `feature/lesson-editor` vào `dev`).
- [ ] Review & merge các PR màn hình còn mở vào `dev`: `#24`, `#26`, `#28`, `#29`, `#30`, `#31`, `#32`, `#33`, `#34`.
- [ ] Kiểm tra lại toàn bộ 23 màn hình S01–S23 với `npm run api` + Live Server trên **Chrome / Edge / Firefox** ở `375px`, `768px`, `1440px`.
- [ ] Chụp màn hình / kiểm tra **Đang tải · Rỗng · Lỗi** (thử tắt `json-server` để test trạng thái lỗi + nút Thử lại) và **Light / Dark Mode**.
- [ ] Đồng bộ và merge **PR #11 (`docs/final` → `dev`, TASK-30)** sau khi cập nhật khai báo AI & link video OBS.
- [ ] Mở PR **`dev` → `main`**, kiểm tra không còn conflict và không mất commit nào (kiểm tra lại PR #13).
- [ ] Bật **GitHub Pages** tại `Settings → Pages → Build and deployment → Source: Deploy from a branch → Branch: main / (root)`.
- [ ] Cập nhật link bản demo GitHub Pages vào `README.md` và mô tả thẻ Trello `TASK-29`.
- [ ] Ghi rõ trên trang chủ/README rằng dữ liệu CRUD yêu cầu chạy `npm run api` cục bộ (hoặc trỏ `window.CHEM_API_URL` sang mock server HTTPS).
