"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { linkQua, MON_TOI_DA, themMon, xetMon } from "@/domain/chon-qua";
import { duongTheo } from "@/domain/ngon-ngu";
import { soanTinQua } from "@/domain/tin-nhan";
import { moNhanTin } from "@/features/nhan-tin";
import { useChu, useNn } from "@/shared/lib/ngon-ngu";
import { ChuMon } from "./chu-mon";
import { goiQua } from "./goi-qua";
import { khoBang, useQua } from "./kho";
import { OTen } from "./o-ten";

/** Phần đặt ở trang món và trang bộ quà: gõ tên, chọn, hoặc nhắn shop luôn. */
export function DatMon({ slug, tenMau }: { slug: string[]; tenMau?: string }) {
  const t = useChu().chon;
  const nn = useNn();
  const { ds, qua, rieng, doi } = useQua();
  const [bao, datBao] = useState("");
  const hen = useRef<ReturnType<typeof setTimeout>>(undefined);
  const duong = usePathname();
  // Khách đã sang trang khác thì bảng xem lại không tự mở nữa.
  useEffect(() => () => clearTimeout(hen.current), [duong]);
  const mon = slug.flatMap((s) => ds.find((m) => m.slug === s) ?? []);
  const chuaCo = mon.filter((m) => !qua.mon.some((x) => x.slug === m.slug));
  const mot = mon.length === 1 ? mon[0] : undefined;
  const chon = mot && qua.mon.find((x) => x.slug === mot.slug);
  const loi = mot && !chon ? xetMon(qua, { slug: mot.slug, chu: null }, mot) : null;

  const them = (nut: Element) => {
    if (!chuaCo.length) return khoBang.ghi(true);
    const moi = themMon(qua, slug, ds);
    doi(moi.qua);
    datBao(moi.thua.length ? t.duMon(MON_TOI_DA) : "");
    const cho = goiQua(
      chuaCo.filter((m) => !moi.thua.includes(m.slug)),
      nut,
    );
    if (!mot && !moi.thua.length) hen.current = setTimeout(() => khoBang.ghi(true), cho);
  };
  /** Nhắn riêng phần đang xem, không kèm các món khác đã chọn trước đó. */
  const nhan = () => {
    clearTimeout(hen.current);
    const phan = {
      ten: qua.ten,
      mon: mon.map((m) => qua.mon.find((x) => x.slug === m.slug) ?? { slug: m.slug, chu: null }),
    };
    moNhanTin(soanTinQua(phan, rieng, ds, `${location.origin}${duongTheo(nn, linkQua(phan))}`, nn));
  };

  return (
    <div className="grid grid-cols-1 gap-4">
      <OTen tenMau={tenMau} />
      {mot && chon && <ChuMon mon={mot} chon={chon} />}
      {loi?.loai === "qua-dai" && (
        <p role="status" className="font-semibold text-diem">
          {t.quaDai(loi.toiDa, loi.dai)}
        </p>
      )}
      <div className="grid gap-3 sm:grid-cols-2">
        <button type="button" className="nut nut-son" onClick={(e) => them(e.currentTarget)}>
          {!chuaCo.length ? t.daChon : mot ? t.themMon : t.themBo(mon.length)}
        </button>
        <button type="button" className="nut nut-vien" onClick={nhan}>
          {mot ? t.nhanMon : t.nhan}
        </button>
      </div>
      <p role="status" className={bao ? "font-semibold text-diem" : "sr-only"}>
        {bao}
      </p>
    </div>
  );
}
