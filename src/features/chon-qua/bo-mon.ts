import type { BoBan, MonBan } from "@/domain/chon-qua";
import type { NguoiNhan } from "@/domain/goi-y";
import type { AnhDayDu, BoDayDu, HinhDayDu, MonDayDu } from "@/domain/mon";

/** Phần dữ liệu của món mà trình duyệt cần để chọn quà. Lời tả dài để máy chủ vẽ, không gửi hai lần. */
export type MonHien = MonBan & {
  anh: AnhDayDu;
  hinh?: HinhDayDu;
  nhanChu: string;
  viSao: string;
};

export type BoHien = BoBan & { ten: string; gia: number; ai: readonly NguoiNhan[] };

export const taoDsBo = (bo: BoDayDu[]): BoHien[] =>
  bo.map((b) => ({ slug: b.slug, ten: b.ten, gia: b.gia, ai: b.ai, mon: b.mon.map((m) => m.slug) }));

export const taoBoMon = (mon: MonDayDu[]): MonHien[] =>
  mon
    .filter((m) => m.trangThai === "nhan-dat")
    .map((m) => ({
      slug: m.slug,
      ma: m.ma,
      ten: m.ten,
      gia: m.gia,
      khac: m.khac ? { toiDa: m.khac.toiDa } : null,
      nhanChu: m.khac?.nhan ?? "",
      anh: m.anh[0]!,
      hinh: m.hinh,
      viSao: m.viSao,
    }));
