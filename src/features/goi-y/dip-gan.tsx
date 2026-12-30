"use client";

import { useId, type ReactNode } from "react";
import type { DipCau } from "@/domain/goi-y";
import {
  canChi,
  conBaoNhieuNgay,
  leSapToi,
  luiNgay,
  ngayGon,
  ngayHomNay,
  NHAN_TRUOC_NGAY,
  type LeSapToi,
} from "@/domain/lich";
import { useQua, useTenHien } from "@/features/chon-qua";
import { ToLich, ToLichTrong } from "@/features/dip";
import { useLuc } from "@/shared/lib/dung-trinh-duyet";
import { useChu, useNn } from "@/shared/lib/ngon-ngu";
import { LienKet } from "@/shared/ui/lien-ket";
import { doiCau } from "./kho";

/** Ba ngày lễ gần nhất còn kịp đặt, thêm một tờ sinh nhật tự chọn ngày. coTrang: các dịp đã có trang riêng. */
export function DipGan({ lucDung, coTrang }: { lucDung: number; coTrang: string[] }) {
  const luc = useLuc();
  return (
    <ul className="lich">
      {leSapToi(luc ?? lucDung, 3).map((x) => (
        <TheLe key={x.le} x={x} luc={luc} coTrang={coTrang.includes(x.le)} />
      ))}
      <TheSinhNhat luc={luc ?? lucDung} />
    </ul>
  );
}

function TheLe({ x, luc, coTrang }: { x: LeSapToi; luc: number | null; coTrang: boolean }) {
  const t = useChu().lich;
  const nn = useNn();
  const ten = t.le[x.le](canChi(Number(x.ngay.slice(0, 4))));
  return (
    <li className="to">
      <ToLich ngay={x.ngay} nn={nn} />
      <h3>{ten}</h3>
      <HanNhan han={x.nhanTruoc} luc={luc} />
      <LienKet
        href={coTrang ? `/dip/${x.le}` : "/#cau"}
        className="nut nut-vien"
        aria-label={t.xemCho(ten)}
        onClick={() => chonDip(x.le)}
      >
        {t.xem}
      </LienKet>
    </li>
  );
}

const chonDip = (dip: DipCau) => doiCau({ dip });

function HanNhan({ han, luc }: { han: string; luc: number | null }) {
  const t = useChu().lich;
  const nn = useNn();
  return (
    <p>
      {t.nhanTruoc(ngayGon(han, nn))}
      {luc !== null && (
        <>
          , <b>{t.con(conBaoNhieuNgay(han, luc))}</b>
        </>
      )}
    </p>
  );
}

/** Ngày sinh nhật dùng chung với ô "Cần trước ngày", chỉ nằm trên máy khách (AGENTS.md). */
function TheSinhNhat({ luc }: { luc: number }) {
  const t = useChu().lich;
  const nn = useNn();
  const id = useId();
  const { qua, rieng, doiRieng } = useQua();
  const ten = useTenHien();
  const ngay = /^\d{4}-\d{2}-\d{2}$/.test(rieng.ngay) ? rieng.ngay : null;
  const han = ngay && luiNgay(ngay, NHAN_TRUOC_NGAY["sinh-nhat"]);
  let duoi: ReactNode = t.luuMay;
  if (ngay && conBaoNhieuNgay(ngay, luc) < 0) duoi = t.qua;
  else if (han && conBaoNhieuNgay(han, luc) < 0) duoi = t.gap;
  return (
    <li className="to">
      {ngay ? (
        <ToLich ngay={ngay} nn={nn} />
      ) : (
        <ToLichTrong nhan={t.sinhNhat("")}>
          <strong>{t.chuaNgay}</strong>
        </ToLichTrong>
      )}
      <h3>{t.sinhNhat(qua.ten.trim() || ten)}</h3>
      {han && duoi === t.luuMay ? <HanNhan han={han} luc={luc} /> : <p>{duoi}</p>}
      <label htmlFor={id} className="sr-only">
        {t.ngaySinh}
      </label>
      <input
        id={id}
        type="date"
        className="o-nhap"
        min={ngayHomNay(luc)}
        value={rieng.ngay}
        onChange={(e) => {
          doiRieng({ ngay: e.target.value });
          if (e.target.value) chonDip("sinh-nhat");
        }}
      />
    </li>
  );
}
