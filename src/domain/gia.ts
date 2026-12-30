import type { NgonNgu } from "./ngon-ngu";

export function dinhDangTien(dong: number, nn: NgonNgu): string {
  const nhom = (dau: string) => dong.toString().replace(/\B(?=(\d{3})+(?!\d))/g, dau);
  return nn === "en" ? `${nhom(",")} VND` : `${nhom(".")}đ`;
}

export function hienSoNgay([it, nhieu]: readonly [number, number], nn: NgonNgu): string {
  if (nn === "en") return it === nhieu ? `${it} day${it > 1 ? "s" : ""}` : `${it} to ${nhieu} days`;
  return it === nhieu ? `${it} ngày` : `${it} đến ${nhieu} ngày`;
}
