# ADR-011: Sửa chữ các trang và chính sách ở trang quản trị

- **Trạng thái:** Đề xuất, 02/01/2027. Chủ shop duyệt bằng cách gộp PR này.
- Nối tiếp ADR-008 và ADR-010.

## Bối cảnh

- Lời mở đầu các trang nằm rải ở ba nơi: `chinh-sach.json`, `chu-trang.ts` và `chu-giao-dien.ts`. Chữ hiện trên Google nằm ở nơi thứ tư, `trang-thong-tin.ts`. Ba nơi sau là code nên chủ shop không sửa được.
- Câu hỏi đáp tìm bản tiếng Anh theo chính câu hỏi tiếng Việt. Sửa một dấu trong câu hỏi là mất bản dịch, build dừng.
- 25 dòng chính sách còn là đề xuất, chờ chủ shop chốt từng dòng.
- Cờ `demo` ở `dieu-khoan.json` giữ các trang chung không lên Google. Muốn bỏ cờ thì phải chốt hết dòng đề xuất và điền đủ người bán, nếu không build dừng. Cờ nói lại điều mà dữ liệu đã nói.

## Quyết định

1. **Mỗi trang một mục trong `trang.json`,** thay cho `chinh-sach.json`: tiêu đề, lời mở đầu, các mục chữ nếu có, chữ trên Google. Gồm trang chủ, đặt số lượng, cách đặt, hỏi đáp, ba trang chính sách, liên hệ, nguồn mẫu. Tên trên menu và ảnh chia sẻ vẫn ở code.
2. **Chưa đưa hết chữ vào trang quản trị.** Nhãn nút, tiêu đề các phần ở trang chủ, đoạn giải thích ở trang nguồn mẫu vẫn là code, vì gắn với cách trang hoạt động.
3. **Câu hỏi đáp có `slug` riêng,** không đổi khi sửa câu hỏi. Thêm, sửa, xóa được. Trang chủ cần ít nhất một câu, nhóm hết câu thì trang hỏi đáp không hiện nhóm đó.
4. **Chốt từng dòng.** Mỗi dòng đề xuất có nút Chốt riêng, không có nút chốt tất cả, vì chốt là cam kết với khách.
5. **Con số trong chính sách gõ bằng tên trong ngoặc nhọn,** ví dụ `{phần trăm cọc}`, lưu thành `{datCocPhanTram}`. Gõ sai tên thì ô báo ngay. Mọi câu trong `trang.json` và `hoi-dap.json` đều dùng được.
6. **Bỏ cờ `demo` của `dieu-khoan.json`.** Trang chung lên Google khi có ít nhất một món thật và không còn việc nào trong danh sách: dòng đề xuất, tên, địa chỉ, mã số thuế người bán, ít nhất một kênh nhắn. Màn hình Việc còn thiếu đọc đúng danh sách này.
7. **Ngày cập nhật của trang** là ngày muộn nhất trong: ngày sửa code, ngày sửa chữ của trang, ngày sửa các tệp mà trang đó in ra.
8. **Nội dung web không nằm trong tệp `.js` của trang quản trị.** Bản xem thử và bước kiểm lúc giữ nháp chạy trong trình duyệt, trước đây kéo theo cả `content/`. Tệp `.js` nằm ngoài cửa đăng nhập, nên ai có địa chỉ cũng đọc được món chưa bán. Giờ nội dung chỉ tới qua `/quan-tri/api`, và có bài thử giữ điều này.

## Đã cân nhắc

| Cách | Vì sao không chọn |
|---|---|
| Một ô soạn thảo cho cả trang chính sách | Mất nhãn Đề xuất theo từng dòng và khó giữ bản tiếng Anh khớp bản tiếng Việt |
| Đưa mọi chữ của web vào trang quản trị | Hàng trăm ô, phần lớn là nhãn nút, sửa nhầm thì khách không hiểu nút làm gì |
| Nút Mở bán để tự bỏ cờ `demo` | Thêm một việc phải nhớ, trong khi đủ điều kiện hay chưa thì máy tự biết |
| Trang tự thêm ở trang quản trị | Mỗi trang cần địa chỉ, chỗ trên menu, ảnh chia sẻ. Chưa có nhu cầu |
