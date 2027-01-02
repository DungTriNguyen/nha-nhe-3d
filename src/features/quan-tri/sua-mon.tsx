"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useMemo, type ReactNode } from "react";
import { dinhDangTien } from "@/domain/gia";
import { DS_DIEU_MON_THAT, thieuDeThanhMonThat } from "@/domain/mon";
import { soSanh, type NoiDung } from "@/domain/noi-dung";
import { chuQuanTri as chu } from "@/shared/config/chu-quan-tri";
import { LienKet } from "@/shared/ui/lien-ket";
import type { BangAnhNho } from "./anh-nho";
import { ThanhNut, useBieuMau, type BieuMau, type MauSua } from "./bieu-mau";
import { AnhTachNen, DsAnh } from "./chon-anh";
import { useWeb } from "./kho";
import { KhungMan, type Man } from "./khung-man";
import { docAnh, docForm, docHinh, docTien, raForm, songCua, thayMon, type BoCuaMon } from "./mon-form";
import { dauMon, ghepNhap } from "./o-nhap";
import { O, OTich } from "./o";

const t = chu.mon;
const FORM = "sua-mon";
const MUC = Object.keys(t.muc) as (keyof typeof t.muc)[];

type Props = {
  dsBo: readonly BoCuaMon[];
  bang: BangAnhNho;
  kiem: MauSua["kiem"];
};

/** Sửa một món, địa chỉ món nằm ở tham số m. */
export function SuaMon(props: Props) {
  const slug = useSearchParams().get("m") ?? "";
  // Đổi món thì làm lại từ đầu, không giữ câu báo của món trước.
  return <MotMon key={slug} slug={slug} {...props} />;
}

const taoMau = (slug: string, dsBo: readonly BoCuaMon[], kiem: MauSua["kiem"]): MauSua => ({
  dau: dauMon(slug),
  ra(nd) {
    const s = songCua(nd, slug);
    return s ? raForm(s) : {};
  },
  doc(nd, f) {
    const { song, sai } = docForm(songCua(nd, slug)!, f, dsBo);
    return sai ? { ds: null, sai } : { ds: thayMon(nd, song), sai: null };
  },
  boVe: (moi, nd) => thayMon(nd, songCua(moi, slug)!),
  cuaMinh: (d) => d.muc === slug,
  kiem,
});

function MotMon({ slug, dsBo, bang, kiem }: Props & { slug: string }) {
  const mau = useMemo(() => taoMau(slug, dsBo, kiem), [slug, dsBo, kiem]);
  const bm = useBieuMau(mau);
  const duong = useRouter();
  const { tt } = useWeb();
  const ten = tt && songCua(ghepNhap(tt.moi.noiDung, tt.nhap), slug)?.mon.ten;

  /** Bản xem thử đọc nháp trên máy chủ, nên giữ nháp trước rồi mới mở. */
  const xemThu = async (nd: NoiDung) => {
    if (!bm.chuaGiu || (await bm.giu(nd))) duong.push(`/quan-tri/xem-thu?trang=/mon/${slug}`);
  };
  return (
    <KhungMan
      de={ten || t.suaDe}
      ve="/quan-tri/mon"
      nut={({ tt, nd }) =>
        songCua(nd, slug) && (
          <ThanhNut
            bm={bm}
            tt={tt}
            nd={nd}
            idForm={FORM}
            xemThu={
              <button type="button" className="nut nut-vien px-4" disabled={bm.ban} onClick={() => void xemThu(nd)}>
                {chu.xemThu.de}
              </button>
            }
          />
        )
      }
    >
      {(man) =>
        songCua(man.nd, slug) ? (
          <Form man={man} bm={bm} mau={mau} slug={slug} dsBo={dsBo} bang={bang} />
        ) : (
          <div className="grid justify-items-start gap-4">
            <p>{t.khongCo}</p>
            <LienKet href="/quan-tri/mon" className="nut nut-vien">
              {t.veDs}
            </LienKet>
          </div>
        )
      }
    </KhungMan>
  );
}

type PropsForm = Omit<Props, "kiem"> & { man: Man; bm: BieuMau; mau: MauSua; slug: string };

