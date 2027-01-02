# EngStudio (Vite + React + TypeScript + Tailwind)

Phiên bản tái cấu trúc theo kiến trúc mô-đun của **EngStudio** — giữ nguyên toàn bộ dữ liệu học tập, giao diện Sáng–Tối, `localStorage` key `engstudio_state_v1`, tích hợp Supabase Auth/Sync (tải lười bằng `import()`) và Cloudflare Worker chấm AI.

**Truy cập trực tiếp:** <https://eng-studio-5b0.pages.dev>

## Yêu cầu môi trường

- **Node.js >= 22** (đã ghim trong `package.json` và `.nvmrc`)

## Cấu trúc dự án

- `index.html` — entry HTML, meta/Open Graph + script chống nháy sáng Dark Mode
- `public/favicon.svg` & `public/images/` — favicon và ảnh minh họa
- `src/styles/engstudio.css` — hệ thống biến màu Sáng–Tối, chuyển động và style giao diện
- `src/data/*.json` — dữ liệu học tập: 60 câu hỏi, 50 thẻ từ vựng, 10 đề viết, **60 bài chép chính tả**, **20 bộ shadowing**, 8 chuyên đề ngữ pháp, 525 Phrasal Verbs, 260 cặp Collocations
- `src/lib/` — `storage.ts` (debounce save), `speech.ts`, `cloud.ts` (lazy-load Supabase)
- `src/components/` — `Sidebar`, `Topbar`, `SettingsModal`, `CloudModal`, `ToastContainer`, `BrandMark`
- `src/views/` — `DashboardView`, `QuizView`, `VocabView`, `WritingView`, `ListeningView`, `ReferenceView`, `DictionaryView`, `ProfileView`

## Chạy ở máy cá nhân

```bash
npm install
npm run dev
```

## Build & Triển khai Cloudflare Pages

Trên Cloudflare Pages (kết nối repository `luiseparrow-stack/ENG-STUDIO`, nhánh `main`), đặt cấu hình:

- **Framework preset:** `None` (hoặc `Vite`)
- **Build command:** `npm run build`
- **Build output directory:** `dist`
- **Environment variables (được nhúng vào lúc build):**
  - `VITE_SUPABASE_URL` — Project URL của Supabase (ví dụ `https://xxxx.supabase.co`)
  - `VITE_SUPABASE_ANON_KEY` — Anon **public** key (`sb_publishable_...`), **tuyệt đối không** dùng `sb_secret_...`
  - `VITE_AI_WORKER_URL` — URL Cloudflare Worker chấm AI (ví dụ `https://eng-studio-ai.workers.dev`)

> Lưu ý: không đưa API key bí mật của mô hình AI vào bất kỳ biến `VITE_` nào.
