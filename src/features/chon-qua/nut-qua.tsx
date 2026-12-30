"use client";

import { useChu } from "@/shared/lib/ngon-ngu";
import { BieuTuong } from "@/shared/ui/bieu-tuong";
import { khoBang, useQua } from "./kho";

/** Nút hộp quà ở đầu trang, có số món đang chọn. Bấm vào mở bảng xem lại. */
export function NutQua({ className = "" }: { className?: string }) {
  const chu = useChu().chung;
  const so = useQua().qua.mon.length;
  return (
    <button
      type="button"
      className={`nut-tron relative ${className}`}
      aria-label={chu.quaDangChon(so)}
      onClick={() => khoBang.ghi(true)}
    >
      <BieuTuong ten="gift" className="size-7" />
      {so > 0 && (
        <span className="so-dem" aria-hidden="true">
          {so}
        </span>
      )}
    </button>
  );
}
