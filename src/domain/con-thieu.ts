import type { NguoiBan } from "./dieu-khoan";
import type { LienHe } from "./lien-he";
import type { NoiDungTrang, TenTrang } from "./trang";

/** Một việc chủ shop còn phải làm trước khi mở bán. */
export type ViecThieu =
  | { viec: "kenh" }
  | { viec: "nguoi-ban"; thieu: ("ten" | "diaChi" | "maSoThue")[] }
  | { viec: "dong"; trang: TenTrang; so: number };

/**
 * Còn việc nào thì các trang chung chưa lên Google, và màn hình Việc còn thiếu kể ra từng việc (ADR-011).
 * Các kênh nhắn tin thì có một là đủ. Món chưa thật có luật riêng ở mon.ts.
 */
export function conThieu(nd: { trang: readonly NoiDungTrang[]; nguoiBan: NguoiBan; lienHe: LienHe }): ViecThieu[] {
  const thieu = (["ten", "diaChi", "maSoThue"] as const).filter((k) => !nd.nguoiBan[k]);
  return [
    ...(Object.values(nd.lienHe).some(Boolean) ? [] : [{ viec: "kenh" } as const]),
    ...(thieu.length ? [{ viec: "nguoi-ban", thieu } as const] : []),
    ...nd.trang.flatMap((t) => {
      const so = soDeXuat(t);
      return so ? [{ viec: "dong", trang: t.slug, so } as const] : [];
    }),
  ];
}

/** Số dòng chủ shop chưa chốt trong một trang. */
export const soDeXuat = (t: Pick<NoiDungTrang, "muc">): number =>
  t.muc.reduce((tong, m) => tong + m.y.filter((y) => y.choDuyet).length, 0);
