"use client";

import { dinhDangTien } from "@/domain/gia";
import { ngayHomNay } from "@/domain/lich";
import { DS_DIEU_MON_THAT, GIAY_PHEP, thieuDeThanhMonThat } from "@/domain/mon";
import type { NoiDung } from "@/domain/noi-dung";
import { chuQuanTri as chu } from "@/shared/config/chu-quan-tri";
import { LienKet } from "@/shared/ui/lien-ket";
import { AnhTachNen, DsAnh } from "./chon-anh";
import { gon } from "./form-chung";
import { docAnh, docHinh, docTien, slugMonMoi, type GocForm } from "./mon-form";
import { boCoMon, MOI, noiSua } from "./muc";
import { nhanO } from "./o-nhap";
import { O, OChon } from "./o";
import { DsCon, Muc, SuaMuc, type Nen, type PropsSua } from "./sua-muc";

const t = chu.mon;
const muc = chu.muc.mon;
const QUYEN = ["giay-phep-ban", "tu-ve"] as const;
const GIAY_PHEP_TEN = Object.fromEntries(GIAY_PHEP.map((x) => [x, x])) as Record<(typeof GIAY_PHEP)[number], string>;

/** Sửa một món, hoặc thêm món mới. */
export function SuaMon({ bang, kiem }: PropsSua) {
  return (
    <SuaMuc loai="mon" kiem={kiem}>
      {(nen) => <CacO nen={nen} bang={bang} />}
    </SuaMuc>
  );
}

function CacO({ nen, bang }: { nen: Nen<"mon">; bang: PropsSua["bang"] }) {
  const { nd, f, luc, slug, o, haiTieng, tich, chon } = nen;
  const anh = { f, saiO: nen.saiO, go: nen.go, roi: nen.roi, bang };
  const thieu = thieuDeThanhMonThat({
    anh: docAnh(f),
    hinh: docHinh(f) ?? undefined,
    ngayInThu: f.ngayInThu,
    soDoTam: f.soDoTam === "1",
  });
  const moi = slug === MOI;
  return (
    <>
      <Muc id="anh" ten={muc.anh} ta={t.anhTa}>
        <DsAnh {...anh} />
        <AnhTachNen {...anh} />
      </Muc>
      <Muc id="chu" ten={muc.chu}>
        {haiTieng("ten", { goiY: moi && f.ten?.trim() ? t.diaChi(slugMonMoi(nd, gon(f.ten))) : undefined })}
        {haiTieng("cauTa", { dong: 2 })}
        {haiTieng("viSao", { dong: 2 })}
        {haiTieng("moTa", { dong: 4 })}
        {haiTieng("luuY", { dong: 3 })}
      </Muc>
      <Muc id="so" ten={muc.so}>
        {o("gia", { ban: "numeric", donVi: "đ", goiY: giaBo(nd, slug, docTien(f.gia)) })}
        {o("kichThuocMm", { ban: "decimal", donVi: "mm", phan: t.chieu })}
        {tich("soDoTam")}
        {haiTieng("nhua")}
        {o("soNgay", { ban: "numeric", donVi: "ngày", phan: chu.tuDen })}
      </Muc>
      <Muc id="khac" ten={muc.khac}>
        {tich("khac")}
        {f.khac === "1" && (
          <>
            {haiTieng("khac.nhan")}
            {o("khac.toiDa", { ban: "numeric", donVi: "ký tự" })}
          </>
        )}
      </Muc>
      <Muc id="bo" ten={muc.bo}>
        <BanTrongBo nd={nd} slug={slug} />
      </Muc>
      <Muc id="nguon" ten={muc.nguon} ta={t.nguonTa}>
        {chon("quyenThietKe", QUYEN, t.tenQuyen)}
        {f.quyenThietKe === "giay-phep-ban" && (
          <>
            {o("thietKe.ten")}
            {o("thietKe.tacGia")}
            {o("thietKe.link", { ban: "url" })}
            {chon("thietKe.giayPhep", GIAY_PHEP, GIAY_PHEP_TEN)}
            <MauGoc nen={nen} />
          </>
        )}
      </Muc>
      <Muc id="that" ten={muc.that} ta={t.thatTa}>
        <ul className="grid gap-1">
          {DS_DIEU_MON_THAT.map((k) => {
            const du = !thieu.includes(k);
            return (
              <li key={k} className="flex gap-2">
                <span aria-hidden className="w-5 flex-none font-bold">
                  {du ? "✓" : "–"}
                </span>
                <span>
                  {t.thatCan[k]} <span className="text-phu">({du ? t.du : t.chuaDu})</span>
                </span>
              </li>
            );
          })}
        </ul>
        {o("ngayInThu", { ban: "date", denNgay: ngayHomNay(luc) })}
        {tich("that")}
      </Muc>
      <Muc id="seo" ten={muc.seo}>
        {haiTieng("seo.tieuDe")}
        {haiTieng("seo.moTa", { dong: 3 })}
      </Muc>
    </>
  );
}

