# Trang quản trị: cài đặt và cách dùng

Trang ở địa chỉ `/quan-tri` của web. Vì sao làm như vậy: `docs/adr/008-trang-quan-tri.md`.

## Cài lần đầu trên Cloudflare

Chưa xong thì trang quản trị tự khóa và ghi rõ còn thiếu gì. Web của khách chạy bình thường.

1. **Bật R2.** Vào [R2](https://dash.cloudflare.com/?to=/:account/r2/overview), đăng ký gói miễn phí. Cloudflare đòi khai thẻ.
2. **Cho khóa build thêm quyền D1.** Ở Worker của web, mở Settings, Build, xem tên khóa ở dòng API token. Vào [API Tokens](https://dash.cloudflare.com/profile/api-tokens), sửa khóa đó, thêm quyền **Account, D1, Edit**.
3. **Gộp PR, đợi deploy xong.** Cloudflare tự tạo cơ sở dữ liệu D1 `gift-3d` và kho R2 `gift-3d-kho`.
4. **Bật Zero Trust.** Vào [Zero Trust](https://dash.cloudflare.com/?to=/:account/one), đặt tên đội, chọn gói Free. Cloudflare đòi khai thẻ.
5. **Đặt cửa đăng nhập.** Zero Trust, Access controls, Applications, Create new application, Self-hosted and private, Add public hostname. Chọn địa chỉ web, ô Path ghi `quan-tri`. Thêm một policy Allow, phần Include chọn Emails rồi ghi đúng email của chủ shop. Đừng chọn Everyone, vì khi đó ai có email cũng vào được.
6. **Tạo nút dựng web.** Ở Worker, mở Settings, Build, Deploy Hooks, tạo một cái cho nhánh `main` rồi chép địa chỉ. Ai có địa chỉ này cũng bắt web dựng lại được, nên không gửi cho ai.
7. **Thêm ba biến loại Secret.** Ở Worker, mở Settings, Variables and Secrets:

| Tên | Giá trị |
|---|---|
| `ACCESS_TEAM` | Tên đội ở bước 4 |
| `ACCESS_AUD` | Mã AUD của ứng dụng ở bước 5 |
| `DEPLOY_HOOK` | Địa chỉ ở bước 6 |

Mở `/quan-tri` rồi đăng nhập sau bước 5 thì trang hiện sẵn hai giá trị đầu để chép.

Khi web đổi sang tên miền thật, thêm tên miền đó vào ứng dụng Access. Quên thì trang quản trị ở tên miền mới khóa, không mở.

## Dùng hằng ngày

- **Việc còn thiếu:** những việc phải xong trước khi mở bán, như link nhắn tin, người bán, dòng chính sách chưa chốt, món chưa có ảnh thật. Bấm vào việc nào thì tới đúng chỗ sửa. Xong hết thì Google mới thấy các trang.
- **Món và ảnh:** thêm món, sửa tên, lời tả, giá, số đo, số ngày làm, chỗ ghi tên, ảnh. Câu tiếng Anh nằm ngay dưới câu tiếng Việt. Giá từng món cộng lại thành giá cả bộ, khách chỉ thấy giá cả bộ.
- **Bán và ngừng bán:** món hiện trên web khi nằm trong một bộ quà. Món mới thì giữ nháp rồi vào trang bộ, chọn món đó. Ngừng bán một món là vào bộ, chọn món khác thay chỗ. Link cũ của món ngừng bán tự sang trang bộ.
- **Bộ quà:** chọn ba món, tên mẫu in trên nền, màu, lời tả, hợp với ai, bán ở dịp nào. Giá bộ tự cộng. Mỗi dịp cần ít nhất ba bộ, mỗi kiểu người nhận cần ít nhất một bộ, thiếu thì trang báo ngay.
- **Dịp:** ngày mở và hạn đặt gõ bằng số ngày trước ngày lễ, sang năm sau vẫn đúng. Sửa lời giới thiệu, gợi ý, bộ đứng đầu.
- **Chữ và chính sách:** tiêu đề và lời mở đầu của từng trang, các bước ở trang Cách đặt, các mục chính sách, câu hỏi đáp. Dòng chính sách nào gắn nhãn Đề xuất thì bấm Chốt khi bạn đồng ý, web bỏ nhãn và dòng đó thành lời cam kết.
- **Con số trong câu:** gõ `{phần trăm cọc}` thay cho số 50, sau này đổi tiền cọc ở Thông tin shop thì mọi câu đổi theo. Trang sửa có bảng tên các con số.
- **Ảnh:** chọn thẳng từ điện thoại. Trang tự thu nhỏ và xóa vị trí chụp trước khi gửi. Ảnh tách nền là ảnh đã xóa phông, trên iPhone nhấn giữ vào món trong ảnh rồi lưu ra.
- **Xem thử:** mở mọi trang của web bằng bản nháp, y như khách sẽ thấy, có tiếng Anh và cỡ điện thoại.
- **Giữ nháp:** lưu lên máy chủ, khách chưa thấy. Mở máy khác vẫn sửa tiếp được.
- **Xem lại và đăng:** so cũ với mới, bấm Đăng lên web, 1 đến 2 phút sau web đổi.
- **Quay lại bản này:** lấy nội dung của lần đăng cũ về làm bản nháp, xem lại rồi đăng.

## Khi có trục trặc

| Thấy gì | Làm gì |
|---|---|
| "Web dựng lâu hơn thường lệ" | Bấm Dựng lại. Vẫn vậy thì mở Worker, Deployments, xem lần dựng gần nhất báo gì |
| Build báo "Không đọc được nội dung đã đăng trong kho R2" | Khóa build mất quyền R2, hoặc nội dung đã đăng không hợp với kiểu dữ liệu mới trong code. Web đang chạy không bị gì |
| Build báo "Kho R2 không còn ảnh" | Có ảnh bị xóa tay trong kho R2. Mở món đó chọn lại ảnh rồi đăng, hoặc quay lại bản đăng cũ |
| "Không mở được tệp này" khi chọn ảnh | Máy không đọc được kiểu tệp đó. Chụp lại màn hình tấm ảnh, hoặc lưu thành JPEG rồi chọn lại |
| "Chưa nhận ra bạn" sau khi đã đăng nhập | `ACCESS_TEAM` hoặc `ACCESS_AUD` ghi sai |

Muốn bỏ hẳn nội dung đã đăng, về lại bản trong repo: xóa tệp `noi-dung/ban-dang.json` trong kho R2 rồi dựng lại web. Trong D1 vẫn còn đủ các lần đăng.

## Ai vào được, ai không

- Hai lớp khóa: Cloudflare Access hỏi email trước, rồi Worker tự kiểm lại chữ ký, hạn dùng và đúng ứng dụng ở từng lượt đọc ghi. Thiếu một trong các biến ở trên thì khóa hết.
- Trang web khác không mượn được phiên đăng nhập của bạn để ghi, và không nhúng được trang quản trị vào khung.
- Nháp, nội dung chưa đăng và ảnh gốc chỉ đọc được sau khi đăng nhập. Món chưa nằm trong bộ nào thì cả chữ lẫn ảnh đều chưa lên web.
- Ai vào được hộp thư của chủ shop thì vào được trang quản trị, nên bật xác minh hai bước cho email đó.

## Cho người sửa code

- Thêm một tệp nội dung vào trang quản trị: khai kiểu ở `noiDungSchema` trong `src/domain/noi-dung.ts`, thêm vào `src/data/noi-dung.ts` và `src/data/noi-dung-sua.ts`, rồi khai ô ở `src/features/quan-tri/`. Trang nào in tệp đó thì thêm vào `dung` ở `trang-thong-tin.ts`.
- Thêm trường mới vào tệp đã có: cho giá trị mặc định, vì bản đã đăng chưa có trường này.
- Bản xem thử vẽ bằng các tệp `than-*.tsx`, cùng thành phần với trang khách. Các thành phần này chạy được cả ở máy chủ lẫn trình duyệt, nên không đọc dữ liệu bên trong, chỉ nhận qua tham số.
- Món, bộ quà, dịp, trang, câu hỏi dùng chung khung `sua-muc.tsx`. Mỗi loại có một cặp `*-form.ts` (đổi dữ liệu thành chữ trong ô và ngược lại, không có React) và `sua-*.tsx` (xếp các ô).
- Tên mẫu mới: bản xem thử vẽ hoa văn trong trình duyệt, máy dựng web vẽ bằng `scripts/hoa-van.ts --thieu` (ADR-010).
- Ảnh tải lên: `src/domain/anh-tai.ts` đặt tên, `scripts/anh-tai-len.ts` làm các cỡ lúc dựng web (ADR-009).
- `npm run dev` vào thẳng trang quản trị, không cần đăng nhập. `npm run preview` kiểm đăng nhập thật bằng khóa thử do `scripts/khoa-thu.ts` tạo.
- Thử cả vòng trên máy: đăng ở `npm run preview`, chạy `npx tsx scripts/lay-noi-dung.ts --thu`, xem `git diff src/content`, `npx tsx scripts/hoa-van.ts --thieu` nếu có tên mẫu mới, rồi `git restore src/content`, xóa `public/anh/tai-*` và tệp mới trong `public/hoa-van/`.
