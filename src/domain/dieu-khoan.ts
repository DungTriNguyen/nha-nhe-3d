import { z } from "zod";
import { hienSoNgay } from "./gia";
import type { NgonNgu } from "./ngon-ngu";

export const dieuKhoanSchema = z.object({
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

export type TenSo = keyof DieuKhoan;
export const TEN_SO = Object.keys(dieuKhoanSchema.shape) as TenSo[];

/** Thay {datCocPhanTram} và các con số khác vào câu chữ, để mỗi con số chỉ ghi ở một nơi. */
export function dienSo(chu: string, k: DieuKhoan, nn: NgonNgu): string {
  const so: Record<TenSo, string> = {
    baoLoiNgay: String(k.baoLoiNgay),
    datCocPhanTram: String(k.datCocPhanTram),
    suaHinhLan: String(k.suaHinhLan),
    giaoHangNgay: hienSoNgay(k.giaoHangNgay, nn),
    hoanTienNgay: String(k.hoanTienNgay),
    phanHoiNgay: String(k.phanHoiNgay),
    giaiQuyetNgay: String(k.giaiQuyetNgay),
  };
  return chu.replace(/\{([^{}]*)\}|[{}]/g, (ca, ten?: string) => {
    if (ten === undefined || !Object.hasOwn(so, ten)) throw new Error(`Không có con số nào tên ${ca}: “${chu}”`);
    return so[ten as TenSo];
  });
}

/** Điền số vào mọi câu chữ của một khối dữ liệu. */
export function dienHet<T>(x: T, k: DieuKhoan, nn: NgonNgu): T {
  if (typeof x === "string") return dienSo(x, k, nn) as T;
  if (Array.isArray(x)) return x.map((y: unknown) => dienHet(y, k, nn)) as T;
  if (x && typeof x === "object")
    return Object.fromEntries(Object.entries(x).map(([ten, y]) => [ten, dienHet(y as unknown, k, nn)])) as T;
  return x;
}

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
