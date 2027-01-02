"use client";

import { dinhDangTien } from "@/domain/gia";
import { chuQuanTri as chu } from "@/shared/config/chu-quan-tri";
import { LienKet } from "@/shared/ui/lien-ket";
import { AnhDaiDien, type BangAnhNho } from "./anh-nho";
import { useSoan } from "./kho";
import { KhungMan } from "./khung-man";
import type { BoCuaMon } from "./mon-form";
import { Nhan } from "./nhan";
import { dauMon } from "./o-nhap";
import { monDangSua } from "./sua-mon";

const t = chu.mon;

/** Danh sách món, xếp theo bộ quà như ngoài web. */
export function DsMon({ dsBo, bang }: { dsBo: readonly BoCuaMon[]; bang: BangAnhNho }) {
  const soan = Object.keys(useSoan());
  return (
    <KhungMan de={t.de} ve="/quan-tri">
      {({ tt, nd }) => {
        const dangSua = monDangSua({ tt, nd });
        return dsBo.map((b) => (
          <section key={b.slug} aria-labelledby={`bo-${b.slug}`} className="grid gap-3">
            <h2 id={`bo-${b.slug}`} className="text-[1.6rem]">
              {b.ten}
            </h2>
            <ul className="grid gap-3">
              {b.mon
                .flatMap((slug) => nd.mon.find((m) => m.slug === slug) ?? [])
                .map((m) => (
                  <li key={m.slug}>
                    <LienKet href={`/quan-tri/mon/sua?m=${m.slug}`} className="the-o grid-cols-[auto_1fr] gap-x-4 p-3">
                      <AnhDaiDien bang={bang} mon={m} />
                      <span className="grid content-center justify-items-start gap-1 self-center">
                        <h3 className="text-[1.2rem]">{m.ten}</h3>
                        <span className="text-phu">{t.trongBo(dinhDangTien(m.gia, "vi"))}</span>
                        <span className="flex flex-wrap gap-2 empty:hidden">
                          {m.demo && <Nhan>{chu.giaTri.monMau}</Nhan>}
                          {soan.some((k) => k.startsWith(dauMon(m.slug))) ? (
                            <Nhan dam>{chu.nhan.chuaGiu}</Nhan>
                          ) : (
                            dangSua.has(m.slug) && <Nhan dam>{chu.nhan.dangSua}</Nhan>
                          )}
                        </span>
                      </span>
                    </LienKet>
                  </li>
                ))}
            </ul>
          </section>
        ));
      }}
    </KhungMan>
  );
}
