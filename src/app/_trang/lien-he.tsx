import type { NgonNgu } from "@/domain/ngon-ngu";
import { getKho } from "@/data";
import { banChay } from "@/data/noi-dung";
import { ngayCapNhat } from "@/shared/config/trang-thong-tin";
import { seoTrang } from "@/shared/lib/seo-trang";
import { KemDuongDan } from "./khung-trang";
import { ThanLienHe } from "./than-lien-he";

export const seo = (nn: NgonNgu) => seoTrang("lien-he", getKho(nn), nn);

export async function Trang({ nn }: { nn: NgonNgu }) {
  const kho = getKho(nn);
  const [trang, nguoiBan, lienHe] = await Promise.all([kho.trang("lien-he"), kho.nguoiBan(), kho.lienHe()]);
  return (
    <KemDuongDan trang="lien-he" nn={nn}>
      <ThanLienHe nn={nn} trang={trang} ngay={ngayCapNhat(trang, banChay.sua)} nguoiBan={nguoiBan} lienHe={lienHe} />
    </KemDuongDan>
  );
}
