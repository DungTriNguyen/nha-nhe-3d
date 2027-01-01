"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { chuTrenMon, docQua, linkQua, maQua, RIENG_TU_TRONG, tienQua } from "@/domain/chon-qua";
import { dinhDangTien } from "@/domain/gia";
import { duongTheo } from "@/domain/ngon-ngu";
import { soanTinQua } from "@/domain/tin-nhan";
import { chep, moNhanTin } from "@/features/nhan-tin";
import type { Khung } from "@/shared/lib/co-anh";
import { useThamSo } from "@/shared/lib/dung-trinh-duyet";
import { useChu, useNn } from "@/shared/lib/ngon-ngu";
import { LienKet } from "@/shared/ui/lien-ket";
import { NenMon } from "@/shared/ui/o-mon";
import { useHoaVanTheoLink } from "./hoa-van";
import { khoBang, useQua } from "./kho";

/** Ô món đứng 4:5, hai ô một hàng, màn rộng ba ô. */
const O_DOC: Khung = [
  { tu: 1024, rong: 16, cao: 20 },
  { tu: 640, rong: 30, cao: 37 },
  { rong: 44, cao: 55 },
];

/** Phần quà mở từ link. Đọc ở trình duyệt, giá trị lạ thì bỏ. */
export function BanXemQua() {
  const chu = useChu();
  const t = chu.chon;
  const nn = useNn();
  const duong = useRouter();
  const [bao, datBao] = useState("");
  const { ds, doi } = useQua();
  const qua = docQua(useThamSo(), ds);
  useHoaVanTheoLink(qua.ten);
  const link = () => `${location.origin}${duongTheo(nn, linkQua(qua))}`;

  return (
    <div className="grid gap-x-[5vw] gap-y-8 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
      <div>
        <h2>{t.quaCho(qua.ten)}</h2>
        {qua.mon.length ? (
          <ul className="mt-6 grid grid-cols-2 gap-x-4 gap-y-7 sm:grid-cols-3">
            {qua.mon.map((x) => {
              const m = ds.find((y) => y.slug === x.slug)!;
              const dongChu = m.khac ? chuTrenMon(qua, x) : "";
              return (
                <li key={x.slug} className="grid content-start gap-1">
                  <LienKet href={`/mon/${m.slug}`} className="group mb-1.5 block aspect-[4/5]">
                    <NenMon mon={m} chu={chu} khung={O_DOC} />
                  </LienKet>
                  <b className="font-semibold">{m.ten}</b>
                  <span className="text-phu">{dongChu ? t.chuLa(dongChu) : t.deTron}</span>
                  <span className="tabular-nums">{dinhDangTien(m.gia, nn)}</span>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="mt-4 max-w-[48ch]">{t.linkTrong}</p>
        )}
      </div>
      <div className="grid content-start gap-4">
        {qua.mon.length > 0 && (
          <>
            <p className="flex items-baseline justify-between text-[1.15rem]">
              {t.tamTinh} <b className="text-[1.5rem] tabular-nums">{dinhDangTien(tienQua(qua, ds), nn)}</b>
            </p>
            <p className="-mt-3 text-phu">
              {t.chuaGiao}. {t.ma} <b className="text-chu">{maQua(qua)}</b>.
            </p>
            <button
              type="button"
              className="nut nut-son"
              onClick={() => moNhanTin(soanTinQua(qua, RIENG_TU_TRONG, ds, link(), nn))}
            >
              {t.nhan}
            </button>
            <button
              type="button"
              className="nut nut-vien"
              onClick={() => {
                doi(qua);
                duong.push(duongTheo(nn, "/"));
                khoBang.ghi(true);
              }}
            >
              {t.sua}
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
            <p className="text-phu">{t.linkRieng}</p>
          </>
        )}
        {!qua.mon.length && (
          <LienKet href="/#mon" className="nut nut-son">
            {chu.chung.xemMon}
          </LienKet>
        )}
      </div>
    </div>
  );
}
