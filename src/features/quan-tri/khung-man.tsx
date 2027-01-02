"use client";

import { useEffect, type ReactNode } from "react";
import type { NoiDung, TrangThai } from "@/domain/noi-dung";
import { chuQuanTri as chu } from "@/shared/config/chu-quan-tri";
import { LienKet } from "@/shared/ui/lien-ket";
import { taiWeb, useWeb, type LoiGoi } from "./kho";
import { ghepNhap } from "./o-nhap";

const MOI_15_GIAY = 15_000;

/** Bản đã đăng chưa lên web, Cloudflare còn đang dựng. */
export const dangCho = (tt: TrangThai) => tt.soDangChay < tt.moi.so;

/** nd: nội dung đang sửa, là bản đã đăng cộng các bản nháp. luc: lúc tải xong. */
export type Man = { tt: TrangThai; nd: NoiDung; luc: number };

type Props = {
  de: string;
  /** Trang con thì có nút quay về. */
  ve?: "/quan-tri" | "/quan-tri/mon";
  children: (man: Man) => ReactNode;
  /** Thanh nút ở đáy màn hình. */
  nut?: (man: Man) => ReactNode;
};

/** Khung chung của mọi trang quản trị: đầu trang, tải trạng thái, màn hình lỗi, thanh nút. */
export function KhungMan({ de, ve, children, nut }: Props) {
  const { tt, loi, luc } = useWeb();
  useEffect(() => void taiWeb(), []);

  const cho = tt !== null && dangCho(tt);
  useEffect(() => {
    if (!cho) return;
    const hen = setInterval(() => document.visibilityState === "visible" && void taiWeb(), MOI_15_GIAY);
    return () => clearInterval(hen);
  }, [cho]);

  const man = tt && { tt, nd: ghepNhap(tt.moi.noiDung, tt.nhap), luc };
  const thanh = man && nut?.(man);
  return (
    <div className="grid min-h-dvh grid-rows-[auto_1fr_auto]">
      <header data-mau="sau" className="bg-nen bien text-chu">
        <div className="mx-auto flex min-h-[76px] max-w-[760px] items-center gap-2 py-3">
          {ve && (
            <LienKet
              href={ve}
              aria-label={ve === "/quan-tri" ? chu.veTongQuan : chu.mon.veDs}
              className="nut-tron -ml-3"
            >
              <svg
                viewBox="0 0 24 24"
                className="size-6"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.4"
                aria-hidden
              >
                <path d="M15 5l-7 7 7 7" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </LienKet>
          )}
          <h1 className="min-w-0 flex-1 text-[1.75rem] sm:text-[2.1rem]">{de}</h1>
          {!ve && (
            <a href="/" target="_blank" className="inline-flex min-h-11 items-center font-semibold whitespace-nowrap">
              {chu.xemWeb} ↗
            </a>
          )}
        </div>
      </header>
      <main id="noi-dung" tabIndex={-1} className="bien">
        <div className="mx-auto grid max-w-[760px] content-start gap-10 py-7">
          {loi && loi.loi !== "chua-cai" && <BaoLoi loi={loi} taiLai />}
          {loi?.loi === "chua-cai" ? (
            <CaiDat {...loi} />
          ) : man ? (
            children(man)
          ) : (
            !loi && <p role="status">{chu.dangMo}</p>
          )}
        </div>
      </main>
      {thanh && loi?.loi !== "chua-cai" && (
        <footer
          data-thanh-nut
          className="sticky bottom-0 z-10 border-t border-ke bg-nen bien pt-3 pb-[calc(12px+env(safe-area-inset-bottom))]"
        >
          <div className="mx-auto grid max-w-[760px] gap-2">{thanh}</div>
        </footer>
      )}
    </div>
  );
}

export const chuLoi = (l: Exclude<LoiGoi, { loi: "chua-cai" }>): string =>
  l.loi === "sai-noi-dung" ? chu.loi[l.loi](l.ta) : chu.loi[l.loi];

/** Câu báo lỗi, đọc lên ngay khi hiện. */
export function BaoLoi({ loi, taiLai }: { loi: LoiGoi; taiLai?: boolean }) {
  if (loi.loi === "chua-cai") return null;
  return (
    <div role="alert" className="grid justify-items-start gap-3 rounded-2xl border border-ke-dam bg-hop p-4">
      <p className="font-semibold text-diem">{chuLoi(loi)}</p>
      {taiLai && (
        <button type="button" className="nut nut-vien" onClick={() => location.reload()}>
          {chu.taiLai}
        </button>
      )}
    </div>
  );
}

function CaiDat({ thieu, goiY }: Extract<LoiGoi, { loi: "chua-cai" }>) {
  const t = chu.caiDat;
  const giaTri: Record<string, string | undefined> = { ACCESS_TEAM: goiY?.team, ACCESS_AUD: goiY?.aud };
  return (
    <section className="grid gap-4">
      <h2 className="text-[1.6rem]">{t.de}</h2>
      <p>{t.ta}</p>
      <ul className="grid gap-3">
        {thieu.map((k) => (
          <li key={k} className="the-o">
            <b className="font-mono text-[.95rem]">{k}</b>
            <p>{t.thu[k]}</p>
            {giaTri[k] && (
              <p className="text-phu">
                {t.chep} <code className="break-all text-chu select-all">{giaTri[k]}</code>
              </p>
            )}
          </li>
        ))}
      </ul>
      {thieu.includes("ACCESS_AUD") && !goiY && <p className="text-phu">{t.chuaCoAccess}</p>}
    </section>
  );
}
