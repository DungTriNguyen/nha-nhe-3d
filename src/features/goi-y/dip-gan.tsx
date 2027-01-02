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
  type LeSapToi,
  type NhanTruoc,
} from "@/domain/lich";
import { useQua, useTenHien } from "@/features/chon-qua";
import { ToLich, ToLichTrong } from "@/features/dip";
import { useLuc } from "@/shared/lib/dung-trinh-duyet";
import { useChu, useNn } from "@/shared/lib/ngon-ngu";
import { LienKet } from "@/shared/ui/lien-ket";
import { doiCau } from "./kho";

/** Ba ngày lễ gần nhất còn kịp đặt, thêm một tờ sinh nhật tự chọn ngày. coTrang: các dịp đã có trang riêng. */
export function DipGan({ lucDung, truoc, coTrang }: { lucDung: number; truoc: NhanTruoc; coTrang: string[] }) {
  const luc = useLuc();
  return (
    <ul className="lich">
      {leSapToi(luc ?? lucDung, 3, truoc).map((x) => (
        <TheLe key={x.le} x={x} luc={luc} coTrang={coTrang.includes(x.le)} />
      ))}
      <li className="to">
        <NoiDungSinhNhat luc={luc ?? lucDung} truoc={truoc["sinh-nhat"]} coTrang={coTrang.includes("sinh-nhat")} />
      </li>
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

/** Tờ sinh nhật đứng riêng, ở đầu trang dịp sinh nhật. */
export function ToSinhNhat({ lucDung, truoc }: { lucDung: number; truoc: number }) {
  return (
    <div className="to gap-y-1.5 [&>.to-lich]:rotate-2">
      <NoiDungSinhNhat luc={useLuc() ?? lucDung} truoc={truoc} cap="h2" />
    </div>
  );
}

type PropsSinhNhat = { luc: number; truoc: number; coTrang?: boolean; cap?: "h2" | "h3" };

/** Ngày sinh nhật dùng chung với ô "Cần trước ngày", chỉ nằm trên máy khách (AGENTS.md). truoc: nhắn shop trước mấy ngày. */
function NoiDungSinhNhat({ luc, truoc, coTrang, cap: Cap = "h3" }: PropsSinhNhat) {
  const t = useChu().lich;
  const nn = useNn();
  const id = useId();
  const { qua, rieng, doiRieng } = useQua();
  const ten = useTenHien();
  const ngay = /^\d{4}-\d{2}-\d{2}$/.test(rieng.ngay) ? rieng.ngay : null;
  const han = ngay && luiNgay(ngay, truoc);
  let duoi: ReactNode = t.luuMay;
  if (ngay && conBaoNhieuNgay(ngay, luc) < 0) duoi = t.qua;
  else if (han && conBaoNhieuNgay(han, luc) < 0) duoi = t.gap;
  return (
    <>
      {ngay ? (
        <ToLich ngay={ngay} nn={nn} />
      ) : (
        <ToLichTrong nhan={t.sinhNhat("")}>
          <strong>{t.chuaNgay}</strong>
        </ToLichTrong>
      )}
      <Cap>{t.sinhNhat(qua.ten.trim() || ten)}</Cap>
      {han && duoi === t.luuMay ? <HanNhan han={han} luc={luc} /> : <p>{duoi}</p>}
      <label htmlFor={id} className="sr-only">
        {t.ngaySinh}
      </label>
      <span className="grid max-w-full justify-items-center">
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
        {coTrang && (
          <LienKet
            href="/dip/sinh-nhat"
            className="inline-flex min-h-11 items-center font-semibold underline underline-offset-4"
            aria-label={t.xemCho(t.sinhNhat(""))}
          >
            {t.xem}
          </LienKet>
        )}
      </span>
    </>
  );
}
