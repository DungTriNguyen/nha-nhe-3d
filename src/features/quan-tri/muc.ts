import type { LoaiMuc, NoiDung, Song, TepQuanTri, ThayDoi } from "@/domain/noi-dung";
import { loaiCua } from "@/domain/noi-dung";
import { chuQuanTri as chu } from "@/shared/config/chu-quan-tri";
import { docBo, raBo } from "./bo-form";
import { docDip, raDip } from "./dip-form";
import type { ChuForm, KqDoc } from "./form-chung";
import type { Soan } from "./kho";
import { docMon, FORM_MON_MOI, raMon } from "./mon-form";
import { DAU_SHOP } from "./o-nhap";

/** Ba loại mục sửa ở trang riêng: món, bộ quà, dịp. Khác nhau ở biểu mẫu, còn lại dùng chung. */

type Form<L extends LoaiMuc> = {
  ra: (song: Song<L>) => ChuForm;
  doc: (goc: Song<L> | null, f: ChuForm, nd: NoiDung) => KqDoc<Song<L>>;
  /** Chữ trong biểu mẫu lúc thêm mới. Loại nào không có thì chưa thêm được. */
  moi?: ChuForm;
};
export const FORM: { [L in LoaiMuc]: Form<L> } = {
  mon: { ra: raMon, doc: docMon, moi: FORM_MON_MOI },
  bo: { ra: raBo, doc: docBo },
  dip: { ra: raDip, doc: docDip },
};

/** Đứng ở chỗ địa chỉ khi đang thêm mục mới. Có gạch dưới nên không trùng với địa chỉ thật nào. */
export const MOI = "_moi";
export const noiSua = (loai: LoaiMuc, slug: string) => `/quan-tri/${loai}/sua?m=${slug}`;
/** Địa chỉ trên web của khách, ghi theo bản tiếng Việt. */
export const DUONG: Record<LoaiMuc, string> = { mon: "/mon", bo: "/qua", dip: "/dip" };
export const noiXemThu = (loai: LoaiMuc, slug: string) => `/quan-tri/xem-thu?trang=${DUONG[loai]}/${slug}`;

/** Đứng đầu khóa của chữ gõ dở, mỗi biểu mẫu một phần riêng. */
export const dauMuc = (loai: LoaiMuc, slug: string) => `${loai}/${slug}/`;

export function songCua<L extends LoaiMuc>(nd: NoiDung, loai: L, slug: string): Song<L> | null {
  const vi = nd[loai].find((x) => x.slug === slug);
  const en = nd[`en/${loai}`][slug];
  return vi && en ? ({ vi, en } as Song<L>) : null;
}

/** Hai tệp sau khi thay hoặc thêm đúng một mục, các mục khác giữ nguyên như đang sửa. null: bỏ mục đó. */
export function thaySong(nd: NoiDung, loai: LoaiMuc, slug: string, song: Song | null) {
  const ds: readonly { slug: string }[] = nd[loai];
  const enKhac = Object.fromEntries(Object.entries(nd[`en/${loai}`]).filter(([k]) => k !== slug));
  const co = ds.some((x) => x.slug === slug);
  return [
    {
      tep: loai as TepQuanTri,
      noiDung: song
        ? co
          ? ds.map((x) => (x.slug === slug ? song.vi : x))
          : [...ds, song.vi]
        : ds.filter((x) => x.slug !== slug),
    },
    {
      tep: `en/${loai}` as TepQuanTri,
      noiDung: song ? { ...(nd[`en/${loai}`] as object), [slug]: song.en } : enKhac,
    },
  ];
}

export const tenMuc = (nd: NoiDung, loai: LoaiMuc, slug: string): string =>
  nd[loai].find((x) => x.slug === slug)?.ten ?? slug;
/** Các bộ đang có món này. */
export const boCoMon = (nd: NoiDung, slug: string) => nd.bo.filter((b) => b.mon.includes(slug));

/** Nơi sửa một chỗ: trang của mục đó, không thuộc mục nào thì là trang Thông tin shop. */
export type Noi = { href: string; ten: string };
export function noiCua(nd: NoiDung, d: Pick<ThayDoi, "tep" | "muc"> & Partial<ThayDoi>): Noi {
  const loai = loaiCua(d.tep);
  if (!loai || !d.muc) return { href: "/quan-tri/thong-tin-shop", ten: chu.shop.de };
  const daBo = (d.cu as { ten?: string } | undefined)?.ten;
  const con = nd[loai].some((x) => x.slug === d.muc);
  return { href: noiSua(loai, d.muc), ten: con ? tenMuc(nd, loai, d.muc) : (daBo ?? d.muc) };
}

/** Những nơi còn chữ gõ dở chưa giữ nháp. */
export function noiChuaGiu(soan: Soan, nd: NoiDung): Noi[] {
  const dau = new Set(Object.keys(soan).map((k) => (k.startsWith(DAU_SHOP) ? "" : k.split("/", 2).join("/"))));
  return [...dau].map((x) => {
    const [loai, slug] = x.split("/") as [LoaiMuc, string];
    if (!x) return { href: "/quan-tri/thong-tin-shop", ten: chu.shop.de };
    return { href: noiSua(loai, slug), ten: slug === MOI ? chu.mon.them : tenMuc(nd, loai, slug) };
  });
}
