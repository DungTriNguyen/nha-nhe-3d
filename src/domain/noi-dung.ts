/** Nội dung do trang quản trị giữ (ADR-008): kiểu dữ liệu chung cho máy chủ, giao diện và lúc dựng web. */
import { z } from "zod";
import { dieuKhoanSchema, nguoiBanSchema } from "./dieu-khoan";
import { lienHeSchema } from "./lien-he";
import { monEnSchema, monSchema } from "./mon";

/** Tên tệp trong src/content, bỏ đuôi .json. Từ lần đăng đầu tiên, sửa các tệp này trong repo không còn tác dụng. */
export const noiDungSchema = z.object({
  "lien-he": lienHeSchema,
  "nguoi-ban": nguoiBanSchema,
  "dieu-khoan": dieuKhoanSchema,
  mon: z.array(monSchema),
  "en/mon": z.record(z.string(), monEnSchema),
});
export type NoiDung = z.infer<typeof noiDungSchema>;
export type TepQuanTri = keyof NoiDung;
export const TEP_QUAN_TRI = Object.keys(noiDungSchema.shape) as TepQuanTri[];
export const laTepQuanTri = (x: unknown): x is TepQuanTri => TEP_QUAN_TRI.includes(x as TepQuanTri);

/** Ngày sửa gần nhất của từng tệp, dạng 2027-01-02. Trang nào dùng tệp đó thì ghi ngày cập nhật theo. */
const ngaySuaSchema = z.partialRecord(z.enum(TEP_QUAN_TRI), z.iso.date());
export type NgaySua = z.infer<typeof ngaySuaSchema>;

/** Bản đang chạy trên web. so = 0: chưa đăng lần nào, web dùng nội dung trong repo. */
export const banChaySchema = z.object({
  so: z.number().int().min(0),
  luc: z.iso.datetime().nullable(),
  sua: ngaySuaSchema,
});
export type BanChay = z.infer<typeof banChaySchema>;

/** Một lần đăng, là thứ nằm ở R2 cho máy dựng web đọc. Tệp nào chưa có thì lấy bản trong repo. */
export const banDangSchema = banChaySchema.extend({ noiDung: noiDungSchema.partial() });
export type BanDang = z.infer<typeof banDangSchema>;

/** Chỗ đặt bản đang đăng trong kho R2. */
export const KHOA_BAN_DANG = "noi-dung/ban-dang.json";

/** Một chỗ khác nhau. muc: địa chỉ món, khi tệp là danh sách món. */
export type ThayDoi = { tep: TepQuanTri; muc?: string; truong: string; cu: unknown; moi: unknown };

const giong = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

type Nhanh = Record<string, unknown>;
/** Các ô theo thứ tự trong kiểu dữ liệu. capNhat do máy ghi lúc đăng, không phải chỗ người sửa. */
const TRUONG = Object.fromEntries(
  Object.entries({ ...noiDungSchema.shape, mon: monSchema, "en/mon": monEnSchema }).map(([tep, x]) => [
    tep,
    Object.keys(x.shape).filter((k) => k !== "capNhat"),
  ]),
) as Record<TepQuanTri, string[]>;

/** Tệp thường là một mục không tên, tệp món thì mỗi món một mục. */
function tachMuc(nd: Partial<NoiDung>, tep: TepQuanTri): Map<string | undefined, Nhanh> {
  if (tep === "mon") return new Map(nd.mon?.map((m) => [m.slug, m]));
  if (tep === "en/mon") return new Map(Object.entries(nd["en/mon"] ?? {}));
  return new Map([[undefined, (nd[tep] ?? {}) as Nhanh]]);
}

/** Những ô khác nhau giữa hai bản. Tệp nào bản mới không có thì coi như không đổi. */
export function soSanh(cu: NoiDung, moi: Partial<NoiDung>): ThayDoi[] {
  return TEP_QUAN_TRI.filter((tep) => moi[tep]).flatMap((tep) => {
    const [a, b] = [tachMuc(cu, tep), tachMuc(moi, tep)];
    return [...new Set([...a.keys(), ...b.keys()])].flatMap((muc) =>
      TRUONG[tep]
        .map((truong) => ({ tep, ...(muc && { muc }), truong, cu: a.get(muc)?.[truong], moi: b.get(muc)?.[truong] }))
        .filter((d) => !giong(d.cu, d.moi)),
    );
  });
}

/** Ngày cập nhật của một trang: ngày sửa code hoặc ngày sửa nội dung, lấy ngày muộn hơn. */
export const ngayMuonNhat = (ngay: string, sua: NgaySua, tep: readonly TepQuanTri[]): string =>
  [ngay, ...tep.flatMap((t) => sua[t] ?? [])].sort().at(-1)!;

/** Một bản nháp: phienBan đổi sau mỗi lần lưu, để máy khác đang mở bản cũ không ghi đè. */
export type BanNhap = { [T in TepQuanTri]: { tep: T; noiDung: NoiDung[T]; phienBan: string; luc: string } }[TepQuanTri];

export type LanDang = { so: number; luc: string; doi: Omit<ThayDoi, "cu" | "moi">[] };

/** Trả lời của /quan-tri/api/trang-thai. */
export type TrangThai = {
  email: string;
  /** Bản mới nhất đã đăng, và nội dung của nó. */
  moi: { so: number; luc: string | null; noiDung: NoiDung };
  /** Số của bản đang chạy trên web. Nhỏ hơn moi.so nghĩa là Cloudflare còn đang dựng. */
  soDangChay: number;
  nhap: BanNhap[];
  lanDang: LanDang[];
  /** false: chưa cài DEPLOY_HOOK, đăng xong web chưa tự dựng lại. */
  coDung: boolean;
};

/** Mã lỗi máy chủ trả về. Câu chữ nằm ở shared/config/chu-quan-tri.ts. */
export type LoiQuanTri =
  | { loi: "chua-cai"; thieu: string[]; goiY?: { team?: string; aud?: string } }
  | { loi: "chua-dang-nhap" | "sai-nguon" | "may-khac-vua-sua" | "khong-co-gi" | "khong-thay" | "loi-may-chu" }
  | { loi: "sai-noi-dung"; ta: string };
