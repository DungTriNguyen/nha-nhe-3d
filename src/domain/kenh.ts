/** Các kênh nhắn shop, theo thứ tự hiện trên web. Tệp riêng để trang khách không phải tải bộ kiểm dữ liệu zod. */
export const DS_KENH = ["zalo", "messenger", "instagram", "telegram"] as const;
export type Kenh = (typeof DS_KENH)[number];
/** Chưa có link thì để null: web vẫn soạn và chép lời nhắn, nút ghi "đang cập nhật". */
export type LienHe = Record<Kenh, string | null>;
