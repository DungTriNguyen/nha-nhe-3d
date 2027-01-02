import type { NgonNgu } from "@/domain/ngon-ngu";
import { getKho } from "@/data";
import { seoTrang } from "@/shared/lib/seo-trang";
import { KemDuongDan } from "./khung-trang";
import { ThanNguonMau } from "./than-nguon-mau";

export const seo = (nn: NgonNgu) => seoTrang("nguon-mau", getKho(nn), nn);

export async function Trang({ nn }: { nn: NgonNgu }) {
  const kho = getKho(nn);
  const [trang, mon] = await Promise.all([kho.trang("nguon-mau"), kho.dsMon()]);
  return (
    <KemDuongDan trang="nguon-mau" nn={nn}>
      <ThanNguonMau nn={nn} trang={trang} mon={mon} />
    </KemDuongDan>
  );
}
