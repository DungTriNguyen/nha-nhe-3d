"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useMemo, type ReactNode } from "react";
import { loaiCua, type LoaiMuc, type NoiDung, type Song } from "@/domain/noi-dung";
import { coMuc, type TenTrang } from "@/domain/trang";
import { chuQuanTri as chu } from "@/shared/config/chu-quan-tri";
import { LienKet } from "@/shared/ui/lien-ket";
import type { BangAnhNho } from "./anh-nho";
import { ThanhNut, useBieuMau, type MauSua } from "./bieu-mau";
import { docDs, type ChuForm } from "./form-chung";
import { useWeb } from "./kho";
import { KhungMan, type Man } from "./khung-man";
import {
  boCoMon,
  CHU_MOI,
  dauMuc,
  FORM,
  MOI,
  noiDs,
  noiSua,
  noiXemThu,
  songCua,
  tenMuc,
  thaySong,
  themDuoc,
} from "./muc";
import { ghepNhap, nhanO } from "./o-nhap";
import { NutChu, O, OChon, OTich } from "./o";

/** Khung trang sửa một mục: món, bộ quà, dịp, trang chữ, câu hỏi. Từng loại chỉ còn phải xếp các ô. */

export type PropsSua = { bang: BangAnhNho; kiem: MauSua["kiem"] };
type PropsO = Parameters<typeof O>[0];
type Them = Partial<PropsO>;

/** Những gì một trang sửa cần để vẽ các ô. */
export type Nen<L extends LoaiMuc> = Man & {
  slug: string;
  /** Mục đang lưu, null là đang thêm mới. */
  song: Song<L> | null;
  f: ChuForm;
  go: (o: string, x: string | ((cu: string) => string)) => void;
  saiO: (o: string) => string | null;
  roi: (o: string) => void;
  /** Một ô chữ. */
  o: (khoa: string, them?: Them) => ReactNode;
  /** Ô tiếng Việt, ngay dưới là ô tiếng Anh. nhac: câu nhắc theo chữ đang có trong ô. */
  haiTieng: (khoa: string, them?: Them, nhac?: (chu: string, nn: "vi" | "en") => string | null) => ReactNode;
  tich: (khoa: string) => ReactNode;
  chon: <T extends string>(khoa: string, ds: readonly T[], tenCua: Record<T, string>, them?: Them) => ReactNode;
  /** Bỏ cả mục này khỏi bản nháp rồi về danh sách. */
  boMuc: () => Promise<void>;
};

type Props<L extends LoaiMuc> = { loai: L; kiem: MauSua["kiem"]; children: (x: Nen<L>) => ReactNode };

/** Mục nào thì nằm ở tham số m. Đổi mục thì làm lại từ đầu, không giữ câu báo của mục trước. */
export function SuaMuc<L extends LoaiMuc>(props: Props<L>) {
  const slug = useSearchParams().get("m") ?? "";
  return <MotMuc key={slug} slug={slug} {...props} />;
}

function taoMau<L extends LoaiMuc>(loai: L, slug: string, kiem: MauSua["kiem"]): MauSua {
  const form = FORM[loai];
  return {
    dau: dauMuc(loai, slug),
    ra(nd) {
      const s = songCua(nd, loai, slug);
      return s ? form.ra(s) : slug === MOI ? (form.moi?.f ?? {}) : {};
    },
    doc(nd, f) {
      const { song, sai } = form.doc(songCua(nd, loai, slug), f, nd);
      return sai ? { ds: null, sai } : { ds: thaySong(nd, loai, song.vi.slug, song), sai: null };
    },
    boVe: (moi, nd) => (slug === MOI ? [] : thaySong(nd, loai, slug, songCua(moi, loai, slug))),
    cuaMinh: (d) => loaiCua(d.tep) === loai && d.muc === slug,
    kiem,
  };
}

