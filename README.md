# EngStudio (`E+`)

**Môi trường rèn luyện tiếng Anh toàn diện (v2.0.0)** — xây dựng với **Vite + React 18 + TypeScript + Tailwind CSS**, hoạt động mượt ngay cả khi offline, hỗ trợ giao diện Sáng–Tối, đồng bộ đám mây qua Supabase và chấm bài viết bằng AI qua Cloudflare Worker.

**Truy cập trực tiếp:** <https://eng-studio-5b0.pages.dev>

## Tổng quan

EngStudio gom đủ 4 trụ cột học tiếng Anh (**Ngữ pháp**, **Từ vựng**, **Viết** và **Nghe – Nói**) vào một ứng dụng web duy nhất:

- **Offline-first:** Toàn bộ tiến độ học tập, thẻ từ vựng tự thêm, câu hỏi riêng và bản nháp được lưu cục bộ trong `localStorage` (`engstudio_state_v1`) với cơ chế debounce save, hỗ trợ xuất/nhập bản sao lưu JSON.
- **Tối ưu trải nghiệm & hiệu năng:** Tải lười (lazy-load) từng phân hệ kèm prefetch, tách bundle (`manualChunks`), tải lười Supabase bằng dynamic `import()`, cùng script chống nháy sáng khi bật Dark Mode.
- **Backend 0 đồng (tùy chọn):** Kết nối Supabase để đăng nhập & đồng bộ dữ liệu, và Cloudflare Worker để chấm bài viết bằng AI.

## Tính năng chính

| Phân hệ | Mô tả ngắn | Nội dung tích hợp sẵn |
| :--- | :--- | :--- |
| **Tổng quan** | Theo dõi XP, chuỗi ngày học (Streak), tỉ lệ chính xác 5 kỹ năng, từ vựng hôm nay (có nút đổi từ) và lịch sử học. | Đề nhanh 5 câu, biểu đồ 5 kỹ năng |
| **Hồ sơ cá nhân** | Tùy chỉnh avatar monogram (6 tông màu), tên, mục tiêu trình độ/kỳ thi, bio, thanh cấp độ XP và biểu đồ XP 7 ngày. | 6 cột mốc thành tựu động |
| **Luyện đề & Trắc nghiệm** | Tạo đề theo chủ đề, độ khó (`A2–B1`, `B1–B2`, `B2–C1`), số lượng câu (`5–30 câu`), chế độ luyện tập hoặc thi thử (`45s/câu`). | 60 câu hỏi + tự thêm câu hỏi riêng |
| **Từ vựng & Flashcards (SRS)** | Lật thẻ xem nghĩa, nghe phát âm `1.0x` / `0.75x`, chấm 4 mức độ nhớ để lên lịch ôn ngắt quãng. | 50 thẻ + xem dạng bảng + tự thêm từ |
| **Xưởng viết (Tả & Kể)** | Viết theo dàn ý gợi ý, thống kê thời gian thực, chèn nhanh cụm từ, lưu nháp, xem bài mẫu & chấm bài AI. | 10 đề viết, 10 checklist, 23 từ nối, 28 cụm từ giác quan |
| **Nghe & Shadowing** | Chép chính tả và nói đuổi bằng **Web Speech API** (không cần tải audio), chỉnh tốc độ `0.75x–1.15x`, kiểm tra đọc bằng Mic. | 60 bài Dictation + 20 bộ Shadowing + 20 mẹo phát âm |
| **Kho tra cứu ngữ pháp** | Tìm kiếm nhanh thì, dấu hiệu nhận biết, cấu trúc và ví dụ qua các tab chuyên đề. | 8 tab chuyên đề / 158 mục |
| **Từ điển tích hợp** | Tra cứu, nghe phát âm cụm từ/câu ví dụ, lưu yêu thích và thêm nhanh vào Flashcards. | 1.045 mục (525 Phrasal Verbs, 520 Collocations / 260 cặp) |

## Chi tiết nhanh các phân hệ nổi bật

- **Luyện đề & Trắc nghiệm:** Chia theo 4 nhóm chủ đề (*Ngữ pháp*, *Từ vựng & Collocations*, *Cấu trúc câu & Rút gọn*, *Đọc hiểu*), hỗ trợ giải thích song ngữ ngay trong chế độ Luyện tập hoặc chấm cuối bài ở chế độ Thi thử.
- **Flashcards SRS (4 mức chấm):** `Quên` (ôn ngay), `Khó` (1 ngày), `Tốt` (3 ngày), `Dễ` (7 ngày).
- **Xưởng viết:** Có cả đề miêu tả/kể chuyện, mô tả xu hướng (`Line Graph`), so sánh dữ liệu (`Bar Chart`), nêu quan điểm và mục tiêu học tập. Chức năng chấm bài bằng AI kết nối qua Cloudflare Worker (giới hạn an toàn độ dài `20–5000` ký tự, kiểm tra `Origin` và rate limit theo IP).
- **Nghe & Shadowing:** **60 bài chép chính tả** phân đều cho 4 cấp độ (15 bài mỗi cấp: `A2–B1`, `B1–B2`, `B2–C1`, `C1–C2`) và **20 bộ Shadowing** (`s1`–`s20`) kèm bản dịch tiếng Việt và chấm lỗi từng từ.
- **Từ điển:** 525 Phrasal Verbs (10 chương) và 260 cặp Collocations đối chiếu (*General ↔ Specific*).

