"use client";

import { useState, type ReactNode } from "react";
import { flushSync } from "react-dom";
import { TEN_SO } from "@/domain/dieu-khoan";
import { coMuc, type TenTrang } from "@/domain/trang";
import { chuQuanTri as chu } from "@/shared/config/chu-quan-tri";
import { LienKet } from "@/shared/ui/lien-ket";
import { khachThay } from "./con-so";
import { docDs } from "./form-chung";
import { Nhan } from "./nhan";
import { nhanO } from "./o-nhap";
import { NutChu, O, OTich } from "./o";
import { Muc, SuaMuc, type Nen, type PropsSua } from "./sua-muc";
import type { DongForm, MucForm } from "./trang-form";

const t = chu.trang;

/** Sửa chữ của một trang: lời mở đầu, các mục nếu có, chữ trên Google. */
export const SuaTrang = ({ kiem }: Pick<PropsSua, "kiem">) => (
  <SuaMuc loai="trang" kiem={kiem}>
    {(nen) => (
      <>
        <Muc id="dau" ten={chu.muc.trang.dau}>
          {nen.haiTieng("tieuDe")}
          {nen.haiTieng("moDau", { dong: 3 })}
        </Muc>
        {coMuc(nen.slug as TenTrang) && <CacMuc nen={nen} />}
        <Muc id="seo" ten={chu.muc.trang.seo}>
          {nen.haiTieng("seo.tieuDe")}
          {nen.haiTieng("seo.moTa", { dong: 3 })}
        </Muc>
      </>
    )}
  </SuaMuc>
);

const doiCho = <T,>(ds: readonly T[], i: number): T[] =>
  ds.map((x, k) => (k === i - 1 ? ds[i]! : k === i ? ds[i - 1]! : x));
const DONG_TRONG: DongForm = { chu: "", chuEn: "" };

/** Chỗ đang mở để sửa: cả mục thì là "0", một dòng trong mục thì là "0.y.2". Mỗi lúc mở một chỗ cho trang đỡ dài. */
type Cho = string | null;
/** Mở chỗ cho, làm lam nếu có, rồi đưa con trỏ tới phần tử có id là noi. */
type Sang = (cho: Cho, noi: string, lam?: () => void) => void;
/** Trang Cách đặt là các bước, không gắn nhãn Đề xuất. */
const coDeXuat = (slug: string) => slug !== "cach-dat";

type PropsMuc = { nen: Nen<"trang">; goc: Cap; mo: Cho; sang: Sang };

function CacMuc({ nen }: { nen: Nen<"trang"> }) {
  const { f, go, slug, tt, saiO } = nen;
  const [mo, datMo] = useState<Cho>(null);
  const ds = docDs<MucForm>(f.muc);
  const conDeXuat = ds.flatMap((m) => m.y).filter((y) => y.choDuyet).length;
  const sua = (lam: (cu: MucForm[]) => MucForm[]) => go("muc", (cu) => JSON.stringify(lam(docDs<MucForm>(cu))));
  /** Nút vừa bấm có thể biến mất, nên đưa con trỏ tới chỗ kế tiếp. */
  const sang: Sang = (cho, noi, lam) => {
    flushSync(() => {
      lam?.();
      datMo(cho);
    });
    document.getElementById(noi)?.focus();
  };
  const goc = cacCap(
    tt.moi.noiDung.trang.find((x) => x.slug === slug)?.muc ?? [],
    tt.moi.noiDung["en/trang"][slug]?.muc ?? [],
  );

  return (
    <Muc id="muc" ten={chu.muc.trang.muc} ta={coDeXuat(slug) ? t.conDeXuat(conDeXuat) : undefined}>
      <ConSo nen={nen} />
      <ol className="grid gap-4">
        {ds.map((m, i) => (
          <MotMuc
            key={i}
            {...{ nen, goc, mo, sang, m, i }}
            suaMuc={(lam) => sua((cu) => cu.map((x, k) => (k === i ? lam(x) : x)))}
            len={() => sua((cu) => doiCho(cu, i))}
            bo={() => sua((cu) => cu.filter((_, k) => k !== i))}
          />
        ))}
      </ol>
      {saiO("muc") && <Sai>{saiO("muc")}</Sai>}
      <button
        id="them-muc"
        type="button"
        className="nut nut-vien justify-self-start"
        onClick={() =>
          sang(String(ds.length), `muc.${ds.length}.de`, () =>
            sua((cu) => [...cu, { de: "", deEn: "", y: [DONG_TRONG] }]),
          )
        }
      >
        {t.themMuc}
      </button>
    </Muc>
  );
}

