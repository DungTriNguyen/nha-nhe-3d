# gift-3d

Web bán quà in 3D có tên người nhận. Khách gõ tên, hoa văn cả trang in tên đó, rồi chọn một bộ ba món, sửa chữ trên từng món và nhắn tin cho shop để chốt. Không giỏ hàng, không thanh toán.

**Trạng thái:** bản chạy thử. Có trang chủ, 12 trang món, bốn bộ quà theo người nhận, trang 20/10, trang xem lại phần quà, nguồn mẫu; tiếng Việt và tiếng Anh; giao diện sáng và tối. Món, giá, số đo còn là số tạm nên mọi trang đang chặn Google.

**Techstack:** Next.js 16, React 19, TypeScript, Tailwind CSS 4, chạy trên Cloudflare Workers qua OpenNext.

## Chạy trên máy

Cần Node.js 22 trở lên.

```bash
npm install
cp .env.example .env
npm run dev          # http://localhost:3000
```

| Lệnh | Việc |
|---|---|
| `npm run dev` | Mở web để sửa, sửa là thấy ngay |
| `npm run preview` | Build rồi chạy trên trình giả lập Cloudflare, http://localhost:8787 |
| `npm run typecheck`, `npm run lint`, `npm test` | Kiểm kiểu, quy tắc code, luật và dữ liệu |
| `npm run kiem-seo` | Đi hết các trang của bản preview đang chạy, kiểm luật SEO |
| `npm run e2e` | Kiểm bằng trình duyệt ở sáu cỡ màn hình, kiểm tiếp cận |
| `npm run anh` | Thu nhỏ ảnh trong `assets-src/`, tạo ảnh chia sẻ |
| `npx tsx scripts/lay-noi-dung.ts --thu` | Lấy nội dung vừa đăng thử ở bản preview về `src/content/`, xem xong thì `git restore src/content` |
| `npm run hoa-van` | Vẽ lại hoa văn cho mọi tên mẫu, chạy khi đổi phông hay đổi cách vẽ. Tên mẫu mới thì lúc build tự vẽ |

## Biến lúc build

| Biến | Lúc xem thử | Khi mở web thật |
|---|---|---|
| `SITE_URL` | địa chỉ `workers.dev` của Worker | `https://` cộng tên miền thật |
| `DEPLOY_ENV` | `preview`, chặn Google | `production` |

Trên Cloudflare đặt ở **Settings → Build → Build variables and secrets**. Hai biến ghi cứng vào trang lúc build, đổi xong phải build lại.

## Sửa dữ liệu

Món, ảnh, bộ quà, dịp, chữ các trang, hỏi đáp, chính sách, link nhắn tin và thông tin người bán sửa ở trang quản trị `/quan-tri`, cách cài ở `docs/trang-quan-tri.md`. Từ lần đăng đầu tiên, các tệp đó trong repo (`TEP_QUAN_TRI` ở `src/domain/noi-dung.ts`) không còn tác dụng.

Phần còn lại: chỉ sửa tệp trong `src/content/`, không sửa code. Ghi thiếu hoặc sai thì build dừng và báo đúng chỗ. Phần chữ tiếng Anh ở tệp cùng tên trong `src/content/en/`.

| Tệp | Có gì |
|---|---|
| `mon.json` | Món in 3D, chỉ hiện trên web khi nằm trong một bộ quà: giá, kích thước, giới hạn chữ, ảnh, giấy phép mẫu. `hinh`: ảnh tách nền và màu ô. `gia`: phần cộng vào giá bộ, không hiện riêng. Thứ tự trong tệp là thứ tự trên trang chủ |
| `bo.json` | Bộ quà theo người nhận: tên mẫu in lên hoa văn, hợp với ai (`ai`), đúng ba món trong bộ, màu ô |
| `dip.json` | Trang dịp: ngày lễ, ngày mở, hạn đặt (cả web theo hạn này). Cần đủ ba bộ quà, `boDau` là bộ đứng đầu trang |
| `trang.json` | Tiêu đề, lời mở đầu, các mục chữ và chữ trên Google của các trang chung, gồm cả chính sách. `choDuyet`: dòng chưa chốt |
| `hoi-dap.json` | Câu hỏi đáp. `trangChu`: hiện thêm ở trang chủ |
| `dieu-khoan.json` | Cọc, số ngày báo lỗi, số lần sửa hình. Câu chữ gọi các số này bằng mã, ví dụ `{datCocPhanTram}` |
| `lien-he.json` | Link Zalo, Messenger, Instagram, Telegram |
| `nguoi-ban.json` | Tên, địa chỉ, mã số thuế người bán |
| `ban-chay.json` | Máy dựng web tự ghi, không sửa |

Món thật thì đổi `demo` thành `false` và thay ảnh tác giả bằng ảnh món shop in. Bộ quà chỉ lên Google khi mọi món bên trong đều là món thật.

Nhãn nút và tiêu đề các phần ở `chu-giao-dien.ts` và `chu-trang.ts` trong `src/shared/config/`.

Vì sao làm như vậy: `docs/adr/`. Quy tắc khi sửa: `AGENTS.md`. Nhận diện: `brand/README.md`.
