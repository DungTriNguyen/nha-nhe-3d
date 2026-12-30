import { NGAY_TANG } from "./lich";

/** Câu chọn quà ở trang chủ: tặng ai, nhân dịp gì, tầm bao nhiêu. Từ ba ý đó gợi ý ba món. */

export const NGUOI_NHAN = ["me", "ba", "nguoi-yeu", "ban", "thay-co", "dong-nghiep"] as const;
export type NguoiNhan = (typeof NGUOI_NHAN)[number];

export const DIP_HOP = [...NGAY_TANG, "sinh-nhat"] as const;
export const DIP_CAU = [...DIP_HOP, "khong-dip"] as const;
export type DipCau = (typeof DIP_CAU)[number];

export const TAM_GIA = ["nao-cung-duoc", "duoi-100", "duoi-200", "tren-200"] as const;
export type TamGia = (typeof TAM_GIA)[number];

export type CauChon = { ai: NguoiNhan; dip: DipCau; tam: TamGia };
/** Shop tự ghi: món này hợp với ai, hợp dịp nào. */
export type HopVoi = { ai: readonly NguoiNhan[]; dip: readonly (typeof DIP_HOP)[number][] };

const trongTam: Record<TamGia, (gia: number) => boolean> = {
  "nao-cung-duoc": () => true,
  "duoi-100": (g) => g < 100_000,
  "duoi-200": (g) => g < 200_000,
  "tren-200": (g) => g >= 200_000,
};

/** Tầm giá là điều kiện phải đúng. Trong đó món hợp người nhận đứng trước, rồi tới món hợp dịp. */
export function goiY<T extends { gia: number; hopVoi: HopVoi }>(ds: readonly T[], cau: CauChon, so = 3): T[] {
  const diem = (m: T) =>
    (m.hopVoi.ai.includes(cau.ai) ? 3 : 0) +
    (cau.dip !== "khong-dip" && (m.hopVoi.dip as readonly string[]).includes(cau.dip) ? 2 : 0);
  return ds
    .filter((m) => trongTam[cau.tam](m.gia))
    .map((m, i) => ({ m, i, d: diem(m) }))
    .sort((a, b) => b.d - a.d || a.i - b.i)
    .slice(0, so)
    .map((x) => x.m);
}
