"use client";

import type { ReactNode } from "react";
import { LOAI_MUC, loaiCua, soSanh, type LoaiMuc, type NoiDung } from "@/domain/noi-dung";
import { chuQuanTri as chu } from "@/shared/config/chu-quan-tri";
import { LienKet } from "@/shared/ui/lien-ket";
import { useSoan } from "./kho";
import { KhungMan } from "./khung-man";
import { Nhan } from "./nhan";
import { DAU_SHOP } from "./o-nhap";
import { TinhTrang } from "./tinh-trang";

const t = chu.tongQuan;

/** Những thứ phải có trước khi mở bán. Các kênh nhắn tin thì có một là đủ. */
const conThieu = ({ "lien-he": lh, "nguoi-ban": nb }: NoiDung): string[] => [
  ...(Object.values(lh).some(Boolean) ? [] : [t.thieu.link]),
  ...(["ten", "diaChi", "maSoThue"] as const).filter((k) => !nb[k]).map((k) => t.thieu[k]),
];

export function TongQuan() {
  const soan = Object.keys(useSoan());
  return (
    <KhungMan
      de={t.de}
      nut={({ tt, nd }) => {
        const n = soSanh(tt.moi.noiDung, nd).length;
        return (
          n > 0 && (
            <LienKet href="/quan-tri/dang" className="nut nut-son">
              {chu.xemLaiNCho(n)}
            </LienKet>
          )
        );
      }}
    >
      {({ tt, nd, luc }) => {
        const thieu = conThieu(nd);
        const doi = soSanh(tt.moi.noiDung, nd);
        /** loai null là trang Thông tin shop. */
        const nhan = (loai: LoaiMuc | null) =>
          soan.some((k) => k.startsWith(loai ? `${loai}/` : DAU_SHOP)) ? (
            <Nhan dam>{chu.nhan.chuaGiu}</Nhan>
          ) : (
            doi.some((d) => loaiCua(d.tep) === loai) && <Nhan dam>{chu.nhan.dangSua}</Nhan>
          );
        return (
          <>
            <TinhTrang tt={tt} luc={luc} />
            <ul className="grid gap-3">
              {LOAI_MUC.map((loai) => (
                <Muc key={loai} href={`/quan-tri/${loai}`} de={chu[loai].de} ta={t[`${loai}Ta`]}>
                  {nhan(loai)}
                </Muc>
              ))}
              <Muc href="/quan-tri/thong-tin-shop" de={chu.shop.de} ta={t.shopTa}>
                {nhan(null)}
                {thieu.length > 0 && <p className="text-[.95rem] text-phu">{t.conThieu(thieu.join(", "))}</p>}
              </Muc>
              <Muc href="/quan-tri/dang" de={chu.xemLai.de} ta={t.dangTa} />
            </ul>
            <p className="text-[.95rem] text-phu">
              {t.dangVao(tt.email)}{" "}
              <a href="/cdn-cgi/access/logout" className="underline underline-offset-4">
                {t.dangXuat}
              </a>
            </p>
          </>
        );
      }}
    </KhungMan>
  );
}

function Muc({ href, de, ta, children }: { href: string; de: string; ta: string; children?: ReactNode }) {
  return (
    <li>
      <LienKet href={href} className="the-o">
        <h2 className="text-[1.45rem]">{de}</h2>
        <p>{ta}</p>
        {children}
      </LienKet>
    </li>
  );
}
