import { nhanTruoc } from "@/domain/lich";
import type { BoDayDu, DipDayDu, MonDayDu } from "@/domain/mon";
import type { NgonNgu } from "@/domain/ngon-ngu";
import type { HoiDap, NoiDungTrang } from "@/domain/trang";
import { monTrungBay } from "@/domain/trung-bay";
import { CauNenTen, LuoiMon, NutXuongBo, OTen } from "@/features/chon-qua";
import { CauChon, DipGan } from "@/features/goi-y";
import { NutNhan } from "@/features/nhan-tin";
import { chuTheo } from "@/shared/config/chu-theo";
import { Anh } from "@/shared/ui/anh";
import { DauDoan } from "@/shared/ui/dau-doan";
import { HoiDapMo } from "@/shared/ui/hoi-dap-mo";
import { LienKet } from "@/shared/ui/lien-ket";
import { LuoiBo } from "@/shared/ui/luoi-bo";
import { NhanAnh } from "@/shared/ui/nhan-anh";

type Props = {
  nn: NgonNgu;
  trang: NoiDungTrang;
  mon: MonDayDu[];
  bo: BoDayDu[];
  dip: DipDayDu[];
  hoi: HoiDap[];
  luc: number;
};

export function ThanTrangChu({ nn, trang, mon, bo, dip, hoi, luc }: Props) {
  const chu = chuTheo(nn);
  const t = chu.trangChu;
  const [chinh, phai, tren, nhieu1, nhieu2] = monTrungBay(mon).map((m) => m.hinh ?? m.anh[0]!);
  const truoc = nhanTruoc(dip);

  return (
    <>
      <section data-mau="sau" className="mo-dau">
        <div className="mo-chu">
          <h1>{trang.tieuDe}</h1>
          <p>{trang.moDau}</p>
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
        <DipGan lucDung={luc} truoc={truoc} coTrang={dip.map((d) => d.slug)} />
      </section>

      <div className="dai-ten hoa-van" aria-hidden="true" />
      <section id="cau" className="cau bien">
        <CauChon lucDung={luc} truoc={truoc} />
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
