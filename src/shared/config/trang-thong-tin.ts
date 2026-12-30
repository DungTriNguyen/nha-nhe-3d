import type { NgonNgu } from "@/domain/ngon-ngu";

/**
 * Các trang thông tin: tên trên menu và phần SEO. Chân trang, sitemap cùng đọc ở đây.
 * Sửa nội dung trang nào thì sửa capNhat của trang đó, vì sitemap báo ngày này cho Google.
 */
export const trangThongTin = {
  "nguon-mau": {
    ten: "Nguồn mẫu và ảnh",
    seo: {
      tieuDe: "Nguồn mẫu 3D và ảnh trên web",
      moTa: "Tên tác giả, link gốc và giấy phép của từng mẫu in 3D trên web, cùng ảnh bản in của họ. Tác giả cần sửa gì thì nhắn shop.",
    },
    anhChiaSe: "trang-chu",
    capNhat: "2026-12-30",
  },
} as const;

type ChuTrangTin = Record<keyof typeof trangThongTin, { ten: string; seo: { tieuDe: string; moTa: string } }>;

const tiengAnh: ChuTrangTin = {
  "nguon-mau": {
    ten: "Design and photo credits",
    seo: {
      tieuDe: "Credits for 3D designs and photos",
      moTa: "Designer, original link and licence for every 3D design on this site, with photos of their own prints. Designers can ask for changes at any time.",
    },
  },
};

export type TrangThongTin = keyof typeof trangThongTin;

/** Tên và phần SEO của một trang theo ngôn ngữ. */
export const chuTrangTin = (trang: TrangThongTin, nn: NgonNgu): ChuTrangTin[TrangThongTin] =>
  nn === "en" ? tiengAnh[trang] : trangThongTin[trang];

export const DS_TRANG = Object.keys(trangThongTin) as TrangThongTin[];