function MotMuc<L extends LoaiMuc>({ loai, slug, kiem, children }: Props<L> & { slug: string }) {
  const mau = useMemo(() => taoMau(loai, slug, kiem), [loai, slug, kiem]);
  const vuaThem = useSearchParams().has("vua-them");
  const chuMoi = themDuoc(loai) ? CHU_MOI[loai] : null;
  const bm = useBieuMau(mau, vuaThem ? chuMoi?.daThem : undefined);
  const duong = useRouter();
  const { tt } = useWeb();
  const idForm = `sua-${loai}`;
  const ve = noiDs(loai);
  const t = chu[loai];
  const muc = Object.entries(chu.muc[loai]).filter(([m]) => m !== "muc" || coMuc(slug as TenTrang));
  const co = (nd: NoiDung) => (slug === MOI ? Boolean(FORM[loai].moi) : songCua(nd, loai, slug) !== null);

  const giu = async (nd: NoiDung) => {
    const moi = slug === MOI && FORM[loai].moi?.slug(nd, bm.chuTrong(nd));
    const duoc = await bm.giu(nd);
    if (duoc && moi) duong.replace(`${noiSua(loai, moi)}&vua-them`);
    return duoc;
  };
  /** Bản xem thử đọc nháp trên máy chủ, nên giữ nháp trước rồi mới mở. */
  const xemThu = async (nd: NoiDung) => {
    if (!bm.chuaGiu || (await giu(nd))) duong.push(noiXemThu(loai, slug));
  };
  const boMuc = async (nd: NoiDung) => {
    if (await bm.luuThang(nd, thaySong(nd, loai, slug, null))) duong.replace(ve);
  };
  const nd0 = tt && ghepNhap(tt.moi.noiDung, tt.nhap);
  const de = slug === MOI && chuMoi ? chuMoi.them : nd0 && songCua(nd0, loai, slug) ? tenMuc(nd0, loai, slug) : t.suaDe;

  return (
    <KhungMan
      de={de}
      ve={ve}
      nut={({ tt, nd }) => {
        if (!co(nd)) return null;
        // Món ngoài bộ chưa có trang để xem, câu hỏi mới thì giữ nháp xong mới có.
        const coTrang = loai === "mon" ? boCoMon(nd, slug).length > 0 : slug !== MOI;
        const chuaLenWeb = slug !== MOI && !songCua(tt.moi.noiDung, loai, slug);
        return (
          <ThanhNut
            bm={bm}
            tt={tt}
            nd={nd}
            idForm={idForm}
            xoa={
              chuaLenWeb && chuMoi
                ? { nut: chuMoi.xoa, hoi: chuMoi.hoiXoa, van: chuMoi.vanXoa, xong: () => duong.replace(ve) }
                : undefined
            }
            xemThu={
              coTrang && (
                <button type="button" className="nut nut-vien px-4" disabled={bm.ban} onClick={() => void xemThu(nd)}>
                  {chu.xemThu.de}
                </button>
              )
            }
          />
        );
      }}
    >
      {(man) =>
        co(man.nd) ? (
          <form
            id={idForm}
            noValidate
            className="grid gap-12"
            onSubmit={(e) => {
              e.preventDefault();
              void giu(man.nd);
            }}
          >
            <nav aria-label={t.suaDe} className="-mb-6 flex flex-wrap gap-x-5">
              {muc.map(([m, ten]) => (
                <a
                  key={m}
                  href={`#muc-${m}`}
                  className="inline-flex min-h-11 items-center font-semibold underline underline-offset-4"
                >
                  {ten}
                </a>
              ))}
            </nav>
            {children({ ...taoNen({ man, bm, mau, loai, slug }), boMuc: () => boMuc(man.nd) })}
          </form>
        ) : (
          <div className="grid justify-items-start gap-4">
            <p>{chu.khongCo}</p>
            <LienKet href={ve} className="nut nut-vien">
              {chu.veDs}
            </LienKet>
          </div>
        )
      }
    </KhungMan>
  );
}

