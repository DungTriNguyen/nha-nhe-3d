import { z } from "zod";
import { kyTuKhongKhacDuoc } from "./chu-khac";
import { CHU_TOI_DA, SO_MON_BO, TEN_TOI_DA } from "./chon-qua";
import { NGUOI_NHAN } from "./goi-y";
import type { HoaVanSan } from "./hoa-van";

/** Kiểu và luật dữ liệu của món, bộ quà, dịp. Dữ liệu sai thì build dừng. */

export const slugSchema = z
  .string()
  .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "Địa chỉ chỉ gồm chữ thường không dấu, số và dấu gạch nối");
export const ngaySchema = z.iso.date();

/**
 * that: ảnh món shop đã in. xem-thu: hình dựng trên máy.
 * tac-gia: ảnh bản in của người vẽ mẫu, tên trong ảnh chỉ là ví dụ. tam: ảnh minh họa.
 * Hai loại sau là ảnh của người khác, chỉ dùng cho món demo.
 */
export const anhSchema = z.object({
  tep: z.string().min(1),
  ta: z.string().min(12, "Lời tả ảnh quá ngắn"),
  loai: z.enum(["that", "xem-thu", "tac-gia", "tam"]),
  viTri: z.string().optional(),
});
export type AnhMon = z.infer<typeof anhSchema>;

/** Màu nền ô món, mã màu ở brand/mau.css. */
export const MAU_O = ["hong", "mo", "ma", "troi", "do", "la", "nga"] as const;
export type MauO = (typeof MAU_O)[number];

/**
 * Ảnh món đã tách nền, đặt lên nền in tên người nhận. canh: mép ảnh gốc bị cắt ở đâu thì áp sát mép ô ở đó,
 * để không lộ đường cắt.
 */
export const CANH = ["giua", "day", "tren", "trai"] as const;
export const hinhSchema = anhSchema.extend({
  mau: z.enum(MAU_O),
  canh: z.enum(CANH).default("giua"),
});
export type Hinh = z.infer<typeof hinhSchema>;

export const seoSchema = z.object({
  tieuDe: z.string().min(10).max(70),
  moTa: z.string().min(60).max(170),
});

/** Chỉ ba giấy phép này cho in bán và cho sửa mẫu, nên mới khắc thêm tên được (ADR-003). */
export const GIAY_PHEP = ["CC0", "CC BY 4.0", "CC BY-SA 4.0"] as const;
export type GiayPhep = (typeof GIAY_PHEP)[number];

const nguonMauSchema = z.object({
  ten: z.string().min(2),
  tacGia: z.string().min(2),
  link: z.url({ protocol: /^https$/ }),
  giayPhep: z.enum(GIAY_PHEP),
});
/** goc: mẫu mà tác giả đã dựa vào, cũng phải ghi tên. */
const thietKeSchema = nguonMauSchema.extend({ goc: z.array(nguonMauSchema).default([]) });
export type ThietKe = z.infer<typeof thietKeSchema>;

const baChieu = z.tuple([z.number().positive(), z.number().positive(), z.number().positive()]);

type PhanMonThat = { anh: readonly AnhMon[]; hinh?: AnhMon; ngayInThu?: string; soDoTam: boolean };
/** Đủ cả bốn điều này thì món mới hết là món mẫu. */
const DIEU_MON_THAT = {
  "co-anh-that": ["anh", "món thật phải có ảnh món thật", (m) => m.anh.some((a) => a.loai === "that")],
  "het-anh-muon": [
    "anh",
    "còn ảnh của người khác, phải thay bằng ảnh món shop in",
    (m) => ![...m.anh, ...(m.hinh ? [m.hinh] : [])].some((a) => a.loai === "tam" || a.loai === "tac-gia"),
  ],
  "co-ngay-in-thu": ["ngayInThu", "chưa ghi ngày in thử", (m) => Boolean(m.ngayInThu)],
  "so-do-that": ["soDoTam", "món thật phải có số đo thật", (m) => !m.soDoTam],
} satisfies Record<string, [truong: string, cau: string, du: (m: PhanMonThat) => boolean]>;
export type DieuMonThat = keyof typeof DIEU_MON_THAT;
export const DS_DIEU_MON_THAT = Object.keys(DIEU_MON_THAT) as DieuMonThat[];
export const thieuDeThanhMonThat = (m: PhanMonThat): DieuMonThat[] =>
  DS_DIEU_MON_THAT.filter((k) => !DIEU_MON_THAT[k][2](m));

