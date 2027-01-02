import type { CSSProperties, ReactNode } from "react";
import type { LienHe } from "@/domain/lien-he";
import type { BoDayDu, DipDayDu, MonDayDu } from "@/domain/mon";
import type { NgonNgu } from "@/domain/ngon-ngu";
import { hoaVanSan } from "@/data/hoa-van";
import { BangChon, GoiQua, HoaVan, NguonQua, taoBoMon, taoDsBo } from "@/features/chon-qua";
import { ChanTrang, DauTrang } from "@/features/khung-trang";
import { HopNhanTin } from "@/features/nhan-tin";
import { chuTheo } from "@/shared/config/chu-theo";
import { kieuHoaVan } from "@/shared/lib/hoa-van";

const tenMau = (nn: NgonNgu) => hoaVanSan(chuTheo(nn).chon.tenMau);

/** Hoa văn in tên mẫu, dùng khi khách chưa gõ tên. */
export const kieuTenMau = (nn: NgonNgu): CSSProperties => kieuHoaVan(tenMau(nn).duong, tenMau(nn));

type Props = { nn: NgonNgu; mon: MonDayDu[]; bo: BoDayDu[]; dip: DipDayDu[]; lienHe: LienHe; children: ReactNode };

/** Đầu trang, chân trang và các hộp thoại quanh nội dung. Bản xem thử ở trang quản trị cũng dùng, nên không đọc dữ liệu ở đây. */
export function ThanWeb({ nn, mon, bo, dip, lienHe, children }: Props) {
  return (
    <NguonQua ds={taoBoMon(mon)} dsBo={taoDsBo(bo)}>
      <DauTrang nn={nn} bo={bo} dip={dip} />
      <main id="noi-dung" tabIndex={-1}>
        {children}
      </main>
      <ChanTrang nn={nn} mon={mon} bo={bo} dip={dip} rongTen={tenMau(nn).chuRong} />
      <BangChon />
      <GoiQua />
      <HopNhanTin lienHe={lienHe} />
      <HoaVan />
    </NguonQua>
  );
}
