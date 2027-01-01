import type { ReactNode } from "react";
import { dinhDangTien } from "@/domain/gia";
import type { BoDayDu, MonDayDu } from "@/domain/mon";
import type { NgonNgu } from "@/domain/ngon-ngu";
import { chuTheo } from "@/shared/config/chu-theo";
import { coVuaKhung, type Khung } from "@/shared/lib/co-anh";
import { kieuHoaVan } from "@/shared/lib/hoa-van";
import { Anh } from "./anh";
import { LienKet } from "./lien-ket";
import { NhanAnh } from "./nhan-anh";

type PropsBaMon = { bo: BoDayDu; nn: NgonNgu; khung: Khung; uuTien?: boolean; trangTri?: boolean; className?: string };

/** Món bị cắt mép trái ở ảnh gốc phải đứng ngoài cùng bên trái. Món sát mép trên, mép dưới đứng bên phải, né thẻ giá. */
const cho = (m: MonDayDu) => ({ trai: 0, giua: 1, tren: 2, day: 2 })[m.hinh?.canh ?? "giua"];

/** Món nằm ngang được chia chỗ rộng hơn món cao gầy. */
const beNgang = (a: { rong: number; cao: number }) => Math.sqrt(a.rong / a.cao);

/** Ba món của một bộ đứng chung trên nền in tên người nhận mẫu, khách gõ tên thì đổi thành tên đó. */
export function BaMon({
  bo,
  nn,
  khung,
  uuTien,
  trangTri,
  className = "",
  children,
}: PropsBaMon & { children?: ReactNode }) {
  const mon = [...bo.mon.slice(0, 3)].sort((a, b) => cho(a) - cho(b));
  const phan = mon.map((m) => beNgang(m.hinh ?? m.anh[0]!));
  const tong = phan.reduce((a, b) => a + b, 0);
  return (
    <span
      className={`o-mon hoa-van ${className}`}
      data-g={bo.mau}
      {...(nn === "vi" && { "data-hv": "", style: kieuHoaVan(bo.hoaVan.duong, bo.hoaVan) })}
    >
      <span className="ba-mon">
        {mon.map((m, i) => {
          const a = m.hinh ?? m.anh[0]!;
          return (
            <span key={m.slug} data-canh={m.hinh?.canh} style={{ flexGrow: phan[i] }}>
              <Anh
                anh={a}
                sizes={coVuaKhung(a, khung, {
                  rong: (0.92 * phan[i]!) / tong,
                  cao: m.hinh?.canh === "day" ? 1 : 0.8,
                })}
                uuTien={uuTien && i === 0}
                trangTri={trangTri}
              />
            </span>
          );
        })}
      </span>
      <NhanAnh loai={(bo.mon[0]!.hinh ?? bo.mon[0]!.anh[0]!).loai} chu={chuTheo(nn)} />
      {children}
    </span>
  );
}

/** Cỡ một ô bộ quà khi lưới có ba bộ (máy tính bảng: bộ cuối nằm cả hàng), và khi có bốn bộ. */
const O_BA: Khung = [
  { tu: 1024, rong: 30, cao: 23 },
  { tu: 640, rong: 91, cao: 36 },
  { rong: 91, cao: 68 },
];
const O_BON: Khung = [
  { tu: 1024, rong: 45, cao: 26 },
  { tu: 640, rong: 45, cao: 34 },
  { rong: 91, cao: 68 },
];

/** Lưới bộ quà theo người nhận: tên và giá ở thẻ treo, các món ghi ngay dưới ô. */
export function LuoiBo({ ds, nn, cap: Cap = "h3" }: { ds: BoDayDu[]; nn: NgonNgu; cap?: "h2" | "h3" }) {
  const chu = chuTheo(nn);
  // Ba bộ trên máy tính bảng: bộ cuối nằm cả hàng, không để hở một ô.
  const ba = ds.length === 3;
  return (
    <ul className={`grid gap-x-4 gap-y-8 sm:grid-cols-2 ${ba ? "lg:grid-cols-3" : ""}`}>
      {ds.map((b) => (
        <li key={b.slug} className={ba ? "sm:max-lg:last:col-span-2" : undefined}>
          <LienKet href={`/qua/${b.slug}`} className="group grid gap-3">
            <BaMon
              bo={b}
              nn={nn}
              khung={ba ? O_BA : O_BON}
              trangTri
              className={
                ba ? "aspect-[4/3] sm:max-lg:in-[li:last-child]:aspect-[5/2]" : "aspect-[4/3] lg:aspect-[16/9]"
              }
            >
              <span className="the-gia">
                <Cap>{b.ten}</Cap>
                <b>{chu.bo.caBo(dinhDangTien(b.gia, nn))}</b>
              </span>
            </BaMon>
            <span className="text-phu">{b.mon.map((m) => m.ten).join(", ")}</span>
          </LienKet>
        </li>
      ))}
    </ul>
  );
}
