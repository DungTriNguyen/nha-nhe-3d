/** Nội dung do trang quản trị giữ (ADR-008): kiểu dữ liệu chung cho máy chủ, giao diện và lúc dựng web. */
import { z } from "zod";
import { dieuKhoanSchema, nguoiBanSchema } from "./dieu-khoan";
import { lienHeSchema } from "./lien-he";

/** Tên tệp trong src/content, bỏ đuôi .json. Từ lần đăng đầu tiên, sửa các tệp này trong repo không còn tác dụng. */
export const noiDungSchema = z.object({
  "lien-he": lienHeSchema,
  "nguoi-ban": nguoiBanSchema,
  "dieu-khoan": dieuKhoanSchema,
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

export type ThayDoi = { tep: TepQuanTri; truong: string; cu: unknown; moi: unknown };

const giong = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

/** Những ô khác nhau giữa hai bản, theo thứ tự trong biểu mẫu. */
export function soSanh(cu: NoiDung, moi: Partial<NoiDung>): ThayDoi[] {
  return TEP_QUAN_TRI.flatMap((tep) => {
    const a: Record<string, unknown> = cu[tep];
    const b: Record<string, unknown> | undefined = moi[tep];
    if (!b) return [];
    return Object.keys(noiDungSchema.shape[tep].shape)
      .filter((truong) => !giong(a[truong], b[truong]))
      .map((truong) => ({ tep, truong, cu: a[truong], moi: b[truong] }));
  });
}

/** Ngày cập nhật của một trang: ngày sửa code hoặc ngày sửa nội dung, lấy ngày muộn hơn. */
export const ngayMuonNhat = (ngay: string, sua: NgaySua, tep: readonly TepQuanTri[]): string =>
  [ngay, ...tep.flatMap((t) => sua[t] ?? [])].sort().at(-1)!;

/** Một bản nháp: phienBan đổi sau mỗi lần lưu, để máy khác đang mở bản cũ không ghi đè. */
export type BanNhap = { [T in TepQuanTri]: { tep: T; noiDung: NoiDung[T]; phienBan: string; luc: string } }[TepQuanTri];

export type LanDang = { so: number; luc: string; doi: { tep: TepQuanTri; truong: string }[] };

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
