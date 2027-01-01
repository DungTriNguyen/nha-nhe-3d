"use client";

import { boDangChon, chonBo, linkQua, xetMon } from "@/domain/chon-qua";
import { duongTheo } from "@/domain/ngon-ngu";
import { soanTinQua } from "@/domain/tin-nhan";
import { moNhanTin } from "@/features/nhan-tin";
import { useChu, useNn } from "@/shared/lib/ngon-ngu";
import { ChuMon } from "./chu-mon";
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

  const them = () => {
    if (!daChon) doi(phan);
    khoBang.ghi(true);
  };
  /** Nhắn đúng bộ đang xem, không kèm bộ khác đã chọn trước đó. */
  const nhan = () => moNhanTin(soanTinQua(phan, rieng, ds, `${location.origin}${duongTheo(nn, linkQua(phan))}`, nn));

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
        <button type="button" className="nut nut-son" onClick={them}>
          {daChon ? t.daChon : dang ? t.doiBo : t.themBo(bo.mon.length)}
        </button>
        <button type="button" className="nut nut-vien" onClick={nhan}>
          {t.nhan}
        </button>
      </div>
    </div>
  );
}
