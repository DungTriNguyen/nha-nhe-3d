"use client";

import type { ReactNode } from "react";
import { conThieu, type ViecThieu } from "@/domain/con-thieu";
import { thieuDeThanhMonThat, type Mon } from "@/domain/mon";
import type { NoiDung } from "@/domain/noi-dung";
import { chuQuanTri as chu } from "@/shared/config/chu-quan-tri";
import { LienKet } from "@/shared/ui/lien-ket";
import { AnhDaiDien, type BangAnhNho } from "./anh-nho";
import { KhungMan } from "./khung-man";
import { boCoMon, noiSua, tenMuc } from "./muc";

const t = chu.conThieu;
const SHOP = "/quan-tri/thong-tin-shop";

/** Việc còn lại trước khi mở bán. Món ngoài bộ không lên web nên không kể. */
export function viecCuaShop(nd: NoiDung): { chung: ViecThieu[]; mon: Mon[] } {
  return {
    chung: conThieu({ trang: nd.trang, nguoiBan: nd["nguoi-ban"], lienHe: nd["lien-he"] }),
    mon: nd.mon.filter((m) => m.demo && boCoMon(nd, m.slug).length > 0),
  };
}

export function ConThieu({ bang }: { bang: BangAnhNho }) {
  return (
    <KhungMan de={t.de} ve="/quan-tri">
      {({ nd }) => {
        const { chung, mon } = viecCuaShop(nd);
        if (!chung.length && !mon.length) return <p>{t.het}</p>;
        return (
          <>
            <p>{t.ta}</p>
            {chung.length > 0 && (
              <Nhom id="chung" de={t.chungDe}>
                {chung.map((v) => (
                  <Viec key={v.viec === "dong" ? v.trang : v.viec} {...viec(nd, v)} />
                ))}
              </Nhom>
            )}
            {mon.length > 0 && (
              <Nhom id="mon" de={t.monDe} ta={t.monTa}>
                {mon.map((m) => (
                  <Viec
                    key={m.slug}
                    href={`${noiSua("mon", m.slug)}#muc-that`}
                    ten={m.ten}
                    anh={<AnhDaiDien bang={bang} mon={m} className="size-16" />}
                    ta={thieuCuaMon(m)}
                  />
                ))}
              </Nhom>
            )}
          </>
        );
      }}
    </KhungMan>
  );
}

/** Đủ cả bốn điều mà nhãn món mẫu còn bật thì chỉ còn việc tắt nhãn. */
const thieuCuaMon = (m: Mon) => {
  const thieu = thieuDeThanhMonThat(m);
  return thieu.length ? t.mon(thieu.map((k) => chu.mon.thieu[k]).join(", ")) : t.monDu;
};

function viec(nd: NoiDung, v: ViecThieu): { href: string; ten: string; ta: string } {
  if (v.viec === "kenh") return { href: SHOP, ten: chu.shop.nhom["lien-he"].de, ta: t.kenh };
  if (v.viec === "nguoi-ban")
    return {
      href: SHOP,
      ten: chu.shop.nhom["nguoi-ban"].de,
      ta: t.nguoiBan(v.thieu.map((k) => t.thieu[k]).join(", ")),
    };
  return { href: `${noiSua("trang", v.trang)}#muc-muc`, ten: tenMuc(nd, "trang", v.trang), ta: t.dong(v.so) };
}

const Nhom = ({ id, de, ta, children }: { id: string; de: string; ta?: string; children: ReactNode }) => (
  <section aria-labelledby={id} className="grid gap-3">
    <h2 id={id} className="text-[1.6rem]">
      {de}
    </h2>
    {ta && <p className="text-phu">{ta}</p>}
    <ul className="grid gap-3">{children}</ul>
  </section>
);

const Viec = ({ href, ten, ta, anh }: { href: string; ten: string; ta: string; anh?: ReactNode }) => (
  <li>
    <LienKet href={href} className={`the-o gap-x-4 ${anh ? "grid-cols-[auto_minmax(0,1fr)]" : ""}`}>
      {anh}
      <span className="grid content-center gap-1 self-center">
        <h3 className="text-[1.2rem]">{ten}</h3>
        <span className="text-phu">{ta}</span>
      </span>
    </LienKet>
  </li>
);
