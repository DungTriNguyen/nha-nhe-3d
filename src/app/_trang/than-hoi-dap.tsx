import type { NgonNgu } from "@/domain/ngon-ngu";
import { NHOM_HOI, type HoiDap, type NoiDungTrang } from "@/domain/trang";
import { NutNhan } from "@/features/nhan-tin";
import { chuTheo, chuTrangTheo } from "@/shared/config/chu-theo";
import { buocTrang } from "@/shared/lib/seo-trang";
import { HoiDapMo } from "@/shared/ui/hoi-dap-mo";
import { KhungDoc, MucDoc } from "@/shared/ui/khung-doc";

/** mo: câu mở sẵn, để bản xem thử hiện ngay câu vừa sửa. */
type Props = { nn: NgonNgu; trang: NoiDungTrang; hoi: HoiDap[]; mo?: string };

export function ThanHoiDap({ nn, trang, hoi, mo }: Props) {
  const t = chuTrangTheo(nn).hoiDap;
  return (
    <KhungDoc nn={nn} buoc={buocTrang("hoi-dap", nn)} tieuDe={trang.tieuDe} moDau={trang.moDau}>
      {NHOM_HOI.filter((n) => hoi.some((h) => h.nhom === n)).map((n) => (
        <MucDoc key={n} de={t.nhom[n]}>
          <HoiDapMo ds={hoi.filter((h) => h.nhom === n)} nn={nn} mo={mo} />
        </MucDoc>
      ))}
      <div className="mt-14">
        <NutNhan className="nut nut-son max-sm:w-full">{chuTheo(nn).trangChu.hoiShop}</NutNhan>
      </div>
    </KhungDoc>
  );
}
