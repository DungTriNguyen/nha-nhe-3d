import type { ReactNode } from "react";
import type { AnhDayDu, HinhDayDu } from "@/domain/mon";
import type { Chu } from "@/shared/config/chu-giao-dien";
import { coVuaKhung, type Khung } from "@/shared/lib/co-anh";
import { Anh } from "./anh";
import { NhanAnh } from "./nhan-anh";

type Mon = { anh: AnhDayDu; hinh?: HinhDayDu };

/** Màu và mép áp sát của một ô món. Món chưa có ảnh tách nền thì ô vàng, ảnh chụp phủ kín. */
export const kieuO = (hinh: HinhDayDu | undefined) => ({ "data-g": hinh?.mau ?? "mo", "data-canh": hinh?.canh });

/** Món tách nền chiếm bao nhiêu phần của ô, khớp với .hinh-mon trong globals.css. Ảnh chụp thì phủ kín bề ngang ô. */
const PHAN = {
  giua: { rong: 0.82, cao: 0.68 },
  trai: { rong: 0.91, cao: 0.68 },
  tren: { rong: 0.82, cao: 0.77 },
  day: { rong: 0.92, cao: 0.82 },
} as const;
const PHU_KIN = { rong: 1, cao: Infinity };

/** Món đặt trên nền in tên người nhận. Nền này là hình nền của web, không phải giấy gói (ADR-006). */
export function HinhMon({
  mon,
  sizes,
  uuTien,
  trangTri,
}: {
  mon: Mon;
  sizes: string;
  uuTien?: boolean;
  trangTri?: boolean;
}) {
  return (
    <Anh
      anh={mon.hinh ?? mon.anh}
      sizes={sizes}
      uuTien={uuTien}
      trangTri={trangTri}
      className={mon.hinh ? "hinh-mon" : "absolute inset-0 size-full object-cover"}
    />
  );
}

export function NenMon({
  mon,
  chu,
  khung,
  className = "",
  children,
  ...hinh
}: Omit<Parameters<typeof HinhMon>[0], "sizes"> & {
  chu: Chu;
  /** Cỡ của cả ô, để tính ra cỡ món bên trong. */
  khung: Khung;
  className?: string;
  children?: ReactNode;
}) {
  const sizes = coVuaKhung(mon.hinh ?? mon.anh, khung, mon.hinh ? PHAN[mon.hinh.canh] : PHU_KIN);
  return (
    <span className={`o-mon hoa-van ${className}`} {...kieuO(mon.hinh)}>
      <HinhMon mon={mon} sizes={sizes} {...hinh} />
      <NhanAnh loai={(mon.hinh ?? mon.anh).loai} chu={chu} />
      {children}
    </span>
  );
}
