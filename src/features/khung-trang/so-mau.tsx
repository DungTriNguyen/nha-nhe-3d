"use client";

import { useSyncExternalStore } from "react";
import { datBang, docBang, theoDoiBang, type Bang } from "@/shared/lib/giao-dien";
import { useChu } from "@/shared/lib/ngon-ngu";

/** Nút so hai bảng màu, chỉ có ở bản xem thử. Chốt màu xong thì xóa tệp này và khối data-bang trong brand/mau.css. */
export function SoMau() {
  const t = useChu().chung.soMau;
  const dang = useSyncExternalStore(theoDoiBang, docBang, () => "mo" as const);
  return (
    <div role="group" aria-label={t.nhan} className="flex items-center gap-x-4">
      <span>{t.nhan}:</span>
      {(["mo", "la"] satisfies Bang[]).map((b) => (
        <button key={b} type="button" className="goi-nhanh" aria-pressed={dang === b} onClick={() => datBang(b)}>
          {t[b]}
        </button>
      ))}
    </div>
  );
}
