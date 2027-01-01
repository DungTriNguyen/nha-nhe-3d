import { NGAY_TANG } from "./lich";

/** Câu chọn quà ở trang chủ: tặng ai, nhân dịp gì. Tặng ai thì ra bộ nào, dịp nào thì ra hạn nhắn shop. */

export const NGUOI_NHAN = ["me", "ba", "nguoi-yeu", "ban", "thay-co", "dong-nghiep"] as const;
export type NguoiNhan = (typeof NGUOI_NHAN)[number];

export const DIP_CAU = [...NGAY_TANG, "sinh-nhat", "khong-dip"] as const;
export type DipCau = (typeof DIP_CAU)[number];

export type CauChon = { ai: NguoiNhan; dip: DipCau };

/** Bộ đầu tiên shop ghi là hợp với người này. Dữ liệu được kiểm lúc build nên ai cũng có một bộ. */
export const goiY = <T extends { ai: readonly NguoiNhan[] }>(ds: readonly T[], ai: NguoiNhan): T =>
  ds.find((b) => b.ai.includes(ai)) ?? ds[0]!;
