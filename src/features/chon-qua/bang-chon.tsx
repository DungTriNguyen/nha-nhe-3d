"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { boMon, linkQua, maQua, tienQua, xetMon } from "@/domain/chon-qua";
import { dinhDangTien } from "@/domain/gia";
import { duongTheo, tachNgonNgu } from "@/domain/ngon-ngu";
import { soanTinQua } from "@/domain/tin-nhan";
import { chep, moNhanTin } from "@/features/nhan-tin";
import { useChu, useNn } from "@/shared/lib/ngon-ngu";
import { BieuTuong } from "@/shared/ui/bieu-tuong";
import { HinhMon, kieuO } from "@/shared/ui/o-mon";
import { ChuMon } from "./chu-mon";
import { khoBang, useQua } from "./kho";
import { OTen } from "./o-ten";

/** Thanh đáy và bảng xem lại phần quà, đặt một lần ở khung chung. Chưa chọn món nào thì không hiện. */
export function BangChon() {
  const t = useChu().chon;
  const nn = useNn();
  const { ds, qua } = useQua();
  const mo = useSyncExternalStore(khoBang.nghe, khoBang.doc, () => false);
  const bang = useRef<HTMLDialogElement>(null);
  const { duong } = tachNgonNgu(usePathname());
  const hien = qua.mon.length > 0 && duong !== "/xem-qua";

  useEffect(() => {
    if (mo && !bang.current?.open) bang.current?.showModal();
    if (!mo && bang.current?.open) bang.current.close();
  }, [mo]);

  return (
    <>
      <section aria-label={t.quaCho("")} className="thanh-chon" data-hien={hien} inert={!hien}>
        <span className="grid min-w-0 flex-1 leading-tight">
          <span className="truncate text-[.95rem]">
            {t.quaCho(qua.ten.trim())}, {t.soMon(qua.mon.length)}
          </span>
          <b className="tabular-nums">{dinhDangTien(tienQua(qua, ds), nn)}</b>
        </span>
        <button type="button" className="nut nut-son" onClick={() => khoBang.ghi(true)}>
          {t.xemLai}
        </button>
      </section>
      <dialog
        ref={bang}
        className="hop"
        aria-labelledby="bang-chon-de"
        onClose={() => khoBang.ghi(false)}
        onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}
      >
        {mo && <NoiDung />}
      </dialog>
    </>
  );
}

function NoiDung() {
  const chu = useChu();
  const t = chu.chon;
  const nn = useNn();
  const { ds, qua, rieng, doi, doiRieng } = useQua();
  const [bao, datBao] = useState("");
  const link = () => `${location.origin}${duongTheo(nn, linkQua(qua))}`;
  const mon = qua.mon.flatMap((x) => {
    const m = ds.find((y) => y.slug === x.slug);
    return m ? [{ x, m }] : [];
  });
  const nhan = () => {
    const loi = soanTinQua(qua, rieng, ds, link(), nn);
    khoBang.ghi(false);
    moNhanTin(loi);
  };
  return (
    <div className="grid grid-cols-1 gap-5 p-5 sm:p-6">
      <div className="flex items-center justify-between gap-3">
        <h2 id="bang-chon-de" className="text-[1.6rem]">
          {t.quaCho(qua.ten.trim())}
        </h2>
        <button type="button" className="nut-tron -mr-2" aria-label={chu.chung.dong} onClick={() => khoBang.ghi(false)}>
          <BieuTuong ten="x" />
        </button>
      </div>
      <OTen />
      {mon.length ? (
        <ul>
          {mon.map(({ x, m }) => (
            <li key={m.slug} className="grid grid-cols-[72px_1fr] gap-x-4 gap-y-2 border-t border-ke py-4">
              <span className="size-[72px]">
                <span className="o-mon hoa-van [--tl:.26]" {...kieuO(m.hinh)}>
                  <HinhMon mon={m} sizes="72px" trangTri />
                </span>
              </span>
              <div className="flex items-start justify-between gap-2">
                <p>
                  <b className="block font-semibold">{m.ten}</b>
                  <span className="tabular-nums">{dinhDangTien(m.gia, nn)}</span>
                </p>
                <button
                  type="button"
                  className="nut-tron -mt-2 -mr-2"
                  aria-label={t.bo(m.ten)}
                  onClick={() => doi(boMon(qua, m.slug))}
                >
                  <BieuTuong ten="x" className="size-5" />
                </button>
              </div>
              <div className="col-span-2">
                <ChuMon mon={m} chon={x} />
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p>{t.chuaCo}</p>
      )}
      <div className="grid gap-3 border-t border-ke pt-5">
        <label className="grid max-w-[16rem] gap-2 font-semibold">
          {t.ngay}
          <input
            type="date"
            className="o-nhap"
            value={rieng.ngay}
            onChange={(e) => doiRieng({ ngay: e.target.value })}
          />
        </label>
        <label className="flex min-h-11 items-start gap-3 py-2">
          <input
            type="checkbox"
            className="mt-0.5 size-6 flex-none accent-(--nhan)"
            checked={rieng.guiThang}
            onChange={(e) => doiRieng({ guiThang: e.target.checked })}
          />
          <span>{t.guiThang}</span>
        </label>
      </div>
      <div className="border-t border-ke pt-4">
        <p className="flex items-baseline justify-between gap-4 text-[1.15rem]">
          {t.tamTinh} <b className="text-[1.5rem] tabular-nums">{dinhDangTien(tienQua(qua, ds), nn)}</b>
        </p>
        <p className="text-phu">
          {t.chuaGiao}. {t.khongHop}
        </p>
      </div>
      <button type="button" className="nut nut-son" onClick={nhan}>
        {t.nhan}
      </button>
      <button
        type="button"
        className="nut nut-vien"
        onClick={() => void chep(link()).then((duoc) => datBao(duoc ? t.daChepLink : link()))}
      >
        {t.chepLink}
      </button>
      <p role="status" className="break-all empty:hidden">
        {bao}
      </p>
      <p className="text-[.95rem] text-phu">
        {mon.some(({ x, m }) => xetMon(qua, x, m)) ? `${t.conLoi} ` : ""}
        {t.ma} <b className="text-chu">{maQua(qua)}</b>. {t.maTa} {t.linkRieng}
      </p>
    </div>
  );
}
