import type { NgonNgu } from "@/domain/ngon-ngu";
import { getKho } from "@/data";
import { seoTrang } from "@/shared/lib/seo-trang";
import { KemDuongDan } from "./khung-trang";
import { ThanHoiDap } from "./than-hoi-dap";

export const seo = (nn: NgonNgu) => seoTrang("hoi-dap", getKho(nn), nn);

export async function Trang({ nn }: { nn: NgonNgu }) {
  const kho = getKho(nn);
  const [trang, hoi] = await Promise.all([kho.trang("hoi-dap"), kho.hoiDap()]);
  return (
    <KemDuongDan trang="hoi-dap" nn={nn}>
      <ThanHoiDap nn={nn} trang={trang} hoi={hoi} />
    </KemDuongDan>
  );
}
