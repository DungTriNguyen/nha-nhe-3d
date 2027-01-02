# ADR-006: Giao diện theo bộ nhận diện, không dùng bố cục của web khác

- **Trạng thái:** Đã chấp nhận, 30/12/2026. Chủ shop yêu cầu.

## Bối cảnh

- Bản chạy thử thứ hai lấy khung code của một web khác của chủ shop rồi chỉ đổi màu, phông, logo. Đầu trang, ảnh lớn và cách xếp món vì thế giống web đó.
- Khi bỏ hộp quà giấy (ADR-005), phần dễ nhận ra nhất của bộ nhận diện cũng mất theo: hoa văn in tên người nhận, ô màu, thẻ giá, tờ lịch.

## Quyết định

1. **Hoa văn in tên là hình nền của web.** Tên khách gõ xen chiếc nơ, lặp kín. Gõ tên là cả trang đổi theo. Đây không phải giấy gói để bán, trang chủ và trang món nói rõ điều này. Quyết định chỉ bán đồ in 3D ở ADR-005 giữ nguyên.
2. **Cách vẽ hoa văn:** một hàm ở `src/shared/lib/hoa-van.ts` vẽ tên lên canvas, CSS dùng làm `mask` rồi tô màu. Tên mặc định được vẽ sẵn bằng `npm run hoa-van`, nên không có JavaScript vẫn thấy.
3. **Món tách nền đứng trên ô màu**, tên và giá ở thẻ treo. Ảnh tách nền ghi ở `hinh` trong `mon.json`, thiếu thì ô dùng ảnh chụp. Ảnh gốc cắt ở mép nào thì ghi `canh` để áp sát mép đó.
4. **Không ghép tên lên món.** Tên chỉ nằm ở nền phía sau, vì khách dễ tưởng đó là ảnh món thật (ADR-005, điều 5).
5. **Đầu trang** chỉ có thực đơn, logo ở giữa, hộp quà đang chọn và nút nhắn shop. Đổi ngôn ngữ, đổi sáng tối nằm ở chân trang và thực đơn điện thoại. Không có dải thông báo.
6. **Trang chủ** theo thứ tự của bộ nhận diện: mở đầu, dịp gần nhất, câu chọn quà, bộ quà, các món trong bộ, đặt số lượng, hỏi đáp.
7. **Màu ô món** nằm ở `brand/mau.css`, giống nhau ở mọi bảng màu.

## Đã cân nhắc

| Cách | Vì sao không chọn |
|---|---|
| Chỉ đổi đầu trang, giữ phần dưới | Phần dưới vẫn là lưới ảnh chữ nhật như web kia |
| Giữ hộp quà làm hình minh họa | Khách dễ tưởng shop bán hộp quà |
| Vẽ hoa văn bằng SVG chữ thật | Phông phải nhúng vào từng SVG, nặng hơn |

## Hệ quả

- Ngày lễ trên trang chủ tính bằng `src/domain/lich.ts`, gồm cả Tết theo âm lịch. Hạn nhắn trước là con số ước lượng, đổi ở `NHAN_TRUOC_NGAY`.
- Món mới muốn đứng trên ô màu thì cần thêm một ảnh tách nền `tach-<slug>.png` trong `assets-src/`.
- Đổi phông tiêu đề thì chạy lại `npm run hoa-van`. Tên mẫu mới thì máy dựng web tự vẽ (ADR-010).
- Câu chọn quà dựa vào `ai` của từng bộ quà, do shop tự ghi.

## Bổ sung 1/1/2027: hiệu ứng gói quà

- Chủ shop yêu cầu một hiệu ứng để nhớ: khách chọn món thì món bay vào hộp, nắp đóng, chiếc nơ hiện cùng tên người nhận. Từ ADR-007 khách chọn cả bộ nên ba món cùng bay.
- Hộp chỉ hiện dưới hai giây lúc bấm chọn, không nằm cố định trên trang nào, nên không trái với lý do đã bỏ hộp quà ở bảng trên. Bảng xem lại ghi rõ quà không kèm hộp hay nơ.
- Chuyển động viết bằng CSS, dùng lại ảnh món đang hiện trên trang nên không tải thêm ảnh. Máy bật giảm chuyển động thì không chạy.
- Đây là hiệu ứng duy nhất của web, không thêm cái thứ hai.
