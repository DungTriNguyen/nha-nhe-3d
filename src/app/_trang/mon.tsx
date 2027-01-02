import { notFound } from "next/navigation";
import { monLenGoogle } from "@/domain/len-google";
import { MAC_DINH, type NgonNgu } from "@/domain/ngon-ngu";
import { getKho } from "@/data";
import { JsonLd } from "@/shared/lib/json-ld";
import { duongDanLd, pageMetadata } from "@/shared/lib/seo";
import { buocMon, ThanMon } from "./than-mon";

/** Địa chỉ giống nhau ở mọi ngôn ngữ. */
export const thamSo = async () => (await getKho(MAC_DINH).dsMon()).map(({ slug }) => ({ slug }));

export async function seo(nn: NgonNgu, slug: string) {
  const mon = await getKho(nn).mon(slug);
  if (!mon) return {};
  return pageMetadata({
    nn,
    duong: `/mon/${mon.slug}`,
    ...mon.seo,
    anhChiaSe: `mon-${mon.slug}`,
    lenGoogle: monLenGoogle(mon),
  });
}

export async function Trang({ nn, slug }: { nn: NgonNgu; slug: string }) {
  const mon = await getKho(nn).mon(slug);
  if (!mon) notFound();
  const dsBo = await getKho(nn).dsBo();
  return (
    <>
      <JsonLd data={duongDanLd(buocMon(nn, mon, dsBo), nn)} />
      <ThanMon nn={nn} mon={mon} dsBo={dsBo} />
    </>
  );
}
