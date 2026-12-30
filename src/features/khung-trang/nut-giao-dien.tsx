"use client";

import { useEffect, useSyncExternalStore } from "react";
import { mauTrinhDuyet } from "@/shared/config/brand";
import { datGiaoDien, docGiaoDien, theoDoiGiaoDien } from "@/shared/lib/giao-dien";
import { useChu } from "@/shared/lib/ngon-ngu";

/** Nút đổi sáng tối, chữ do CSS chọn nên đúng ngay từ lúc trang vừa hiện. */
export function NutGiaoDien({ className }: { className?: string }) {
  const gd = useSyncExternalStore(theoDoiGiaoDien, docGiaoDien, () => "sang" as const);
  const t = useChu().chung.doiGiaoDien;

  useEffect(() => {
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", mauTrinhDuyet[gd]);
  }, [gd]);

  return (
    <button type="button" className={className} onClick={() => datGiaoDien(gd === "sang" ? "toi" : "sang")}>
      <span className="toi:hidden">{t.toi}</span>
      <span className="hidden toi:inline">{t.sang}</span>
    </button>
  );
}
