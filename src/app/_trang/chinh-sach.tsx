import type { NgonNgu } from "@/domain/ngon-ngu";
import { getKho } from "@/data";
import { banChay } from "@/data/noi-dung";
import { ngayCapNhat, type TrangThongTin } from "@/shared/config/trang-thong-tin";
import { seoTrang } from "@/shared/lib/seo-trang";
import { KemDuongDan } from "./khung-trang";
import { ThanChinhSach } from "./than-chinh-sach";

type TrangChinhSach = Extract<TrangThongTin, `chinh-sach/${string}`>;

export const seo = (trang: TrangChinhSach, nn: NgonNgu) => seoTrang(trang, getKho(nn), nn);

export async function Trang({ trang: ten, nn }: { trang: TrangChinhSach; nn: NgonNgu }) {
  const trang = await getKho(nn).trang(ten);
  return (
    <KemDuongDan trang={ten} nn={nn}>
      <ThanChinhSach nn={nn} ten={ten} trang={trang} ngay={ngayCapNhat(trang, banChay.sua)} />
    </KemDuongDan>
  );
}