type PropsMotMuc = PropsMuc & {
  m: MucForm;
  i: number;
  suaMuc: (lam: (cu: MucForm) => MucForm) => void;
  len: () => void;
  bo: () => void;
};

/** Một mục: tiêu đề, các dòng, nút thêm dòng. */
function MotMuc({ nen, goc, mo, sang, m, i, suaMuc, len, bo }: PropsMotMuc) {
  const { nd, saiO } = nen;
  const o = `muc.${i}`;
  const moDe = mo === String(i) || Boolean(saiO(`${o}.de`) || saiO(`${o}.deEn`));
  const suaY = (lam: (cu: DongForm[]) => DongForm[]) => suaMuc((cu) => ({ ...cu, y: lam(cu.y) }));
  return (
    <li className="the-o justify-items-stretch gap-0 pb-2">
      <div className="flex items-start justify-between gap-4">
        <h3 className="pt-1.5 text-[1.25rem]">{m.de ? khachThay(m.de, nd["dieu-khoan"], "vi") : t.chuaCoChu}</h3>
        {!moDe && <NutSua id={`sua-${o}`} cua={m.de} bam={() => sang(String(i), `${o}.de`)} />}
      </div>
      {moDe && (
        <div className="grid gap-4 pt-3 pb-4">
          <HaiO
            {...{ nen, goc }}
            dau={o}
            truong="de"
            cau={[m.de, m.deEn]}
            go={([de, deEn]) => suaMuc((cu) => ({ ...cu, de, deEn }))}
          />
          <div className="flex flex-wrap gap-x-6">
            <NutChu ten={chu.xong} bam={() => sang(null, `sua-${o}`)} />
            {i > 0 && <NutChu ten={chu.duaLen} bam={() => sang(String(i - 1), `muc.${i - 1}.de`, len)} />}
            <NutChu ten={t.boMuc} bam={() => sang(null, "them-muc", bo)} />
          </div>
        </div>
      )}
      <ul>
        {m.y.map((y, j) => (
          <MotDong
            key={j}
            {...{ nen, goc, mo, sang, y, i, j }}
            suaDong={(moi) => suaY((cu) => cu.map((x, k) => (k === j ? { ...x, ...moi } : x)))}
            len={() => suaY((cu) => doiCho(cu, j))}
            bo={() => suaY((cu) => cu.filter((_, k) => k !== j))}
          />
        ))}
      </ul>
      {saiO(`${o}.y`) && <Sai>{saiO(`${o}.y`)}</Sai>}
      <div className="border-t border-ke pt-1">
        <NutChu
          id={`them-${o}`}
          ten={t.themDong}
          cua={m.de}
          bam={() => sang(`${i}.y.${m.y.length}`, `${o}.y.${m.y.length}.chu`, () => suaY((cu) => [...cu, DONG_TRONG]))}
        />
      </div>
    </li>
  );
}

type PropsMotDong = PropsMuc & {
  y: DongForm;
  i: number;
  j: number;
  suaDong: (moi: Partial<DongForm>) => void;
  len: () => void;
  bo: () => void;
};

/** Một dòng trong mục: đọc thì có nút Chốt và Sửa, sửa thì mở hai ô. */
function MotDong({ nen, goc, mo, sang, y, i, j, suaDong, len, bo }: PropsMotDong) {
  const { nd, slug, saiO } = nen;
  const cho = `${i}.y.${j}`;
  const o = `muc.${cho}`;
  const nhan = coDeXuat(slug);
  const truoc = `${i}.y.${j - 1}`;
  if (mo === cho || saiO(`${o}.chu`) || saiO(`${o}.chuEn`))
    return (
      <li className="grid gap-4 border-t border-ke pt-3 pb-4">
        <HaiO
          {...{ nen, goc }}
          dau={o}
          truong="chu"
          cau={[y.chu, y.chuEn]}
          go={([x, xEn]) => suaDong({ chu: x, chuEn: xEn })}
        />
        {nhan && (
          <OTich
            id={`${o}.choDuyet`}
            ten={t.conLaDeXuat}
            bat={Boolean(y.choDuyet)}
            doi={(x) => suaDong({ choDuyet: x || undefined })}
          />
        )}
        <div className="flex flex-wrap gap-x-6">
          <NutChu ten={chu.xong} bam={() => sang(null, `sua-${o}`)} />
          {j > 0 && <NutChu ten={chu.duaLen} bam={() => sang(truoc, `muc.${truoc}.chu`, len)} />}
          <NutChu ten={t.boDong} bam={() => sang(null, `them-muc.${i}`, bo)} />
        </div>
      </li>
    );
  return (
    <li className="grid gap-1 border-t border-ke pt-3 pb-1">
      <p>
        {y.chu ? khachThay(y.chu, nd["dieu-khoan"], "vi") : t.chuaCoChu}{" "}
        {y.choDuyet && nhan && <Nhan dam>{t.nhanDeXuat}</Nhan>}
      </p>
      <div className="flex flex-wrap gap-x-6">
        {y.choDuyet && nhan && (
          <NutChu ten={t.chot} cua={y.chu} bam={() => sang(mo, `sua-${o}`, () => suaDong({ choDuyet: undefined }))} />
        )}
        <NutSua id={`sua-${o}`} cua={y.chu} bam={() => sang(cho, `${o}.chu`)} />
      </div>
    </li>
  );
}

