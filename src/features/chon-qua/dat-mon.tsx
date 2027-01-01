"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { boDangChon, chonBo, linkQua, xetMon } from "@/domain/chon-qua";
import { duongTheo } from "@/domain/ngon-ngu";
import { soanTinQua } from "@/domain/tin-nhan";
import { moNhanTin } from "@/features/nhan-tin";
import { useChu, useNn } from "@/shared/lib/ngon-ngu";
import { ChuMon } from "./chu-mon";
import { goiQua } from "./goi-qua";
import { khoBang, useQua } from "./kho";
import { OTen } from "./o-ten";

/** Phần đặt ở trang bộ quà và trang món. Trang món cũng đặt cả bộ chứa món đó, vì shop không bán lẻ (ADR-007). */
export function DatMon({ bo: slugBo, mon: slugMon, tenMau }: { bo: string; mon?: string; tenMau?: string }) {
  const t = useChu().chon;
  const nn = useNn();
  const { ds, dsBo, qua, rieng, doi } = useQua();
  const bo = dsBo.find((b) => b.slug === slugBo)!;
  const dang = boDangChon(qua, dsBo);
  const daChon = dang?.slug === bo.slug;
  const phan = chonBo(qua, bo);

  const mon = ds.find((m) => m.slug === slugMon);
  const chon = phan.mon.find((x) => x.slug === slugMon);
  const loi = mon && chon && !daChon ? xetMon(phan, chon, mon) : null;

  const hen = useRef<ReturnType<typeof setTimeout>>(undefined);
  const duong = usePathname();
  // Khách đã sang trang khác thì bảng xem lại không tự mở nữa.
  useEffect(() => () => clearTimeout(hen.current), [duong]);

  const them = (nut: Element) => {
    clearTimeout(hen.current);
    if (daChon) return khoBang.ghi(true);
    doi(phan);
    const cho = goiQua(
      bo.mon.flatMap((s) => ds.find((m) => m.slug === s) ?? []),
      nut,
    );
    hen.current = setTimeout(() => khoBang.ghi(true), cho);
  };
  /** Nhắn đúng bộ đang xem, không kèm bộ khác đã chọn trước đó. */
  const nhan = () => {
    clearTimeout(hen.current);
    moNhanTin(soanTinQua(phan, rieng, ds, `${location.origin}${duongTheo(nn, linkQua(phan))}`, nn));
  };

  return (
    <div className="grid grid-cols-1 gap-4">
      <OTen tenMau={tenMau} />
      {mon && chon && daChon && <ChuMon mon={mon} chon={chon} />}
      {loi?.loai === "qua-dai" && (
        <p role="status" className="font-semibold text-diem">
          {t.quaDai(loi.toiDa, loi.dai)}
        </p>
      )}
      <div className="grid gap-3 sm:grid-cols-2">
        <button type="button" className="nut nut-son" onClick={(e) => them(e.currentTarget)}>
          {daChon ? t.daChon : dang ? t.doiBo : t.themBo(bo.mon.length)}
        </button>
        <button type="button" className="nut nut-vien" onClick={nhan}>
          {t.nhan}
        </button>
      </div>
    </div>
  );
}
