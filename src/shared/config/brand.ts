import brand from "@brand/brand.json";

/** Nơi duy nhất trong code đọc brand/brand.json. Đổi thương hiệu thì sửa ở brand/, không sửa từng trang. */
export const thuongHieu = {
  ten: brand.name,
  cauHieu: brand.tagline,
  /** Tiêu đề trang chủ và ảnh chia sẻ luôn ghi kèm ngành hàng. */
  nganhHang: { vi: "quà in 3D có tên người nhận", en: "3D printed gifts with their name" },
} as const;

/** Màu thanh trình duyệt trên điện thoại, bằng nền của giao diện đang dùng. */
export const mauTrinhDuyet = { toi: brand.themes.toi.tokens.nen, sang: brand.themes.mo.tokens.nen } as const;
