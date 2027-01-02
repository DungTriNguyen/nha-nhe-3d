import { useRef, useState } from "react";
import { laAnhTai } from "@/domain/anh-tai";
import { CANH, MAU_O } from "@/domain/mon";
import { chuQuanTri } from "@/shared/config/chu-quan-tri";
import { AnhNho, type BangAnhNho } from "./anh-nho";
import { guiAnh, laLoi, type LoiGoi } from "./kho";
import { BaoLoi } from "./khung-man";
import { docAnh, docHinh, ghiAnh, ghiHinh, type AnhForm, type ChuForm, type HinhForm } from "./mon-form";
import { O, OChon } from "./o";
import { veLaiAnh } from "./ve-lai-anh";

const t = chuQuanTri.mon;
/** iPhone tự đổi ảnh HEIC sang JPEG khi ô chọn ảnh không nhận HEIC. */
const NHAN = "image/jpeg,image/png,image/webp";
/** Ảnh tải lên chỉ có hai loại này, không có ảnh mượn (ADR-009). */
const LOAI_TAI = ["that", "xem-thu"] as const;

type Props = {
  f: ChuForm;
  /** Câu báo sai của một ô, null là chưa cần báo. */
  saiO: (o: string) => string | null;
  /** Ghi một ô, tính từ chữ đang có trong ô đó. */
  go: (o: string, doi: (cu: string) => string) => void;
  roi: (o: string) => void;
  bang: BangAnhNho;
};

/** Nút chọn ảnh: vẽ lại, tải lên, rồi báo tên ảnh cho nơi gọi. */
function NutChonAnh({
  id,
  chu,
  tach,
  xong,
  sai,
}: {
  id: string;
  chu: string;
  /** Ảnh đã tách nền, chỉ nhận một tệp. */
  tach?: boolean;
  xong: (tep: string) => void;
  sai?: string | null;
}) {
  const o = useRef<HTMLInputElement>(null);
  const [tai, datTai] = useState<string | null>(null);
  const [loi, datLoi] = useState<LoiGoi | string | null>(null);

  const chon = async (ds: File[]) => {
    datLoi(null);
    for (const [i, tep] of ds.entries()) {
      datTai(t.dangTai(i + 1, ds.length));
      const anh = await veLaiAnh(tep, Boolean(tach));
      const kq = typeof anh === "string" ? anh : await guiAnh(anh.ten, anh.tep);
      if (typeof kq === "string") {
        datLoi(ds.length > 1 ? `${tep.name}: ${t.loiAnh[kq]}` : t.loiAnh[kq]);
        continue;
      }
      if (laLoi(kq)) {
        datLoi(kq);
        break;
      }
      if (typeof anh !== "string") xong(anh.ten);
    }
    datTai(null);
  };

  return (
    <div className="grid justify-items-start gap-2">
      <button
        id={id}
        type="button"
        className="nut nut-vien"
        disabled={tai !== null}
        data-sai={sai ? "" : undefined}
        aria-describedby={sai ? `${id}-ta` : undefined}
        onClick={() => o.current?.click()}
      >
        {chu}
      </button>
      <input
        ref={o}
        type="file"
        accept={NHAN}
        multiple={!tach}
        hidden
        data-o={id}
        onChange={(e) => {
          const ds = [...(e.target.files ?? [])];
          // Xóa để chọn lại đúng tệp vừa rồi vẫn được tính là một lần chọn.
          e.target.value = "";
          void chon(ds);
        }}
      />
      <p role="status" className="empty:hidden">
        {tai}
      </p>
      {sai && (
        <p id={`${id}-ta`} className="text-[.95rem] font-semibold text-diem">
          {sai}
        </p>
      )}
      {typeof loi === "string" ? (
        <p role="alert" className="font-semibold text-diem">
          {loi}
        </p>
      ) : (
        loi && <BaoLoi loi={loi} />
      )}
    </div>
  );
}

/** Lời tả hai thứ tiếng của một ảnh. */
function LoiTa({
  khoa,
  anh,
  doi,
  saiO,
  roi,
}: {
  khoa: string;
  anh: AnhForm;
  doi: (sua: Partial<AnhForm>) => void;
} & Pick<Props, "saiO" | "roi">) {
  return (["ta", "taEn"] as const).map((k) => {
    const id = `${khoa}.${k}`;
    return (
      <O
        key={k}
        id={id}
        ten={k === "ta" ? t.taAnh : chuQuanTri.tiengAnhCua(t.taAnh)}
        goiY={k === "ta" && !anh.ta ? t.taAnhTa : undefined}
        lang={k === "ta" ? undefined : "en"}
        dong={2}
        chu={anh[k]}
        sai={saiO(id)}
        go={(x) => doi({ [k]: x })}
        roi={() => roi(id)}
      />
    );
  });
}

const LoaiAnh = ({ id, anh, doi }: { id: string; anh: AnhForm; doi: (sua: Partial<AnhForm>) => void }) =>
  laAnhTai(anh.tep) ? (
    <OChon
      id={`${id}.loai`}
      ten={t.loai}
      chon={anh.loai}
      ds={LOAI_TAI}
      tenCua={t.loaiAnh}
      doi={(loai) => doi({ loai })}
    />
  ) : (
    <p className="text-phu">{t.loaiAnh[anh.loai]}</p>
  );

