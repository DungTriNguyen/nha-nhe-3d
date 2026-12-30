import { notFound } from "next/navigation";
import { dinhDangTien, hienSoNgay } from "@/domain/gia";
import { monLenGoogle } from "@/domain/len-google";
import { MAC_DINH, type NgonNgu } from "@/domain/ngon-ngu";
import { getKho } from "@/data";
import { DatMon, LuoiMon } from "@/features/chon-qua";
import { chuTheo } from "@/shared/config/chu-theo";
import { JsonLd } from "@/shared/lib/json-ld";
import { duongDanLd, monLd, pageMetadata } from "@/shared/lib/seo";
import { DuongDan } from "@/shared/ui/duong-dan";
import { GhiCong } from "@/shared/ui/ghi-cong";
import { KhungXem } from "@/shared/ui/khung-xem";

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

/** Bốn món gợi ý: món cùng bộ quà đứng trước, rồi tới các món còn lại. */
async function monGoiY(nn: NgonNgu, slug: string): Promise<string[]> {
  const kho = getKho(nn);
  const [mon, bo] = await Promise.all([kho.dsMon(), kho.dsBo()]);
  const cungBo = bo.filter((b) => b.mon.some((m) => m.slug === slug)).flatMap((b) => b.mon);
  return [...new Set([...cungBo, ...mon].map((m) => m.slug))].filter((s) => s !== slug).slice(0, 4);
}

export async function Trang({ nn, slug }: { nn: NgonNgu; slug: string }) {
  const mon = await getKho(nn).mon(slug);
  if (!mon) notFound();
  const goiY = await monGoiY(nn, slug);
  const chu = chuTheo(nn);
  const t = chu.mon;
  const buoc = [
    { ten: chu.chung.trangChu, href: "/" },
    { ten: mon.ten, href: `/mon/${mon.slug}` },
  ];
  const so = (x: number) => (nn === "en" ? String(x / 10) : String(x / 10).replace(".", ","));
  const dong: [string, string, string?][] = [
    [t.kichThuoc, `${mon.kichThuocMm.map(so).join(" × ")} cm`, mon.soDoTam ? t.soTam : undefined],
    ...(mon.khac ? [[t.chuToiDa, mon.khac.nhan, t.kyTu(mon.khac.toiDa)] as [string, string, string]] : []),
    [t.nhua, mon.nhua],
    [t.lamTrong, hienSoNgay(mon.soNgay, nn)],
    [t.maMon, mon.ma],
  ];
  return (
    <>
      <JsonLd data={monLd(mon, nn)} />
      <JsonLd data={duongDanLd(buoc, nn)} />
      <div className="bien pt-1 lg:pt-3">
        <DuongDan nn={nn} buoc={buoc} className="mb-1 lg:mb-3" />
        <div className="grid grid-cols-1 gap-x-[clamp(28px,4.6vw,76px)] gap-y-6 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
          <KhungXem mon={{ ten: mon.ten, anh: mon.anh, hinh: mon.hinh }} />
          <div className="grid grid-cols-1 content-start gap-5">
            <div className="grid gap-2">
              <h1 className="text-[clamp(2.2rem,4vw,3.7rem)]">{mon.ten}</h1>
              <p className="text-[1.5rem] font-bold tabular-nums">{dinhDangTien(mon.gia, nn)}</p>
              <p className="max-w-[52ch] text-[1.12rem]">{mon.cauTa}</p>
            </div>
            <div className="hop-dat">
              <DatMon slug={[mon.slug]} />
            </div>
            {mon.anh.some((a) => a.loai === "tac-gia") && <p className="text-[.95rem] text-phu">{t.tenTrongAnh}</p>}
            <div className="mt-4 grid max-w-[62ch] gap-4">
              <p className="font-d text-[clamp(1.45rem,2vw,1.8rem)] leading-snug font-extrabold">{mon.viSao}</p>
              {mon.moTa.map((d) => (
                <p key={d}>{d}</p>
              ))}
            </div>
            <div className="mt-4">
              <h2 className="mb-2 text-[1.6rem]">{t.chiTiet}</h2>
              <dl className="so-lieu">
                {dong.map(([k, v, them]) => (
                  <div key={k}>
                    <dt>{k}</dt>
                    <dd>
                      {v}
                      {them && <span className="block text-phu">{them}</span>}
                    </dd>
                  </div>
                ))}
              </dl>
              <h3 className="mt-8 mb-3 text-[1.3rem]">{t.luuY}</h3>
              <ul className="y-doc">
                {mon.luuY.map((l) => (
                  <li key={l}>{l}</li>
                ))}
              </ul>
              {mon.thietKe && <GhiCong nn={nn} mau={mon.thietKe} className="mt-6 text-[.95rem] text-phu" />}
            </div>
          </div>
        </div>
      </div>

      <section className="bien py-16 lg:py-24">
        <h2 className="mb-7">{t.khac}</h2>
        <LuoiMon chi={goiY} />
      </section>
    </>
  );
}
