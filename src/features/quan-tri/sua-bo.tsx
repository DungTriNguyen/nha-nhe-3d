"use client";

import { dinhDangTien } from "@/domain/gia";
import { NGUOI_NHAN } from "@/domain/goi-y";
import type { Bo } from "@/domain/mon";
import type { NoiDung } from "@/domain/noi-dung";
import { chuQuanTri as chu } from "@/shared/config/chu-quan-tri";
import { AnhDaiDien } from "./anh-nho";
import { O_MON_BO, raBo } from "./bo-form";
import { docChon } from "./form-chung";
import { boCoMon, songCua } from "./muc";
import { nhanO } from "./o-nhap";
import { OMau, ONhieu } from "./o";
import { Muc, SuaMuc, type Nen, type PropsSua } from "./sua-muc";

const t = chu.bo;
const muc = chu.muc.bo;

/** Sửa một bộ quà: ba món, tên mẫu, hợp với ai, bán dịp nào. */
export function SuaBo({ bang, kiem }: PropsSua) {
  return (
    <SuaMuc loai="bo" kiem={kiem}>
      {(nen) => <CacO nen={nen} bang={bang} />}
    </SuaMuc>
  );
}

function CacO({ nen, bang }: { nen: Nen<"bo">; bang: PropsSua["bang"] }) {
  const { f, go, saiO, o, haiTieng } = nen;
  const nhieu = (khoa: "ai" | "dip", ds: { ma: string; ten: string }[]) => (
    <ONhieu
      id={khoa}
      {...nhanO("bo", khoa)}
      ds={ds}
      goc={nen.song!.vi[khoa]}
      chon={docChon(f[khoa])}
      sai={saiO(khoa)}
      doi={(x) => {
        go(khoa, x.join(","));
        // Bỏ một ô có thể làm hỏng câu chọn quà hoặc trang dịp, nên báo liền chứ không đợi bấm Giữ nháp.
        nen.roi(khoa);
      }}
    />
  );
  const trenWeb = songCua(nen.tt.moi.noiDung, "bo", nen.slug);
  const cu = trenWeb && raBo(trenWeb);
  const doiMon = O_MON_BO.some((x) => !trenWeb?.vi.mon.includes(f[x]!));
  /** Lời tả thường gọi tên món, đổi món mà câu còn y như trên web thì nhắc. */
  const nhac = (khoa: string) => (cau: string, nn: "vi" | "en") =>
    doiMon && cau === cu?.[nn === "en" ? `en.${khoa}` : khoa] ? t.vuaDoiMon : null;
  return (
    <>
      <Muc id="mon" ten={muc.mon} ta={t.monTa}>
        <BaMonCuaBo nen={nen} bang={bang} />
      </Muc>
      <Muc id="chu" ten={muc.chu}>
        {o("tenMau")}
        {haiTieng("ten")}
        {haiTieng("tieuDe")}
        {haiTieng("cauTa", { dong: 2 }, nhac("cauTa"))}
        {haiTieng("moTa", { dong: 4 }, nhac("moTa"))}
        <OMau ten={nhanO("bo", "mau").ten} chon={f.mau as Bo["mau"]} doi={(x) => go("mau", x)} />
      </Muc>
      <Muc id="hop" ten={muc.hop}>
        {nhieu(
          "ai",
          NGUOI_NHAN.map((ma) => ({ ma, ten: t.tenAi[ma] })),
        )}
        {nhieu(
          "dip",
          nen.nd.dip.map((d) => ({ ma: d.slug, ten: d.ten })),
        )}
      </Muc>
      <Muc id="seo" ten={muc.seo}>
        {haiTieng("seo.tieuDe")}
        {haiTieng("seo.moTa", { dong: 3 }, nhac("seo.moTa"))}
      </Muc>
    </>
  );
}

/** Tên món trong ô chọn, kèm món đó đang ở bộ nào. */
function tenChon(nd: NoiDung, boNay: string): Record<string, string> {
  return Object.fromEntries(
    nd.mon.map((m) => {
      const bo = boCoMon(nd, m.slug);
      const khac = bo.find((b) => b.slug !== boNay);
      const ten = khac ? t.dangO(m.ten, khac.ten) : bo.length ? m.ten : t.chuaCoBo(m.ten);
      return [m.slug, ten];
    }),
  );
}

function BaMonCuaBo({ nen: { nd, f, tt, slug, chon }, bang }: { nen: Nen<"bo">; bang: PropsSua["bang"] }) {
  const mon = O_MON_BO.map((o) => nd.mon.find((m) => m.slug === f[o]));
  const gia = mon.reduce((tong, m) => tong + (m?.gia ?? 0), 0);
  // Món đang bán trên web mà sau khi đổi thì không còn bộ nào có.
  const conBan = new Set([
    ...nd.bo.filter((b) => b.slug !== slug).flatMap((b) => b.mon),
    ...O_MON_BO.map((o) => f[o]!),
  ]);
  const thoiBan = (tt.moi.noiDung.bo.find((b) => b.slug === slug)?.mon ?? [])
    .filter((s) => !conBan.has(s))
    .map((s) => nd.mon.find((m) => m.slug === s)?.ten ?? s);
  const ds = nd.mon.map((m) => m.slug);
  const ten = tenChon(nd, slug);
  return (
    <div className="grid gap-5">
      {O_MON_BO.map((o, i) => (
        <div key={o} className="grid grid-cols-[auto_minmax(0,1fr)] items-start gap-4">
          {mon[i] ? <AnhDaiDien bang={bang} mon={mon[i]} /> : <span className="size-20" />}
          {chon(o, ds, ten, { ten: t.monSo(i + 1) })}
        </div>
      ))}
      <div aria-live="polite" className="grid gap-2">
        <p className="font-semibold">{t.gia(dinhDangTien(gia, "vi"))}</p>
        {thoiBan.length > 0 && <p>{t.thoiBan(thoiBan.join(", "))}</p>}
      </div>
    </div>
  );
}
