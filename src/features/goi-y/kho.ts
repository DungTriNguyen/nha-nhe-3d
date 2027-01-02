"use client";

import { useSyncExternalStore } from "react";
import type { CauChon, DipCau } from "@/domain/goi-y";
import { leSapToi, type NhanTruoc } from "@/domain/lich";
import { useLuc } from "@/shared/lib/dung-trinh-duyet";
import { taoKhoNho } from "@/shared/lib/kho-nho";

/** Câu chọn quà khách đang đọc. dip null là chưa đụng tới, khi đó lấy ngày lễ gần nhất. */
type Cau = Omit<CauChon, "dip"> & { dip: DipCau | null };
const DAU: Cau = { ai: "me", dip: null };
const kho = taoKhoNho<Cau>(() => DAU);

export const doiCau = (sua: Partial<Cau>) => kho.ghi({ ...kho.doc(), ...sua });

/** lucDung: giờ lúc dựng trang, dùng cho tới khi trình duyệt biết giờ thật. */
export function useCau(lucDung: number, truoc: NhanTruoc): CauChon {
  const cau = useSyncExternalStore(kho.nghe, kho.doc, () => DAU);
  const luc = useLuc() ?? lucDung;
  return { ...cau, dip: cau.dip ?? leSapToi(luc, 1, truoc)[0]!.le };
}
