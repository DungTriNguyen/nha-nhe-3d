import { dienHet } from "@/domain/dieu-khoan";
import type { Kenh } from "@/domain/kenh";
import { chuanLink } from "@/domain/lien-he";
import { dinhDangTien, hienSoNgay } from "@/domain/gia";
import type { AnhMon, Bo, Dip, Mon } from "@/domain/mon";
import { loaiCua, noiDungSchema, type LoaiMuc, type NoiDung, type TepQuanTri, type ThayDoi } from "@/domain/noi-dung";
import type { HoiDap, NoiDungTrang } from "@/domain/trang";
import { chuQuanTri } from "@/shared/config/chu-quan-tri";
import { chuTrangVi } from "@/shared/config/chu-trang";
import { tenTrang } from "@/shared/config/trang-thong-tin";

const { sai, o: tenO } = chuQuanTri;

/** Các tệp sửa ở trang Thông tin shop. */
export type TepShop = "lien-he" | "nguoi-ban" | "dieu-khoan";
/** Đứng đầu khóa của chữ gõ dở, mỗi biểu mẫu một phần riêng. */
export const DAU_SHOP = "shop:";

/** Một ô trong biểu mẫu Thông tin shop. Chữ người dùng gõ luôn là chuỗi, doc đổi sang giá trị lưu. */
export type ONhap = {
  tep: TepShop;
  truong: string;
  /** dai: chữ dài, khoang: hai số từ và đến. */
  loai: "chu" | "dai" | "so" | "khoang";
  ban: "text" | "tel" | "email" | "url" | "numeric";
  donVi?: string;
  sai: string;
  doc: (chu: string) => unknown;
};

const chuHoacTrong = (x: string) => x.trim().replace(/\s+/g, " ") || null;
const so = (x: string) => (/^\d{1,3}$/.test(x.trim()) ? Number(x) : NaN);

/** Đọc không ra thì trả lại nguyên chữ, để luật ở domain từ chối. */
const link = (truong: Kenh): ONhap => ({
  tep: "lien-he",
  truong,
  loai: "chu",
  ban: truong === "zalo" ? "text" : "url",
  sai: sai[truong],
  doc: (x) => (x.trim() ? (chuanLink(truong, x) ?? x) : null),
});
const nguoi = (truong: string, ban: ONhap["ban"] = "text", cau: string = sai.chung, them: Partial<ONhap> = {}) =>
  ({ tep: "nguoi-ban", truong, loai: "chu", ban, sai: cau, doc: chuHoacTrong, ...them }) satisfies ONhap;
const con = (truong: string, donVi: string, cau: string = sai.so) =>
  ({ tep: "dieu-khoan", truong, loai: "so", ban: "numeric", donVi, sai: cau, doc: so }) satisfies ONhap;

/** Các ô ở trang Thông tin shop, theo thứ tự hiện. */
export const O_SHOP: readonly ONhap[] = [
  link("zalo"),
  link("messenger"),
  link("instagram"),
  link("telegram"),
  nguoi("ten"),
  nguoi("diaChi", "text", sai.chung, { loai: "dai" }),
  nguoi("maSoThue", "numeric", sai.maSoThue, { doc: (x) => x.replace(/\s/g, "") || null }),
  nguoi("dienThoai", "tel"),
  nguoi("email", "email", sai.email),
  con("datCocPhanTram", "%", sai.phanTram),
  {
    ...con("giaoHangNgay", "ngày", sai.khoang),
    loai: "khoang",
    doc: (x) => x.split("-").map(so),
  },
  con("suaHinhLan", "lần"),
  con("baoLoiNgay", "ngày"),
  con("hoanTienNgay", "ngày"),
  con("phanHoiNgay", "ngày làm việc"),
  con("giaiQuyetNgay", "ngày làm việc"),
];

