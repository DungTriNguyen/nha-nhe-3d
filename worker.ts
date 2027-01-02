/**
 * Cửa vào của Worker. Dữ liệu trang quản trị trả lời ngay ở đây, không đi qua Next.js:
 * mở máy chủ Next.js tốn hơn 200 ms tính toán, gói miễn phí chỉ cho 10 ms mỗi lượt (ADR-008).
 * Mọi địa chỉ khác giao cho OpenNext như cũ.
 */
import type { MoiTruong } from "./src/data/quan-tri";
// @ts-expect-error: tệp này chỉ có sau khi build.
import web from "./.open-next/worker.js";

const worker = {
  async fetch(req: Request, env: MoiTruong, ctx: unknown): Promise<Response> {
    if (new URL(req.url).pathname.startsWith("/quan-tri/api/")) {
      // Nạp lúc cần, để khách mở trang thường không phải chờ phần này.
      const { xuLyQuanTri } = await import("./src/data/quan-tri");
      return xuLyQuanTri(req, env);
    }
    return web.fetch(req, env, ctx);
  },
};
export default worker;
