# Quy tắc cho người và AI làm trong repo này

Trả lời chủ shop bằng tiếng Việt. Kế hoạch nằm ở `tai-lieu/ke-hoach.md` trên máy chủ shop, không có trong repo. Đụng tới giao diện hay lời lẽ thì đọc `brand/README.md` trước.

- Chỉ commit, push, deploy khi chủ shop đồng ý. Mỗi việc một nhánh và một PR vào `main`, chủ shop tự gộp.
- **Repo công khai:** không để kế hoạch, giá vốn, lợi nhuận, nhà cung cấp, thông tin khách và người nhận quà, khóa bí mật.
- Không bịa đánh giá, số đã bán, chứng nhận, thông số. Dữ liệu mẫu gắn `demo: true`, số đo chưa đo thật gắn `soDoTam: true`.
- **Shop chỉ bán đồ in 3D** (ADR-005). Không thêm giấy gói, nơ, thẻ giấy hay thiệp vào web.
- **Chỉ bán theo bộ ba món** (ADR-007). Không thêm nút mua lẻ, không hiện giá riêng của từng món. Món nằm ngoài mọi bộ thì không có trên web (ADR-010).
- **Ngày cần, gửi thẳng cho ai, danh sách tên** ở trang đặt số lượng chỉ nằm trên máy khách và trong tin nhắn. Không đưa vào link, mã đối chiếu, hay gửi lên máy chủ.
- **Giao diện theo bộ nhận diện** (ADR-006): hoa văn in tên, ô màu, thẻ giá treo, tờ lịch bloc. Không chép bố cục hay ảnh từ web khác của chủ shop.
- Không hỏi số điện thoại, địa chỉ người nhận trên web.
- Ảnh món là ảnh chụp thật. Hình dựng phải ghi "Hình xem thử". Mẫu in chỉ nhận giấy phép ở ADR-003. Tránh nền đen đi với đỏ.
- **Trang quản trị** (ADR-008): không có ô cho giá vốn, lợi nhuận, nhà cung cấp, thông tin khách. Không đặt link từ trang khách. Mọi lượt đọc ghi đi qua `xuLyQuanTri`, nơi kiểm đăng nhập. Không mở cửa khi thiếu cấu hình.
- Món có điện chưa có kết luận hợp quy thì không bán.
- Tên thương hiệu chỉ viết ở `brand/brand.json` và `src/shared/config/brand.ts`. Mã món (`P5-xx`), gói và Worker (`gift-3d`) không mang tên thương hiệu.
- Màu, phông chữ, logo lấy từ `brand/`. Không viết mã màu cứng trong giao diện.
- **Mobile first.** Viết cho 360 px trước. Ô nhập từ 16 px, vùng bấm từ 44 px, không có thao tác chỉ dùng được bằng rê chuột.
- **SEO.** Trang mới phải có tiêu đề, mô tả, địa chỉ chuẩn, ảnh chia sẻ, có trong sitemap hoặc `noindex`. Địa chỉ đã lên mạng thì không đổi, buộc phải đổi thì ghi vào `slugCu`.
- Đổi thư viện, kiến trúc hay nguồn dữ liệu thì ghi lý do vào `docs/adr/` trước khi code.

## Code nằm ở đâu

```
src/app → src/features → src/shared → src/domain
src/app → src/data → src/content/*.json
```

