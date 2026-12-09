# Thiệp Cưới Online — Văn Sơn & Lan Hương (17/01/2027)

Website thiệp cưới online hiện đại theo phong cách **Pastel Hàn Quốc**, tối ưu hiển thị trên di động (Zalo / Messenger / Facebook), tích hợp:
- Phong bì 3D dấu sáp mở thiệp + tự động phát nhạc nền
- Cánh hoa pastel rơi có chiều sâu, Hero parallax khung vòm & đếm ngược thời gian thực
- Tách riêng **Nhà Trai** (*Ông Trần Văn Hà & Bà Trương Thị Tuyên*) và **Nhà Gái** (*Ông Trần Văn Kỳ & Bà Nguyễn Thị Hường*)
- Lịch trình **dynamic riêng cho từng nhà** (Chiều 16/01, Sáng 17/01...) + lịch tháng 01/2027 vẽ vòng tròn trái tim SVG + nút Google Maps & Thêm vào Lịch (`.ics`)
- Album tự động nhận diện **~24 ảnh cưới** + Lightbox vuốt mượt trên điện thoại
- Xác nhận tham dự (**RSVP** — khách không cần nhập email) gửi thông báo HTML đẹp về email cá nhân của bạn qua `.env`
- **Sổ lưu bút công khai** trên Supabase miễn phí (cập nhật Realtime + thả tim)
- **Hộp mừng cưới QR** tách riêng Nhà Trai & Nhà Gái
- Trang **`/tao-thiep`** tạo link mời cá nhân hóa theo từng khách (tạo lẻ hoặc hàng loạt) và copy gửi nhanh 1 chạm

---

## 1. Thêm ảnh cưới, nhạc nền & mã QR (không cần sửa code)

| Nội dung | Thư mục | Quy ước tên file |
| :--- | :--- | :--- |
| **~24 ảnh cưới** | `public/images/gallery/` | Thả toàn bộ ảnh (`.jpg`, `.png`, `.webp`) — khuyên đặt `01.jpg` → `24.jpg` |
| **Ảnh chính & ảnh bìa Zalo** | `public/images/hero/` | `cover.jpg` (Hero), `groom.jpg` (Chú rể), `bride.jpg` (Cô dâu), `og-cover.jpg` (ảnh ngang 1200×630 cho Zalo/FB) |
| **Ảnh Câu chuyện tình yêu** | `public/images/story/` | `01.jpg`, `02.jpg`, `03.jpg`, `04.jpg` |
| **Mã QR Mừng Cưới** | `public/images/qr/` | `groom-qr.png` (Nhà Trai) & `bride-qr.png` (Nhà Gái) |
| **Nhạc nền** | `public/audio/` | Thả 1 file `.mp3` (VD: `wedding-music.mp3`, khuyên dưới 4MB) |

---

## 2. Chỉnh sửa giờ giấc, địa chỉ chữ, câu chuyện & STK ngân hàng

Mọi thông tin văn bản đều tập trung duy nhất tại file:
- `src/config/wedding.ts`

Bạn có thể chỉnh trực tiếp trong file này:
- Khung giờ mời dynamic riêng trong `families.groom.slots` và `families.bride.slots`
- Địa chỉ dạng chữ chi tiết (link Google Maps hai nhà đã gắn sẵn)
- Nội dung 4 mốc `loveStory`
- Tên ngân hàng & số tài khoản trong `gifts.groom` và `gifts.bride`

---

## 3. Cấu hình `.env.local` (Email RSVP & Supabase miễn phí)

Sao chép `.env.example` thành `.env.local` và điền thông tin:

### A. Gửi thông báo RSVP miễn phí bằng Gmail App Password
1. Vào tài khoản Google → **Bảo mật (Security)** → bật **Xác minh 2 bước (2-Step Verification)**.
2. Tìm mục **Mật khẩu ứng dụng (App Passwords)** → tạo mật khẩu mới (đặt tên `Wedding RSVP`) → copy chuỗi 16 ký tự.
3. Điền vào `.env.local`:
   ```env
   SMTP_HOST=smtp.gmail.com
   SMTP_PORT=465
   SMTP_SECURE=true
   SMTP_USER=email-cua-ban@gmail.com
   SMTP_PASS=xxxx xxxx xxxx xxxx
   RSVP_NOTIFY_EMAIL=email-nhan-thong-bao@gmail.com
   ```

### B. Kết nối Supabase miễn phí cho Sổ lưu bút & lưu RSVP
1. Tạo project miễn phí tại [supabase.com](https://supabase.com).
2. Vào **SQL Editor** → mở file `supabase/schema.sql`, copy toàn bộ và nhấn **Run**.
3. Vào **Project Settings → API** → copy `Project URL` và `anon public key` điền vào `.env.local`:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGci...
   ```

*(Lưu ý: Nếu chưa điền `.env.local`, web vẫn chạy mượt ở chế độ xem trước cục bộ để bạn thử giao diện trước.)*

---

## 4. Chạy trên máy & Deploy lên Vercel

Yêu cầu cài sẵn **Node.js 20+ (LTS)**:

```bash
npm install
npm run dev
```

Truy cập:
- Trang thiệp chính: `http://localhost:3000`
- Trang tạo link mời cá nhân hóa: `http://localhost:3000/tao-thiep`

Khi đưa lên **Vercel**: đẩy mã nguồn lên GitHub → Import vào Vercel → điền các biến trong `.env.local` vào **Settings → Environment Variables** → Deploy!
