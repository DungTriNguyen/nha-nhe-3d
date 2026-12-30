import type { ReactNode } from "react";
import { cauAmLich, tenThang, tenThu, thuMay } from "@/domain/lich";
import type { NgonNgu } from "@/domain/ngon-ngu";

/** Một tờ lịch bloc như lịch treo tường: tháng, năm, số ngày lớn, thứ, ngày âm. Chủ nhật in đỏ. */
export function ToLich({ ngay, nn }: { ngay: string; nn: NgonNgu }) {
  return (
    <KhungTo dau={tenThang(ngay, nn)} cuoi={ngay.slice(0, 4)} chuNhat={thuMay(ngay) === 0}>
      <b>{Number(ngay.slice(8))}</b>
      <strong>{tenThu(ngay, nn)}</strong>
      <small>{cauAmLich(ngay, nn)}</small>
    </KhungTo>
  );
}

/** Tờ lịch chưa ghi ngày, chờ khách chọn. */
export function ToLichTrong({ nhan, children }: { nhan: string; children?: ReactNode }) {
  return (
    <KhungTo dau={nhan} cuoi="">
      <b aria-hidden="true">?</b>
      {children}
    </KhungTo>
  );
}

function KhungTo({
  dau,
  cuoi,
  chuNhat,
  children,
}: {
  dau: string;
  cuoi: string;
  chuNhat?: boolean;
  children: ReactNode;
}) {
  return (
    <span className="to-lich" data-chu-nhat={chuNhat || undefined}>
      <span className="to-gay">
        <span>{dau}</span>
        <span>{cuoi}</span>
      </span>
      {children}
    </span>
  );
}
