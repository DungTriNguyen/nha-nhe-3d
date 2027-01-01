"use client";

import { xetMon } from "@/domain/chon-qua";
import type { Khung } from "@/shared/lib/co-anh";
import { useChu } from "@/shared/lib/ngon-ngu";
import { LienKet } from "@/shared/ui/lien-ket";
import { NenMon } from "@/shared/ui/o-mon";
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
const oDeu = (i: number, so: number) => oLuoi(so === 2 ? 45 : so === 3 ? 30 : 22, 26, so === 3 && i === 0);

/**
 * Món nằm trên nền in tên người nhận, tên món ở thẻ treo góc dưới. Tên khách gõ dài quá thì thẻ báo ngay.
 * Món không bán lẻ nên không có nút chọn hay giá riêng (ADR-007).
 * chi: chỉ hiện các món này, xếp ô đều nhau. Không có chi thì hiện hết, ô to nhỏ xen kẽ, kèm tên bộ chứa món.
 */
export function LuoiMon({ chi }: { chi?: string[] }) {
  const chu = useChu();
  const t = chu.chon;
  const { ds, dsBo, qua } = useQua();
  const hien = chi ? chi.flatMap((s) => ds.find((m) => m.slug === s) ?? []) : ds;

  return (
    <ul className={chi ? "luoi-deu" : "luoi-ghep"} data-so={hien.length}>
      {hien.map((m, i) => {
        const loi = xetMon(qua, qua.mon.find((x) => x.slug === m.slug) ?? { slug: m.slug, chu: null }, m);
        const bo = dsBo.find((b) => b.mon.includes(m.slug));
        return (
          <li key={m.slug} className="relative">
            <LienKet href={`/mon/${m.slug}`} className="group block h-full">
              <NenMon mon={m} chu={chu} khung={chi ? oDeu(i, hien.length) : oGhep(i)} trangTri>
                <span className="the-gia">
                  <h3>{m.ten}</h3>
                  {!chi && bo && <b>{t.trongBo(bo.ten)}</b>}
                  {loi?.loai === "qua-dai" && <em>{t.daiQuaGon(loi.toiDa)}</em>}
                </span>
              </NenMon>
            </LienKet>
          </li>
        );
      })}
    </ul>
  );
}

/** Câu nói rõ hoa văn phía sau món là gì. */
export function CauNenTen() {
  return <>{useChu().chon.nenTen(useTenHien())}</>;
}
