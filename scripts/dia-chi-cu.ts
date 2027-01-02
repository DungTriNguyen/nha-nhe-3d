import { readFileSync } from "node:fs";
import { duongTheo, NGON_NGU } from "../src/domain/ngon-ngu";

type CoSlug = { slug: string; slugCu?: string[]; boCu?: string };
type Chuyen = { source: string; destination: string; permanent: boolean };

/**
 * Địa chỉ cũ ghi ở slugCu chuyển hẳn sang địa chỉ mới. Món thôi bán thì chuyển tạm về bộ từng có nó, vì có thể bán
 * lại (ADR-010). Cả hai ngôn ngữ đều có.
 */
export function diaChiCu(goc = "src/content"): Chuyen[] {
  const doc = (tep: string) => JSON.parse(readFileSync(`${goc}/${tep}`, "utf8")) as CoSlug[];
  const cua = (ds: CoSlug[], duong: string) =>
    ds.flatMap((x) =>
      [...(x.boCu ? [x.slug] : []), ...(x.slugCu ?? [])].map((cu) => ({
        source: `${duong}/${cu}`,
        destination: x.boCu ? `/qua/${x.boCu}` : `${duong}/${x.slug}`,
        permanent: !x.boCu,
      })),
    );
  return [...cua(doc("mon.json"), "/mon"), ...cua(doc("bo.json"), "/qua"), ...cua(doc("dip.json"), "/dip")].flatMap(
    (x) =>
      NGON_NGU.map((nn) => ({
        ...x,
        source: duongTheo(nn, x.source),
        destination: duongTheo(nn, x.destination),
      })),
  );
}
