# EngStudio (Vite + React + TypeScript + Tailwind)

Phiên bản tái cấu trúc theo kiến trúc mô-đun của **EngStudio** — giữ nguyên toàn bộ dữ liệu học tập, giao diện Sáng–Tối, `localStorage` key `engstudio_state_v1`, tích hợp Supabase Auth/Sync và Cloudflare Worker chấm AI.

**Truy cập trực tiếp:** <https://eng-studio-5b0.pages.dev>

## Cấu trúc dự án

- `index.html` — entry HTML + script chống nháy sáng Dark Mode
- `public/favicon.svg` & `public/images/` — favicon và ảnh minh họa tách riêng khỏi base64
- `src/styles/engstudio.css` — hệ thống biến màu Sáng–Tối và style gốc
- `src/data/*.json` — toàn bộ dữ liệu học tập tách mô-đun (60 câu hỏi, 50 thẻ từ vựng, 10 đề viết, 30 bài chép chính tả, 10 bài shadowing, 8 chuyên đề ngữ pháp, 525 Phrasal Verbs, 260 cặp Collocations)
- `src/lib/` — `storage.ts`, `speech.ts`, `cloud.ts`
- `src/components/` — `Sidebar`, `Topbar`, `SettingsModal`, `CloudModal`, `ToastContainer`, `BrandMark`
- `src/views/` — `DashboardView`, `QuizView`, `VocabView`, `WritingView`, `ListeningView`, `ReferenceView`, `DictionaryView` (đều dùng `React.lazy` để tải nhanh hơn)

## Chạy ở máy cá nhân

```bash
npm install
npm run dev
```

## Build & Triển khai Cloudflare Pages

Trên Cloudflare Pages (kết nối repository `luiseparrow-stack/ENG-STUDIO`, nhánh `main`), đặt cấu hình:

- **Framework preset:** `Vite`
- **Build command:** `npm run build`
- **Build output directory:** `dist`
