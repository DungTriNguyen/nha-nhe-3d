import { z } from "zod";
import { thongSoAnhSchema, type ThongSoAnh } from "@/domain/mon";
import type { NgonNgu } from "@/domain/ngon-ngu";
import bangAnh from "@/content/anh.json";
import bo from "@/content/bo.json";
import dieuKhoan from "@/content/dieu-khoan.json";
import dip from "@/content/dip.json";
import hoiDap from "@/content/hoi-dap.json";
import lienHe from "@/content/lien-he.json";
import mon from "@/content/mon.json";
import nguoiBan from "@/content/nguoi-ban.json";
import trang from "@/content/trang.json";
import boEn from "@/content/en/bo.json";
import dipEn from "@/content/en/dip.json";
import hoiDapEn from "@/content/en/hoi-dap.json";
import monEn from "@/content/en/mon.json";
import trangEn from "@/content/en/trang.json";
import { duLieuTho, taoKho, type Kho, type Nguon } from "./dung-kho";

/** Nơi duy nhất đọc dữ liệu cho trang khách. Các tệp trang quản trị giữ thì máy dựng web đã chép bản mới vào (ADR-008). */
export const NGUON: Nguon = {
  goc: { mon, bo, dip, anh: bangAnh, trang, hoiDap, dieuKhoan, nguoiBan, lienHe },
  dich: { mon: monEn, bo: boEn, dip: dipEn, trang: trangEn, hoiDap: hoiDapEn },
};

/** Mọi ảnh có sẵn trong web này, kể cả ảnh không còn món nào dùng. */
export const anhCoSan = (): Record<string, ThongSoAnh> => z.record(z.string(), thongSoAnhSchema).parse(bangAnh);

const daTao: Partial<Record<NgonNgu, Kho>> = {};

export function getKho(nn: NgonNgu): Kho {
  return (daTao[nn] ??= taoKho(duLieuTho(nn, NGUON), nn));
}

/** Giờ lúc dựng trang. Trình duyệt sẽ tính lại theo giờ thật. */
export const bayGio = (): number => Date.now();
