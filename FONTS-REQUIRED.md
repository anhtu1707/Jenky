# ⚠️ QUAN TRỌNG: Tải Fonts Geist

Jenky cần 2 fonts từ Vercel để hiển thị đúng:

## Bước 1: Tải Fonts

Truy cập: **https://vercel.com/font**

Tải 2 files:
1. **GeistVF.woff2** (Geist Sans Variable)
2. **GeistMonoVF.woff2** (Geist Mono Variable)

## Bước 2: Đặt Fonts

Đặt 2 files vào thư mục:
```
G:\AI\app\Jenky\frontend\public\fonts\
```

Cấu trúc cuối cùng:
```
frontend/
└── public/
    └── fonts/
        ├── GeistVF.woff2
        └── GeistMonoVF.woff2
```

## Bước 3: Restart Frontend

Sau khi đặt fonts:
1. Dừng frontend (Ctrl+C)
2. Chạy lại: `npm run dev`
3. Mở: http://localhost:3001

## Kiểm Tra

Fonts đã load đúng khi:
- ✅ Chữ trông sắc nét, hiện đại
- ✅ Headings có letter-spacing âm (chữ sát nhau)
- ✅ Code/numbers dùng monospace font
- ✅ Không có font fallback (Arial, sans-serif)

---

**Không có fonts = Giao diện trông "thiếu thiếu"**
