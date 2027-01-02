import type { ReactNode } from "react";
import { MAU_O, type MauO } from "@/domain/mon";
import { chuQuanTri } from "@/shared/config/chu-quan-tri";

type Props = {
  id: string;
  ten: string;
  chu: string;
  go: (chu: string) => void;
  roi: () => void;
  /** Câu báo sai, thay chỗ câu gợi ý. */
  sai?: string | null;
  goiY?: ReactNode;
  ban?: "text" | "tel" | "email" | "url" | "numeric" | "decimal" | "date";
  donVi?: string;
  /** Số dòng, chỉ dùng cho chữ dài. */
  dong?: number;
  /** Nhiều số trong một ô, tên của từng số. Chữ của chúng nối bằng gạch. */
  phan?: readonly string[];
  lang?: string;
  /** Ô ngày: ngày muộn nhất chọn được. */
  denNgay?: string;
};

/** Một ô của biểu mẫu: tên, chỗ gõ, đơn vị, câu gợi ý hoặc câu báo sai. */
export function O({ id, ten, chu, go, roi, sai, goiY, ban = "text", donVi, dong, phan, lang, denNgay }: Props) {
  const chung = {
    onBlur: roi,
    "aria-invalid": sai ? true : undefined,
    "aria-describedby": sai || goiY ? `${id}-ta` : undefined,
    autoComplete: "off",
    lang,
  } as const;
  const ngay = ban === "date";
  const cac = chu.split("-");

  return (
    <div className="grid gap-2">
      {phan ? (
        <fieldset className="grid gap-2">
          <legend className="mb-2 font-semibold">{ten}</legend>
          <div className="flex flex-wrap items-end gap-3">
            {phan.map((p, i) => (
              <label key={p} className="grid gap-1 text-[.95rem] text-phu">
                {p}
                <input
                  {...chung}
                  id={i ? undefined : id}
                  inputMode={ban === "decimal" ? "decimal" : "numeric"}
                  className="o-nhap w-20 text-chu"
                  value={cac[i] ?? ""}
                  onChange={(e) =>
                    go(phan.map((_, j) => (i === j ? e.target.value.replace(/-/g, "") : (cac[j] ?? ""))).join("-"))
                  }
                />
              </label>
            ))}
            <span className="pb-2.5">{donVi}</span>
          </div>
        </fieldset>
      ) : (
        <>
          <label htmlFor={id} className="font-semibold">
            {ten}
          </label>
          {dong ? (
            <textarea
              {...chung}
              id={id}
              rows={dong}
              className="o-nhap field-sizing-content resize-y leading-normal"
              value={chu}
              onChange={(e) => go(e.target.value)}
            />
          ) : (
            <div className="flex items-center gap-3">
              <input
                {...chung}
                id={id}
                type={ngay ? "date" : "text"}
                max={denNgay}
                inputMode={ngay ? undefined : ban}
                autoCapitalize={ban === "text" ? undefined : "none"}
                spellCheck={false}
                className={`o-nhap ${donVi ? "w-28" : ngay ? "w-auto" : ""}`}
                value={chu}
                onChange={(e) => go(e.target.value)}
              />
              {donVi}
            </div>
          )}
        </>
      )}
      <Ta id={id} sai={sai}>
        {goiY}
      </Ta>
    </div>
  );
}

const Ta = ({ id, sai, children }: { id: string; sai?: string | null; children?: ReactNode }) =>
  (sai || children) && (
    <p id={`${id}-ta`} className={`text-[.95rem] ${sai ? "font-semibold text-diem" : "text-phu"}`}>
      {sai || children}
    </p>
  );

type PropsTich = Pick<Props, "id" | "ten" | "sai"> & { bat: boolean; doi: (bat: boolean) => void };

/** Ô bật tắt. */
export function OTich({ id, ten, bat, doi, sai }: PropsTich) {
  return (
    <div className="grid gap-1">
      <label className="flex min-h-11 items-start gap-3 py-2">
        <input
          id={id}
          type="checkbox"
          className="mt-0.5 size-6 flex-none accent-(--nhan)"
          checked={bat}
          aria-invalid={sai ? true : undefined}
          aria-describedby={sai ? `${id}-ta` : undefined}
          onChange={(e) => doi(e.target.checked)}
        />
        <span>{ten}</span>
      </label>
      <Ta id={id} sai={sai} />
    </div>
  );
}