export const monSchema = z
  .object({
    slug: slugSchema,
    ma: z.string().regex(/^P5-\d{2,3}$/, "Mã món có dạng P5-01"),
    ten: z.string().min(2),
    cauTa: z.string().min(20),
    /** Một câu vì sao món này hợp để tặng. */
    viSao: z.string().min(12),
    moTa: z.array(z.string().min(40)).min(1),
    seo: seoSchema,
    slugCu: z.array(slugSchema).default([]),
    /** Bộ gần nhất từng có món này, máy chủ ghi lúc món thôi bán. Địa chỉ của món chuyển về bộ đó (ADR-010). */
    boCu: slugSchema.optional(),
    luuY: z.array(z.string().min(8)).min(1),
    capNhat: ngaySchema,
    /** Phần của món này trong giá bộ. Món không bán lẻ nên web chỉ hiện giá cả bộ. */
    gia: z.number().int().positive(),
    /** Dài, rộng, cao tính bằng mm. */
    kichThuocMm: baChieu,
    /** true: số đo ước lượng, chưa đo món in thật. */
    soDoTam: z.boolean().default(false),
    nhua: z.string().min(3),
    soNgay: z.tuple([z.number().int().positive(), z.number().int().positive()]),
    /** Chỗ ghi tên và số ký tự tối đa còn in rõ. Món không có chỗ ghi tên thì bỏ trống. */
    khac: z.object({ nhan: z.string().min(3), toiDa: z.number().int().min(2).max(CHU_TOI_DA) }).optional(),
    anh: z.array(anhSchema).min(1),
    /** Chưa có thì ô món dùng ảnh chụp đầu tiên. */
    hinh: hinhSchema.optional(),
    quyenThietKe: z.enum(["tu-ve", "giay-phep-ban"]),
    thietKe: thietKeSchema.optional(),
    ngayInThu: ngaySchema.optional(),
    demo: z.boolean().default(false),
  })
  .superRefine((m, ctx) => {
    const loi = (path: string, message: string) =>
      ctx.addIssue({ code: "custom", path: [path], message: `${m.slug}: ${message}` });
    if (m.soNgay[0] > m.soNgay[1]) loi("soNgay", "số ngày làm bị ngược");
    if ((m.quyenThietKe === "giay-phep-ban") !== Boolean(m.thietKe))
      loi("thietKe", "mẫu theo giấy phép phải ghi tác giả, link gốc và giấy phép, mẫu tự vẽ thì không");
    if (!m.demo) for (const k of thieuDeThanhMonThat(m)) loi(DIEU_MON_THAT[k][0], DIEU_MON_THAT[k][1]);
  });
export type Mon = z.infer<typeof monSchema>;

const chuDich = z.string().trim().min(1);
/** Phần tiếng Anh của một món, ghép lên bản tiếng Việt lúc dựng web. Độ dài kiểm sau khi ghép, bằng monSchema. */
export const monEnSchema = z.object({
  ten: chuDich,
  cauTa: chuDich,
  viSao: chuDich,
  moTa: z.array(chuDich),
  seo: z.object({ tieuDe: chuDich, moTa: chuDich }),
  luuY: z.array(chuDich),
  nhua: chuDich,
  khac: z.object({ nhan: chuDich }).optional(),
  anh: z.array(z.object({ ta: chuDich })),
  hinh: z.object({ ta: chuDich }).optional(),
});
export type MonEn = z.infer<typeof monEnSchema>;

/** Bộ quà theo người nhận: ba món hợp nhau, chỉ bán cả bộ (ADR-007). */
export const boSchema = z.object({
  slug: slugSchema,
  ten: z.string().min(2),
  tieuDe: z.string().min(4),
  cauTa: z.string().min(20),
  moTa: z.array(z.string().min(40)).min(1),
  /** Tên ví dụ hiện mờ trong ô nhập khi khách chưa gõ. */
  tenMau: z
    .string()
    .min(1)
    .max(TEN_TOI_DA)
    .refine((x) => !kyTuKhongKhacDuoc(x).length, "Tên mẫu có ký tự không in được"),
  /** Câu chọn quà ở trang chủ dựa vào đây. */
  ai: z.array(z.enum(NGUOI_NHAN)).min(1),
  mon: z.array(slugSchema).length(SO_MON_BO),
  mau: z.enum(MAU_O),
  dip: z.array(slugSchema).min(1),
  seo: seoSchema,
  slugCu: z.array(slugSchema).default([]),
  capNhat: ngaySchema,
});
export type Bo = z.infer<typeof boSchema>;

