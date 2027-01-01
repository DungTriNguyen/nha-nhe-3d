import { notFound } from "next/navigation";
import { dipLenGoogle } from "@/domain/len-google";
import { MAC_DINH, type NgonNgu } from "@/domain/ngon-ngu";
import { bayGio, getKho } from "@/data";
import { LichDip, ToLichDip } from "@/features/dip";
import { ToSinhNhat } from "@/features/goi-y";
import { chuTheo } from "@/shared/config/chu-theo";
import { JsonLd } from "@/shared/lib/json-ld";
import { danhSachLd, duongDanLd, pageMetadata } from "@/shared/lib/seo";
import { DuongDan } from "@/shared/ui/duong-dan";
import { LienKet } from "@/shared/ui/lien-ket";
import { LuoiBo } from "@/shared/ui/luoi-bo";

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
  const chu = chuTheo(nn);
  // Chỉ gửi phần ngày xuống trình duyệt, không gửi cả bộ quà.
  const { ngayLe, moTu, hanDat } = dip;
  const lich = { slug: dip.slug, ngayLe, moTu, hanDat };
  const buoc = [
    { ten: chu.chung.trangChu, href: "/" },
    { ten: dip.ten, href: `/dip/${dip.slug}` },
  ];
  return (
    <>
      <JsonLd data={duongDanLd(buoc, nn)} />
      <JsonLd data={danhSachLd("/qua", dip.bo, nn)} />
      <header data-mau="sau" className="bg-nen bien pb-12 text-chu lg:pb-16">
        <DuongDan nn={nn} buoc={buoc} />
        <div className="mt-3 grid items-center gap-x-[6vw] gap-y-9 lg:mt-4 lg:grid-cols-[minmax(0,8fr)_minmax(0,3fr)]">
          <div>
            <h1 className="max-w-[16ch]">{dip.tieuDe}</h1>
            <p className="mt-5 max-w-[56ch] text-[1.14rem]">{dip.moDau[0]}</p>
            <p className="mt-5 font-d text-[1.5rem] leading-snug font-extrabold">
              <LichDip lich={lich} cauTa={dip.cauTa} />
            </p>
          </div>
          {ngayLe && (
            <div className="w-[min(100%,300px)] rotate-2 pb-3 max-lg:mx-auto lg:w-full">
              <ToLichDip lich={lich} lucDung={bayGio()} />
            </div>
          )}
          {dip.slug === "sinh-nhat" && (
            <div className="w-[min(100%,300px)] max-lg:mx-auto lg:w-full">
              <ToSinhNhat lucDung={bayGio()} />
            </div>
          )}
        </div>
      </header>
      <div className="dai-ten hoa-van" aria-hidden="true" />

      <section className="bien pt-12 lg:pt-16">
        <h2 className="mb-7">{chu.dip.bo}</h2>
        <LuoiBo ds={dip.bo} nn={nn} />
      </section>

      <section className="grid gap-x-[5vw] gap-y-8 bien py-16 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:py-24">
        <h2>{chu.dip.goiY}</h2>
        <div className="grid max-w-[68ch] gap-7">
          {dip.goiY.map((g) => (
            <div key={g.de}>
              <h3>{g.de}</h3>
              <p className="mt-1.5 text-phu">{g.ta}</p>
            </div>
          ))}
          {dip.moDau.slice(1).map((d) => (
            <p key={d}>{d}</p>
          ))}
          <LienKet href="/so-luong" className="nut nut-son justify-self-start max-sm:w-full">
            {chu.trangChu.nhieuNut}
          </LienKet>
        </div>
      </section>
    </>
  );
}