type NoiO = { tep: TepQuanTri; truong: string };
export const khoaO = (o: NoiO) => `${o.tep}.${o.truong}`;
/** Nhãn của một ô trong biểu mẫu. Chữ trên Google thì các loại dùng chung. */
export function nhanO(loai: LoaiMuc, khoa: string): { ten: string; goiY?: string } {
  const x = tenO[`${loai}.${khoa}`] ?? tenO[khoa];
  return { ten: x?.nhan ?? x?.ten ?? khoa, goiY: x?.goiY };
}
/** Tên một ô ở chỗ xem lại. Ô tiếng Anh mang tên của ô tiếng Việt, thêm chữ tiếng Anh. */
export function tenCuaO(o: NoiO): string {
  const loai = loaiCua(o.tep);
  if (loai && o.tep !== loai) return chuQuanTri.tiengAnhCua(tenCuaO({ tep: loai, truong: o.truong }));
  return (tenO[khoaO(o)] ?? tenO[o.truong])?.ten ?? khoaO(o);
}

/** Giá trị đang lưu, viết ra thành chữ trong ô. */
export const raChu = (x: unknown): string => (Array.isArray(x) ? x.join("-") : x === null ? "" : String(x));

/** Giá trị viết ra cho người đọc, ở chỗ xem lại. */
function hienShop(o: NoiO, x: unknown): string {
  const dv = O_SHOP.find((y) => khoaO(y) === khoaO(o))?.donVi;
  const chu = Array.isArray(x)
    ? [...new Set(x)].join(` ${chuQuanTri.den} `)
    : String(x).replace(/^https:\/\/(www\.)?/, "");
  return dv ? `${chu}${dv === "%" ? "" : " "}${dv}` : chu;
}

const g = chuQuanTri.giaTri;
type Dong = (string | undefined)[];
type Hien<T> = { [K in keyof T]?: (x: NonNullable<T[K]>, nd: NoiDung) => Dong };
const tenTrong = (ds: readonly { slug: string; ten: string }[], slug: string) =>
  ds.find((x) => x.slug === slug)?.ten ?? slug;
const ngayDocDuoc = (x: string) => [x.split("-").reverse().join("/")];
/** Món, bộ, dịp, trang có chung: chữ trên Google. */
const seo = (x: Mon["seo"]) => [x.tieuDe, x.moTa];

/** Các ô không phải là chữ thường. Ô tiếng Anh có ít trường hơn nên phần thiếu thì bỏ. */
const HIEN: {
  mon: Hien<Mon>;
  bo: Hien<Bo>;
  dip: Hien<Dip>;
  trang: Hien<NoiDungTrang>;
  "hoi-dap": Hien<HoiDap>;
} = {
  mon: {
    gia: (x) => [dinhDangTien(x, "vi")],
    kichThuocMm: (x) => [`${x.map((n) => String(n).replace(".", ",")).join(" × ")} mm`],
    soDoTam: (x) => [x ? g.uocLuong : g.daDo],
    soNgay: (x) => [hienSoNgay(x, "vi")],
    khac: (x) => [x.nhan, x.toiDa ? g.toiDa(x.toiDa) : undefined],
    seo,
    demo: (x) => [x ? g.monMau : g.monThat],
    ngayInThu: ngayDocDuoc,
    anh: (x) => x.map((a) => a.ta),
    hinh: (x) => [x.ta, x.mau && chuQuanTri.mon.tenMau[x.mau], x.canh && chuQuanTri.mon.tenCanh[x.canh]],
    quyenThietKe: (x) => [chuQuanTri.mon.tenQuyen[x]],
    thietKe: (x) => [x, ...x.goc].map((m) => `${m.ten}, ${m.tacGia}, ${m.giayPhep}, ${m.link}`),
  },
  bo: {
    seo,
    ai: (x) => x.map((ai) => chuQuanTri.bo.tenAi[ai]),
    mon: (x, nd) => x.map((slug) => tenTrong(nd.mon, slug)),
    mau: (x) => [chuQuanTri.mon.tenMau[x]],
    dip: (x, nd) => x.map((slug) => tenTrong(nd.dip, slug)),
  },
  dip: {
    seo,
    goiY: (x) => x.map((y) => `${y.de}: ${y.ta}`),
    ngayLe: ngayDocDuoc,
    moTu: ngayDocDuoc,
    hanDat: ngayDocDuoc,
    nhanTruoc: (x) => [`${x} ${chuQuanTri.dip.truocSinh}`],
    boDau: (x, nd) => [tenTrong(nd.bo, x)],
  },
  trang: {
    seo,
    muc: (x) =>
      x.flatMap((m) => [m.de, ...m.y.map((y) => (y.choDuyet ? `${y.chu} (${chuQuanTri.trang.nhanDeXuat})` : y.chu))]),
  },
  "hoi-dap": {
    nhom: (x) => [chuTrangVi.hoiDap.nhom[x]],
    xem: (x) => [tenTrang(x, "vi")],
    trangChu: () => [g.co],
  },
};

