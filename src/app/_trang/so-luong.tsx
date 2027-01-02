import type { NgonNgu } from "@/domain/ngon-ngu";
import { getKho } from "@/data";
import { seoTrang } from "@/shared/lib/seo-trang";
import { KemDuongDan } from "./khung-trang";
import { ThanSoLuong } from "./than-so-luong";

export const seo = (nn: NgonNgu) => seoTrang("so-luong", getKho(nn), nn);

export async function Trang({ nn }: { nn: NgonNgu }) {
  const kho = getKho(nn);
  const [trang, bo, dip] = await Promise.all([kho.trang("so-luong"), kho.dsBo(), kho.dsDip()]);
  return (
    <KemDuongDan trang="so-luong" nn={nn}>
      <ThanSoLuong nn={nn} trang={trang} bo={bo} dip={dip} />
    </KemDuongDan>
  );
}