/** Giá khách thấy là giá cả bộ, nên sửa giá một món thì hiện luôn giá bộ mới. */
function giaBo(nd: NoiDung, slug: string, gia: number): string | undefined {
  if (!gia) return undefined;
  const giaMon = (s: string) => (s === slug ? gia : (nd.mon.find((m) => m.slug === s)?.gia ?? 0));
  return boCoMon(nd, slug)
    .map((b) =>
      t.giaBo(
        b.ten,
        dinhDangTien(
          b.mon.reduce((tong, s) => tong + giaMon(s), 0),
          "vi",
        ),
      ),
    )
    .join(" ");
}

/** Món bán hay không là do nằm trong bộ nào (ADR-010), nên ở đây chỉ đường sang trang bộ. */
function BanTrongBo({ nd, slug }: { nd: NoiDung; slug: string }) {
  const ds = boCoMon(nd, slug);
  if (slug === MOI) return <p className="text-phu">{t.boMoiTa}</p>;
  return (
    <div className="grid justify-items-start gap-3">
      <p className="text-phu">{ds.length ? t.boTa : t.chuaCoBoTa}</p>
      <ul className="flex flex-wrap gap-3">
        {ds.map((b) => (
          <li key={b.slug}>
            <LienKet href={noiSua("bo", b.slug)} className="nut nut-vien">
              {t.suaBo} {b.ten}
            </LienKet>
          </li>
        ))}
        {!ds.length && (
          <li>
            <LienKet href="/quan-tri/bo" className="nut nut-vien">
              {chu.bo.de}
            </LienKet>
          </li>
        )}
      </ul>
    </div>
  );
}

const GOC_TRONG: GocForm = { ten: "", tacGia: "", link: "", giayPhep: "CC BY 4.0" };

/** Các mẫu mà tác giả đã dựa vào, cũng phải ghi tên. */
function MauGoc({ nen }: { nen: Nen<"mon"> }) {
  const { saiO, roi } = nen;
  return (
    <div className="grid gap-4">
      <p className="text-phu">{t.gocTa}</p>
      <DsCon khoa="thietKe.goc" nen={nen} trong={GOC_TRONG} ten={t.gocDe} nutThem={t.themGoc}>
        {(x, doi, dau) => (
          <>
            {(["ten", "tacGia", "link"] as const).map((k) => (
              <O
                key={k}
                id={`${dau}.${k}`}
                ten={nhanO("mon", `thietKe.${k}`).ten}
                ban={k === "link" ? "url" : "text"}
                chu={x[k]}
                sai={saiO(`${dau}.${k}`)}
                go={(moi) => doi({ [k]: moi })}
                roi={() => roi(`${dau}.${k}`)}
              />
            ))}
            <OChon
              id={`${dau}.giayPhep`}
              ten={nhanO("mon", "thietKe.giayPhep").ten}
              chon={x.giayPhep}
              ds={GIAY_PHEP}
              tenCua={GIAY_PHEP_TEN}
              doi={(giayPhep) => doi({ giayPhep })}
            />
          </>
        )}
      </DsCon>
    </div>
  );
}