type PropsChon<T extends string> = Pick<Props, "id" | "ten" | "sai" | "goiY"> & {
  chon: T;
  ds: readonly T[];
  tenCua: Record<T, string>;
  doi: (moi: T) => void;
};

export function OChon<T extends string>({ id, ten, chon, ds, tenCua, doi, sai, goiY }: PropsChon<T>) {
  return (
    <div className="grid gap-2">
      <label htmlFor={id} className="font-semibold">
        {ten}
      </label>
      <select
        id={id}
        className="o-nhap"
        value={chon}
        aria-invalid={sai ? true : undefined}
        aria-describedby={sai || goiY ? `${id}-ta` : undefined}
        onChange={(e) => doi(e.target.value as T)}
      >
        {ds.map((x) => (
          <option key={x} value={x}>
            {tenCua[x]}
          </option>
        ))}
      </select>
      <Ta id={id} sai={sai}>
        {goiY}
      </Ta>
    </div>
  );
}

type PropsNhieu = Pick<Props, "id" | "ten" | "sai" | "goiY"> & {
  chon: readonly string[];
  ds: readonly { ma: string; ten: string }[];
  doi: (moi: string[]) => void;
};

/** Chọn nhiều thứ cùng lúc. Bỏ rồi chọn lại thì về đúng thứ tự cũ, để không bị tính là đã sửa. goc: thứ tự đang lưu. */
export function ONhieu({ id, ten, sai, goiY, chon, ds, goc, doi }: PropsNhieu & { goc: readonly string[] }) {
  const thuTu = [...new Set([...goc, ...ds.map((x) => x.ma)])];
  return (
    <fieldset aria-describedby={sai || goiY ? `${id}-ta` : undefined}>
      <legend className="mb-1 font-semibold">{ten}</legend>
      <div className="grid grid-cols-[repeat(auto-fill,minmax(9.5rem,1fr))] gap-x-4">
        {ds.map((x, i) => (
          <label key={x.ma} className="flex min-h-11 items-center gap-3">
            <input
              id={i ? undefined : id}
              type="checkbox"
              className="size-6 flex-none accent-(--nhan)"
              checked={chon.includes(x.ma)}
              aria-invalid={sai && !i ? true : undefined}
              onChange={(e) => doi(thuTu.filter((y) => (y === x.ma ? e.target.checked : chon.includes(y))))}
            />
            <span>{x.ten}</span>
          </label>
        ))}
      </div>
      <Ta id={id} sai={sai}>
        {goiY}
      </Ta>
    </fieldset>
  );
}

/** Chọn màu nền trong các màu của bộ nhận diện. */
export function OMau({ ten, chon, doi }: { ten: string; chon: MauO; doi: (moi: MauO) => void }) {
  return (
    <fieldset>
      <legend className="mb-2 font-semibold">{ten}</legend>
      <div className="flex flex-wrap gap-x-4 gap-y-1">
        {MAU_O.map((m) => (
          <label key={m} className="inline-flex min-h-11 items-center gap-2">
            <input
              type="radio"
              name="mau-o"
              className="size-5 accent-(--nhan)"
              checked={chon === m}
              onChange={() => doi(m)}
            />
            <span data-g={m} className="size-6 rounded-full border border-ke-dam bg-(--n)" aria-hidden />
            {chuQuanTri.mon.tenMau[m]}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

/** Nút chỉ có chữ. cua: nói rõ nút này của thứ gì, cho máy đọc màn hình. */
export const NutChu = ({ id, ten, cua, bam }: { id?: string; ten: string; cua?: string; bam: () => void }) => (
  <button
    id={id}
    type="button"
    aria-label={cua && `${ten}, ${cua}`}
    className="min-h-11 font-semibold text-diem underline underline-offset-4"
    onClick={bam}
  >
    {ten}
  </button>
);
