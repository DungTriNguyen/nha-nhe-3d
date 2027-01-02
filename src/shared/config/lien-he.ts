import type { Kenh } from "@/domain/lien-he";

/**
 * Tên các kênh nhắn shop. Link nằm ở content/lien-he.json, chủ shop sửa trong trang quản trị.
 * nhanSan: kênh cho điền sẵn nội dung qua link. Zalo và Instagram không cho, nên khách dán vào.
 */
export const kenhNhan: Record<Kenh, { ten: string; nhanSan: boolean }> = {
  zalo: { ten: "Zalo", nhanSan: false },
  messenger: { ten: "Messenger", nhanSan: true },
  instagram: { ten: "Instagram", nhanSan: false },
  telegram: { ten: "Telegram", nhanSan: true },
};
