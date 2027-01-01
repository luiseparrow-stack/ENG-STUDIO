# EngStudio

**Môi trường rèn luyện tiếng Anh toàn diện** — luyện đều đủ 4 trụ cột **Ngữ pháp**, **Từ vựng**, **Viết (Tả & Kể)** và **Nghe – Nói** mỗi ngày ngay trên trình duyệt, hoạt động theo hướng **offline-first** trong một tệp HTML duy nhất.

**Truy cập trực tiếp:** [https://eng-studio-5b0.pages.dev](https://eng-studio-5b0.pages.dev)

## Điểm mới ở phiên bản hiện tại

- **Nhận diện & giao diện mới:** Favicon SVG và logo đồng bộ biểu tượng cuốn sách kết hợp sóng âm (`#2D5A4C` / `#C9845B`), minh họa editorial cho trang chủ và phòng nghe, icon badge cho từng phân hệ và không gian tương tác mở rộng (`max-width: 1480px`) tối ưu cho màn hình lớn.
- **Nghe & Shadowing nâng cấp:** 30 bài chép chính tả (mở rộng đến cấp độ `C1–C2`), 10 bài shadowing kèm mẹo phát âm/nối âm, bộ chọn giọng đọc, thanh sóng âm động, chế độ **Nghe 2 lần**, **Gợi ý chữ đầu**, **Echo Pause** (tự động nghỉ để nói đuổi) và chấm **Mic** kèm tỉ lệ khớp từ trên từng câu.
- **Kho tra cứu ngữ pháp dạng Studio:** Mở rộng lên **8 tab chuyên đề** (thêm *Mệnh đề quan hệ*, *Câu điều kiện*, *Tường thuật & Bị động*), bổ sung **tên tiếng Việt + cách dùng & chức năng** cho đủ 16 thì, phân loại **24 mẫu câu ăn điểm** theo 6 chủ đề, hỗ trợ chuyển đổi **Bảng / Dạng thẻ** và nút **Nghe / Chép** trên từng ví dụ.
- **Từ điển tích hợp 1.045 mục:** 525 Phrasal Verbs (10 chương) và 520 Collocations (260 cặp đối chiếu *General ↔ Specific* theo 4 chương và 15 lĩnh vực), lưu yêu thích và đẩy thẳng vào bộ thẻ Flashcards.

## Tổng quan tính năng

| Phân hệ | Mô tả nhanh | Dữ liệu tích hợp sẵn |
| :--- | :--- | :--- |
| **Tổng quan** | Theo dõi XP, chuỗi ngày học (Streak), tỉ lệ chính xác theo 5 kỹ năng, từ vựng hôm nay và lịch sử luyện tập. | Banner trang chủ, đề nhanh 5 câu, biểu đồ 5 kỹ năng |
| **Luyện đề & Trắc nghiệm** | Tạo đề theo chủ đề, độ khó (`A2–B1`, `B1–B2`, `B2–C1`), số lượng câu (`5–30`), chế độ luyện tập hoặc thi thử. | 60 câu hỏi + tự thêm câu hỏi riêng |
| **Từ vựng & Flashcards (SRS)** | Lật thẻ xem nghĩa, nghe phát âm `1.0x` / `0.75x`, chấm 4 mức độ nhớ để lên lịch ôn lặp lại ngắt quãng. | 50 thẻ + xem dạng bảng + tự thêm từ |
| **Xưởng viết (Tả & Kể)** | Viết theo dàn ý gợi ý, đếm từ/câu/từ nối thời gian thực, chèn cụm từ nhanh, lưu nháp, xem bài mẫu & chấm AI. | 10 đề viết + kho từ nối & miêu tả + checklist 10 mục |
| **Nghe & Shadowing** | Chép chính tả và nói đuổi bằng **Web Speech API** (không cần tải file audio), chấm phát âm qua Micro. | 30 bài Dictation (`A2–C2`) + 10 bài Shadowing |
| **Kho tra cứu ngữ pháp** | Tra cứu nhanh với 2 chế độ **Bảng** và **Dạng thẻ**, lọc chủ đề, nghe & sao chép ví dụ. | 8 tab chuyên đề (158 mục tổng cộng) |
| **Từ điển tích hợp** | Tìm kiếm tức thì, lọc theo chương/lĩnh vực, nghe phát âm, lưu yêu thích và thêm nhanh vào Flashcards. | 1.045 mục (525 Phrasal Verbs, 520 Collocations) |

## Chi tiết từng phân hệ

### 1. Tổng quan học tập
- Banner chào mừng kèm lối tắt nhanh: `Làm đề nhanh (5 câu)`, `Ôn thẻ từ vựng`, `Nghe & Shadowing`.
- 4 thẻ thống kê kèm icon badge: điểm XP hôm nay (mục tiêu mặc định `50 XP`), số câu trắc nghiệm đã làm, tỉ lệ chính xác và số từ vựng đã thuộc.
- **Từ vựng hôm nay:** hiển thị từ vựng kèm phiên âm IPA, từ loại, nghĩa tiếng Việt, câu ví dụ và nút `Nghe`.
- **Độ chính xác theo kỹ năng:** theo dõi riêng cho *Ngữ pháp*, *Từ vựng*, *Cấu trúc câu*, *Đọc hiểu* và *Nghe chép*.
- **Lịch sử luyện tập gần đây:** ghi nhận các phiên học và hỗ trợ `Xoá lịch sử`.

### 2. Luyện đề & Trắc nghiệm
- **Bộ lọc tùy chỉnh:**
  - *Chủ đề:* Tất cả; Ngữ pháp (Thì, Mệnh đề, Từ loại); Từ vựng & Collocations; Cấu trúc câu & Rút gọn; Đọc hiểu (Reading).
  - *Độ khó:* Mọi cấp độ, `A2–B1`, `B1–B2`, `B2–C1`.
  - *Số lượng câu:* `5`, `10`, `15`, `20`, `30` câu.
  - *Chế độ chấm:* `Luyện tập` (xem giải thích ngay) hoặc `Thi thử` (nộp bài mới chấm), tùy chọn giới hạn `45s/câu`.
- **Ngân hàng câu hỏi:** 60 câu có sẵn (18 Ngữ pháp, 16 Từ vựng, 14 Cấu trúc câu, 12 Đọc hiểu) cùng nút `+ Thêm câu hỏi riêng`.

### 3. Từ vựng & Flashcards (SRS)
- **50 thẻ có sẵn** chia thành 4 bộ: *Tả & Kể* (14), *Học thuật / Thi cử* (14), *Giao tiếp & Idioms* (12), *Phrasal Verbs* (10), kèm bộ lọc *Tất cả* và *Cần ôn hôm nay*.
- Lật thẻ bằng cách nhấn hoặc phím `Space`, nghe phát âm ở tốc độ `1.0x` hoặc `0.75x`.
- **4 mức chấm lặp lại ngắt quãng:** `Quên` (ôn lại ngay), `Khó` (1 ngày), `Tốt` (3 ngày), `Dễ` (7 ngày).
- Hỗ trợ chuyển sang `Xem dạng bảng` (có tìm kiếm và xoá thẻ) và `+ Thêm từ mới`.

### 4. Xưởng viết (Tả & Kể)
- **10 đề viết đa dạng:** tả người, góc phố/quán quen, kỷ niệm vượt thử thách, biểu đồ đường (`Line Graph`), biểu đồ cột (`Bar Chart`), đồ vật kỷ niệm, chợ đêm/lễ hội, cơn mưa bất chợt, đoạn văn quan điểm và mục tiêu học tập.
- **Thống kê trực tiếp:** số từ, số câu, trung bình từ/câu và số lượng từ nối đã dùng.
- **Công cụ:** `Lưu bản nháp`, `Phân tích bài viết` (tự động góp ý độ dài, lặp từ, từ nối), `Chấm bài bằng AI` (qua Cloudflare Worker), `Xem đoạn văn mẫu`, `Sao chép`, `Xoá nội dung`.
- **Hỗ trợ viết:** kho từ nối & tính từ gợi hình (chạm để chèn) và checklist tự chấm 10 tiêu chí.

### 5. Nghe & Shadowing
- Chạy trực tiếp bằng **Web Speech API** của trình duyệt: chọn giọng đọc tiếng Anh (`#tts-voice`), chỉnh tốc độ (`0.65x`, `0.75x`, `0.9x`, `1.0x`, `1.15x`), thanh sóng âm động và nút `Dừng`.
- **Chép chính tả (Dictation) — 30 bài:** lọc theo cấp độ `A2–B1`, `B1–B2`, `B2–C1`, `C1–C2 (Nâng cao)`, thanh chấm chọn nhanh & đánh dấu bài đã đạt, nút `Nghe chậm (0.7x)`, `Nghe 2 lần`, `Gợi ý chữ đầu`, `Hiện đáp án` và chấm so lỗi từng từ (*Đúng / Thiếu–Sai / Thừa*).
- **Luyện nói đuổi (Shadowing) — 10 đoạn:** bao quát từ giao tiếp hàng ngày, tả cảnh, hỏi đường, phỏng vấn xin việc, báo cáo sự cố an ninh mạng (`B2–C1`) đến tóm tắt bài giảng học thuật (`C1–C2`). Mỗi bài có **mẹo phát âm/nối âm**, tô sáng câu đang đọc, chế độ **luyện nối tiếp có khoảng nghỉ** (`0s`, `2s`, `3.5s`, `5s`), ẩn/hiện bản dịch tiếng Việt và chấm **Mic** từng câu kèm % khớp từ.

### 6. Kho tra cứu ngữ pháp nhanh (Studio)
- Header dạng banner kèm ô tìm kiếm có nút xoá nhanh (`×`), đếm số mục hiển thị và nút chuyển đổi giữa **Bảng** và **Dạng thẻ**.
- Mọi công thức được đóng khung monospace dễ quét; mọi câu ví dụ (trừ bảng động từ bất quy tắc chỉ có nút Nghe) đều có nút **Nghe** và **Chép**.
- **8 tab chuyên đề:**
  1. `12 Thì cốt lõi` (**16** mục — 12 thì chính + 4 thì tương lai trong quá khứ, đầy đủ **tên Anh–Việt**, công thức, **cách dùng & chức năng**, dấu hiệu nhận biết và ví dụ)
  2. `Mệnh đề quan hệ` (**12** mục — đại từ, trạng từ quan hệ, xác định/không xác định, rút gọn `V-ing`/`V3/ed`)
  3. `Câu điều kiện` (**12** mục — loại 0/1/2/3, hỗn hợp, đảo ngữ, `Unless`, `Provided that`, `But for`)
  4. `Tường thuật & Bị động` (**14** mục — lùi thì, đổi trạng từ, câu hỏi, động từ đặc biệt, bị động theo thì, bị động khách quan, thể nhờ vả)
  5. `Từ loại & Trật tự câu` (**12** mục)
  6. `Rút gọn & Từ để hỏi` (**18** mục)
  7. `Động từ bất quy tắc` (**50** động từ thông dụng `V1–V2–V3`)
  8. `Mẫu câu ăn điểm` (**24** cấu trúc, có bộ lọc theo 6 chủ đề: *Học thuật*, *Biểu đồ*, *Tả & Kể*, *Giao tiếp*, *Công việc*, *Phản biện*)

### 7. Từ điển tích hợp (1.045 mục)
- **525 Phrasal Verbs** (10 chương) và **520 Collocations** (260 cặp đối chiếu song song *General ↔ Specific* chia thành 4 chương và 15 lĩnh vực: *CNTT*, *Công việc*, *Pháp lý*, *Tài chính*, *Kinh doanh*, *Sức khỏe*, *Đời sống*, ...).
- Tìm kiếm theo cụm tiếng Anh, nghĩa tiếng Việt, lĩnh vực hoặc câu ví dụ; phân trang `40` mục/lần để luôn mượt trên máy tính và điện thoại.
- Hành động trên từng mục: `Nghe`, `Nghe câu`, `Lưu` (gom vào tab `Đã lưu`) và `+ Flashcard` (đẩy thẳng vào bộ thẻ ôn tập).

## Phím tắt hữu ích

| Phím | Chức năng | Khu vực |
| :--- | :--- | :--- |
| `1` – `4` | Chọn đáp án trắc nghiệm | Luyện đề & Trắc nghiệm |
| `Enter` | Chuyển sang câu tiếp theo | Luyện đề & Trắc nghiệm |
| `Space` | Lật thẻ Flashcard | Từ vựng & Flashcards |
| `Ctrl + Space` (hoặc `Cmd + Space`) | Nghe lại câu mẫu nhanh | Chép chính tả (Dictation) |

## Cài đặt, Dữ liệu & Backend tùy chọn (0 đồng)

Mở nút **Cài đặt** ở cuối thanh điều hướng bên trái để cấu hình:

- **Mục tiêu XP mỗi ngày:** Tùy chỉnh `10–500 XP` (mặc định `50 XP`).
- **Lưu trữ cục bộ (Offline-first):** Tiến độ, câu hỏi tự thêm, từ vựng mới, bản nháp, checklist, bài chép chính tả đã xong và mục từ điển đã lưu đều nằm trong `localStorage` của trình duyệt.
- **Sao lưu & phục hồi:** `Xuất dữ liệu (JSON)`, `Nhập JSON`, `Đặt lại dữ liệu`.
- **Supabase (tùy chọn):** Điền `Supabase Project URL` và `Supabase Anon Public Key` (`sb_publishable_...`) để bật **Đăng nhập / Đồng bộ (Cloud)** qua Magic Link (dùng bảng `user_progress` và `writing_submissions` có bật RLS).
- **Cloudflare Worker (tùy chọn):** Điền `Cloudflare Worker URL (Chấm AI)` để bật chấm bài viết bằng AI ngay trong Xưởng viết mà không lộ API key ở frontend.

## Kiến trúc triển khai

- **Đóng gói:** Ứng dụng web tĩnh **một tệp duy nhất** (`index.html`), không cần build step hay framework.
- **Hosting:** Cloudflare Pages triển khai tự động từ nhánh `main` của repository `luiseparrow-stack/ENG-STUDIO` → `https://eng-studio-5b0.pages.dev`.
- **Âm thanh & giọng nói:** Web Speech API (`speechSynthesis` và `SpeechRecognition`).
- **Đồng bộ & AI (tùy chọn):** Supabase (Auth + Postgres RLS) và Cloudflare Worker (proxy gọi Gemini API).

## Cập nhật lên website

1. Mở repository `luiseparrow-stack/ENG-STUDIO` trên GitHub.
2. Thay thế tệp `index.html` (hoặc cập nhật `README.md`) bằng phiên bản mới nhất và commit vào nhánh `main`.
3. Cloudflare Pages sẽ tự động build và cập nhật tại [https://eng-studio-5b0.pages.dev](https://eng-studio-5b0.pages.dev).
