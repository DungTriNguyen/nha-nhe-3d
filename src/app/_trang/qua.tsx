import { notFound } from "next/navigation";
import { boLenGoogle } from "@/domain/len-google";
import { MAC_DINH, type NgonNgu } from "@/domain/ngon-ngu";
import { getKho } from "@/data";
import { JsonLd } from "@/shared/lib/json-ld";
import { boLd, duongDanLd, pageMetadata } from "@/shared/lib/seo";
import { buocBo, ThanBo } from "./than-bo";

/** Địa chỉ giống nhau ở mọi ngôn ngữ. */
export const thamSo = async () => (await getKho(MAC_DINH).dsBo()).map(({ slug }) => ({ slug }));

export async function seo(nn: NgonNgu, slug: string) {
  const bo = await getKho(nn).bo(slug);
  if (!bo) return {};
  return pageMetadata({
    nn,
    duong: `/qua/${bo.slug}`,
    ...bo.seo,
    anhChiaSe: `qua-${bo.slug}`,
    lenGoogle: boLenGoogle(bo),
  });
}

export async function Trang({ nn, slug }: { nn: NgonNgu; slug: string }) {
  const kho = getKho(nn);
  const bo = await kho.bo(slug);
  if (!bo) notFound();
  return (
    <>
      <JsonLd data={boLd(bo, nn)} />
      <JsonLd data={duongDanLd(buocBo(nn, bo), nn)} />
      <ThanBo nn={nn} bo={bo} dsBo={await kho.dsBo()} />
    </>
  );
}
