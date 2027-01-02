# ADR-009: Ảnh món chủ shop tải lên

- **Trạng thái:** Đề xuất, 02/01/2027.
- Làm rõ điểm 9 của ADR-008.

## Bối cảnh

- Chủ shop chụp món bằng điện thoại rồi thay ảnh ngay trong trang quản trị, không qua repo.
- Trang khách cần mỗi ảnh khoảng 10 cỡ, hai định dạng AVIF và WebP, để điện thoại không tải ảnh to.
- Worker gói miễn phí chỉ có 10 ms tính toán mỗi lượt, không thu nhỏ ảnh được. Safari chưa xuất được WebP hay AVIF từ trình duyệt.
- Đo trên máy 4 nhân: nén đủ cỡ cho một ảnh 2000 px mất 15 giây với mức nén của `npm run anh`, 2,4 giây với mức nhẹ hơn, tệp chỉ nặng thêm 3%.

## Quyết định

1. **Trình duyệt vẽ lại ảnh trước khi gửi:** cạnh dài tối đa 2000 px, JPEG. Ảnh tách nền thì cắt viền trống, PNG, tối đa 1600 px. Vẽ lại nên vị trí chụp và tên máy không còn trong tệp.
2. **R2 giữ ảnh gốc** ở `anh/<tên>`. Tên gồm mã nội dung và cỡ ảnh, ví dụ `tai-3f2a9c01be447d10-2000x1500`. Cùng một ảnh thì cùng tên, không ghi đè, không xóa, nên quay lại bản đăng cũ vẫn còn ảnh.
3. **Máy dựng web thu nhỏ ảnh** bằng `sharp` như ảnh trong repo, ở `scripts/anh-tai-len.ts`. Các cỡ đã làm được gói thành một tệp `anh/da-thu-nho.tar` cất lại vào R2, lần dựng sau chỉ làm ảnh mới. Mất gói này thì dựng lại từ ảnh gốc.
4. **Khách chỉ tải ảnh tĩnh** đi kèm bản dựng, không đọc R2. Chỉ ảnh của món đang bán mới được chép vào bản dựng (ADR-010).
5. **Trang quản trị và bản xem thử** đọc ảnh gốc qua `/quan-tri/api/anh`, phải đăng nhập.
6. **Ảnh tải lên chỉ có hai loại:** ảnh chụp món shop in, và hình dựng (web ghi "Hình xem thử"). Không có lựa chọn cho ảnh mượn.

## Đã cân nhắc

| Cách | Vì sao không chọn |
|---|---|
| Cloudflare Images, hoặc đổi cỡ lúc khách mở | Thêm một dịch vụ vào đường đi của khách, hết hạn mức thì mất ảnh |
| Trình duyệt tự làm đủ cỡ | Safari không xuất được WebP, AVIF. Gửi 20 tệp mỗi ảnh bằng mạng điện thoại dễ đứt |
| Đẩy ảnh vào GitHub | Cần khóa ghi repo, lịch sử git phình mãi |

## Hệ quả

- Lần đăng có ảnh mới dựng lâu hơn vài giây mỗi ảnh.
- Khóa build cần quyền R2 Edit, khóa Cloudflare tự tạo đã có sẵn quyền này. Không ghi được gói thì build vẫn chạy, chỉ chậm hơn.
- Ảnh tải lên rồi không dùng vẫn nằm trong R2. Mỗi ảnh dưới 3 MB, mức miễn phí là 10 GB.
