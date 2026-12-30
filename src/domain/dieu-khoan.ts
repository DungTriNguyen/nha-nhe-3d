import { z } from "zod";
import { hienSoNgay } from "./gia";
import type { NgonNgu } from "./ngon-ngu";

export const dieuKhoanSchema = z.object({
  /** true: chủ shop chưa chốt. Trang ghi rõ là bản nháp và không lên Google. */
  demo: z.boolean(),
  baoLoiNgay: z.number().int().positive(),
  datCocPhanTram: z.number().int().min(0).max(100),
  suaHinhLan: z.number().int().positive(),
  giaoHangNgay: z.tuple([z.number().int(), z.number().int()]),
});
export type DieuKhoan = z.infer<typeof dieuKhoanSchema>;

/** Thay {datCocPhanTram} và các con số khác vào câu chữ, để mỗi con số chỉ ghi ở một nơi. */
export function dienSo(chu: string, k: DieuKhoan, nn: NgonNgu): string {
  const so: Record<string, string> = {
    baoLoiNgay: String(k.baoLoiNgay),
    datCocPhanTram: String(k.datCocPhanTram),
    suaHinhLan: String(k.suaHinhLan),
    giaoHangNgay: hienSoNgay(k.giaoHangNgay, nn),
  };
  return chu.replace(/\{(\w+)\}/g, (_, ten: string) => {
    const x = so[ten];
    if (x === undefined) throw new Error(`Không có con số {${ten}} trong dieu-khoan.json`);
    return x;
  });
}

export const hoiDapSchema = z.object({
  hoi: z.string().min(8).endsWith("?"),
  dap: z.string().min(20),
});
export type HoiDap = z.infer<typeof hoiDapSchema>;
