# ADR-005: Chỉ bán đồ in 3D, bỏ hộp quà giấy

- **Trạng thái:** Đã chấp nhận, 30/12/2026. Chủ shop quyết định. Phần lấy lẻ ở điều 3 và điều 4 thay bằng ADR-007.

## Bối cảnh

- Bản chạy thử đầu tiên lấy hộp quà bọc giấy in tên làm trung tâm: khách chọn giấy, nơ, thẻ, thiệp rồi mới tới món.
- Shop chỉ bán đồ in 3D. Hộp, giấy, nơ, thẻ, thiệp đều không in 3D.

## Quyết định

1. Bỏ hẳn hộp, giấy, nơ, thẻ giấy, thiệp khỏi web, dữ liệu và lời nhắn.
2. Trung tâm là **tên người nhận**. Khách gõ tên một lần, lưới món cho biết ngay món nào ghi vừa. Chữ trên từng món sửa riêng được.
3. Mỗi món một trang `/mon/<slug>`. Bộ quà theo người nhận ở `/qua/<slug>` là vài món hợp nhau, lấy cả bộ hay lấy lẻ đều được.
4. Phần quà đang chọn nhớ trên máy khách, dùng chung cho mọi trang, tối đa sáu món. Nhiều hơn thì nhắn shop. Vẫn không giỏ hàng, không thanh toán trên web.
5. Tên khách gõ chỉ hiện bằng chữ thường của web. Không ghép tên lên ảnh món, vì khách dễ tưởng đó là ảnh món thật.

## Hệ quả

- Không còn hình dựng nào trên web, mọi ảnh là ảnh chụp bản in.
- Shop muốn nhận thêm việc gói quà thì viết ADR mới.
