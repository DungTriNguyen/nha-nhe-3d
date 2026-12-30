"use client";

import { useEffect, useSyncExternalStore } from "react";
import { kyTuKhongKhacDuoc } from "@/domain/chu-khac";
import { taoKhoNho } from "@/shared/lib/kho-nho";
import { NO, veHoaVan } from "@/shared/lib/hoa-van";
import { useChu } from "@/shared/lib/ngon-ngu";
import { useQua } from "./kho";

type TenLon = { ten: string; rong: number };
/** Tên đang in trên hoa văn và bề rộng của nó, để dòng chữ lớn cuối trang vẽ theo. null là đang dùng tên mặc định. */
const khoTenLon = taoKhoNho<TenLon | null>(() => null);

/** Tên của phần quà mở từ link. Đang mở thì hoa văn in tên này, tên khách đã gõ vẫn giữ nguyên. */
const khoTenLink = taoKhoNho<string | null>(() => null);

/** Dùng ở trang xem lại phần quà. Rời trang thì hoa văn về lại tên khách gõ. */
export function useHoaVanTheoLink(ten: string) {
  useEffect(() => {
    khoTenLink.ghi(ten);
    return () => khoTenLink.ghi(null);
  }, [ten]);
}

/** Vẽ lại hoa văn của cả trang theo tên khách gõ. Đặt một lần ở khung chung, không hiện gì. */
export function HoaVan() {
  const { qua } = useQua();
  const ten = (useSyncExternalStore(khoTenLink.nghe, khoTenLink.doc, () => null) ?? qua.ten).trim();
  useEffect(() => {
    const goc = document.documentElement;
    if (!ten) {
      for (const b of ["--in", "--iw", "--ih"]) goc.style.removeProperty(b);
      delete goc.dataset.coTen;
      khoTenLon.ghi(null);
      return;
    }
    if (kyTuKhongKhacDuoc(ten).length) return;
    let thoi = false;
    const phong = getComputedStyle(goc).getPropertyValue("--f-d");
    const ve = () => {
      if (thoi) return;
      const vai = document.createElement("canvas");
      const o = veHoaVan(vai, ten, phong, NO);
      goc.style.setProperty("--in", `url("${vai.toDataURL("image/png")}")`);
      goc.style.setProperty("--iw", `${o.rong}px`);
      goc.style.setProperty("--ih", `${o.cao}px`);
      goc.dataset.coTen = "";
      khoTenLon.ghi({ ten, rong: o.chuRong });
    };
    document.fonts.load(`800 66px ${phong}`, ten).then(ve, ve);
    return () => {
      thoi = true;
    };
  }, [ten]);
  return null;
}

/** Tên để hiện trong câu: tên khách gõ, chưa gõ thì tên mẫu. */
export function useTenHien(): string {
  const mau = useChu().chon.tenMau;
  return useQua().qua.ten.trim() || mau;
}

/** Chữ lớn cuối trang: tên người nhận viết liền với tên shop, đọc thành một câu. rongMau: bề rộng của tên mẫu. */
export function TenLon({ rongMau }: { rongMau: number }) {
  const mau = useChu().chon.tenMau;
  const { ten, rong } = useSyncExternalStore(khoTenLon.nghe, khoTenLon.doc, () => null) ?? { ten: mau, rong: rongMau };
  return (
    <svg
      viewBox={`0 0 ${rong} 1076`}
      className="ten-lon-ten"
      style={{ "--rong": rong } as React.CSSProperties}
      aria-hidden="true"
    >
      <text x="0" y="845" fontSize="1000">
        {ten}
      </text>
    </svg>
  );
}