/** Phần tiếng Anh của một bộ quà. Tên mẫu là tên người nên không dịch. */
export const boEnSchema = z.object({
  ten: chuDich,
  tieuDe: chuDich,
  cauTa: chuDich,
  moTa: z.array(chuDich),
  seo: z.object({ tieuDe: chuDich, moTa: chuDich }),
});
export type BoEn = z.infer<typeof boEnSchema>;

/** Dịp nào cũng phải có từ chừng này bộ quà, để trang dịp không trống. */
export const BO_TOI_THIEU = 3;

export const dipSchema = z
  .object({
    slug: slugSchema,
    ten: z.string().min(2),
    tieuDe: z.string().min(4),
    /** Câu về lịch nhận đặt, chỉ dành cho dịp quanh năm. Dịp có ngày lễ thì web tự ghi từ ba ngày bên dưới. */
    cauTa: z.string().min(8).optional(),
    moDau: z.array(z.string().min(40)).min(1),
    goiY: z.array(z.object({ de: z.string().min(3), ta: z.string().min(20) })).default([]),
    seo: seoSchema,
    slugCu: z.array(slugSchema).default([]),
    capNhat: ngaySchema,
    ngayLe: ngaySchema.optional(),
    moTu: ngaySchema.optional(),
    hanDat: ngaySchema.optional(),
    thuTu: z.number().int(),
    /** Bộ quà đứng đầu trang và lên ảnh chia sẻ. Bỏ trống thì theo thứ tự trong bo.json. */
    boDau: slugSchema.optional(),
  })
  .superRefine((d, ctx) => {
    const loi = (path: string, message: string) =>
      ctx.addIssue({ code: "custom", path: [path], message: `${d.slug}: ${message}` });
    const co = [d.ngayLe, d.moTu, d.hanDat].filter(Boolean).length;
    if (co !== 0 && co !== 3) loi("ngayLe", "dịp có ngày lễ phải ghi đủ ngày lễ, ngày mở, hạn đặt");
    if ((co === 0) !== Boolean(d.cauTa)) loi("cauTa", "dịp quanh năm phải có câu về lịch nhận đặt, dịp khác thì không");
    if (d.moTu && d.hanDat && d.ngayLe && !(d.moTu < d.hanDat && d.hanDat < d.ngayLe))
      loi("hanDat", "thứ tự phải là ngày mở, hạn đặt, ngày lễ");
  });
export type Dip = z.infer<typeof dipSchema>;

/** Phần tiếng Anh của một dịp. */
export const dipEnSchema = z.object({
  ten: chuDich,
  tieuDe: chuDich,
  cauTa: chuDich.optional(),
  moDau: z.array(chuDich),
  goiY: z.array(z.object({ de: chuDich, ta: chuDich })),
  seo: z.object({ tieuDe: chuDich, moTa: chuDich }),
});
export type DipEn = z.infer<typeof dipEnSchema>;

/** Thông số ảnh đã thu nhỏ, do scripts/anh.ts ghi ra. */
export const thongSoAnhSchema = z.object({
  ma: z.string(),
  rong: z.number().int().positive(),
  cao: z.number().int().positive(),
  co: z.array(z.number().int().positive()).min(1),
  nen: z.string().regex(/^#[0-9a-f]{6}$/),
  /** Ảnh đã tách nền, không tô màu chờ phía sau. */
  trong: z.boolean().optional(),
  /** Chỉ có ở bản xem thử: ảnh mới tải lên, chưa có các cỡ nhỏ, nên mở thẳng ảnh gốc ở địa chỉ này. */
  goc: z.string().optional(),
});
export type ThongSoAnh = z.infer<typeof thongSoAnhSchema>;

/** Ảnh sẵn sàng để hiện: lời tả đi kèm thông số. */
export type AnhDayDu = Pick<AnhMon, "tep" | "ta" | "loai" | "viTri"> & ThongSoAnh;

export type HinhDayDu = AnhDayDu & Pick<Hinh, "mau" | "canh">;

export type MonDayDu = Omit<Mon, "anh" | "hinh"> & { anh: AnhDayDu[]; hinh?: HinhDayDu };
/** demo: còn món mẫu thì cả bộ là mẫu. */
export type BoDayDu = Omit<Bo, "mon"> & { mon: MonDayDu[]; gia: number; demo: boolean; hoaVan: HoaVanSan };
export type DipDayDu = Dip & { bo: BoDayDu[] };
