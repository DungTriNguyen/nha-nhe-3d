import { z } from "zod";
import { conThieu, type ViecThieu } from "@/domain/con-thieu";
import { dienHet, dieuKhoanSchema, nguoiBanSchema, type DieuKhoan, type NguoiBan } from "@/domain/dieu-khoan";
import { xetMon } from "@/domain/chon-qua";
import { NGUOI_NHAN } from "@/domain/goi-y";
import { monDangBan } from "@/domain/trung-bay";
import type { LienHe } from "@/domain/kenh";
import { lienHeSchema } from "@/domain/lien-he";
import {
  BO_TOI_THIEU,
  boSchema,
  dipSchema,
  monSchema,
  thongSoAnhSchema,
  type AnhMon,
  type BoDayDu,
  type DipDayDu,
  type MonDayDu,
  type ThongSoAnh,
} from "@/domain/mon";
import type { HoaVanSan } from "@/domain/hoa-van";
import { dipKyToi, xepDip } from "@/domain/lich";
import type { NgonNgu } from "@/domain/ngon-ngu";
import { hoiDapSchema, TEN_TRANG, trangSchema, type HoiDap, type NoiDungTrang, type TenTrang } from "@/domain/trang";
import { ghepBanDich } from "./ban-dich";
import { hoaVanSan } from "./hoa-van";

/**
 * Kiểm và ghép dữ liệu của cả web. Tệp này không nạp nội dung trong content/, vì trang quản trị cũng chạy nó
 * trong trình duyệt: nội dung nạp ở đây sẽ nằm trong một tệp .js ai cũng tải được, kể cả món chưa bán.
 */
export interface Kho {
  /** Món đang bán, tức là món nằm trong một bộ (ADR-010). */
  dsMon(): Promise<MonDayDu[]>;
  mon(slug: string): Promise<MonDayDu | null>;
  dsBo(): Promise<BoDayDu[]>;
  bo(slug: string): Promise<BoDayDu | null>;
  /** Dịp đang nhận và gần ngày đứng trước. */
  dsDip(luc?: number): Promise<DipDayDu[]>;
  dip(slug: string): Promise<DipDayDu | null>;
  /** Chữ của một trang chung. Các con số trong câu đã điền sẵn, câu hỏi đáp cũng vậy. */
  trang(ten: TenTrang): Promise<NoiDungTrang>;
  hoiDap(): Promise<HoiDap[]>;
  dieuKhoan(): Promise<DieuKhoan>;
  nguoiBan(): Promise<NguoiBan>;
  lienHe(): Promise<LienHe>;
  /** Việc chủ shop còn phải làm trước khi mở bán. */
  conThieu(): Promise<ViecThieu[]>;
}

type TenDanhSach = "mon" | "bo" | "dip" | "trang" | "hoiDap";
export type DuLieuTho = Record<TenDanhSach, readonly unknown[]> & {
  anh: Record<string, unknown>;
  dieuKhoan: unknown;
  nguoiBan: unknown;
  lienHe: unknown;
};
/** goc: bản tiếng Việt cùng giá và số liệu. dich: phần chữ tiếng Anh. */
export type Nguon = { goc: DuLieuTho; dich: Record<TenDanhSach, Record<string, unknown>> };

/**
 * Kiểm toàn bộ dữ liệu rồi ghép lại. Sai chỗ nào thì ném lỗi, build dừng ngay. Câu lỗi cũng hiện ở trang quản trị
 * nên gọi theo tên, không theo địa chỉ.
 */
