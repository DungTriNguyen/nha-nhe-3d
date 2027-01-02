import { notFound } from "next/navigation";
import { dipLenGoogle } from "@/domain/len-google";
import { MAC_DINH, type NgonNgu } from "@/domain/ngon-ngu";
import { bayGio, getKho } from "@/data";
import { JsonLd } from "@/shared/lib/json-ld";
import { danhSachLd, duongDanLd, pageMetadata } from "@/shared/lib/seo";
import { buocDip, ThanDip } from "./than-dip";

/** Địa chỉ giống nhau ở mọi ngôn ngữ. */
export const thamSo = async () => (await getKho(MAC_DINH).dsDip()).map(({ slug }) => ({ slug }));

export async function seo(nn: NgonNgu, slug: string) {
  const dip = await getKho(nn).dip(slug);
  if (!dip) return {};
  return pageMetadata({
    nn,
    duong: `/dip/${dip.slug}`,
    ...dip.seo,
    anhChiaSe: `dip-${dip.slug}`,
    lenGoogle: dipLenGoogle(dip.slug, dip.bo),
  });
}

export async function Trang({ nn, slug }: { nn: NgonNgu; slug: string }) {
  const dip = await getKho(nn).dip(slug);
  if (!dip) notFound();
  return (
    <>
      <JsonLd data={duongDanLd(buocDip(nn, dip), nn)} />
      <JsonLd data={danhSachLd("/qua", dip.bo, nn)} />
      <ThanDip nn={nn} dip={dip} luc={bayGio()} />
    </>
  );
}
