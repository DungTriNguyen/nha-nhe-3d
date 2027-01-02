"use client";

import { dipKyToi, luiNgay, ngayDu, ngayLechLich, NHAN_TRUOC_NGAY } from "@/domain/lich";
import { chuQuanTri as chu } from "@/shared/config/chu-quan-tri";
import { lichDangGo, type GoiYForm } from "./dip-form";
import { soNguyen } from "./form-chung";
import { nhanO } from "./o-nhap";
import { O } from "./o";
import { DsCon, Muc, SuaMuc, type Nen, type PropsSua } from "./sua-muc";

const t = chu.dip;
const muc = chu.muc.dip;

/** Sửa một dịp: lịch nhận đặt, lời giới thiệu, gợi ý, bộ đứng đầu. */
export const SuaDip = ({ kiem }: Pick<PropsSua, "kiem">) => (
  <SuaMuc loai="dip" kiem={kiem}>
    {(nen) => <CacO nen={nen} />}
  </SuaMuc>
);

function CacO({ nen }: { nen: Nen<"dip"> }) {
  const { nd, f, luc, slug, o, haiTieng, chon } = nen;
  const dip = nen.song!.vi;
  const lich = lichDangGo(dip, f);
  const { ngayLe } = dipKyToi(dip, luc);
  /** Câu còn ghi ngày không có trong lịch thì nhắc, vì đổi hạn đặt xong rất dễ quên. */
  const nhac = (cau: string, nn: "vi" | "en") => {
    const lech = ngayLechLich(cau, lich, nn);
    return dip.ngayLe && lech.length ? t.ngayLech(lech.join(", ")) : null;
  };
  const ngayTinh = (khoa: "moTu" | "hanDat") => {
    const so = soNguyen(f[khoa]);
    return [ngayLe && so > 0 && t.laNgay(ngayDu(luiNgay(ngayLe, so), "vi")), nhanO("dip", khoa).goiY]
      .filter(Boolean)
      .join(" ");
  };
  const boTrong = nd.bo.filter((b) => b.dip.includes(slug));

  return (
    <>
      <Muc id="lich" ten={muc.lich} ta={ngayLe ? t.ngayLe(ngayDu(ngayLe, "vi")) : t.quanhNamTa}>
        {ngayLe ? (
          <>
            {o("moTu", { ban: "numeric", donVi: t.truocLe, goiY: ngayTinh("moTu") })}
            {o("hanDat", { ban: "numeric", donVi: t.truocLe, goiY: ngayTinh("hanDat") })}
          </>
        ) : (
          haiTieng("cauTa", {
            goiY: slug === "sinh-nhat" ? t.sinhNhatTa(NHAN_TRUOC_NGAY["sinh-nhat"]) : undefined,
          })
        )}
      </Muc>
      <Muc id="chu" ten={muc.chu}>
        {haiTieng("ten")}
        {haiTieng("tieuDe", {}, nhac)}
        {haiTieng("moDau", { dong: 5 }, nhac)}
      </Muc>
      <Muc id="goiY" ten={muc.goiY}>
        <DsGoiY nen={nen} nhac={nhac} />
      </Muc>
      <Muc id="bo" ten={muc.bo} ta={t.boTa(boTrong.map((b) => b.ten).join(", "))}>
        {chon("boDau", ["", ...boTrong.map((b) => b.slug)], {
          "": t.theoThuTu,
          ...Object.fromEntries(boTrong.map((b) => [b.slug, b.ten])),
        } as Record<string, string>)}
      </Muc>
      <Muc id="seo" ten={muc.seo}>
        {haiTieng("seo.tieuDe", {}, nhac)}
        {haiTieng("seo.moTa", { dong: 3 }, nhac)}
      </Muc>
    </>
  );
}

const TRONG: GoiYForm = { de: "", ta: "", deEn: "", taEn: "" };

function DsGoiY({ nen, nhac }: { nen: Nen<"dip">; nhac: (cau: string, nn: "vi" | "en") => string | null }) {
  const { saiO, roi } = nen;
  return (
    <DsCon khoa="goiY" nen={nen} trong={TRONG} ten={t.goiYSo} nutThem={t.themGoiY}>
      {(x, doi, dau) =>
        (["de", "deEn", "ta", "taEn"] as const).map((k) => {
          const en = k.endsWith("En");
          const { ten } = nhanO("dip", `goiY.${k.slice(0, 2)}`);
          const cau = nhac(x[k], en ? "en" : "vi");
          return (
            <O
              key={k}
              id={`${dau}.${k}`}
              ten={en ? chu.tiengAnhCua(ten) : ten}
              lang={en ? "en" : undefined}
              dong={k.startsWith("ta") ? 2 : undefined}
              chu={x[k]}
              sai={saiO(`${dau}.${k}`)}
              goiY={cau && <b className="text-chu">{cau}</b>}
              go={(moi) => doi({ [k]: moi })}
              roi={() => roi(`${dau}.${k}`)}
            />
          );
        })
      }
    </DsCon>
  );
}
