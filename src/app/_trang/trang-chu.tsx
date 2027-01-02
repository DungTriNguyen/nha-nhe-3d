import type { NgonNgu } from "@/domain/ngon-ngu";
import { bayGio, getKho } from "@/data";
import { thuongHieu } from "@/shared/config/brand";
import { JsonLd } from "@/shared/lib/json-ld";
import { danhSachLd, pageMetadata, shopLd, webLd } from "@/shared/lib/seo";
import { chungLenGoogle } from "@/shared/lib/seo-trang";
import { ThanTrangChu } from "./than-trang-chu";

export async function seo(nn: NgonNgu) {
  const kho = getKho(nn);
  const { tieuDe, moTa } = (await kho.trang("trang-chu")).seo;
  return pageMetadata({
    nn,
    duong: "/",
    tieuDe: `${thuongHieu.ten}, ${tieuDe}`,
    nguyenTieuDe: true,
    moTa,
    anhChiaSe: "trang-chu",
    lenGoogle: await chungLenGoogle(kho),
  });
}

export async function Trang({ nn }: { nn: NgonNgu }) {
  const kho = getKho(nn);
  const [trang, mon, bo, dip, hoi, lienHe] = await Promise.all([
    kho.trang("trang-chu"),
    kho.dsMon(),
    kho.dsBo(),
    kho.dsDip(),
    kho.hoiDap(),
    kho.lienHe(),
  ]);
  return (
    <>
      <JsonLd data={shopLd(nn, lienHe)} />
      <JsonLd data={webLd(nn)} />
      <JsonLd data={danhSachLd("/qua", bo, nn)} />
      <ThanTrangChu nn={nn} trang={trang} mon={mon} bo={bo} dip={dip} hoi={hoi} luc={bayGio()} />
    </>
  );
}