/** Các ảnh chụp của món, xếp theo thứ tự hiện trên web. */
export function DsAnh({ f, saiO, go, roi, bang }: Props) {
  const ds = docAnh(f);
  const sua = (lam: (cu: AnhForm[]) => AnhForm[]) => go("anh", (cu) => ghiAnh(lam(docAnh({ anh: cu }))));
  const doiMot = (tep: string, moi: Partial<AnhForm>) =>
    sua((cu) => cu.map((a) => (a.tep === tep ? { ...a, ...moi } : a)));
  const doiCho = (i: number, j: number) => sua((cu) => cu.map((a, k) => (k === i ? cu[j]! : k === j ? cu[i]! : a)));

  return (
    <div className="grid gap-4">
      {ds.length > 0 && (
        <ol className="grid gap-4">
          {ds.map((a, i) => (
            <li key={a.tep} className="the-o justify-items-stretch gap-4">
              <div className="flex items-center gap-4">
                <AnhNho bang={bang} tep={a.tep} className="size-24" />
                <div className="min-w-0 flex-1">
                  <h3 className="text-[1.2rem]">{t.anhSo(i + 1)}</h3>
                  {!laAnhTai(a.tep) && <LoaiAnh id={`anh.${i}`} anh={a} doi={() => {}} />}
                </div>
              </div>
              {laAnhTai(a.tep) && <LoaiAnh id={`anh.${i}`} anh={a} doi={(x) => doiMot(a.tep, x)} />}
              <LoiTa khoa={`anh.${i}`} anh={a} doi={(x) => doiMot(a.tep, x)} saiO={saiO} roi={roi} />
              <div className="flex flex-wrap gap-x-6">
                {i > 0 && <NutChu ten={t.lenTren} cua={t.anhSo(i + 1)} bam={() => doiCho(i, i - 1)} />}
                {i < ds.length - 1 && <NutChu ten={t.xuongDuoi} cua={t.anhSo(i + 1)} bam={() => doiCho(i, i + 1)} />}
                <NutChu
                  ten={t.boAnh}
                  cua={t.anhSo(i + 1)}
                  bam={() => {
                    sua((cu) => cu.filter((x) => x.tep !== a.tep));
                    document.getElementById("anh")?.focus();
                  }}
                />
              </div>
            </li>
          ))}
        </ol>
      )}
      <NutChonAnh
        id="anh"
        chu={t.themAnh}
        sai={saiO("anh")}
        xong={(tep) =>
          sua((cu) => (cu.some((a) => a.tep === tep) ? cu : [...cu, { tep, loai: "that", ta: "", taEn: "" }]))
        }
      />
    </div>
  );
}

const NutChu = ({ ten, cua, bam }: { ten: string; cua?: string; bam: () => void }) => (
  <button
    type="button"
    aria-label={cua && `${ten}, ${cua}`}
    className="min-h-11 font-semibold text-diem underline underline-offset-4"
    onClick={bam}
  >
    {ten}
  </button>
);

/** Ảnh tách nền đứng trên ô màu. Món chưa có thì web dùng ảnh chụp đầu tiên. */
export function AnhTachNen({ f, saiO, go, roi, bang }: Props) {
  const h = docHinh(f);
  const sua = (lam: (cu: HinhForm | null) => HinhForm | null) =>
    go("hinh", (cu) => ghiHinh(lam(docHinh({ hinh: cu }))));
  const doi = (moi: Partial<HinhForm>) => sua((cu) => cu && { ...cu, ...moi });

  return (
    <div className="the-o justify-items-stretch gap-4">
      <div className="grid gap-1">
        <h3 className="text-[1.2rem]">{t.hinhDe}</h3>
        <p className="text-phu">{t.hinhTa}</p>
      </div>
      {h && (
        <>
          <div className="flex items-center gap-4">
            <AnhNho bang={bang} tep={h.tep} mau={h.mau} className="size-32" />
            {!laAnhTai(h.tep) && <LoaiAnh id="hinh" anh={h} doi={doi} />}
          </div>
          {laAnhTai(h.tep) && <LoaiAnh id="hinh" anh={h} doi={doi} />}
          <fieldset>
            <legend className="mb-2 font-semibold">{t.mau}</legend>
            <div className="flex flex-wrap gap-x-4 gap-y-1">
              {MAU_O.map((m) => (
                <label key={m} className="inline-flex min-h-11 items-center gap-2">
                  <input
                    type="radio"
                    name="mau-o"
                    className="size-5 accent-(--nhan)"
                    checked={h.mau === m}
                    onChange={() => doi({ mau: m })}
                  />
                  <span data-g={m} className="size-6 rounded-full border border-ke-dam bg-(--n)" aria-hidden />
                  {t.tenMau[m]}
                </label>
              ))}
            </div>
          </fieldset>
          <OChon id="hinh.canh" ten={t.canh} chon={h.canh} ds={CANH} tenCua={t.tenCanh} doi={(canh) => doi({ canh })} />
          <LoiTa khoa="hinh" anh={h} doi={doi} saiO={saiO} roi={roi} />
        </>
      )}
      <div className="flex flex-wrap items-start gap-x-6 gap-y-2">
        <NutChonAnh
          id="hinh"
          chu={h ? t.thayHinh : t.themHinh}
          tach
          xong={(tep) =>
            sua((cu) =>
              cu?.tep === tep ? cu : { tep, loai: "that", ta: "", taEn: "", mau: cu?.mau ?? "mo", canh: "giua" },
            )
          }
        />
        {h && <NutChu ten={t.boHinh} bam={() => sua(() => null)} />}
      </div>
    </div>
  );
}
