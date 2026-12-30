"use client";

import { useId } from "react";
import { TEN_TOI_DA, xetMon, type MonChon } from "@/domain/chon-qua";
import { useChu } from "@/shared/lib/ngon-ngu";
import type { MonHien } from "./bo-mon";
import { useQua } from "./kho";

/** Ô sửa chữ của một món. Để mặc định thì theo tên người nhận, dài quá thì báo ngay tại đây. */
export function ChuMon({ mon, chon }: { mon: MonHien; chon: MonChon }) {
  const t = useChu().chon;
  const id = useId();
  const { qua, doiChu } = useQua();
  if (!mon.khac) return null;
  const loi = xetMon(qua, chon, mon);
  return (
    <div className="grid gap-1.5">
      <label htmlFor={id} className="text-[.95rem] text-phu">
        {t.toiDa(mon.nhanChu, mon.khac.toiDa)}
      </label>
      <input
        id={id}
        className="o-nhap"
        value={chon.chu ?? qua.ten}
        maxLength={Math.max(TEN_TOI_DA, mon.khac.toiDa)}
        autoComplete="off"
        placeholder={t.deTron}
        aria-invalid={loi !== null}
        aria-describedby={`${id}-loi`}
        onChange={(e) => doiChu(mon.slug, e.target.value === qua.ten ? null : e.target.value)}
      />
      <p id={`${id}-loi`} role="status" className={loi ? "font-semibold text-diem" : "sr-only"}>
        {loi?.loai === "qua-dai" && t.quaDai(loi.toiDa, loi.dai)}
        {loi?.loai === "ky-tu" && t.kyTu(loi.kyTu.join(" "))}
      </p>
    </div>
  );
}
