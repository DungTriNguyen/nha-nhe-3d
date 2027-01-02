# ADR-007: Chỉ bán theo bộ ba món, không bán lẻ

- **Trạng thái:** Đề xuất, 01/01/2027. Chủ shop duyệt bằng cách gộp PR này.
- Thay điều 3 và điều 4 của ADR-005 về chuyện lấy lẻ từng món.

## Bối cảnh

- Trước đây khách chọn từng món trong lưới 12 món, tối đa sáu món. Bộ quà chỉ là lối tắt.
- Người đi mua quà thường chỉ biết tặng ai, chưa biết chọn món nào.

## Quyết định

1. **Mỗi bộ đúng ba món cho một người nhận:** mẹ, người yêu, thầy cô, đồng nghiệp. Một phần quà là một bộ, chọn bộ khác thì thay hẳn bộ cũ. Luật nằm ở `chonBo` và `docQua` trong `src/domain/chon-qua.ts`, kể cả khi đọc từ link.
2. **Món vẫn có trang riêng** để khách xem ảnh, cỡ, lưu ý và nguồn mẫu. Trang món ghi rõ món thuộc bộ nào, giá cả bộ, và nút đặt là đặt cả bộ.
3. **Chỉ hiện giá cả bộ.** `gia` của từng món trong `mon.json` là phần cộng vào giá bộ, không hiện lên web, không khai trong dữ liệu có cấu trúc.
4. **Món phải nằm trong một bộ, người nhận nào cũng phải có bộ.** Sai thì build dừng. ADR-010 đổi ý đầu: món ngoài bộ thì không hiện trên web.
5. **Câu chọn quà** còn hai chỗ trống: tặng ai thì ra bộ, nhân dịp gì thì ra hạn nhắn shop. Bỏ tầm giá, vì mỗi người nhận chỉ có một bộ.
6. **Cần từ mười bộ** thì nhắn shop báo giá như trước.

## Hệ quả

- Mười một món cũ ngừng bán, thay bằng mười một mẫu mới theo ADR-003. Chỉ giữ thẻ tên viền hoa.
- Sáu địa chỉ món cũ có món thay tương tự thì chuyển hướng bằng `slugCu`. Món cũ không có món thay thì trả trang không tìm thấy, vì web chưa từng lên Google.
- Link phần quà cũ có món lẻ thì mở ra lời mời chọn bộ khác.
- Ảnh dựng trên máy hoặc do AI tạo không dùng làm ảnh món, kể cả khi tác giả mẫu đăng. Khi nhận mẫu mới thì phải xem dữ liệu đi kèm trong tệp ảnh.
