import { NHOM_HOI } from "@/domain/dieu-khoan";
import type { NgonNgu } from "@/domain/ngon-ngu";
import { getKho } from "@/data";
import { NutNhan } from "@/features/nhan-tin";
import { chuTheo, chuTrangTheo } from "@/shared/config/chu-theo";
import { buocTrang, seoTrang } from "@/shared/lib/seo-trang";
import { HoiDapMo } from "@/shared/ui/hoi-dap-mo";
import { KhungDoc, MucDoc } from "@/shared/ui/khung-doc";

export const seo = (nn: NgonNgu) => seoTrang("hoi-dap", getKho(nn), nn);

export async function Trang({ nn }: { nn: NgonNgu }) {
  const hoi = await getKho(nn).hoiDap();
  const t = chuTrangTheo(nn).hoiDap;
  return (
    <KhungDoc nn={nn} buoc={buocTrang("hoi-dap", nn)} tieuDe={t.tieuDe} moDau={t.moDau}>
      {NHOM_HOI.map((n) => (
        <MucDoc key={n} de={t.nhom[n]}>
          <HoiDapMo ds={hoi.filter((h) => h.nhom === n)} nn={nn} />
        </MucDoc>
      ))}
      <div className="mt-14">
        <NutNhan className="nut nut-son max-sm:w-full">{chuTheo(nn).trangChu.hoiShop}</NutNhan>
      </div>
    </KhungDoc>
  );
}