export function taoKho(tho: DuLieuTho, nn: NgonNgu = "vi", hoaVan: (ten: string) => HoaVanSan = hoaVanSan): Kho {
  const dsMon = z.array(monSchema).parse(tho.mon);
  const dsBo = z.array(boSchema).parse(tho.bo);
  const dsDip = z.array(dipSchema).parse(tho.dip);
  const anhGoc = z.record(z.string(), thongSoAnhSchema).parse(tho.anh);
  const khoan = dieuKhoanSchema.parse(tho.dieuKhoan);
  const dsTrang = dienHet(z.array(trangSchema).parse(tho.trang), khoan, nn);
  const hoi = dienHet(z.array(hoiDapSchema).parse(tho.hoiDap), khoan, nn);
  const nhaBan = nguoiBanSchema.parse(tho.nguoiBan);
  const kenh = lienHeSchema.parse(tho.lienHe);

  const coSeo = [...dsMon, ...dsBo, ...dsDip, ...dsTrang];
  for (const [ten, ds] of [
    ["Mã món", dsMon.map((m) => m.ma)],
    ["Địa chỉ món", dsMon.flatMap((x) => [x.slug, ...x.slugCu])],
    ["Địa chỉ bộ quà", dsBo.flatMap((x) => [x.slug, ...x.slugCu])],
    ["Địa chỉ dịp", dsDip.flatMap((x) => [x.slug, ...x.slugCu])],
    ["Trang", dsTrang.map((x) => x.slug)],
    ["Câu hỏi", hoi.map((x) => x.slug)],
    ["Tiêu đề SEO", coSeo.map((x) => x.seo.tieuDe)],
    ["Mô tả SEO", coSeo.map((x) => x.seo.moTa)],
  ] as const) {
    const trung = ds.filter((x, i) => (ds as string[]).indexOf(x) !== i);
    if (trung.length) throw new Error(`${ten} bị trùng: ${[...new Set(trung)].join(", ")}`);
  }
  const thieuTrang = TEN_TRANG.filter((ten) => !dsTrang.some((t) => t.slug === ten));
  if (thieuTrang.length) throw new Error(`Chưa có chữ cho trang: ${thieuTrang.join(", ")}`);
  if (!hoi.some((h) => h.trangChu)) throw new Error("Trang chủ cần ít nhất một câu hỏi");

  const anh = <T extends AnhMon>(a: T): T & ThongSoAnh => {
    const t = anhGoc[a.tep];
    if (!t) throw new Error(`Thiếu ảnh ${a.tep}: đặt ảnh gốc vào assets-src/ rồi chạy npm run anh`);
    return { ...a, ...t };
  };
  // Chỉ món đang bán mới cần ảnh: ảnh của món chưa bán không lên web.
  const dangBan = monDangBan(dsMon, dsBo).map((m): MonDayDu => ({
    ...m,
    anh: m.anh.map(anh),
    hinh: m.hinh && anh(m.hinh),
  }));
  const boDayDu = dsBo.map((b): BoDayDu => {
    const o = `Bộ “${b.ten}”`;
    for (const d of b.dip) if (!dsDip.some((x) => x.slug === d)) throw new Error(`${o}: không có dịp ${d}`);
    if (new Set(b.mon).size !== b.mon.length) throw new Error(`${o}: có món bị chọn hai lần`);
    const trong = b.mon.map((slug) => {
      const m = dangBan.find((x) => x.slug === slug);
      if (!m) throw new Error(`${o}: không có món ${slug}`);
      if (xetMon({ ten: b.tenMau }, { slug, chu: null }, { khac: m.khac ?? null }))
        throw new Error(`${o}: tên mẫu “${b.tenMau}” quá dài với món “${m.ten}”`);
      return m;
    });
    return {
      ...b,
      mon: trong,
      gia: trong.reduce((t, m) => t + m.gia, 0),
      demo: trong.some((m) => m.demo),
      hoaVan: hoaVan(b.tenMau),
    };
  });
  const thieuBo = NGUOI_NHAN.filter((ai) => !dsBo.some((b) => b.ai.includes(ai)));
  if (thieuBo.length) throw new Error(`Chưa có bộ quà nào cho: ${thieuBo.join(", ")}`);
  const dipDayDu = dsDip.map((d): DipDayDu => {
    const hop = boDayDu.filter((b) => b.dip.includes(d.slug));
    if (hop.length < BO_TOI_THIEU)
      throw new Error(`Dịp “${d.ten}”: có ${hop.length} bộ quà, cần ít nhất ${BO_TOI_THIEU}`);
    const dau = hop.filter((b) => b.slug === d.boDau);
    if (d.boDau && !dau.length) throw new Error(`Dịp “${d.ten}”: bộ đứng đầu ${d.boDau} không có trong dịp này`);
    return { ...d, bo: [...dau, ...hop.filter((b) => b.slug !== d.boDau)] };
  });

  return {
    dsMon: async () => dangBan,
    mon: async (slug) => dangBan.find((m) => m.slug === slug) ?? null,
    dsBo: async () => boDayDu,
    bo: async (slug) => boDayDu.find((b) => b.slug === slug) ?? null,
    dsDip: async (luc = Date.now()) =>
      xepDip(
        dipDayDu.map((d) => dipKyToi(d, luc)),
        luc,
      ),
    dip: async (slug) => dipDayDu.find((d) => d.slug === slug) ?? null,
    trang: async (ten) => dsTrang.find((t) => t.slug === ten)!,
    hoiDap: async () => hoi,
    dieuKhoan: async () => khoan,
    nguoiBan: async () => nhaBan,
    lienHe: async () => kenh,
    conThieu: async () => conThieu({ trang: dsTrang, nguoiBan: nhaBan, lienHe: kenh }),
  };
}

/** Dữ liệu chưa kiểm của một ngôn ngữ. */
export function duLieuTho(nn: NgonNgu, { goc, dich }: Nguon): DuLieuTho {
  if (nn === "vi") return goc;
  return {
    ...goc,
    mon: ghepBanDich("món", goc.mon, dich.mon, "slug"),
    bo: ghepBanDich("bộ quà", goc.bo, dich.bo, "slug"),
    dip: ghepBanDich("dịp", goc.dip, dich.dip, "slug"),
    trang: ghepBanDich("trang", goc.trang, dich.trang, "slug"),
    hoiDap: ghepBanDich("hỏi đáp", goc.hoiDap, dich.hoiDap, "slug"),
  };
}
