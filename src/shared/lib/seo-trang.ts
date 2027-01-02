import { trangChungLenGoogle } from "@/domain/len-google";
import type { NgonNgu } from "@/domain/ngon-ngu";
import type { NoiDungTrang, TenTrang } from "@/domain/trang";
import { chuTheo } from "@/shared/config/chu-theo";
import { anhTrang, tenTrang, type TrangThongTin } from "@/shared/config/trang-thong-tin";
import { pageMetadata } from "./seo";

type Kho = {
  dsMon(): Promise<{ demo: boolean }[]>;
  conThieu(): Promise<unknown[]>;
  trang(ten: TenTrang): Promise<NoiDungTrang>;
};

/** Thẻ robots của trang và sitemap cùng hỏi hàm này. */
export async function chungLenGoogle(kho: Kho): Promise<boolean> {
  return trangChungLenGoogle(await kho.dsMon(), await kho.conThieu());
}

/** SEO của các trang thông tin. */
export async function seoTrang(trang: TrangThongTin, kho: Kho, nn: NgonNgu) {
  return pageMetadata({
    nn,
    duong: `/${trang}`,
    ...(await kho.trang(trang)).seo,
    anhChiaSe: anhTrang(trang),
    lenGoogle: await chungLenGoogle(kho),
  });
}

export const buocTrang = (trang: TrangThongTin, nn: NgonNgu) => [
  { ten: chuTheo(nn).chung.trangChu, href: "/" },
  { ten: tenTrang(trang, nn), href: `/${trang}` },
];
