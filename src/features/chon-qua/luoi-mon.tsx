"use client";

import { useState } from "react";
import { boMon, MON_TOI_DA, themMon, xetMon } from "@/domain/chon-qua";
import { dinhDangTien } from "@/domain/gia";
import type { Khung } from "@/shared/lib/co-anh";
import { useChu, useNn } from "@/shared/lib/ngon-ngu";
import { BieuTuong } from "@/shared/ui/bieu-tuong";
import { LienKet } from "@/shared/ui/lien-ket";
import { NenMon } from "@/shared/ui/o-mon";
import type { MonHien } from "./bo-mon";
import { goiQua } from "./goi-qua";
import { useTenHien } from "./hoa-van";
import { useQua } from "./kho";

/** Cỡ ô thứ i, khớp với .luoi-ghep và .luoi-deu trong globals.css. Điện thoại hai cột, có ô chiếm cả hàng. */
const oLuoi = (rong: number, cao: number, caHang: boolean): Khung => [
  { tu: 1024, rong, cao },
  { tu: 640, rong: caHang ? 91 : 45, cao: 55 },
  { rong: caHang ? 91 : 45, cao: 62 },
];
const COT = [4, 3, 5, 5, 3, 4, 4, 3, 5, 5, 4, 3];
const oGhep = (i: number) => oLuoi(COT[i % 12]! * 7.6, 29, i % 12 === 2 || i % 12 === 9);
const oDeu = (i: number, ba: boolean) => oLuoi(ba ? 30 : 22, 26, ba && i === 0);

/**
 * Món nằm trên nền in tên người nhận, tên và giá ở thẻ treo góc dưới. Tên khách gõ dài quá thì thẻ báo ngay.
 * chi: chỉ hiện các món này, xếp ô đều nhau. Không có chi thì hiện hết, ô to nhỏ xen kẽ.
 */
export function LuoiMon({ chi }: { chi?: string[] }) {
  const chu = useChu();
  const t = chu.chon;
  const nn = useNn();
  const { ds, qua, doi } = useQua();
  const [bao, datBao] = useState("");
  const hien = chi ? chi.flatMap((s) => ds.find((m) => m.slug === s) ?? []) : ds;

  const bam = (m: MonHien, co: boolean, nut: Element) => {
    if (co) {
      doi(boMon(qua, m.slug));
      return datBao(t.daBo(m.ten));
    }
    const moi = themMon(qua, [m.slug], ds);
    if (!moi.thua.length) {
      doi(moi.qua);
      goiQua([m], nut);
    }
    datBao(moi.thua.length ? t.duMon(MON_TOI_DA) : t.daThem(m.ten));
  };

  return (
    <>
      <p role="status" className={bao === t.duMon(MON_TOI_DA) ? "mb-4 font-semibold text-diem" : "sr-only"}>
        {bao}
      </p>
      <ul className={chi ? "luoi-deu" : "luoi-ghep"} data-so={hien.length}>
        {hien.map((m, i) => {
          const chon = qua.mon.find((x) => x.slug === m.slug);
          const loi = xetMon(qua, chon ?? { slug: m.slug, chu: null }, m);
          return (
            <li key={m.slug} className="relative">
              <LienKet href={`/mon/${m.slug}`} className="group block h-full">
                <NenMon mon={m} chu={chu} khung={chi ? oDeu(i, hien.length === 3) : oGhep(i)} trangTri>
                  <span className="the-gia">
                    <h3>{m.ten}</h3>
                    <b>{dinhDangTien(m.gia, nn)}</b>
                    {loi?.loai === "qua-dai" && <em>{t.daiQuaGon(loi.toiDa)}</em>}
                  </span>
                </NenMon>
              </LienKet>
              <button
                type="button"
                className="nut-chon"
                aria-pressed={Boolean(chon)}
                aria-label={t.them(m.ten)}
                onClick={(e) => bam(m, Boolean(chon), e.currentTarget)}
              >
                <BieuTuong ten={chon ? "check" : "plus"} className="size-5" />
              </button>
            </li>
          );
        })}
      </ul>
    </>
  );
}

/** Câu nói rõ hoa văn phía sau món là gì. */
export function CauNenTen() {
  return <>{useChu().chon.nenTen(useTenHien())}</>;
}
