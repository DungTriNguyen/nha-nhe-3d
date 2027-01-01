import { chuanHoa, kyTuKhongKhacDuoc } from "./chu-khac";
import { ma4 } from "./ma-doi-chieu";

/** Luật của một phần quà: tên người nhận, một bộ ba món in 3D, chữ trên từng món, và cách biến thành link. */

export const TEN_TOI_DA = 14;
/** Chữ riêng của một món được dài hơn tên, ví dụ một câu ngắn trên bình hoa. */
export const CHU_TOI_DA = 20;
/** Shop chỉ bán theo bộ, mỗi bộ đúng chừng này món (ADR-007). */
export const SO_MON_BO = 3;

/** chu: null là lấy theo tên người nhận, chuỗi rỗng là để trơn, còn lại là chữ khách gõ riêng cho món đó. */
export type MonChon = { slug: string; chu: string | null };
/** mon: trống, hoặc đủ món của đúng một bộ, theo thứ tự trong bộ. */
export type Qua = { ten: string; mon: MonChon[] };
export const QUA_TRONG: Qua = { ten: "", mon: [] };

/** Phần riêng tư, chỉ nằm trên máy khách và trong lời nhắn, không bao giờ vào link hay mã đối chiếu. */
export type RiengTu = { ngay: string; guiThang: boolean };
export const RIENG_TU_TRONG: RiengTu = { ngay: "", guiThang: false };

export type BoBan = { slug: string; mon: readonly string[] };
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

/** Chọn một bộ. Đang có bộ khác thì thay hẳn, đang có đúng bộ này thì giữ chữ riêng khách đã ghi. */
export const chonBo = (qua: Qua, bo: BoBan): Qua => ({
  ...qua,
  mon: bo.mon.map((slug) => qua.mon.find((m) => m.slug === slug) ?? { slug, chu: null }),
});

export const boHetMon = (qua: Qua): Qua => ({ ...qua, mon: [] });

const cungMon = (a: readonly string[], b: readonly string[]) => a.length === b.length && a.every((x, i) => x === b[i]);

/** Bộ khách đang chọn. */
export const boDangChon = <T extends BoBan>(qua: Pick<Qua, "mon">, dsBo: readonly T[]): T | undefined =>
  dsBo.find((b) =>
    cungMon(
      b.mon,
      qua.mon.map((m) => m.slug),
    ),
  );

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

/** Đọc phần quà từ link. Link do người khác gửi, và bộ quà có thể đã đổi món, nên không khớp bộ nào thì bỏ. */
export function docQua(tim: string, dsBo: readonly BoBan[]): Qua {
  const p = new URLSearchParams(tim);
  const mon = (p.get("mon") ?? "").split(".").map((slug, i): MonChon => {
    const chu = p.get(`chu${i + 1}`);
    return { slug, chu: chu === null ? null : sach(chu, CHU_TOI_DA) };
  });
  return { ten: sach(p.get("ten") ?? "", TEN_TOI_DA), mon: boDangChon({ mon }, dsBo) ? mon : [] };
}

export const linkQua = (qua: Qua): string => `/xem-qua?${thamSoQua(qua)}`;

/** Khách đổi tên, đổi món hay đổi chữ là mã đổi, nên hai bên nhìn mã là biết có đang nói về cùng một phần quà không. */
export const maQua = (qua: Qua): string => ma4(thamSoQua(qua));
