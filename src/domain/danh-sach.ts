import { chuanHoa } from "./chu-khac";
import { xetMon, type MonBan } from "./chon-qua";

/** Danh sách tên khi đặt nhiều bộ: mỗi dòng một tên, mỗi tên một bộ. Chỉ chạy trên máy khách, không gửi đi đâu. */

/** Từ chừng này bộ thì shop báo giá riêng. */
export const SO_BO_NHIEU = 10;

const SO_THU_TU = /^(?:\d+[.)](?=\s|\p{L})|[-•*](?=\s))\s*/u;

/** Khách hay dán từ bảng tính hoặc tin nhắn, nên bỏ số thứ tự, gạch đầu dòng và lấy đúng cột tên. */
export function docDanhSach(van: string): string[] {
  return van
    .split(/\r?\n/)
    .map((dong) => {
      const cot = dong.split("\t");
      return chuanHoa((cot.length > 1 && cot.find((c) => /\p{L}/u.test(c))) || dong).replace(SO_THU_TU, "");
    })
    .filter(Boolean);
}

export type DongTen = {
  ten: string;
  dong: number;
  /** Dòng đầu tiên có cùng tên. Hai người trùng tên là chuyện thường, nên chỉ nhắc chứ không chặn. */
  trungDong: number | null;
  /** Tên các món không đủ chỗ ghi tên này. */
  khongVua: string[];
  kyTu: string[];
};

type MonGon = Pick<MonBan, "slug" | "ten" | "khac">;

export function xetDanhSach(ds: readonly string[], mon: readonly MonGon[]): DongTen[] {
  const dau = new Map<string, number>();
  return ds.map((ten, i) => {
    const khoa = ten.toLocaleLowerCase("vi");
    const trungDong = dau.get(khoa) ?? null;
    if (trungDong === null) dau.set(khoa, i + 1);
    const loi = mon.map((m) => ({ m, loi: xetMon({ ten }, { slug: m.slug, chu: null }, m) }));
    return {
      ten,
      dong: i + 1,
      trungDong,
      khongVua: loi.flatMap((x) => (x.loi?.loai === "qua-dai" ? [x.m.ten] : [])),
      kyTu: [...new Set(loi.flatMap((x) => (x.loi?.loai === "ky-tu" ? x.loi.kyTu : [])))],
    };
  });
}

/** Họ tên đầy đủ thường dài quá chỗ ghi: giữ hai chữ cuối, vẫn dài thì một chữ. Không vừa cách nào thì để nguyên. */
export function rutTenDai(ds: readonly string[], mon: readonly MonGon[]): string[] {
  const vua = (ten: string) => xetDanhSach([ten], mon)[0]!.khongVua.length === 0;
  return ds.map((ten) => {
    const chu = ten.split(" ");
    return [ten, chu.slice(-2).join(" "), chu.at(-1)!].find(vua) ?? ten;
  });
}