function Form({ man: { tt, nd, luc }, bm, mau, slug, dsBo, bang }: PropsForm) {
  const f = bm.chuTrong(nd);
  const { sai } = mau.doc(nd, f);
  const trenWeb = mau.ra(tt.moi.noiDung);
  const go = (o: string) => (x: string | ((cu: string) => string)) => bm.go(nd, o, x);
  const saiO = (o: string) => bm.saiO(sai, o);

  type Them = Partial<Parameters<typeof O>[0]>;
  const o = (khoa: string, them: Them = {}) => {
    const [ten, goiY] = t.o[khoa.replace(/^en\./, "") as keyof typeof t.o];
    return (
      <O
        key={khoa}
        id={khoa}
        ten={ten}
        goiY={goiY}
        chu={f[khoa]!}
        sai={saiO(khoa)}
        go={go(khoa)}
        roi={() => bm.roi(khoa)}
        {...them}
      />
    );
  };
  /** Ô tiếng Việt, ngay dưới là ô tiếng Anh. Sửa câu Việt mà chưa sửa câu Anh thì nhắc. */
  const haiTieng = (khoa: string, them: Them = {}) => {
    const en = `en.${khoa}`;
    const quen = f[khoa] !== trenWeb[khoa] && f[en] === trenWeb[en];
    return (
      <div key={khoa} className="grid gap-4">
        {o(khoa, them)}
        {o(en, {
          ...them,
          ten: chu.tiengAnhCua(t.o[khoa as keyof typeof t.o][0]),
          goiY: quen ? <b className="text-chu">{t.xemCauAnh}</b> : them.goiY && demO(f[en]!, khoa),
          lang: "en",
        })}
      </div>
    );
  };
  const tich = (khoa: "soDoTam" | "khac" | "that") => (
    <OTich id={khoa} ten={t.o[khoa][0]} bat={f[khoa] === "1"} sai={saiO(khoa)} doi={(x) => go(khoa)(x ? "1" : "")} />
  );
  const anh = { f, saiO, bang, go: (k: string, doi: (cu: string) => string) => go(k)(doi), roi: bm.roi };
  const thieu = thieuDeThanhMonThat({
    anh: docAnh(f),
    hinh: docHinh(f) ?? undefined,
    ngayInThu: f.ngayInThu,
    soDoTam: f.soDoTam === "1",
  });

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
      <nav aria-label={t.suaDe} className="-mb-6 flex flex-wrap gap-x-5">
        {MUC.map((m) => (
          <a
            key={m}
            href={`#muc-${m}`}
            className="inline-flex min-h-11 items-center font-semibold underline underline-offset-4"
          >
            {t.muc[m]}
          </a>
        ))}
      </nav>
      <Muc id="anh" ta={t.anhTa}>
        <DsAnh {...anh} />
        <AnhTachNen {...anh} />
      </Muc>
      <Muc id="chu">
        {haiTieng("ten")}
        {haiTieng("cauTa", { dong: 2 })}
        {haiTieng("viSao", { dong: 2 })}
        {haiTieng("moTa", { dong: 4 })}
        {haiTieng("luuY", { dong: 3 })}
      </Muc>
      <Muc id="so">
        {o("gia", { ban: "numeric", donVi: "đ", goiY: <GiaBo {...{ nd, slug, dsBo }} gia={docTien(f.gia)} /> })}
        {o("kichThuocMm", { ban: "decimal", donVi: "mm", phan: t.chieu })}
        {tich("soDoTam")}
        {haiTieng("nhua")}
        {o("soNgay", { ban: "numeric", donVi: "ngày", phan: chu.tuDen })}
      </Muc>
      <Muc id="khac">
        {tich("khac")}
        {f.khac === "1" && (
          <>
            {haiTieng("khac.nhan")}
            {o("khac.toiDa", { ban: "numeric", donVi: "ký tự" })}
          </>
        )}
      </Muc>
      <Muc id="that" ta={t.thatTa}>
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
        {o("ngayInThu", { ban: "date", denNgay: new Date(luc + 7 * 3_600_000).toISOString().slice(0, 10) })}
        {tich("that")}
      </Muc>
      <Muc id="seo">
        {haiTieng("seo.tieuDe", { goiY: demO(f["seo.tieuDe"]!, "seo.tieuDe") })}
        {haiTieng("seo.moTa", { dong: 3, goiY: demO(f["seo.moTa"]!, "seo.moTa") })}
      </Muc>
    </form>
  );
}

/** Đếm ký tự cho hai ô hiện trên Google, vì dài quá thì bị cắt. */
const DAI: Record<string, [number, number]> = { "seo.tieuDe": [10, 70], "seo.moTa": [60, 170] };
const demO = (x: string, khoa: string) => DAI[khoa] && t.demChu([...x.trim()].length, ...DAI[khoa]);

/** Giá khách thấy là giá cả bộ, nên sửa giá một món thì hiện luôn giá bộ mới. */
function GiaBo({ nd, slug, dsBo, gia }: { nd: NoiDung; slug: string; dsBo: readonly BoCuaMon[]; gia: number }) {
  if (!gia) return null;
  const giaMon = (s: string) => (s === slug ? gia : (nd.mon.find((m) => m.slug === s)?.gia ?? 0));
  return dsBo
    .filter((b) => b.mon.includes(slug))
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

function Muc({ id, ta, children }: { id: keyof typeof t.muc; ta?: string; children: ReactNode }) {
  return (
    <section id={`muc-${id}`} aria-labelledby={`de-${id}`} className="grid scroll-mt-4 gap-6">
      <div className="grid gap-1.5">
        <h2 id={`de-${id}`} className="text-[1.6rem]">
          {t.muc[id]}
        </h2>
        {ta && <p className="text-phu">{ta}</p>}
      </div>
      {children}
    </section>
  );
}

/** Món nào đang có chỗ sửa so với trên web. */
export const monDangSua = ({ tt, nd }: Pick<Man, "tt" | "nd">): ReadonlySet<string | undefined> =>
  new Set(soSanh(tt.moi.noiDung, nd).map((d) => d.muc));
