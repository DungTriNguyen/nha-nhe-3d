import { notFound } from "next/navigation";
import { dinhDangTien } from "@/domain/gia";
import { boLenGoogle } from "@/domain/len-google";
import { MAC_DINH, type NgonNgu } from "@/domain/ngon-ngu";
import { getKho } from "@/data";
import { DatMon, LuoiMon } from "@/features/chon-qua";
import { chuTheo } from "@/shared/config/chu-theo";
import { KHUNG_LON } from "@/shared/lib/co-anh";
import { JsonLd } from "@/shared/lib/json-ld";
import { boLd, duongDanLd, pageMetadata } from "@/shared/lib/seo";
import { DuongDan } from "@/shared/ui/duong-dan";
import { BaMon, LuoiBo } from "@/shared/ui/luoi-bo";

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
  const tatCa = await kho.dsBo();
  const chu = chuTheo(nn);
  const buoc = [
    { ten: chu.chung.trangChu, href: "/" },
    { ten: bo.ten, href: `/qua/${bo.slug}` },
  ];
  return (
    <>
      <JsonLd data={boLd(bo, nn)} />
      <JsonLd data={duongDanLd(buoc, nn)} />
      <div className="bien pt-1 lg:pt-3">
        <DuongDan nn={nn} buoc={buoc} className="mb-1 lg:mb-3" />
        <div className="grid grid-cols-1 gap-x-[clamp(28px,4.6vw,76px)] gap-y-6 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
          <div className="khung-xem tran-le self-start">
            <BaMon bo={bo} nn={nn} khung={KHUNG_LON} uuTien />
          </div>
          <div className="grid grid-cols-1 content-start gap-5">
            <div className="grid gap-2">
              <h1 className="text-[clamp(2.2rem,4vw,3.7rem)]">{bo.tieuDe}</h1>
              <p className="text-[1.5rem] font-bold tabular-nums">{chu.bo.caBo(dinhDangTien(bo.gia, nn))}</p>
              <p className="max-w-[52ch] text-[1.12rem]">{bo.cauTa}</p>
            </div>
            <div className="hop-dat">
              <DatMon bo={bo.slug} tenMau={nn === "vi" ? bo.tenMau : undefined} />
            </div>
            {bo.demo && <p className="text-[.95rem] text-phu">{chu.bo.chuaInThu}</p>}
            <div className="grid max-w-[62ch] gap-4">
              {bo.moTa.map((d) => (
                <p key={d}>{d}</p>
              ))}
            </div>
          </div>
        </div>
      </div>

      <section className="bien pt-16 lg:pt-24">
        <h2 className="mb-7">{chu.bo.trong}</h2>
        <LuoiMon chi={bo.mon.map((m) => m.slug)} />
      </section>

      <section className="bien py-16 lg:py-24">
        <h2 className="mb-7">{chu.bo.khac}</h2>
        <LuoiBo ds={tatCa.filter((b) => b.slug !== bo.slug)} nn={nn} />
      </section>
    </>
  );
}