- `domain/`: luật và kiểu dữ liệu, không biết gì về React. `chon-qua.ts` giữ luật chọn quà. Luật mới thì viết bài thử trong `tests/don-vi/` trước.
- `data/`: nơi duy nhất đọc `content/`. Trang đọc dữ liệu ở `app/` rồi truyền xuống.
- **Tệp do trang quản trị giữ** là `TEP_QUAN_TRI` ở `domain/noi-dung.ts`. Sau lần đăng đầu tiên, sửa các tệp này trong `content/` không còn tác dụng. Thêm trường thì cho giá trị mặc định, vì build đọc lại bản đã đăng bằng kiểu mới. `content/ban-chay.json` do máy dựng web ghi, trong repo luôn là số 0.
- **Hạn đặt** chỉ nằm ở `dip.json`, không ghi lại ngày ở chỗ khác. Tên mẫu mới của bộ thì `scripts/hoa-van.ts --thieu` tự vẽ hoa văn trước mỗi lần build.
- **Ảnh tải lên** (ADR-009) tên bắt đầu bằng `tai-`, ảnh gốc ở R2, máy dựng web làm các cỡ. Không commit `public/anh/tai-*`.
- `data/quan-tri/`: đăng nhập, bản nháp, đăng. `data/noi-dung.ts`: nội dung đang dùng. Cách cài và thử: `docs/trang-quan-tri.md`. Phần quản trị chạy trong trình duyệt chỉ nạp `data/noi-dung-sua.ts`, không nạp `data/index.ts`: tệp `.js` thì ai cũng tải được, kể cả nội dung món chưa bán.
- Lời mở đầu các trang và chính sách ở `content/trang.json`, câu hỏi ở `hoi-dap.json`, người bán ở `nguoi-ban.json` (ADR-011). Dòng chủ shop chưa chốt gắn `choDuyet: true`, trang hiện nhãn "Đề xuất", chỉ chủ shop được bỏ nhãn. Con số trong câu viết bằng mã như `{datCocPhanTram}`. `domain/con-thieu.ts` kể việc còn thiếu trước khi mở bán, còn việc nào thì các trang chung chưa lên Google. Sửa code của trang nào thì sửa `capNhat` trong `trang-thong-tin.ts`.
- `features/<tên>/`: chỉ dùng qua `index.ts`. `chon-qua` là phần gõ tên, hoa văn và chọn bộ, `goi-y` là tờ lịch dịp gần nhất và câu chọn quà, `dip` là tờ lịch, `so-luong` là phần dán danh sách tên, `nhan-tin` là hộp thoại nhắn shop, `quan-tri` là các màn hình quản trị.
- `shared/config/`: câu chữ, tên các kênh nhắn, thương hiệu. Không viết câu chữ thẳng trong giao diện.
- Trang quản trị ở `src/app/(quan-tri)/`, chỉ tiếng Việt, chữ ở `shared/config/chu-quan-tri.ts` và gọi thẳng, không qua `useChu()`.
- **Bản xem thử** dùng lại các tệp `than-*.tsx` của trang khách và chạy trong trình duyệt. Sửa giao diện một trang thì sửa ở đó, không đọc dữ liệu hay dùng API chỉ có ở máy chủ trong các tệp này.
- **Hai ngôn ngữ** (ADR-004): trang viết một lần ở `src/app/_trang/`, nhận `nn`; tệp trong `(vi)` và `(en)/en` chỉ gọi lại, thêm trang thì thêm cả hai. Sửa chữ tiếng Việt thì sửa luôn `src/content/en/*.json`, `src/shared/config/*.en.ts`.
- Link trong web dùng `LienKet`, không dùng `next/link`. Chữ ở phần chạy trên trình duyệt lấy bằng `useChu()`, không nạp `chu-theo.ts` vì sẽ kéo theo chữ của cả hai ngôn ngữ.
- Không dùng CSS module, vì bộ xử lý Tailwind đang nhận mọi tệp `.css`.
- Next.js 16 khác các bản cũ, đọc tài liệu trong `node_modules/next/dist/docs/` trước khi viết code.

## Trước khi commit

```bash
npm run typecheck && npm run lint && npm test
npm run preview                     # để chạy, mở cửa sổ khác cho hai lệnh dưới
npm run kiem-seo && npm run e2e
```

Đụng tới giao diện thì tự xem ở 390 px và 1440 px. Commit theo Conventional Commits.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
