"use client";

import type { ReactNode } from "react";
import { loaiCua, soSanh, type LoaiMuc } from "@/domain/noi-dung";
import { chuQuanTri as chu } from "@/shared/config/chu-quan-tri";
import { LienKet } from "@/shared/ui/lien-ket";
import { viecCuaShop } from "./con-thieu";
import { useSoan } from "./kho";
import { KhungMan } from "./khung-man";
import { dauLoai } from "./muc";
import { Nhan } from "./nhan";
import { DAU_SHOP } from "./o-nhap";
import { TinhTrang } from "./tinh-trang";

const t = chu.tongQuan;

/** Các phần có trang danh sách riêng. Câu hỏi đáp nằm trong phần chữ. */
const PHAN = { mon: ["mon"], bo: ["bo"], dip: ["dip"], trang: ["trang", "hoi-dap"] } as const;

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
        const { chung, mon } = viecCuaShop(nd);
        const doi = soSanh(tt.moi.noiDung, nd);
        /** loai null là trang Thông tin shop. */
        const nhan = (cac: readonly (LoaiMuc | null)[]) =>
          cac.some((loai) => soan.some((k) => k.startsWith(loai ? dauLoai(loai) : DAU_SHOP))) ? (
            <Nhan dam>{chu.nhan.chuaGiu}</Nhan>
          ) : (
            doi.some((d) => cac.includes(loaiCua(d.tep))) && <Nhan dam>{chu.nhan.dangSua}</Nhan>
          );
        return (
          <>
            <TinhTrang tt={tt} luc={luc} />
            <ul className="grid gap-3">
              <Muc href="/quan-tri/con-thieu" de={chu.conThieu.de} ta={t.conThieuTa(chung.length + mon.length)} />
              {(Object.keys(PHAN) as (keyof typeof PHAN)[]).map((phan) => (
                <Muc key={phan} href={`/quan-tri/${phan}`} de={chu[phan].de} ta={t[`${phan}Ta`]}>
                  {nhan(PHAN[phan])}
                </Muc>
              ))}
              <Muc href="/quan-tri/thong-tin-shop" de={chu.shop.de} ta={t.shopTa}>
                {nhan([null])}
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