## Phím tắt hữu ích

| Phím | Chức năng | Khu vực |
| :--- | :--- | :--- |
| `1` – `4` | Chọn đáp án trắc nghiệm | Luyện đề & Trắc nghiệm |
| `Enter` | Chuyển sang câu tiếp theo | Luyện đề & Trắc nghiệm |
| `Space` | Lật thẻ Flashcard | Từ vựng & Flashcards |
| `Escape` | Đóng hộp thoại Cài đặt / Cloud | Toàn trang |

## Công nghệ sử dụng

- **Core:** React 18, TypeScript 5, Vite 6
- **UI & Styling:** Tailwind CSS 3 (`corePlugins.preflight: false`), Lucide React, hệ thống biến màu Sáng–Tối (`Be Vietnam Pro`, `Inter`, `JetBrains Mono`)
- **Âm thanh & Nhận diện giọng nói:** Web Speech API (trình duyệt)
- **Cloud & AI (tùy chọn):** Supabase (`@supabase/supabase-js` v2 — bảng `user_progress`, `writing_submissions` có RLS) và Cloudflare Worker
- **Hosting:** Cloudflare Pages

## Cấu trúc dự án

```text
ENG-STUDIO/
├── index.html               # Entry HTML, SEO/Open Graph & script chống nháy sáng Dark Mode
├── package.json             # Khai báo dependencies, scripts và engines (Node >= 22)
├── .nvmrc                   # Ghim phiên bản Node.js 22
├── .env.example             # Mẫu biến môi trường (tùy chọn)
├── .gitignore               # Bỏ qua node_modules, dist, các file .env cục bộ
├── tailwind.config.js       # Cấu hình Tailwind theo biến màu Sáng–Tối
├── postcss.config.js        # Cấu hình PostCSS + Autoprefixer
├── tsconfig.json            # Cấu hình TypeScript
├── public/
│   ├── favicon.svg          # Biểu tượng ứng dụng
│   └── images/              # Ảnh minh họa (OG / Hero dashboard)
└── src/
    ├── styles/engstudio.css # Biến màu Sáng–Tối, chuyển động và style giao diện
    ├── data/*.json          # Dữ liệu học tập (Quiz, Vocab, Writing, Dictation, Shadowing, Grammar, Dictionary)
    ├── lib/                 # storage.ts (debounce save), speech.ts, cloud.ts (lazy-load Supabase)
    ├── components/          # Sidebar, Topbar, SettingsModal, CloudModal, ToastContainer, BrandMark
    └── views/               # DashboardView, QuizView, VocabView, WritingView, ListeningView,
                             # ReferenceView, DictionaryView, ProfileView
```

## Yêu cầu môi trường & Chạy ở máy cá nhân

- **Node.js `>= 22`** (đã ghim trong `package.json` và `.nvmrc`)

```bash
git clone https://github.com/luiseparrow-stack/ENG-STUDIO.git
cd ENG-STUDIO
npm install
npm run dev
```

Các lệnh khác:

```bash
npm run build     # Kiểm tra TypeScript (tsc) và build production ra thư mục dist/
npm run preview   # Xem thử bản build production ở máy cá nhân
```

### Biến môi trường (tùy chọn)

Bạn có thể nhập trực tiếp trong mục **Cài đặt** trên giao diện web, hoặc tạo file `.env.local` dựa trên `.env.example`:

```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=sb_publishable_xxx
VITE_AI_WORKER_URL=https://eng-studio-ai.your-subdomain.workers.dev
```

## Triển khai trên Cloudflare Pages

Kết nối repository `luiseparrow-stack/ENG-STUDIO` (nhánh `main`) với Cloudflare Pages và đặt cấu hình:

- **Framework preset:** `None` (hoặc `Vite`)
- **Build command:** `npm run build`
- **Build output directory:** `dist`
- **Environment variables (được nhúng vào lúc build):**
  - `VITE_SUPABASE_URL` — Project URL của Supabase
  - `VITE_SUPABASE_ANON_KEY` — Anon **public** key (`sb_publishable_...`), **tuyệt đối không** dùng `sb_secret_...`
  - `VITE_AI_WORKER_URL` — URL Cloudflare Worker chấm AI

> **Lưu ý bảo mật:** Không commit file `.env` / `.env.local` và không đưa bất kỳ API key bí mật nào của mô hình AI vào biến có tiền tố `VITE_`. Toàn bộ lời gọi API bí mật cần nằm phía Cloudflare Worker.

## Giấy phép

Xem file [LICENSE](https://www.google.com/search?q=LICENSE) trong repository để biết thêm chi tiết.