# ADR-001: Next.js 16 và OpenNext trên Cloudflare Workers

- **Trạng thái:** Đã chấp nhận, 29/12/2026.

## Bối cảnh

Web trưng bày quà in 3D, khách nhắn tin để chốt. Cần Google đọc tốt, chạy nhanh trên điện thoại, và một shop nhỏ tự nuôi được lâu dài.

## Quyết định

- Next.js 16 (App Router), `@opennextjs/cloudflare`, Wrangler. Khung code chép một lần từ một web khác của chủ shop rồi đi riêng.
- Mọi trang công khai dựng sẵn lúc build. Không có `proxy.ts`, không có cơ sở dữ liệu (trang quản trị từ ADR-008 có D1 và R2, trang khách vẫn không đụng tới).
- `SITE_URL` và `DEPLOY_ENV` đọc lúc build, thiếu thì build dừng (`scripts/bien-build.ts`).
- Worker và gói tên `gift-3d`, không mang tên thương hiệu.

## Đã cân nhắc

| Cách | Vì sao không chọn |
|---|---|
| Hai web chung một repo | Đổi web này dễ làm hỏng web kia |
| Viết mới từ đầu | Làm lại toàn bộ phần đã chạy tốt |

## Hệ quả

- Lỗi ở phần khung phải sửa ở hai repo.
