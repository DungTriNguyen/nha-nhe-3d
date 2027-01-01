import type { ThongSoAnh } from "@/domain/mon";

/**
 * Cỡ khung chứa ảnh, tính bằng phần trăm bề rộng màn hình.
 * tu: áp dụng khi màn rộng từ chừng này px. Xếp từ rộng tới hẹp, dòng cuối không có tu.
 */
export type Khung = { tu?: number; rong: number; cao: number }[];

/**
 * Thuộc tính sizes cho ảnh co vừa khung. Món cao gầy chỉ chiếm một phần bề ngang của khung,
 * nên lấy theo bề ngang thật của món để trình duyệt không tải ảnh to hơn cỡ hiện ra.
 * phan: ảnh chiếm bao nhiêu phần bề ngang và bề cao của khung.
 */
export function coVuaKhung(
  anh: Pick<ThongSoAnh, "rong" | "cao">,
  khung: Khung,
  phan: { rong: number; cao: number } = { rong: 1, cao: 1 },
): string {
  return khung
    .map(({ tu, rong, cao }) => {
      const vua = Math.min(rong * phan.rong, (cao * phan.cao * anh.rong) / anh.cao);
      return `${tu ? `(min-width: ${tu}px) ` : ""}${Math.ceil(vua)}vw`;
    })
    .join(", ");
}

/** Khung xem lớn ở trang món và trang bộ quà (.khung-xem trong globals.css). */
export const KHUNG_LON: Khung = [
  { tu: 1024, rong: 52, cao: 47 },
  { rong: 100, cao: 90 },
];
