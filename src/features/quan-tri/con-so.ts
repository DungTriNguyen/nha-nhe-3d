import { dienSo, TEN_SO, type DieuKhoan } from "@/domain/dieu-khoan";
import { khongDau } from "@/domain/khong-dau";
import type { NgonNgu } from "@/domain/ngon-ngu";
import { chuQuanTri } from "@/shared/config/chu-quan-tri";
import type { ChuForm } from "./form-chung";

/**
 * Con số trong câu chữ. Dữ liệu ghi {datCocPhanTram}, còn ô gõ hiện {phần trăm cọc} cho người đọc được.
 * Gõ thiếu dấu hay viết hoa vẫn nhận ra.
 */

const { tenSo, saiSo } = chuQuanTri.trang;
const NGOAC = /\{([^{}]*)\}/g;

export const raTenSo = (chu: string): string =>
  TEN_SO.reduce((x, ma) => x.replaceAll(`{${ma}}`, `{${tenSo[ma]}}`), chu);

export const docTenSo = (chu: string): string =>
  chu.replace(NGOAC, (ca, ten: string) => {
    const ma = TEN_SO.find((x) => khongDau(tenSo[x]) === khongDau(ten));
    return ma ? `{${ma}}` : ca;
  });

/** Câu báo khi trong ngoặc nhọn là tên lạ, hoặc ngoặc bị lẻ. chu: đã qua docTenSo. */
export function saiConSo(chu: string): string | null {
  const con = TEN_SO.reduce((x, ma) => x.replaceAll(`{${ma}}`, ""), chu);
  const la = /\{[^{}]*\}?|\}/.exec(con)?.[0];
  return la ? saiSo(la) : null;
}

/** Mọi ô chữ của biểu mẫu, trừ ô danh sách vì đó là JSON. */
export const doiHet = (f: ChuForm, doi: (chu: string) => string, tru: string): ChuForm =>
  Object.fromEntries(Object.entries(f).map(([o, x]) => [o, o === tru ? x : doi(x)]));

/** Câu khách sẽ đọc. Còn tên lạ thì giữ nguyên chữ đang gõ. */
export function khachThay(chu: string, khoan: DieuKhoan, nn: NgonNgu): string {
  const x = docTenSo(chu);
  return saiConSo(x) ? chu : dienSo(x, khoan, nn);
}
