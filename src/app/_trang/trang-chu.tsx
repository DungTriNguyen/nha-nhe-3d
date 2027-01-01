import type { MonDayDu } from "@/domain/mon";
import type { NgonNgu } from "@/domain/ngon-ngu";
import { TIN_MO } from "@/domain/tin-nhan";
import { bayGio, getKho } from "@/data";
import { CauNenTen, LuoiMon, NutXuongMon, OTen } from "@/features/chon-qua";
import { CauChon, DipGan } from "@/features/goi-y";
import { NutNhan } from "@/features/nhan-tin";
import { thuongHieu } from "@/shared/config/brand";
import { chuTheo, chuTrangTheo } from "@/shared/config/chu-theo";
import { JsonLd } from "@/shared/lib/json-ld";
import { danhSachLd, pageMetadata, shopLd, webLd } from "@/shared/lib/seo";
import { chungLenGoogle } from "@/shared/lib/seo-trang";
import { Anh } from "@/shared/ui/anh";
import { DauDoan } from "@/shared/ui/dau-doan";
import { LuoiBo } from "@/shared/ui/luoi-bo";
import { NhanAnh } from "@/shared/ui/nhan-anh";

export async function seo(nn: NgonNgu) {
  return pageMetadata({
    nn,
    duong: "/",
    tieuDe: `${thuongHieu.ten}, ${thuongHieu.nganhHang[nn]}`,
    nguyenTieuDe: true,
    moTa: chuTrangTheo(nn).trangChu.moTa,
    anhChiaSe: "trang-chu",
    lenGoogle: await chungLenGoogle(getKho(nn)),
  });
}

/** Ảnh đã tách nền của các món đứng ở phần mở đầu và ở dải đặt số lượng. */
const hinhCua = (mon: MonDayDu[], slug: string) => {
  const m = mon.find((x) => x.slug === slug)!;
  return m.hinh ?? m.anh[0]!;
};

export async function Trang({ nn }: { nn: NgonNgu }) {
  const kho = getKho(nn);
  const chu = chuTheo(nn);
  const t = chu.trangChu;
  const [mon, bo, dip, hoi] = await Promise.all([kho.dsMon(), kho.dsBo(), kho.dsDip(), kho.hoiDap()]);
  const [binh, hop, hoa] = ["binh-hoa-trai-tim", "hop-tim-hoa-hong", "hoa-tulip"].map((s) => hinhCua(mon, s));
  const [moc, the] = ["moc-khoa-ten", "the-ten"].map((s) => hinhCua(mon, s));
  const luc = bayGio();

  return (
    <>
      <JsonLd data={shopLd(nn)} />
      <JsonLd data={webLd(nn)} />
      <JsonLd data={danhSachLd("/mon", mon, nn)} />
      <section data-mau="sau" className="mo-dau">
        <div className="mo-chu">
          <h1>{t.tieuDe}</h1>
          <p>{t.ta}</p>
          <OTen />
          <NutXuongMon />
        </div>
        <div className="mo-canh">
          <span className="mo-to hoa-van" aria-hidden="true" />
          <Anh anh={hoa!} sizes="(min-width: 1024px) 12vw, 19vw" className="mo-hoa" />
          <Anh anh={binh!} sizes="(min-width: 1024px) 31vw, 52vw" uuTien className="mo-binh" />
          <Anh anh={hop!} sizes="(min-width: 1024px) 43vw, 68vw" className="mo-hop" />
          <NhanAnh loai={binh!.loai} chu={chu} />
        </div>
      </section>

      <section id="dip" className="bien doan">
        <DauDoan de={chu.lich.de} ta={chu.lich.ta} />
        <DipGan lucDung={luc} coTrang={dip.map((d) => d.slug)} />
      </section>

      <div className="dai-ten hoa-van" aria-hidden="true" />
      <section id="cau" className="cau bien">
        <CauChon lucDung={luc} />
      </section>

      <section id="mon" className="bien doan">
        <DauDoan de={t.mon} ta={<CauNenTen />} />
        <LuoiMon />
      </section>

      <section id="tang-ai" className="bien pb-[clamp(64px,8.4vw,128px)]">
        <DauDoan de={t.tangAi} ta={t.tangAiTa} />
        <LuoiBo ds={bo} nn={nn} />
      </section>

      <section className="dai-nhieu">
        <div className="bien py-14 lg:py-24">
          <h2>{t.nhieu}</h2>
          <p className="mt-4 mb-7 max-w-[42ch] text-[1.1rem]">{t.nhieuTa}</p>
          <NutNhan loi={TIN_MO[nn].nhieu} className="nut nut-nguoc max-sm:w-full">
            {t.nhieuNut}
          </NutNhan>
        </div>
        <div className="nhieu-canh">
          <Anh anh={moc!} sizes="(min-width: 1024px) 31vw, 66vw" trangTri className="nhieu-moc" />
          <Anh anh={the!} sizes="(min-width: 1024px) 32vw, 64vw" trangTri className="nhieu-the" />
          <NhanAnh loai={moc!.loai} chu={chu} />
        </div>
      </section>

      <section id="hoi-dap" className="grid gap-x-[5vw] gap-y-8 bien doan lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)]">
        <div>
          <h2>{t.hoiDap}</h2>
          <p className="mt-4 mb-5 max-w-[32ch] text-[1.1rem] text-phu">{t.hoiDapTa}</p>
          <NutNhan className="nut nut-vien">{t.hoiShop}</NutNhan>
        </div>
        <div>
          {hoi.map((h) => (
            <details key={h.hoi} className="gap-mo">
              <summary>{h.hoi}</summary>
              <p>{h.dap}</p>
            </details>
          ))}
        </div>
      </section>
    </>
  );
}
