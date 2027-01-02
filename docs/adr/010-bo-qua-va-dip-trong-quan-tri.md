# ADR-010: Sửa bộ quà và dịp, thêm món, ngừng bán món

- **Trạng thái:** Đề xuất, 02/01/2027. Chủ shop duyệt bằng cách gộp PR này.
- Thay điều 4 của ADR-007 về món nằm ngoài bộ.

## Bối cảnh

- Trước đây món nằm ngoài mọi bộ thì build dừng, nên không thêm được món mới khi chưa có chỗ trong bộ nào, cũng không rút được một món đang bán.
- Hạn đặt của từng dịp ghi ở hai nơi: `dip.json` cho trang dịp, một bảng trong code cho trang chủ và trang cách đặt. Sửa một nơi ở trang quản trị thì nơi kia vẫn nói hạn cũ.
- Mỗi bộ in một tên mẫu lên hoa văn. Hoa văn đó vẽ sẵn bằng Chromium trên máy người viết code. Máy dựng web của Cloudflare không có Chromium, nên đổi tên mẫu ở trang quản trị thì không có hoa văn.

## Quyết định

1. **Món hiện trên web khi nằm trong một bộ.** Thêm món là tạo món rồi xếp vào bộ. Ngừng bán là đưa món khác vào thay ở bộ đó. Món ngoài bộ vẫn giữ trong trang quản trị để dùng lại. Bỏ trường `trangThai` của món vì nói cùng một việc.
2. **Địa chỉ món đã ngừng bán chuyển về bộ từng có món đó,** chuyển tạm (307) vì món có thể bán lại. Máy chủ ghi tên bộ vào `boCu` của món lúc đăng. Món chưa từng lên web thì không có địa chỉ.
3. **Nhãn món mẫu của bộ tự tính:** còn một món mẫu thì cả bộ là mẫu. Bỏ trường `demo` của bộ.
4. **Hoa văn vẽ lúc dựng web** bằng `sharp`, chung một cách tính chỗ với bản vẽ trong trình duyệt. `sharp` không đọc được woff2 nên thêm `brand/chu/sansitaswashed-800.ttf`, tách từ chính phông đang dùng, không gửi cho khách. Không còn cần Chromium để vẽ hoa văn.
5. **Dịp còn dưới ba bộ thì trang dịp mất,** nên biểu mẫu không cho bỏ bộ khiến dịp xuống dưới ba.
6. **Hạn đặt chỉ lấy từ `dip.json`.** Trang chủ, trang dịp, trang cách đặt cùng đọc một nơi. Câu về lịch ở đầu trang dịp do web tự ghi từ ngày mở và hạn đặt. Dịp sinh nhật không có ngày cố định nên ghi số ngày phải nhắn trước ngày sinh, câu ở đầu trang và tờ lịch cùng theo số đó.
7. **Ngày mở và hạn đặt gõ bằng số ngày trước ngày lễ,** vì ngày lễ tự sang năm sau còn số ngày thì giữ nguyên. Lời giới thiệu còn ghi ngày không khớp lịch thì biểu mẫu nhắc.
8. **Dịp không có ảnh bìa riêng.** Trường `anhBia` không hiện ở trang nào nên bỏ. Ảnh chia sẻ của dịp là ba món của bộ đứng đầu.
9. **Chưa thêm, xóa được bộ quà và dịp.** Hai thứ này kéo theo câu chọn quà, tờ lịch và lời lẽ ở nhiều trang.

## Đã cân nhắc

| Cách | Vì sao không chọn |
|---|---|
| Nút Ngừng bán riêng, lưu trạng thái | Hai chỗ cùng nói món có bán hay không thì sẽ có lúc lệch nhau |
| Món ngừng bán vẫn giữ trang, ghi hết hàng | Khách tới trang không mua được gì, trong khi trang bộ có món thay |
| Trình duyệt ở trang quản trị vẽ hoa văn rồi gửi lên R2 | Thêm một loại tệp phải giữ, mất tệp thì build hỏng |
| Cài Chromium trên máy dựng web | Tải thêm hơn 100 MB mỗi lần dựng |
