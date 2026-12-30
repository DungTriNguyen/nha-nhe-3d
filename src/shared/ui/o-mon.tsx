import type { ReactNode } from "react";
import type { AnhDayDu, HinhDayDu } from "@/domain/mon";
import type { Chu } from "@/shared/config/chu-giao-dien";
import { Anh } from "./anh";
import { NhanAnh } from "./nhan-anh";

type Mon = { anh: AnhDayDu; hinh?: HinhDayDu };

/** Màu và mép áp sát của một ô món. Món chưa có ảnh tách nền thì ô vàng, ảnh chụp phủ kín. */
export const kieuO = (hinh: HinhDayDu | undefined) => ({ "data-g": hinh?.mau ?? "mo", "data-canh": hinh?.canh });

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
  className = "",
  children,
  ...hinh
}: Parameters<typeof HinhMon>[0] & { chu: Chu; className?: string; children?: ReactNode }) {
  return (
    <span className={`o-mon hoa-van ${className}`} {...kieuO(mon.hinh)}>
      <HinhMon mon={mon} {...hinh} />
      <NhanAnh loai={(mon.hinh ?? mon.anh).loai} chu={chu} />
      {children}
    </span>
  );
}
