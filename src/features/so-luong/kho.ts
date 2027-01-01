"use client";

import { useSyncExternalStore } from "react";
import { taoKhoNho } from "@/shared/lib/kho-nho";

/** Danh sách tên khách dán, nhớ trên máy khách. Không gửi đi đâu, không vào link (AGENTS.md). */
type NhieuBo = { van: string; bo: string };
const KHOA = "p5-danh-sach";
const TRONG: NhieuBo = { van: "", bo: "" };

function docMay(): NhieuBo {
  try {
    const luu = JSON.parse(localStorage.getItem(KHOA) ?? "null") as Record<string, unknown> | null;
    return typeof luu?.van === "string" && typeof luu.bo === "string" ? { van: luu.van, bo: luu.bo } : TRONG;
  } catch {
    return TRONG;
  }
}

function luuMay(moi: NhieuBo) {
  try {
    if (moi.van) localStorage.setItem(KHOA, JSON.stringify(moi));
    else localStorage.removeItem(KHOA);
  } catch {
    // Trình duyệt chặn lưu thì danh sách chỉ mất khi đóng trang.
  }
}

const kho = taoKhoNho<NhieuBo>(docMay, luuMay);

export function useNhieuBo() {
  const gt = useSyncExternalStore(kho.nghe, kho.doc, () => TRONG);
  return { ...gt, doi: (sua: Partial<NhieuBo>) => kho.ghi({ ...kho.doc(), ...sua }) };
}
