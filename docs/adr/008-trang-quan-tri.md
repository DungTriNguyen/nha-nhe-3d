# ADR-008: Trang quản trị, nội dung ở D1, ảnh ở R2

- **Trạng thái:** Đề xuất, 02/01/2027. Chủ shop đã chọn D1 và R2, duyệt phần còn lại bằng cách gộp PR này.
- Thay câu "không có cơ sở dữ liệu" ở ADR-001.

## Bối cảnh

- Muốn đổi link Zalo, giá hay một câu chữ thì phải sửa tệp JSON rồi gộp PR. Chủ shop cần tự sửa trên điện thoại.
- Repo công khai: giá cũ và bản nháp không nên nằm trong lịch sử git.
- Gói miễn phí của Workers chỉ cho 10 ms tính toán mỗi lượt, không đủ chắc để vẽ trang cho khách lúc mở.

## Quyết định

1. **Trang khách vẫn dựng sẵn.** Bấm Đăng thì Worker ghi bản mới vào D1, chép sang R2, rồi gọi Deploy Hook để Cloudflare dựng lại web. Mất 1 đến 2 phút. D1 hay R2 trục trặc thì khách vẫn xem được.
2. **D1 giữ hai bảng:** `nhap` (mỗi tệp nội dung một bản nháp, có số phiên bản để hai máy không ghi đè nhau) và `ban_dang` (mỗi lần đăng một dòng, chứa trọn nội dung, không xóa). Bảng tự tạo khi mở trang quản trị lần đầu.
3. **Danh sách tệp do trang quản trị giữ** là `TEP_QUAN_TRI` trong `src/domain/noi-dung.ts`, mỗi đợt thêm vài tệp. Trước lần đăng đầu tiên thì lấy bản trong repo. Từ lần đăng đầu tiên, máy dựng web chép bản ở R2 đè lên các tệp này (`scripts/lay-noi-dung.ts`), nên sửa chúng trong repo không còn tác dụng.
4. **Chỉ đăng khi qua hết luật của shop.** Cùng một hàm `taoKho` kiểm lúc đăng và lúc build, ở cả hai ngôn ngữ.
5. **Quay lại bản cũ** là lấy nội dung cũ về làm bản nháp, xem lại rồi đăng như thường.
6. **Đăng nhập bằng Cloudflare Access** đặt trước `/quan-tri`. Worker tự kiểm lại chữ ký của Access ở mọi lượt gọi dữ liệu bằng thư viện `jose`. Thiếu cấu hình thì khóa.
7. **Trang quản trị nằm chung Worker, chung repo** với web: một lần dựng, dùng chung luật và kiểu dữ liệu. Không có link nào từ trang khách, luôn `noindex`.
8. **Dữ liệu quản trị không đi qua Next.js.** `worker.ts` trả lời `/quan-tri/api` rồi mới giao phần còn lại cho OpenNext. Đo trên máy, lượt đầu qua Next.js mất khoảng 270 ms, đi thẳng còn khoảng 100 ms.
9. **Ảnh** (đợt sau) lưu ở R2, mỗi ảnh có sẵn các cỡ như `scripts/anh.ts` đang làm.

## Đã cân nhắc

| Cách | Vì sao không chọn |
|---|---|
| Ghi thẳng vào GitHub | Giá cũ và bản nháp lộ trong repo công khai, sau này có sổ đơn vẫn phải thêm cơ sở dữ liệu |
| Vẽ trang lúc khách mở, đổi trong vài giây | Cần gói trả tiền mới chắc, thêm R2 và D1 vào đường đi của khách |
| Worker riêng cho trang quản trị | Hai lần dựng, hai chỗ cấu hình, khó xem thử đúng như khách thấy |
| Drizzle | Hai bảng, vài câu lệnh, chưa cần |

## Hệ quả

- Worker cần ba secret: `ACCESS_TEAM`, `ACCESS_AUD`, `DEPLOY_HOOK`. Cách cài ở `docs/trang-quan-tri.md`.
- Lượt đầu sau khi Worker ngủ, và lượt bấm Đăng, tốn khoảng 20 đến 50 ms tính toán, quá mức 10 ms của gói miễn phí. Cloudflare cho quá mức nếu thỉnh thoảng mới xảy ra. Nếu chủ shop hay gặp lỗi 1102 thì giảm phần kiểm lúc đăng, hoặc lên gói trả tiền.
- Khóa build của Cloudflare phải có quyền D1 để lần deploy đầu tự tạo cơ sở dữ liệu.
- Trang quản trị không có ô nào cho giá vốn, lợi nhuận, nhà cung cấp hay thông tin khách.
- Đổi kiểu dữ liệu của tệp trong `TEP_QUAN_TRI` thì bản đã đăng phải vẫn đọc được, nếu không build sẽ dừng.
