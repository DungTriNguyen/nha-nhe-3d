import type { MonDayDu } from "@/domain/mon";
import type { NgonNgu } from "@/domain/ngon-ngu";
import { bayGio, getKho } from "@/data";
import { CauNenTen, LuoiMon, NutXuongBo, OTen } from "@/features/chon-qua";
import { CauChon, DipGan } from "@/features/goi-y";
import { NutNhan } from "@/features/nhan-tin";
import { thuongHieu } from "@/shared/config/brand";
import { chuTheo, chuTrangTheo } from "@/shared/config/chu-theo";
import { JsonLd } from "@/shared/lib/json-ld";
import { danhSachLd, pageMetadata, shopLd, webLd } from "@/shared/lib/seo";
import { chungLenGoogle } from "@/shared/lib/seo-trang";
import { Anh } from "@/shared/ui/anh";
import { DauDoan } from "@/shared/ui/dau-doan";
import { HoiDapMo } from "@/shared/ui/hoi-dap-mo";
import { LienKet } from "@/shared/ui/lien-ket";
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
  const [mon, bo, dip, hoi, lienHe] = await Promise.all([
    kho.dsMon(),
    kho.dsBo(),
    kho.dsDip(),
    kho.hoiDap(),
    kho.lienHe(),
  ]);
  const [chinh, phai, tren] = ["lot-ly-hoa-cuc", "hop-tim-xoay", "gia-de-kinh"].map((s) => hinhCua(mon, s));
  const [nhieu1, nhieu2] = ["chan-dung-anh", "lich-de-ban"].map((s) => hinhCua(mon, s));
  const luc = bayGio();

  return (
    <>
      <JsonLd data={shopLd(nn, lienHe)} />
      <JsonLd data={webLd(nn)} />
      <JsonLd data={danhSachLd("/qua", bo, nn)} />
      <section data-mau="sau" className="mo-dau">
        <div className="mo-chu">
          <h1>{t.tieuDe}</h1>
          <p>{t.ta}</p>
          <OTen />
          <NutXuongBo />
        </div>
        <div className="mo-canh">
          <span className="mo-to hoa-van" aria-hidden="true" />
          <Anh anh={tren!} sizes="(min-width: 1024px) 28vw, 47vw" className="mo-tren" />
          <Anh anh={chinh!} sizes="(min-width: 1024px) 32vw, 61vw" uuTien className="mo-chinh" />
          <Anh anh={phai!} sizes="(min-width: 1024px) 32vw, 56vw" className="mo-phai" />
          <NhanAnh loai={chinh!.loai} chu={chu} />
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

      <section id="tang-ai" className="bien doan">
        <DauDoan de={t.tangAi} ta={t.tangAiTa} />
        <LuoiBo ds={bo} nn={nn} />
      </section>

      <section id="mon" className="bien pb-[clamp(64px,8.4vw,128px)]">
        <DauDoan de={t.mon} ta={<CauNenTen />} />
        <LuoiMon />
      </section>

      <section className="dai-nhieu">
        <div className="bien py-14 lg:py-24">
          <h2>{t.nhieu}</h2>
          <p className="mt-4 mb-7 max-w-[42ch] text-[1.1rem]">{t.nhieuTa}</p>
          <LienKet href="/so-luong" className="nut nut-nguoc max-sm:w-full">
            {t.nhieuNut}
          </LienKet>
        </div>
        <div className="nhieu-canh">
          <Anh anh={nhieu1!} sizes="(min-width: 1024px) 29vw, 62vw" trangTri className="nhieu-mot" />
          <Anh anh={nhieu2!} sizes="(min-width: 1024px) 33vw, 60vw" trangTri className="nhieu-hai" />
          <NhanAnh loai={nhieu1!.loai} chu={chu} />
        </div>
      </section>

      <section id="hoi-dap" className="grid gap-x-[5vw] gap-y-8 bien doan lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)]">
        <div>
          <h2>{t.hoiDap}</h2>
          <p className="mt-4 mb-5 max-w-[32ch] text-[1.1rem] text-phu">{t.hoiDapTa}</p>
          <div className="flex flex-wrap gap-3">
            <LienKet href="/hoi-dap" className="nut nut-vien">
              {t.hoiHet}
            </LienKet>
            <NutNhan className="nut nut-vien">{t.hoiShop}</NutNhan>
          </div>
        </div>
        <HoiDapMo ds={hoi.filter((h) => h.trangChu)} nn={nn} />
      </section>
    </>
  );
}
