/** Chữ của các trang chung và câu hỏi đáp, chủ shop sửa ở trang quản trị (ADR-011). */
import { z } from "zod";
import { ngaySchema, seoSchema, slugSchema } from "./mon";

/** Theo thứ tự trên menu. Trừ trang chủ, tên cũng là địa chỉ trang. */
export const TEN_TRANG = [
  "trang-chu",
  "so-luong",
  "cach-dat",
  "hoi-dap",
  "chinh-sach/giao-hang",
  "chinh-sach/doi-tra",
  "chinh-sach/du-lieu-khach",
  "lien-he",
  "nguon-mau",
] as const;
export type TenTrang = (typeof TEN_TRANG)[number];

/** Các trang có phần thân là những mục chữ. Trang còn lại chỉ sửa được lời mở đầu. */
const TRANG_CO_MUC = [
  "cach-dat",
  "chinh-sach/giao-hang",
  "chinh-sach/doi-tra",
  "chinh-sach/du-lieu-khach",
  "lien-he",
] as const satisfies readonly TenTrang[];
export const coMuc = (trang: TenTrang): boolean => (TRANG_CO_MUC as readonly string[]).includes(trang);

export const trangSchema = z
  .object({
    slug: z.enum(TEN_TRANG),
    tieuDe: z.string().min(4).max(60),
    moDau: z.string().min(20),
    muc: z
      .array(
        z.object({
          de: z.string().min(2),
          /** choDuyet: chủ shop chưa chốt, trang gắn nhãn "Đề xuất" ở cuối dòng. Chốt rồi thì bỏ đi. */
          y: z.array(z.object({ chu: z.string().min(8), choDuyet: z.literal(true).optional() })).min(1),
        }),
      )
      .default([]),
    seo: seoSchema,
    capNhat: ngaySchema,
  })
  .refine((t) => t.muc.length > 0 === coMuc(t.slug), { path: ["muc"], message: "trang này cần ít nhất một mục" });
export type NoiDungTrang = z.infer<typeof trangSchema>;

const chuDich = z.string().trim().min(1);
export const trangEnSchema = z.object({
  tieuDe: chuDich,
  moDau: chuDich,
  muc: z.array(z.object({ de: chuDich, y: z.array(z.object({ chu: chuDich })) })).optional(),
  seo: z.object({ tieuDe: chuDich, moTa: chuDich }),
});

/** Các nhóm ở trang hỏi đáp, theo thứ tự hiện. */
export const NHOM_HOI = ["mon", "chu", "dat", "giao", "loi", "rieng"] as const;
export type NhomHoi = (typeof NHOM_HOI)[number];

export const hoiDapSchema = z.object({
  /** Chỉ để nhận ra câu hỏi, không hiện trên web. Sửa câu hỏi thì giữ nguyên. */
  slug: slugSchema,
  nhom: z.enum(NHOM_HOI),
  hoi: z.string().min(8).endsWith("?"),
  dap: z.string().min(20),
  /** Trang nói kỹ hơn. */
  xem: z.enum(TEN_TRANG).exclude(["trang-chu"]).optional(),
  /** Câu hay hỏi nhất, hiện thêm ở trang chủ. */
  trangChu: z.literal(true).optional(),
});
export type HoiDap = z.infer<typeof hoiDapSchema>;
export const hoiDapEnSchema = z.object({ hoi: chuDich, dap: chuDich });
