import { z } from "zod";
import { hienSoNgay } from "./gia";
import type { NgonNgu } from "./ngon-ngu";

export const dieuKhoanSchema = z.object({
  /** true: chủ shop chưa chốt. Trang ghi rõ là bản nháp và không lên Google. */
  demo: z.boolean(),
  baoLoiNgay: z.number().int().positive(),
  datCocPhanTram: z.number().int().min(0).max(100),
  suaHinhLan: z.number().int().positive(),
  /** Từ mấy ngày đến mấy ngày. */
  giaoHangNgay: z
    .tuple([z.number().int().positive(), z.number().int().positive()])
    .refine(([tu, den]) => tu <= den, "Số ngày đầu phải nhỏ hơn số ngày sau"),
  hoanTienNgay: z.number().int().positive(),
  /** Báo đã nhận phản ánh, tính bằng ngày làm việc. */
  phanHoiNgay: z.number().int().positive(),
  giaiQuyetNgay: z.number().int().positive(),
});
export type DieuKhoan = z.infer<typeof dieuKhoanSchema>;

/** Thay {datCocPhanTram} và các con số khác vào câu chữ, để mỗi con số chỉ ghi ở một nơi. */
export function dienSo(chu: string, k: DieuKhoan, nn: NgonNgu): string {
  const so: Record<string, string> = {
    baoLoiNgay: String(k.baoLoiNgay),
    datCocPhanTram: String(k.datCocPhanTram),
    suaHinhLan: String(k.suaHinhLan),
    giaoHangNgay: hienSoNgay(k.giaoHangNgay, nn),
    hoanTienNgay: String(k.hoanTienNgay),
    phanHoiNgay: String(k.phanHoiNgay),
    giaiQuyetNgay: String(k.giaiQuyetNgay),
  };
  return chu.replace(/\{(\w+)\}/g, (_, ten: string) => {
    const x = so[ten];
    if (x === undefined) throw new Error(`Không có con số {${ten}} trong dieu-khoan.json`);
    return x;
  });
}

/** Các nhóm ở trang hỏi đáp, theo thứ tự hiện. */
export const NHOM_HOI = ["mon", "chu", "dat", "giao", "loi", "rieng"] as const;

export const hoiDapSchema = z.object({
  nhom: z.enum(NHOM_HOI),
  hoi: z.string().min(8).endsWith("?"),
  dap: z.string().min(20),
  /** Địa chỉ trang nói kỹ hơn, lấy trong shared/config/trang-thong-tin.ts. */
  xem: z.string().optional(),
  /** Câu hay hỏi nhất, hiện thêm ở trang chủ. */
  trangChu: z.literal(true).optional(),
});
export type HoiDap = z.infer<typeof hoiDapSchema>;

export const chinhSachSchema = z.object({
  /** Trùng với địa chỉ trang trong shared/config/trang-thong-tin.ts. */
  slug: z.string(),
  tieuDe: z.string().min(1),
  moDau: z.string().min(1),
  muc: z
    .array(
      z.object({
        de: z.string().min(1),
        /** choDuyet: chủ shop chưa chốt, trang gắn nhãn "Đề xuất" ở cuối dòng. Chốt rồi thì bỏ đi. */
        y: z.array(z.object({ chu: z.string().min(1), choDuyet: z.literal(true).optional() })).min(1),
      }),
    )
    .min(1),
});
export type ChinhSach = z.infer<typeof chinhSachSchema>;

/** Thông tin người bán phải công khai. Chưa có thì để null, trang ghi "đang cập nhật". Không tự điền. */
export const nguoiBanSchema = z.object({
  ten: z.string().min(1).nullable(),
  diaChi: z.string().min(1).nullable(),
  maSoThue: z
    .string()
    .regex(/^\d{10}(-\d{3}|\d{2})?$/)
    .nullable(),
  dienThoai: z.string().min(1).nullable(),
  email: z.email().nullable(),
});
export type NguoiBan = z.infer<typeof nguoiBanSchema>;

/** Những việc còn thiếu trước khi bỏ demo ở dieu-khoan.json. Còn việc nào mà đã bỏ thì build dừng. */
export function conThieuTruocKhiMo(cs: readonly ChinhSach[], nb: NguoiBan): string[] {
  const dong = cs.flatMap((c) => c.muc.flatMap((m) => m.y.filter((y) => y.choDuyet).map(() => c.slug)));
  return [
    ...[...new Set(dong)].map((s) => `${s} còn ${dong.filter((x) => x === s).length} dòng đề xuất chưa chốt`),
    ...(["ten", "diaChi", "maSoThue"] as const).filter((k) => !nb[k]).map((k) => `nguoi-ban.json thiếu ${k}`),
  ];
}
