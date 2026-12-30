"use client";

import { createContext, useContext, useMemo, useSyncExternalStore, type ReactNode } from "react";
import { docQua, QUA_TRONG, RIENG_TU_TRONG, thamSoQua, type Qua, type RiengTu } from "@/domain/chon-qua";
import { taoKhoNho, type KhoNho } from "@/shared/lib/kho-nho";
import type { MonHien } from "./bo-mon";

/** Phần quà đang chọn, nhớ trên máy khách và dùng chung cho mọi trang. Không gửi đi đâu. */
type DangChon = { qua: Qua; rieng: RiengTu };
const KHOA = "p5-qua";
const TRONG: DangChon = { qua: QUA_TRONG, rieng: RIENG_TU_TRONG };

function docMay(ds: MonHien[]): DangChon {
  try {
    const luu = JSON.parse(localStorage.getItem(KHOA) ?? "null") as Record<string, unknown> | null;
    if (!luu || typeof luu.q !== "string") return TRONG;
    return {
      qua: docQua(luu.q, ds),
      rieng: { ngay: typeof luu.ngay === "string" ? luu.ngay : "", guiThang: luu.guiThang === true },
    };
  } catch {
    return TRONG;
  }
}

function luuMay({ qua, rieng }: DangChon) {
  try {
    localStorage.setItem(KHOA, JSON.stringify({ q: thamSoQua(qua), ...rieng }));
  } catch {
    // Trình duyệt chặn lưu thì phần quà chỉ mất khi đóng trang.
  }
}

/** Một kho cho cả web, món hợp lệ giống nhau ở hai ngôn ngữ nên không cần tách. */
let kho: KhoNho<DangChon> | undefined;
/** Bảng xem lại đang mở hay đóng, nút ở trang nào cũng mở được. */
export const khoBang = taoKhoNho<boolean>(() => false);

const DsCtx = createContext<MonHien[] | null>(null);

export function NguonQua({ ds, children }: { ds: MonHien[]; children: ReactNode }) {
  return <DsCtx value={ds}>{children}</DsCtx>;
}

export function useDsMon(): MonHien[] {
  const ds = useContext(DsCtx);
  if (!ds) throw new Error("Thành phần này phải nằm trong NguonQua");
  return ds;
}

export function useQua() {
  const ds = useDsMon();
  const k = (kho ??= taoKhoNho(() => docMay(ds), luuMay));
  const { qua, rieng } = useSyncExternalStore(k.nghe, k.doc, () => TRONG);
  const viec = useMemo(
    () => ({
      doi: (moi: Qua) => k.ghi({ ...k.doc(), qua: moi }),
      doiTen: (ten: string) => k.ghi({ ...k.doc(), qua: { ...k.doc().qua, ten } }),
      doiChu: (slug: string, chu: string | null) =>
        k.ghi({
          ...k.doc(),
          qua: { ...k.doc().qua, mon: k.doc().qua.mon.map((x) => (x.slug === slug ? { slug, chu } : x)) },
        }),
      doiRieng: (sua: Partial<RiengTu>) => k.ghi({ ...k.doc(), rieng: { ...k.doc().rieng, ...sua } }),
    }),
    [k],
  );
  return { ds, qua, rieng, ...viec };
}
