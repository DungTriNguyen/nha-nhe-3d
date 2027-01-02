import { chuQuanTri } from "@/shared/config/chu-quan-tri";
import { khoaO, tenCuaO, type ONhap } from "./o-nhap";

type Props = { o: ONhap; chu: string; sai: boolean; go: (chu: string) => void; roi: () => void };

/** Một ô của biểu mẫu: tên, chỗ gõ, đơn vị, câu gợi ý hoặc câu báo sai. */
export function O({ o, chu, sai, go, roi }: Props) {
  const khoa = khoaO(o);
  const goiY = chuQuanTri.o[khoa]?.goiY;
  const chung = {
    onBlur: roi,
    "aria-invalid": sai || undefined,
    "aria-describedby": sai || goiY ? `${khoa}-ta` : undefined,
    autoComplete: "off",
  } as const;
  const [tu = "", den = ""] = chu.split("-");

  return (
    <div className="grid gap-2">
      {o.loai === "khoang" ? (
        <fieldset className="grid gap-2">
          <legend className="mb-2 font-semibold">{tenCuaO(o)}</legend>
          <div className="flex items-center gap-3">
            <input
              {...chung}
              id={khoa}
              aria-label={`${tenCuaO(o)}, ${chuQuanTri.tu}`}
              inputMode="numeric"
              className="o-nhap w-20"
              value={tu}
              onChange={(e) => go(`${e.target.value.replace(/-/g, "")}-${den}`)}
            />
            {chuQuanTri.den}
            <input
              {...chung}
              aria-label={`${tenCuaO(o)}, ${chuQuanTri.den}`}
              inputMode="numeric"
              className="o-nhap w-20"
              value={den}
              onChange={(e) => go(`${tu}-${e.target.value.replace(/-/g, "")}`)}
            />
            {o.donVi}
          </div>
        </fieldset>
      ) : (
        <>
          <label htmlFor={khoa} className="font-semibold">
            {tenCuaO(o)}
          </label>
          {o.loai === "dai" ? (
            <textarea
              {...chung}
              id={khoa}
              rows={2}
              className="o-nhap resize-y leading-normal"
              value={chu}
              onChange={(e) => go(e.target.value)}
            />
          ) : (
            <div className="flex items-center gap-3">
              <input
                {...chung}
                id={khoa}
                inputMode={o.ban}
                autoCapitalize={o.ban === "text" ? undefined : "none"}
                spellCheck={false}
                className={`o-nhap ${o.donVi ? "w-20" : ""}`}
                value={chu}
                onChange={(e) => go(e.target.value)}
              />
              {o.donVi}
            </div>
          )}
        </>
      )}
      {(sai || goiY) && (
        <p id={`${khoa}-ta`} className={`text-[.95rem] ${sai ? "font-semibold text-diem" : "text-phu"}`}>
          {sai ? o.sai : goiY}
        </p>
      )}
    </div>
  );
}
