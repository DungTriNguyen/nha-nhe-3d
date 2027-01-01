import type { D1Database, R2Bucket } from "@cloudflare/workers-types";

/**
 * Những thứ Cloudflare đưa cho Worker. DB và KHO khai ở wrangler.jsonc, phần còn lại là secret (docs/trang-quan-tri.md).
 * Cái nào cũng có thể thiếu: bản dựng thử của nhánh không có, và chủ shop có thể chưa cài xong.
 */
export type MoiTruong = {
  DB?: D1Database;
  KHO?: R2Bucket;
  /** Tên đội trong Zero Trust, phần đứng trước .cloudflareaccess.com. */
  ACCESS_TEAM?: string;
  /** Mã AUD của ứng dụng Access đặt trước /quan-tri. */
  ACCESS_AUD?: string;
  /** Địa chỉ gọi Cloudflare dựng lại web. */
  DEPLOY_HOOK?: string;
  /** Chỉ dùng khi chạy bài thử: khóa công khai thay cho khóa của Access. */
  ACCESS_KHOA_THU?: string;
};
