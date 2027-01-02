import { z } from "zod";
import {
  chinhSachSchema,
  conThieuTruocKhiMo,
  dienSo,
  dieuKhoanSchema,
  hoiDapSchema,
  nguoiBanSchema,
  type ChinhSach,
  type DieuKhoan,
  type HoiDap,
  type NguoiBan,
} from "@/domain/dieu-khoan";
import { xetMon } from "@/domain/chon-qua";
import { NGUOI_NHAN } from "@/domain/goi-y";
import { lienHeSchema, type LienHe } from "@/domain/lien-he";
import {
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
import { dipKyToi, xepDip } from "@/domain/lich";
import type { NgonNgu } from "@/domain/ngon-ngu";
import bangAnh from "@/content/anh.json";
import bo from "@/content/bo.json";
import chinhSach from "@/content/chinh-sach.json";
import dieuKhoan from "@/content/dieu-khoan.json";
import dip from "@/content/dip.json";
import hoiDap from "@/content/hoi-dap.json";
import lienHe from "@/content/lien-he.json";
import mon from "@/content/mon.json";
import nguoiBan from "@/content/nguoi-ban.json";
import boEn from "@/content/en/bo.json";
import chinhSachEn from "@/content/en/chinh-sach.json";
import dipEn from "@/content/en/dip.json";
import hoiDapEn from "@/content/en/hoi-dap.json";
import monEn from "@/content/en/mon.json";
import { ghepBanDich } from "./ban-dich";
import { hoaVanSan } from "./hoa-van";

/** Dịp có ít hơn chừng này bộ quà thì ẩn, để không có trang trống. */
export const BO_TOI_THIEU = 3;

/** Nơi duy nhất đọc dữ liệu cho trang khách. Các tệp trang quản trị giữ thì máy dựng web đã chép bản mới vào (ADR-008). */
export interface Kho {
  dsMon(): Promise<MonDayDu[]>;
  mon(slug: string): Promise<MonDayDu | null>;
  dsBo(): Promise<BoDayDu[]>;
  bo(slug: string): Promise<BoDayDu | null>;
  /** Dịp đủ bộ quà để hiện, dịp đang nhận và gần ngày đứng trước. */
  dsDip(luc?: number): Promise<DipDayDu[]>;
  dip(slug: string): Promise<DipDayDu | null>;
  hoiDap(): Promise<HoiDap[]>;
  dieuKhoan(): Promise<DieuKhoan>;
  /** slug là địa chỉ trang, ví dụ chinh-sach/giao-hang. Các con số đã điền sẵn. */
  chinhSach(slug: string): Promise<ChinhSach>;
  nguoiBan(): Promise<NguoiBan>;
  lienHe(): Promise<LienHe>;
}

type TenDanhSach = "mon" | "bo" | "dip" | "hoiDap" | "chinhSach";
export type DuLieuTho = Record<TenDanhSach, readonly unknown[]> & {
  anh: Record<string, unknown>;
  dieuKhoan: unknown;
  nguoiBan: unknown;
  lienHe: unknown;
};
/** goc: bản tiếng Việt cùng giá và số liệu. dich: phần chữ tiếng Anh. */
export type Nguon = { goc: DuLieuTho; dich: Record<TenDanhSach, Record<string, unknown>> };

/** Kiểm toàn bộ dữ liệu rồi ghép lại. Sai chỗ nào thì ném lỗi, build dừng ngay. */
export function taoKho(tho: DuLieuTho, nn: NgonNgu = "vi"): Kho {
  const dsMon = z.array(monSchema).parse(tho.mon);
  const dsBo = z.array(boSchema).parse(tho.bo);
  const dsDip = z.array(dipSchema).parse(tho.dip);
  const anhGoc = z.record(z.string(), thongSoAnhSchema).parse(tho.anh);
  const khoan = dieuKhoanSchema.parse(tho.dieuKhoan);
  const hoi = z
    .array(hoiDapSchema)
    .parse(tho.hoiDap)
    .map((x) => ({ ...x, dap: dienSo(x.dap, khoan, nn) }));
  const dsChinhSach = z
    .array(chinhSachSchema)
    .parse(tho.chinhSach)
    .map((c) => ({
      ...c,
      muc: c.muc.map((m) => ({ ...m, y: m.y.map((y) => ({ ...y, chu: dienSo(y.chu, khoan, nn) })) })),
    }));
  const nhaBan = nguoiBanSchema.parse(tho.nguoiBan);
  const kenh = lienHeSchema.parse(tho.lienHe);
  const thieu = khoan.demo ? [] : conThieuTruocKhiMo(dsChinhSach, nhaBan);
  if (thieu.length) throw new Error(`Chưa bỏ demo ở dieu-khoan.json được: ${thieu.join("; ")}`);

  const coSeo = [...dsMon, ...dsBo, ...dsDip];
  for (const [ten, ds] of [
    ["Mã món", dsMon.map((m) => m.ma)],
    ["Địa chỉ món", dsMon.flatMap((x) => [x.slug, ...x.slugCu])],
    ["Địa chỉ bộ quà", dsBo.flatMap((x) => [x.slug, ...x.slugCu])],
    ["Địa chỉ dịp", dsDip.flatMap((x) => [x.slug, ...x.slugCu])],
    ["Tiêu đề SEO", coSeo.map((x) => x.seo.tieuDe)],
    ["Mô tả SEO", coSeo.map((x) => x.seo.moTa)],
  ] as const) {
    const trung = ds.filter((x, i) => (ds as string[]).indexOf(x) !== i);
    if (trung.length) throw new Error(`${ten} bị trùng: ${[...new Set(trung)].join(", ")}`);
  }

  const anh = <T extends AnhMon>(a: T): T & ThongSoAnh => {
    const t = anhGoc[a.tep];
    if (!t) throw new Error(`Thiếu ảnh ${a.tep}: đặt ảnh gốc vào assets-src/ rồi chạy npm run anh`);
    return { ...a, ...t };
  };
  const monDayDu = dsMon.map((m): MonDayDu => ({ ...m, anh: m.anh.map(anh), hinh: m.hinh && anh(m.hinh) }));
  const boDayDu = dsBo.map((b): BoDayDu => {
    for (const d of b.dip) if (!dsDip.some((x) => x.slug === d)) throw new Error(`Bộ ${b.slug}: không có dịp ${d}`);
    const trong = b.mon.map((slug) => {
      const m = monDayDu.find((x) => x.slug === slug);
      if (!m) throw new Error(`Bộ ${b.slug}: không có món ${slug}`);
      if (m.trangThai !== "nhan-dat") throw new Error(`Bộ ${b.slug}: món ${slug} chưa nhận đặt`);
      if (xetMon({ ten: b.tenMau }, { slug, chu: null }, { khac: m.khac ?? null }))
        throw new Error(`Bộ ${b.slug}: tên mẫu “${b.tenMau}” quá dài với món ${slug}`);
      return m;
    });
    if (!b.demo && trong.some((m) => m.demo)) throw new Error(`Bộ ${b.slug}: còn món mẫu thì bộ cũng phải là mẫu`);
    return { ...b, mon: trong, gia: trong.reduce((t, m) => t + m.gia, 0), hoaVan: hoaVanSan(b.tenMau) };
  });
  const le = dsMon.filter((m) => !dsBo.some((b) => b.mon.includes(m.slug)));
  if (le.length) throw new Error(`Món không nằm trong bộ quà nào nên không mua được: ${le.map((m) => m.slug)}`);
  const thieuBo = NGUOI_NHAN.filter((ai) => !dsBo.some((b) => b.ai.includes(ai)));
  if (thieuBo.length) throw new Error(`Chưa có bộ quà nào cho: ${thieuBo.join(", ")}`);
  const dipDayDu = dsDip
    .map((d): DipDayDu => {
      const hop = boDayDu.filter((b) => b.dip.includes(d.slug));
      const dau = hop.filter((b) => b.slug === d.boDau);
      if (d.boDau && !dau.length) throw new Error(`Dịp ${d.slug}: bộ đứng đầu ${d.boDau} không có trong dịp này`);
      return { ...d, anhBia: anh(d.anhBia), bo: [...dau, ...hop.filter((b) => b.slug !== d.boDau)] };
    })
    .filter((d) => d.bo.length >= BO_TOI_THIEU);

  return {
    dsMon: async () => monDayDu,
    mon: async (slug) => monDayDu.find((m) => m.slug === slug) ?? null,
    dsBo: async () => boDayDu,
    bo: async (slug) => boDayDu.find((b) => b.slug === slug) ?? null,
    dsDip: async (luc = Date.now()) =>
      xepDip(
        dipDayDu.map((d) => dipKyToi(d, luc)),
        luc,
      ),
    dip: async (slug) => dipDayDu.find((d) => d.slug === slug) ?? null,
    hoiDap: async () => hoi,
    dieuKhoan: async () => khoan,
    chinhSach: async (slug) => {
      const c = dsChinhSach.find((x) => x.slug === slug);
      if (!c) throw new Error(`Không có trang ${slug} trong chinh-sach.json`);
      return c;
    },
    nguoiBan: async () => nhaBan,
    lienHe: async () => kenh,
  };
}

export const NGUON: Nguon = {
  goc: { mon, bo, dip, anh: bangAnh, hoiDap, dieuKhoan, chinhSach, nguoiBan, lienHe },
  dich: { mon: monEn, bo: boEn, dip: dipEn, hoiDap: hoiDapEn, chinhSach: chinhSachEn },
};

/** Dữ liệu chưa kiểm của một ngôn ngữ. Câu hỏi đáp tìm bản dịch theo chính câu hỏi tiếng Việt, nên sửa câu hỏi thì phải xem lại bản dịch. */
export function duLieuTho(nn: NgonNgu, { goc, dich }: Nguon = NGUON): DuLieuTho {
  if (nn === "vi") return goc;
  return {
    ...goc,
    mon: ghepBanDich("món", goc.mon, dich.mon, "slug"),
    bo: ghepBanDich("bộ quà", goc.bo, dich.bo, "slug"),
    dip: ghepBanDich("dịp", goc.dip, dich.dip, "slug"),
    hoiDap: ghepBanDich("hỏi đáp", goc.hoiDap, dich.hoiDap, "hoi"),
    chinhSach: ghepBanDich("chính sách", goc.chinhSach, dich.chinhSach, "slug"),
  };
}

/** Mọi ảnh có sẵn trong web này, kể cả ảnh không còn món nào dùng. */
export const anhCoSan = (): Record<string, ThongSoAnh> => z.record(z.string(), thongSoAnhSchema).parse(bangAnh);

const daTao: Partial<Record<NgonNgu, Kho>> = {};

export function getKho(nn: NgonNgu): Kho {
  return (daTao[nn] ??= taoKho(duLieuTho(nn), nn));
}

/** Giờ lúc dựng trang. Trình duyệt sẽ tính lại theo giờ thật. */
export const bayGio = (): number => Date.now();
