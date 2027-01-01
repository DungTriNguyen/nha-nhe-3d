import { chuanLink, type Kenh } from "@/domain/lien-he";
import { noiDungSchema, type NoiDung, type TepQuanTri } from "@/domain/noi-dung";
import { chuQuanTri } from "@/shared/config/chu-quan-tri";

const { sai, o: tenO } = chuQuanTri;

/** Một ô trong biểu mẫu. Chữ người dùng gõ luôn là chuỗi, doc đổi sang giá trị lưu. */
export type ONhap = {
  tep: TepQuanTri;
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

export const khoaO = (o: Pick<ONhap, "tep" | "truong">) => `${o.tep}.${o.truong}`;
export const tenCuaO = (o: Pick<ONhap, "tep" | "truong">): string => tenO[khoaO(o)]?.ten ?? khoaO(o);

/** Giá trị đang lưu, viết ra thành chữ trong ô. */
export const raChu = (x: unknown): string => (Array.isArray(x) ? x.join("-") : x === null ? "" : String(x));

/** Giá trị viết ra cho người đọc, ở chỗ xem lại. */
export function hienGiaTri(o: Pick<ONhap, "tep" | "truong">, x: unknown): string {
  if (x === null || x === "") return chuQuanTri.deTrong;
  const dv = O_SHOP.find((y) => khoaO(y) === khoaO(o))?.donVi;
  const chu = Array.isArray(x)
    ? [...new Set(x)].join(` ${chuQuanTri.den} `)
    : String(x).replace(/^https:\/\/(www\.)?/, "");
  return dv ? `${chu}${dv === "%" ? "" : " "}${dv}` : chu;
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
