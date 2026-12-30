import { chuanHoa, kyTuKhongKhacDuoc } from "./chu-khac";
import { ma4 } from "./ma-doi-chieu";

/** Luật của một phần quà: tên người nhận, các món in 3D, chữ trên từng món, và cách biến thành link. */

export const TEN_TOI_DA = 14;
/** Chữ riêng của một món được dài hơn tên, ví dụ một câu ngắn trên bình hoa. */
export const CHU_TOI_DA = 20;
/** Nhiều hơn chừng này thì khách nhắn shop đặt số lượng, lời nhắn cũng khỏi dài quá. */
export const MON_TOI_DA = 6;

/** chu: null là lấy theo tên người nhận, chuỗi rỗng là để trơn, còn lại là chữ khách gõ riêng cho món đó. */
export type MonChon = { slug: string; chu: string | null };
export type Qua = { ten: string; mon: MonChon[] };
export const QUA_TRONG: Qua = { ten: "", mon: [] };

/** Phần riêng tư, chỉ nằm trên máy khách và trong lời nhắn, không bao giờ vào link hay mã đối chiếu. */
export type RiengTu = { ngay: string; guiThang: boolean };
export const RIENG_TU_TRONG: RiengTu = { ngay: "", guiThang: false };

export type MonBan = { slug: string; ma: string; ten: string; gia: number; khac: { toiDa: number } | null };

/** Cắt theo ký tự nhìn thấy, để không cắt đôi một chữ có dấu gõ rời. */
export const catChu = (chu: string, dai: number): string => [...chu.normalize("NFC")].slice(0, dai).join("");
const sach = (chu: string, dai: number): string => chuanHoa(catChu(chuanHoa(chu), dai));

export const chuTrenMon = (qua: Pick<Qua, "ten">, m: MonChon): string => chuanHoa(m.chu ?? qua.ten);

export type LoiMon = { loai: "qua-dai"; dai: number; toiDa: number } | { loai: "ky-tu"; kyTu: string[] };

/** Chữ quá dài hoặc không in được thì báo tại món đó, không bao giờ tự bỏ chữ. */
export function xetMon(qua: Pick<Qua, "ten">, m: MonChon, mon: Pick<MonBan, "khac">): LoiMon | null {
  if (!mon.khac) return null;
  const chu = chuTrenMon(qua, m);
  const kyTu = kyTuKhongKhacDuoc(chu);
  if (kyTu.length) return { loai: "ky-tu", kyTu };
  const dai = [...chu].length;
  return dai > mon.khac.toiDa ? { loai: "qua-dai", dai, toiDa: mon.khac.toiDa } : null;
}

/** Thêm một hay nhiều món. thua: những món không thêm được vì đã đủ số, để giao diện báo cho khách. */
export function themMon(qua: Qua, slug: readonly string[], ds: readonly MonBan[]): { qua: Qua; thua: string[] } {
  const moi = [...new Set(slug)].filter((s) => ds.some((m) => m.slug === s) && !qua.mon.some((m) => m.slug === s));
  const cho = Math.max(0, MON_TOI_DA - qua.mon.length);
  return {
    qua: { ...qua, mon: [...qua.mon, ...moi.slice(0, cho).map((s) => ({ slug: s, chu: null }))] },
    thua: moi.slice(cho),
  };
}

export const boMon = (qua: Qua, slug: string): Qua => ({ ...qua, mon: qua.mon.filter((m) => m.slug !== slug) });

export const tienQua = (qua: Pick<Qua, "mon">, ds: readonly MonBan[]): number =>
  qua.mon.reduce((t, x) => t + (ds.find((m) => m.slug === x.slug)?.gia ?? 0), 0);

/** Phần được đưa lên link: tên người nhận, món, chữ trên món. */
export function thamSoQua(qua: Qua): string {
  const p = new URLSearchParams();
  const ten = sach(qua.ten, TEN_TOI_DA);
  if (ten) p.set("ten", ten);
  if (qua.mon.length) p.set("mon", qua.mon.map((m) => m.slug).join("."));
  qua.mon.forEach((m, i) => {
    if (m.chu !== null) p.set(`chu${i + 1}`, sach(m.chu, CHU_TOI_DA));
  });
  return p.toString();
}

/** Đọc phần quà từ link. Link do người khác gửi nên món lạ, món trùng thì bỏ. */
export function docQua(tim: string, ds: readonly MonBan[]): Qua {
  const p = new URLSearchParams(tim);
  const mon: MonChon[] = [];
  (p.get("mon") ?? "").split(".").forEach((slug, i) => {
    if (mon.length >= MON_TOI_DA || mon.some((m) => m.slug === slug) || !ds.some((m) => m.slug === slug)) return;
    const chu = p.get(`chu${i + 1}`);
    mon.push({ slug, chu: chu === null ? null : sach(chu, CHU_TOI_DA) });
  });
  return { ten: sach(p.get("ten") ?? "", TEN_TOI_DA), mon };
}

export const linkQua = (qua: Qua): string => `/xem-qua?${thamSoQua(qua)}`;

/** Khách đổi tên, đổi món hay đổi chữ là mã đổi, nên hai bên nhìn mã là biết có đang nói về cùng một phần quà không. */
export const maQua = (qua: Qua): string => ma4(thamSoQua(qua));
