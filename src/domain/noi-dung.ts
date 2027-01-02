/** Nội dung do trang quản trị giữ (ADR-008): kiểu dữ liệu chung cho máy chủ, giao diện và lúc dựng web. */
import { z } from "zod";
import { dieuKhoanSchema, nguoiBanSchema } from "./dieu-khoan";
import { lienHeSchema } from "./lien-he";
import { boEnSchema, boSchema, dipEnSchema, dipSchema, monEnSchema, monSchema, type Mon } from "./mon";
import { hoiDapEnSchema, hoiDapSchema, trangEnSchema, trangSchema } from "./trang";

/** Tên tệp trong src/content, bỏ đuôi .json. Từ lần đăng đầu tiên, sửa các tệp này trong repo không còn tác dụng. */
export const noiDungSchema = z.object({
  "lien-he": lienHeSchema,
  "nguoi-ban": nguoiBanSchema,
  "dieu-khoan": dieuKhoanSchema,
  mon: z.array(monSchema),
  "en/mon": z.record(z.string(), monEnSchema),
  bo: z.array(boSchema),
  "en/bo": z.record(z.string(), boEnSchema),
  dip: z.array(dipSchema),
  "en/dip": z.record(z.string(), dipEnSchema),
  trang: z.array(trangSchema),
  "en/trang": z.record(z.string(), trangEnSchema),
  "hoi-dap": z.array(hoiDapSchema),
  "en/hoi-dap": z.record(z.string(), hoiDapEnSchema),
});
export type NoiDung = z.infer<typeof noiDungSchema>;
export type TepQuanTri = keyof NoiDung;
export const TEP_QUAN_TRI = Object.keys(noiDungSchema.shape) as TepQuanTri[];
export const laTepQuanTri = (x: unknown): x is TepQuanTri => TEP_QUAN_TRI.includes(x as TepQuanTri);

/** Nội dung gồm nhiều mục, mỗi mục sửa ở một trang riêng, bản tiếng Anh nằm ở tệp en/ cùng tên. */
export const LOAI_MUC = ["mon", "bo", "dip", "trang", "hoi-dap"] as const;
export type LoaiMuc = (typeof LOAI_MUC)[number];
export const loaiCua = (tep: TepQuanTri): LoaiMuc | null =>
  LOAI_MUC.find((l) => tep === l || tep === `en/${l}`) ?? null;
/** Một mục ở cả hai thứ tiếng, luôn sửa và lưu cùng nhau. */
export type Song<L extends LoaiMuc = LoaiMuc> = { vi: NoiDung[L][number]; en: NoiDung[`en/${L}`][string] };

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

/** Thêm hay bớt cả một mục thì trường là dấu này. */
export const CA_MUC = "*";
/** Một chỗ khác nhau. muc: slug của món, bộ, dịp, trang hay câu hỏi, khi tệp gồm nhiều mục. */
export type ThayDoi = { tep: TepQuanTri; muc?: string; truong: string; cu: unknown; moi: unknown };

const giong = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

type Nhanh = Record<string, unknown>;
/** Hai trường do máy chủ ghi lúc đăng, không phải chỗ người sửa. */
const MAY_GHI = ["capNhat", "boCu"];
/** Các ô theo thứ tự trong kiểu dữ liệu. */
const TRUONG = Object.fromEntries(
  Object.entries({
    ...noiDungSchema.shape,
    mon: monSchema,
    "en/mon": monEnSchema,
    bo: boSchema,
    "en/bo": boEnSchema,
    dip: dipSchema,
    "en/dip": dipEnSchema,
    trang: trangSchema,
    "en/trang": trangEnSchema,
    "hoi-dap": hoiDapSchema,
    "en/hoi-dap": hoiDapEnSchema,
  }).map(([tep, x]) => [tep, Object.keys(x.shape).filter((k) => !MAY_GHI.includes(k))]),
) as Record<TepQuanTri, string[]>;

/** Tệp thường là một mục không tên. */
function tachMuc(nd: Partial<NoiDung>, tep: TepQuanTri): Map<string | undefined, Nhanh> {
  const x = nd[tep] ?? {};
  if (Array.isArray(x)) return new Map(x.map((m) => [m.slug, m]));
  return loaiCua(tep) ? new Map(Object.entries(x)) : new Map([[undefined, x as Nhanh]]);
}

/** Những ô khác nhau giữa hai bản. Tệp nào bản mới không có thì coi như không đổi. */
export function soSanh(cu: NoiDung, moi: Partial<NoiDung>): ThayDoi[] {
  return TEP_QUAN_TRI.filter((tep) => moi[tep]).flatMap((tep) => {
    const [a, b] = [tachMuc(cu, tep), tachMuc(moi, tep)];
    const loai = loaiCua(tep);
    // Thêm, bớt một mục thì hai tệp cùng đổi, có tệp tiếng Việt rồi thì chỉ kể một lần.
    const keCaMuc = tep === loai || !loai || !moi[loai];
    return [...new Set([...a.keys(), ...b.keys()])].flatMap((muc): ThayDoi[] => {
      const [x, y] = [a.get(muc), b.get(muc)];
      const noi = { tep, ...(muc && { muc }) };
      if (!x || !y) return keCaMuc ? [{ ...noi, truong: CA_MUC, cu: x, moi: y }] : [];
      return TRUONG[tep]
        .map((truong) => ({ ...noi, truong, cu: x[truong], moi: y[truong] }))
        .filter((d) => !giong(d.cu, d.moi));
    });
  });
}

/** Món vừa rời khỏi mọi bộ thì nhớ bộ cuối cùng có nó, để địa chỉ cũ còn đường về. Món đang bán thì không cần nhớ. */
export function ghiBoCu(cu: Pick<NoiDung, "bo">, moi: Pick<NoiDung, "bo" | "mon">): Mon[] {
  const boCo = (nd: Pick<NoiDung, "bo">, slug: string) => nd.bo.find((b) => b.mon.includes(slug))?.slug;
  return moi.mon.map(({ boCu, ...m }) => {
    const nho = boCo(moi, m.slug) ? undefined : (boCo(cu, m.slug) ?? boCu);
    return nho ? { ...m, boCu: nho } : m;
  });
}

/** Ngày cập nhật của một trang: ngày sửa code hoặc ngày sửa nội dung, lấy ngày muộn nhất. */
export const ngayMuonNhat = (ngay: readonly string[], sua: NgaySua, tep: readonly TepQuanTri[]): string =>
  [...ngay, ...tep.flatMap((t) => sua[t] ?? [])].sort().at(-1)!;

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
