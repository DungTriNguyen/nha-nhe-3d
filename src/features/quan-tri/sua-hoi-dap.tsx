"use client";

import { NHOM_HOI, TEN_TRANG, type TenTrang } from "@/domain/trang";
import { chuQuanTri as chu } from "@/shared/config/chu-quan-tri";
import { chuTrangVi } from "@/shared/config/chu-trang";
import { DS_TRANG, tenTrang } from "@/shared/config/trang-thong-tin";
import { khachThay } from "./con-so";
import { MOI, songCua } from "./muc";
import { NutChu } from "./o";
import { Muc, SuaMuc, type Nen, type PropsSua } from "./sua-muc";

const t = chu["hoi-dap"];
const muc = chu.muc["hoi-dap"];

/** Sửa một câu hỏi đáp. */
export const SuaHoiDap = ({ kiem }: Pick<PropsSua, "kiem">) => (
  <SuaMuc loai="hoi-dap" kiem={kiem}>
    {(nen) => <CacO nen={nen} />}
  </SuaMuc>
);

const TEN_XEM = {
  "": t.khongXem,
  ...Object.fromEntries(DS_TRANG.map((x) => [x, tenTrang(x, "vi")])),
} as Record<"" | TenTrang, string>;

function CacO({ nen: { tt, nd, slug, f, haiTieng, chon, tich, boMuc } }: { nen: Nen<"hoi-dap"> }) {
  const thay = (k: "dap" | "en.dap", nn: "vi" | "en") =>
    f[k]?.includes("{") ? chu.trang.khachThay(khachThay(f[k], nd["dieu-khoan"], nn)) : null;
  // Câu chưa lên web thì nút xóa nằm ở thanh nút bên dưới.
  const daLen = slug !== MOI && songCua(tt.moi.noiDung, "hoi-dap", slug) !== null;
  return (
    <>
      <Muc id="hoi" ten={muc.hoi}>
        {haiTieng("hoi")}
        {haiTieng("dap", { dong: 4 }, (_, nn) => thay(nn === "vi" ? "dap" : "en.dap", nn))}
      </Muc>
      <Muc id="cho" ten={muc.cho}>
        {chon("nhom", NHOM_HOI, chuTrangVi.hoiDap.nhom)}
        {chon("xem", ["", ...TEN_TRANG.filter((x) => x !== "trang-chu" && x !== "hoi-dap")], TEN_XEM)}
        {tich("trangChu")}
        {daLen && (
          <div>
            <NutChu ten={t.xoa} bam={() => void boMuc()} />
            <p className="text-[.95rem] text-phu">{t.xoaTa}</p>
          </div>
        )}
      </Muc>
    </>
  );
}
