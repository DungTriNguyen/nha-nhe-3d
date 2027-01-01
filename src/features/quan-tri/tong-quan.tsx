"use client";

import type { ReactNode } from "react";
import { soSanh, type NoiDung } from "@/domain/noi-dung";
import { chuQuanTri as chu } from "@/shared/config/chu-quan-tri";
import { LienKet } from "@/shared/ui/lien-ket";
import { useSoan } from "./kho";
import { KhungMan } from "./khung-man";
import { TinhTrang } from "./tinh-trang";

const t = chu.tongQuan;

/** Những thứ phải có trước khi mở bán. Các kênh nhắn tin thì có một là đủ. */
const conThieu = ({ "lien-he": lh, "nguoi-ban": nb }: NoiDung): string[] => [
  ...(Object.values(lh).some(Boolean) ? [] : [t.thieu.link]),
  ...(["ten", "diaChi", "maSoThue"] as const).filter((k) => !nb[k]).map((k) => t.thieu[k]),
];

export function TongQuan() {
  const chuaGiu = Object.keys(useSoan()).length > 0;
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
        return (
          <>
            <TinhTrang tt={tt} luc={luc} />
            <ul className="grid gap-3">
              <Muc href="/quan-tri/thong-tin-shop" de={chu.shop.de} ta={t.shopTa}>
                {chuaGiu ? <Nhan>{chu.nhan.chuaGiu}</Nhan> : tt.nhap.length > 0 && <Nhan>{chu.nhan.dangSua}</Nhan>}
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

const Nhan = ({ children }: { children: ReactNode }) => (
  <p className="rounded-md bg-[var(--giay)] px-2.5 py-0.5 text-[.9rem] font-semibold text-chu">{children}</p>
);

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
