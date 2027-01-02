"use client";

import { TEP_QUAN_TRI, type NoiDung } from "@/domain/noi-dung";
import { chuQuanTri as chu } from "@/shared/config/chu-quan-tri";
import { ThanhNut, useBieuMau, type MauSua } from "./bieu-mau";
import { KhungMan } from "./khung-man";
import { DAU_SHOP, docO, giaTriO, khoaO, O_SHOP, raChu, tenCuaO, type TepShop } from "./o-nhap";
import { O } from "./o";

const t = chu.shop;
const FORM = "thong-tin-shop";
const TEP_SHOP = TEP_QUAN_TRI.filter((tep): tep is TepShop => O_SHOP.some((o) => o.tep === tep));

const MAU: MauSua = {
  dau: DAU_SHOP,
  ra: (nd) => Object.fromEntries(O_SHOP.map((o) => [khoaO(o), raChu(giaTriO(nd, o))])),
  doc(nd, f) {
    const kq = O_SHOP.map((o) => ({ o, khoa: khoaO(o), doc: docO(o, f[khoaO(o)]!) }));
    const sai = Object.fromEntries(kq.flatMap(({ o, khoa, doc }) => (doc.ok ? [] : [[khoa, o.sai]])));
    if (Object.keys(sai).length) return { ds: null, sai };
    const cu = MAU.ra(nd);
    return {
      sai: null,
      ds: TEP_SHOP.filter((tep) => kq.some((x) => x.o.tep === tep && f[x.khoa] !== cu[x.khoa])).map((tep) => ({
        tep,
        noiDung: {
          ...nd[tep],
          ...Object.fromEntries(kq.flatMap(({ o, doc }) => (o.tep === tep && doc.ok ? [[o.truong, doc.gt]] : []))),
        },
      })),
    };
  },
  boVe: (moi) => TEP_SHOP.map((tep) => ({ tep, noiDung: moi[tep] })),
  cuaMinh: (d) => TEP_SHOP.some((tep) => tep === d.tep),
};

export function ThongTinShop() {
  const bm = useBieuMau(MAU);
  return (
    <KhungMan de={t.de} ve="/quan-tri" nut={({ tt, nd }) => <ThanhNut bm={bm} tt={tt} nd={nd} idForm={FORM} />}>
      {({ nd }) => <BieuMauShop bm={bm} nd={nd} />}
    </KhungMan>
  );
}

function BieuMauShop({ bm, nd }: { bm: ReturnType<typeof useBieuMau>; nd: NoiDung }) {
  const f = bm.chuTrong(nd);
  const { sai } = MAU.doc(nd, f);
  return (
    <form
      id={FORM}
      noValidate
      className="grid gap-12"
      onSubmit={(e) => {
        e.preventDefault();
        void bm.giu(nd);
      }}
    >
      {TEP_SHOP.map((tep) => (
        <section key={tep} aria-labelledby={`de-${tep}`} className="grid gap-5">
          <div className="grid gap-1.5">
            <h2 id={`de-${tep}`} className="text-[1.6rem]">
              {t.nhom[tep].de}
            </h2>
            <p className="text-phu">{t.nhom[tep].ta}</p>
          </div>
          {O_SHOP.filter((o) => o.tep === tep).map((o) => {
            const khoa = khoaO(o);
            return (
              <O
                key={khoa}
                id={khoa}
                ten={tenCuaO(o)}
                goiY={chu.o[khoa]?.goiY}
                chu={f[khoa]!}
                sai={bm.saiO(sai, khoa)}
                go={(x) => bm.go(nd, khoa, x)}
                roi={() => bm.roi(khoa)}
                ban={o.ban}
                donVi={o.donVi}
                dong={o.loai === "dai" ? 2 : undefined}
                phan={o.loai === "khoang" ? chu.tuDen : undefined}
              />
            );
          })}
        </section>
      ))}
    </form>
  );
}
