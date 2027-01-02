import type { NgonNgu } from "@/domain/ngon-ngu";
import { getKho } from "@/data";
import { seoTrang } from "@/shared/lib/seo-trang";
import { KemDuongDan } from "./khung-trang";
import { ThanCachDat } from "./than-cach-dat";

export const seo = (nn: NgonNgu) => seoTrang("cach-dat", getKho(nn), nn);

export async function Trang({ nn }: { nn: NgonNgu }) {
  const kho = getKho(nn);
  const [trang, mon, bo, dip] = await Promise.all([kho.trang("cach-dat"), kho.dsMon(), kho.dsBo(), kho.dsDip()]);
  return (
    <KemDuongDan trang="cach-dat" nn={nn}>
      <ThanCachDat nn={nn} trang={trang} mon={mon} bo={bo} dip={dip} />
    </KemDuongDan>
  );
}