const Sai = ({ children }: { children: ReactNode }) => (
  <p data-sai tabIndex={-1} className="font-semibold text-diem">
    {children}
  </p>
);

type Cap = ReadonlyMap<string, string>;
type MucGon = readonly { de: string; y: readonly { chu: string }[] }[];
/** Từng câu tiếng Anh đang trên web dịch từ câu Việt nào. Câu Việt đổi mà câu Anh chưa đổi thì nhắc. */
const cacCap = (vi: MucGon, en: MucGon): Cap =>
  new Map(
    vi.flatMap((m, i) => [
      [en[i]?.de ?? "", m.de] as const,
      ...m.y.map((y, j) => [en[i]?.y[j]?.chu ?? "", y.chu] as const),
    ]),
  );

type PropsHaiO = {
  nen: Nen<"trang">;
  goc: Cap;
  dau: string;
  truong: "de" | "chu";
  cau: [string, string];
  go: (moi: [string, string]) => void;
};

/** Một câu ở hai thứ tiếng. Câu có con số thì hiện thêm câu khách sẽ đọc. */
function HaiO({ nen: { nd, saiO, roi }, goc, dau, truong, cau, go }: PropsHaiO) {
  const { ten } = nhanO("trang", `muc.${truong}`);
  const khoan = nd["dieu-khoan"];
  const thay = (x: string, nn: "vi" | "en") => x.includes("{") && t.khachThay(khachThay(x, khoan, nn));
  const [vi, en] = cau;
  const cu = [...goc].find(([x]) => x !== "" && khachThay(en, khoan, "en") === khachThay(x, khoan, "en"))?.[1];
  const quen = cu !== undefined && khachThay(cu, khoan, "vi") !== khachThay(vi, khoan, "vi");
  const chung = (k: string) => ({
    id: `${dau}.${k}`,
    dong: truong === "chu" ? 2 : undefined,
    sai: saiO(`${dau}.${k}`),
    roi: () => roi(`${dau}.${k}`),
  });
  return (
    <>
      <O {...chung(truong)} ten={ten} chu={vi} goiY={thay(vi, "vi")} go={(x) => go([x, en])} />
      <O
        {...chung(`${truong}En`)}
        ten={chu.tiengAnhCua(ten)}
        lang="en"
        chu={en}
        goiY={quen ? <b className="text-chu">{chu.xemCauAnh}</b> : thay(en, "en")}
        go={(x) => go([vi, x])}
      />
    </>
  );
}

const NutSua = ({ id, cua, bam }: { id: string; cua: string; bam: () => void }) => (
  <NutChu id={id} ten={chu.suaCua} cua={cua} bam={bam} />
);

/** Bảng tên các con số và giá trị đang dùng. */
function ConSo({ nen: { nd } }: { nen: Pick<Nen<"trang">, "nd"> }) {
  return (
    <details className="gap-mo border-t border-ke">
      <summary>{t.conSoDe}</summary>
      <div className="grid gap-3">
        <p>
          {t.conSoTa}{" "}
          <LienKet href="/quan-tri/thong-tin-shop" className="font-semibold text-diem underline underline-offset-4">
            {chu.shop.de}
          </LienKet>
          .
        </p>
        <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-5 gap-y-1.5">
          {TEN_SO.map((ma) => (
            <div key={ma} className="contents">
              <dt className="text-chu">{`{${t.tenSo[ma]}}`}</dt>
              <dd>{khachThay(`{${t.tenSo[ma]}}`, nd["dieu-khoan"], "vi")}</dd>
            </div>
          ))}
        </dl>
      </div>
    </details>
  );
}