function taoNen<L extends LoaiMuc>({
  man,
  bm,
  mau,
  loai,
  slug,
}: {
  man: Man;
  bm: ReturnType<typeof useBieuMau>;
  mau: MauSua;
  loai: L;
  slug: string;
}): Omit<Nen<L>, "boMuc"> {
  const { tt, nd } = man;
  const f = bm.chuTrong(nd);
  const { sai } = mau.doc(nd, f);
  const trenWeb = mau.ra(tt.moi.noiDung);
  const saiO = (o: string) => bm.saiO(sai, o);
  const go: Nen<L>["go"] = (o, x) => bm.go(nd, o, x);

  const o: Nen<L>["o"] = (khoa, them) => (
    <O
      key={khoa}
      id={khoa}
      {...nhanO(loai, khoa)}
      chu={f[khoa] ?? ""}
      sai={saiO(khoa)}
      go={(x) => go(khoa, x)}
      roi={() => bm.roi(khoa)}
      {...them}
    />
  );
  return {
    ...man,
    slug,
    song: songCua(nd, loai, slug),
    f,
    go,
    saiO,
    roi: bm.roi,
    o,
    haiTieng(khoa, them, nhac) {
      const en = `en.${khoa}`;
      const quen = f[khoa] !== trenWeb[khoa] && f[en] === trenWeb[en] && slug !== MOI;
      const dem = (x = "") => DAI[khoa] && chu.demChu([...x.trim()].length, ...DAI[khoa]);
      const nhacVi = nhac?.(f[khoa] ?? "", "vi");
      const nhacEn = quen ? chu.xemCauAnh : nhac?.(f[en] ?? "", "en");
      const dam = (x: string) => <b className="text-chu">{x}</b>;
      const { ten, goiY } = nhanO(loai, khoa);
      return (
        <div key={khoa} className="grid gap-4">
          {o(khoa, { ...them, goiY: nhacVi ? dam(nhacVi) : (them?.goiY ?? dem(f[khoa]) ?? goiY) })}
          {o(en, { ...them, ten: chu.tiengAnhCua(ten), goiY: nhacEn ? dam(nhacEn) : dem(f[en]), lang: "en" })}
        </div>
      );
    },
    tich: (khoa) => (
      <OTich
        key={khoa}
        id={khoa}
        ten={nhanO(loai, khoa).ten}
        bat={f[khoa] === "1"}
        sai={saiO(khoa)}
        doi={(x) => go(khoa, x ? "1" : "")}
      />
    ),
    chon: (khoa, ds, tenCua, them) => (
      <OChon
        key={khoa}
        id={khoa}
        {...nhanO(loai, khoa)}
        chon={f[khoa] as (typeof ds)[number]}
        ds={ds}
        tenCua={tenCua}
        sai={saiO(khoa)}
        doi={(x) => go(khoa, x)}
        {...(them?.ten && { ten: them.ten })}
        {...(them?.goiY && { goiY: them.goiY })}
      />
    ),
  };
}

/** Đếm ký tự cho hai ô hiện trên Google, vì dài quá thì bị cắt. */
const DAI: Record<string, [number, number] | undefined> = { "seo.tieuDe": [10, 70], "seo.moTa": [60, 170] };

/** Một phần trong trang sửa, danh mục ở đầu trang nhảy tới đây. */
export function Muc({ id, ten, ta, children }: { id: string; ten: string; ta?: string; children: ReactNode }) {
  return (
    <section id={`muc-${id}`} aria-labelledby={`de-${id}`} className="grid scroll-mt-4 gap-6">
      <div className="grid gap-1.5">
        <h2 id={`de-${id}`} className="text-[1.6rem]">
          {ten}
        </h2>
        {ta && <p className="text-phu">{ta}</p>}
      </div>
      {children}
    </section>
  );
}

type PropsDs<T> = {
  khoa: string;
  nen: Pick<Nen<LoaiMuc>, "f" | "go">;
  /** Một mục trống, để thêm. */
  trong: T;
  ten: string;
  nutThem: string;
  /** o: chữ đứng đầu mã của từng ô trong mục này. */
  children: (x: T, doi: (moi: Partial<T>) => void, o: string) => ReactNode;
};

/** Danh sách nhiều mục con trong một ô, thêm và bỏ được. */
export function DsCon<T extends object>({ khoa, nen: { f, go }, trong, ten, nutThem, children }: PropsDs<T>) {
  const ds = docDs<T>(f[khoa]);
  const sua = (lam: (cu: T[]) => T[]) => go(khoa, (cu) => JSON.stringify(lam(docDs<T>(cu))));
  return (
    <div className="grid justify-items-start gap-4">
      {ds.length > 0 && (
        <ol className="grid w-full gap-4">
          {ds.map((x, i) => (
            <li key={i} className="the-o justify-items-stretch gap-4">
              <div className="flex items-center justify-between gap-4">
                <h3 className="text-[1.2rem]">{chu.mucSo(ten, i + 1)}</h3>
                <NutChu
                  ten={chu.boMuc}
                  cua={chu.mucSo(ten, i + 1)}
                  bam={() => {
                    sua((cu) => cu.filter((_, j) => j !== i));
                    document.getElementById(`them-${khoa}`)?.focus();
                  }}
                />
              </div>
              {children(x, (moi) => sua((cu) => cu.map((y, j) => (j === i ? { ...y, ...moi } : y))), `${khoa}.${i}`)}
            </li>
          ))}
        </ol>
      )}
      <button id={`them-${khoa}`} type="button" className="nut nut-vien" onClick={() => sua((cu) => [...cu, trong])}>
        {nutThem}
      </button>
    </div>
  );
}
