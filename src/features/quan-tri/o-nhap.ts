import { chuanLink, type Kenh } from "@/domain/lien-he";
import { dinhDangTien, hienSoNgay } from "@/domain/gia";
import type { AnhMon, Mon } from "@/domain/mon";
import { noiDungSchema, type NoiDung, type TepQuanTri, type ThayDoi } from "@/domain/noi-dung";
import { chuQuanTri } from "@/shared/config/chu-quan-tri";

const { sai, o: tenO } = chuQuanTri;

/** Các tệp sửa ở trang Thông tin shop. */
export type TepShop = "lien-he" | "nguoi-ban" | "dieu-khoan";
/** Đứng đầu khóa của chữ gõ dở, mỗi biểu mẫu một phần riêng. */
export const DAU_SHOP = "shop/";
export const dauMon = (slug: string) => `mon/${slug}/`;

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
/** Ô tiếng Anh mang tên của ô tiếng Việt, thêm chữ tiếng Anh. */
export function tenCuaO(o: NoiO): string {
  if (o.tep === "en/mon") return chuQuanTri.tiengAnhCua(tenCuaO({ tep: "mon", truong: o.truong }));
  return tenO[khoaO(o)]?.ten ?? khoaO(o);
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
/** Các ô của món không phải là chữ thường. Ô tiếng Anh có ít trường hơn nên phần thiếu thì bỏ. */
const HIEN_MON: { [T in keyof Mon]?: (x: NonNullable<Mon[T]>) => (string | undefined)[] } = {
  gia: (x) => [dinhDangTien(x, "vi")],
  kichThuocMm: (x) => [`${x.map((n) => String(n).replace(".", ",")).join(" × ")} mm`],
  soDoTam: (x) => [x ? g.uocLuong : g.daDo],
  soNgay: (x) => [hienSoNgay(x, "vi")],
  khac: (x) => [x.nhan, x.toiDa ? g.toiDa(x.toiDa) : undefined],
  seo: (x) => [x.tieuDe, x.moTa],
  demo: (x) => [x ? g.monMau : g.monThat],
  ngayInThu: (x) => [x.split("-").reverse().join("/")],
  anh: (x) => x.map((a) => a.ta),
  hinh: (x) => [x.ta, x.mau && chuQuanTri.mon.tenMau[x.mau], x.canh && chuQuanTri.mon.tenCanh[x.canh]],
};

/** Từng dòng của một giá trị. Trống thì ghi là để trống. */
function cacDong(o: NoiO, x: unknown): string[] {
  if (x === null || x === undefined || x === "") return [chuQuanTri.deTrong];
  if (o.tep !== "mon" && o.tep !== "en/mon") return [hienShop(o, x)];
  const hien = HIEN_MON[o.truong as keyof Mon] as ((x: unknown) => (string | undefined)[]) | undefined;
  if (hien) return hien(x).filter((y) => y !== undefined);
  return Array.isArray(x) ? x.map(String) : [typeof x === "object" ? JSON.stringify(x) : String(x)];
}

/** Cũ và mới của một chỗ sửa. Đoạn dài nhiều dòng thì chỉ hiện dòng khác nhau. */
export function hienThayDoi(d: ThayDoi): { cu: string[]; moi: string[] } {
  const [cu, moi] = [cacDong(d, d.cu), cacDong(d, d.moi)];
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
