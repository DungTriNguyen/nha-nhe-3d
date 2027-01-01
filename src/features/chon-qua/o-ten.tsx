"use client";

import { useId } from "react";
import { kyTuKhongKhacDuoc } from "@/domain/chu-khac";
import { TEN_TOI_DA } from "@/domain/chon-qua";
import { useChu } from "@/shared/lib/ngon-ngu";
import { useQua } from "./kho";

/** Ô gõ tên người nhận. Tên này áp cho mọi món trên web, trừ món khách đã ghi chữ riêng. */
export function OTen({ tenMau }: { tenMau?: string }) {
  const t = useChu().chon;
  const id = useId();
  const { qua, doiTen } = useQua();
  const kyTu = kyTuKhongKhacDuoc(qua.ten);
  return (
    <div className="min-w-0">
      <label htmlFor={id} className="font-semibold">
        {t.tangAi}
      </label>
      <div className="o-ten-dong">
        <input
          id={id}
          className="o-ten"
          value={qua.ten}
          maxLength={TEN_TOI_DA}
          placeholder={tenMau ?? t.tenMau}
          autoComplete="off"
          autoCapitalize="words"
          spellCheck={false}
          enterKeyHint="done"
          aria-describedby={`${id}-loi`}
          aria-invalid={kyTu.length > 0}
          onChange={(e) => doiTen(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()}
        />
        <span aria-hidden="true">{t.nhanNhe}</span>
      </div>
      <p id={`${id}-loi`} role="status" className={kyTu.length ? "mt-1.5 font-semibold text-diem" : "sr-only"}>
        {kyTu.length > 0 && t.kyTu(kyTu.join(" "))}
      </p>
      <ul aria-label={t.goiYTen} className="ten-nhanh">
        {t.tenNhanh.map((x) => (
          <li key={x} className="flex-none">
            <button
              type="button"
              className="goi-nhanh whitespace-nowrap"
              aria-pressed={qua.ten === x}
              onClick={() => doiTen(x)}
            >
              {x}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Nút đưa khách từ ô tên xuống các bộ quà. */
export function NutXuongBo() {
  const t = useChu().chon;
  const ten = useQua().qua.ten.trim();
  return (
    <a href="#tang-ai" className="nut nut-son max-sm:w-full">
      {t.chonBoCho(ten)}
    </a>
  );
}
