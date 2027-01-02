import type { LoaiMuc, NoiDung, Song, TepQuanTri, ThayDoi } from "@/domain/noi-dung";
import { CA_MUC, loaiCua } from "@/domain/noi-dung";
import { TEN_TRANG } from "@/domain/trang";
import { chuQuanTri as chu } from "@/shared/config/chu-quan-tri";
import { tenTrang } from "@/shared/config/trang-thong-tin";
import { docBo, raBo } from "./bo-form";
import { docDip, raDip } from "./dip-form";
import type { ChuForm, KqDoc } from "./form-chung";
import type { Soan } from "./kho";
import { docHoiDap, FORM_HOI_MOI, raHoiDap, slugHoiMoi } from "./hoi-dap-form";
import { docMon, FORM_MON_MOI, raMon, slugMonMoi } from "./mon-form";
import { DAU_SHOP } from "./o-nhap";
import { docTrang, raTrang } from "./trang-form";

/** Các loại mục sửa ở trang riêng: món, bộ quà, dịp, trang chữ, câu hỏi. Khác nhau ở biểu mẫu, còn lại dùng chung. */

type Form<L extends LoaiMuc> = {
  ra: (song: Song<L>) => ChuForm;
  doc: (goc: Song<L> | null, f: ChuForm, nd: NoiDung) => KqDoc<Song<L>>;
  /** Lúc thêm mới: chữ có sẵn trong biểu mẫu, và slug tính từ chữ đang gõ. Loại nào không có thì chưa thêm được. */
  moi?: { f: ChuForm; slug: (nd: NoiDung, f: ChuForm) => string };
};
export const FORM: { [L in LoaiMuc]: Form<L> } = {
  mon: { ra: raMon, doc: docMon, moi: { f: FORM_MON_MOI, slug: slugMonMoi } },
  bo: { ra: raBo, doc: docBo },
  dip: { ra: raDip, doc: docDip },
  trang: { ra: raTrang, doc: docTrang },
  "hoi-dap": { ra: raHoiDap, doc: docHoiDap, moi: { f: FORM_HOI_MOI, slug: slugHoiMoi } },
};
/** Chữ riêng của lúc thêm và xóa. */
export const CHU_MOI = { mon: chu.mon, "hoi-dap": chu["hoi-dap"] } satisfies Partial<Record<LoaiMuc, object>>;
export const themDuoc = (loai: LoaiMuc): loai is keyof typeof CHU_MOI => loai in CHU_MOI;

/** Đứng ở chỗ địa chỉ khi đang thêm mục mới. Có gạch dưới nên không trùng với địa chỉ thật nào. */
export const MOI = "_moi";
export const noiSua = (loai: LoaiMuc, slug: string) => `/quan-tri/${loai}/sua?m=${slug}`;
/** Trang danh sách của từng loại. Câu hỏi nằm chung với các trang chữ. */
export type NoiDs = `/quan-tri/${Exclude<LoaiMuc, "hoi-dap">}`;
export const noiDs = (loai: LoaiMuc): NoiDs => `/quan-tri/${loai === "hoi-dap" ? "trang" : loai}`;

/** Địa chỉ của một mục trên web của khách, ghi theo bản tiếng Việt. */
const DUONG: Record<LoaiMuc, (slug: string) => string> = {
  mon: (slug) => `/mon/${slug}`,
  bo: (slug) => `/qua/${slug}`,
  dip: (slug) => `/dip/${slug}`,
  trang: (slug) => (slug === "trang-chu" ? "/" : `/${slug}`),
  "hoi-dap": () => "/hoi-dap",
};
/** cau: câu hỏi mở sẵn, và để nút quay về biết về câu nào. */
export const noiXemThu = (loai: LoaiMuc, slug: string) =>
  `/quan-tri/xem-thu?trang=${DUONG[loai](slug)}${loai === "hoi-dap" ? `&cau=${slug}` : ""}`;
/** Nơi sửa của một địa chỉ trên web. null: địa chỉ không có trong bản xem thử. */
export function noiSuaCua(duong: string, cau?: string | null): string | null {
  if (duong === DUONG["hoi-dap"]("") && cau) return noiSua("hoi-dap", cau);
  const trang = TEN_TRANG.find((t) => DUONG.trang(t) === duong);
  if (trang) return noiSua("trang", trang);
  const slug = /^\/[a-z]+\/([a-z0-9-]+)$/.exec(duong)?.[1];
  const loai = slug && (["mon", "bo", "dip"] as const).find((l) => DUONG[l](slug) === duong);
  return loai ? noiSua(loai, slug) : null;
}

/** Đứng đầu khóa của chữ gõ dở, mỗi biểu mẫu một phần riêng. Dấu hai chấm không có trong địa chỉ nào. */
export const dauLoai = (loai: LoaiMuc) => `${loai}:`;
export const dauMuc = (loai: LoaiMuc, slug: string) => `${dauLoai(loai)}${slug}:`;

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

/** Tên để gọi một mục: tên món, tên trang trên menu, hoặc chính câu hỏi. */
const tenCua = (x: NoiDung[LoaiMuc][number]): string =>
  "ten" in x ? x.ten : "hoi" in x ? x.hoi : x.slug === "trang-chu" ? chu.trang.trangChu : tenTrang(x.slug, "vi");
export function tenMuc(nd: NoiDung, loai: LoaiMuc, slug: string): string {
  const x = (nd[loai] as NoiDung[LoaiMuc][number][]).find((y) => y.slug === slug);
  return x ? tenCua(x) : slug;
}
/** Các bộ đang có món này. */
export const boCoMon = (nd: NoiDung, slug: string) => nd.bo.filter((b) => b.mon.includes(slug));

/** Nơi sửa một chỗ: trang của mục đó, không thuộc mục nào thì là trang Thông tin shop. */
export type Noi = { href: string; ten: string };
export function noiCua(nd: NoiDung, d: Pick<ThayDoi, "tep" | "muc"> & Partial<ThayDoi>): Noi {
  const loai = loaiCua(d.tep);
  if (!loai || !d.muc) return { href: "/quan-tri/thong-tin-shop", ten: chu.shop.de };
  const con = nd[loai].some((x) => x.slug === d.muc);
  if (!con && d.truong === CA_MUC && d.cu) return { href: noiDs(loai), ten: tenCua(d.cu as NoiDung[LoaiMuc][number]) };
  return { href: noiSua(loai, d.muc), ten: tenMuc(nd, loai, d.muc) };
}

/** Những nơi còn chữ gõ dở chưa giữ nháp. */
export function noiChuaGiu(soan: Soan, nd: NoiDung): Noi[] {
  const dau = new Set(Object.keys(soan).map((k) => (k.startsWith(DAU_SHOP) ? "" : k.split(":", 2).join(":"))));
  return [...dau].map((x) => {
    const [loai, slug] = x.split(":") as [LoaiMuc, string];
    if (!x) return { href: "/quan-tri/thong-tin-shop", ten: chu.shop.de };
    const ten = slug === MOI && themDuoc(loai) ? CHU_MOI[loai].them : tenMuc(nd, loai, slug);
    return { href: noiSua(loai, slug), ten };
  });
}
