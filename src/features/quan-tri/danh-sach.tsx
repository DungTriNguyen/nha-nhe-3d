"use client";

import type { ReactNode } from "react";
import { dinhDangTien } from "@/domain/gia";
import { dipKyToi, ngayGon } from "@/domain/lich";
import type { Mon } from "@/domain/mon";
import { loaiCua, soSanh, type LoaiMuc } from "@/domain/noi-dung";
import { chuQuanTri as chu } from "@/shared/config/chu-quan-tri";
import { LienKet } from "@/shared/ui/lien-ket";
import { AnhDaiDien, type BangAnhNho } from "./anh-nho";
import { useSoan } from "./kho";
import { KhungMan, type Man } from "./khung-man";
import { boCoMon, dauMuc, MOI, noiSua } from "./muc";
import { Nhan } from "./nhan";

/** Danh sách món, bộ quà, dịp. Chạm vào một mục thì mở trang sửa. */

type PropsThe = Man & { loai: LoaiMuc; slug: string; ten: string; anh?: ReactNode; children: ReactNode };

function The({ tt, nd, loai, slug, ten, anh, children }: PropsThe) {
  // Món nằm dưới tên bộ, còn bộ và dịp nằm ngay dưới tên trang.
  const De = loai === "mon" ? "h3" : "h2";
  const chuaGiu = Object.keys(useSoan()).some((k) => k.startsWith(dauMuc(loai, slug)));
  const dangSua = soSanh(tt.moi.noiDung, nd).some((d) => d.muc === slug && loaiCua(d.tep) === loai);
  return (
    <li>
      <LienKet
        href={noiSua(loai, slug)}
        className={`the-o gap-x-4 p-3 ${anh ? "grid-cols-[auto_minmax(0,1fr)]" : "px-[18px]"}`}
      >
        {anh}
        <span className="grid content-center justify-items-start gap-1 self-center">
          <De className="text-[1.2rem]">{ten}</De>
          {children}
          {chuaGiu ? <Nhan dam>{chu.nhan.chuaGiu}</Nhan> : dangSua && <Nhan dam>{chu.nhan.dangSua}</Nhan>}
        </span>
      </LienKet>
    </li>
  );
}

const LINK = "inline-flex min-h-11 items-center font-semibold text-diem underline underline-offset-4";

/** Món xếp theo bộ quà như ngoài web, món chưa bán đứng riêng ở trên để còn nhớ. */
export function DsMon({ bang }: { bang: BangAnhNho }) {
  const t = chu.mon;
  return (
    <KhungMan de={t.de} ve="/quan-tri">
      {(man) => {
        const { nd } = man;
        const chuaBan = nd.mon.filter((m) => !boCoMon(nd, m.slug).length);
        const ds = (mon: readonly Mon[]) => (
          <ul className="grid gap-3">
            {mon.map((m) => (
              <The key={m.slug} {...man} loai="mon" slug={m.slug} ten={m.ten} anh={<AnhDaiDien bang={bang} mon={m} />}>
                <span className="text-phu">{t.trongBo(dinhDangTien(m.gia, "vi"))}</span>
                {m.demo && <Nhan>{chu.giaTri.monMau}</Nhan>}
              </The>
            ))}
          </ul>
        );
        return (
          <>
            <LienKet href={noiSua("mon", MOI)} className="nut nut-son justify-self-start max-sm:w-full">
              {t.them}
            </LienKet>
            {chuaBan.length > 0 && (
              <section aria-labelledby="chua-ban" className="grid gap-3">
                <h2 id="chua-ban" className="text-[1.6rem]">
                  {t.chuaCoBo}
                </h2>
                <p className="text-phu">{t.chuaCoBoTa}</p>
                {ds(chuaBan)}
              </section>
            )}
            {nd.bo.map((b) => (
              <section key={b.slug} aria-labelledby={`bo-${b.slug}`} className="grid gap-3">
                <div className="flex items-baseline justify-between gap-4">
                  <h2 id={`bo-${b.slug}`} className="text-[1.6rem]">
                    {b.ten}
                  </h2>
                  <LienKet href={noiSua("bo", b.slug)} aria-label={`${t.suaBo}, ${b.ten}`} className={LINK}>
                    {t.suaBo}
                  </LienKet>
                </div>
                {ds(b.mon.flatMap((slug) => nd.mon.find((m) => m.slug === slug) ?? []))}
              </section>
            ))}
          </>
        );
      }}
    </KhungMan>
  );
}

export function DsBo({ bang }: { bang: BangAnhNho }) {
  return (
    <KhungMan de={chu.bo.de} ve="/quan-tri">
      {(man) => (
        <ul className="grid gap-3">
          {man.nd.bo.map((b) => {
            const mon = b.mon.flatMap((slug) => man.nd.mon.find((m) => m.slug === slug) ?? []);
            return (
              <The key={b.slug} {...man} loai="bo" slug={b.slug} ten={b.ten}>
                <span className="flex gap-2 py-1">
                  {mon.map((m) => (
                    <AnhDaiDien key={m.slug} bang={bang} mon={m} className="size-16" />
                  ))}
                </span>
                <span>{mon.map((m) => m.ten).join(", ")}</span>
                <span className="text-phu">
                  {dinhDangTien(
                    mon.reduce((tong, m) => tong + m.gia, 0),
                    "vi",
                  )}
                </span>
                {mon.some((m) => m.demo) && <Nhan>{chu.giaTri.boMau}</Nhan>}
              </The>
            );
          })}
        </ul>
      )}
    </KhungMan>
  );
}

export function DsDip() {
  const t = chu.dip;
  return (
    <KhungMan de={t.de} ve="/quan-tri">
      {(man) => (
        <ul className="grid gap-3">
          {man.nd.dip.map((d) => {
            const { moTu, hanDat } = dipKyToi(d, man.luc);
            return (
              <The key={d.slug} {...man} loai="dip" slug={d.slug} ten={d.ten}>
                <span className="text-phu">
                  {moTu && hanDat ? t.nhanDat(ngayGon(moTu, "vi"), ngayGon(hanDat, "vi")) : t.quanhNam}
                </span>
              </The>
            );
          })}
        </ul>
      )}
    </KhungMan>
  );
}