/** Từng dòng của một giá trị. Trống thì ghi là để trống. */
function cacDong(o: NoiO, x: unknown, nd: NoiDung): string[] {
  if (x === null || x === undefined || x === "") return [chuQuanTri.deTrong];
  const loai = loaiCua(o.tep);
  if (!loai) return [hienShop(o, x)];
  const hien = (HIEN[loai] as Record<string, ((x: unknown, nd: NoiDung) => Dong) | undefined>)[o.truong];
  const ds = hien ? hien(x, nd).filter((y) => y !== undefined) : Array.isArray(x) ? x.map(String) : [String(x)];
  // Câu có con số thì hiện đúng như khách sẽ đọc.
  const coSo = loai === "trang" || loai === "hoi-dap";
  return coSo ? dienHet(ds, nd["dieu-khoan"], o.tep === loai ? "vi" : "en") : ds;
}

/** Cũ và mới của một chỗ sửa. Đoạn dài nhiều dòng thì chỉ hiện dòng khác nhau. */
export function hienThayDoi(d: ThayDoi, nd: NoiDung): { cu: string[]; moi: string[] } {
  const [cu, moi] = [cacDong(d, d.cu, nd), cacDong(d, d.moi, nd)];
  const khac = { cu: cu.filter((x) => !moi.includes(x)), moi: moi.filter((x) => !cu.includes(x)) };
  // Chỉ đổi thứ tự, hoặc chỉ đổi ảnh mà giữ lời tả, thì không lọc.
  return khac.cu.length + khac.moi.length ? khac : { cu, moi };
}

/** Tệp các ảnh ở một bên của chỗ sửa, để hiện ảnh nhỏ cạnh lời tả. */
export function anhCua(d: Pick<ThayDoi, "tep" | "truong">, x: unknown): string[] {
  if (d.tep !== "mon" || !x) return [];
  if (d.truong === "anh") return (x as AnhMon[]).map((a) => a.tep);
  return d.truong === "hinh" ? [(x as AnhMon).tep] : [];
}

/** Chữ trong ô đổi thành giá trị lưu. ok là false thì hiện câu o.sai. */
export function docO(o: ONhap, chu: string): { ok: true; gt: unknown } | { ok: false } {
  const luat = (noiDungSchema.shape[o.tep].shape as Record<string, { safeParse(x: unknown): { success: boolean } }>)[
    o.truong
  ];
  const gt = o.doc(chu);
  return luat?.safeParse(gt).success ? { ok: true, gt } : { ok: false };
}

/** Bản đang đăng cộng với các bản nháp. */
export const ghepNhap = (goc: NoiDung, nhap: readonly { tep: TepQuanTri; noiDung: unknown }[]): NoiDung =>
  ({ ...goc, ...Object.fromEntries(nhap.map((n) => [n.tep, n.noiDung])) }) as NoiDung;

export const giaTriO = (nd: NoiDung, o: Pick<ONhap, "tep" | "truong">): unknown =>
  (nd[o.tep] as Record<string, unknown>)[o.truong];

const MUI_GIO = "Asia/Ho_Chi_Minh";
const ngay = (x: number) => new Intl.DateTimeFormat("en-CA", { timeZone: MUI_GIO }).format(x);

/** "21:10 hôm qua", "08:05 ngày 02/01/2027". Luôn theo giờ Việt Nam. */
export function hienLuc(iso: string, bayGio: number): string {
  const luc = Date.parse(iso);
  const gio = new Intl.DateTimeFormat("en-GB", { timeZone: MUI_GIO, hour: "2-digit", minute: "2-digit" }).format(luc);
  const d = ngay(luc);
  if (d === ngay(bayGio)) return `${gio} hôm nay`;
  if (d === ngay(bayGio - 86_400_000)) return `${gio} hôm qua`;
  return `${gio} ngày ${d.split("-").reverse().join("/")}`;
}
