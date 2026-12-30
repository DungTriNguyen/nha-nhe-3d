import type { BoDayDu, DipDayDu, MonDayDu } from "@/domain/mon";
import type { NgonNgu } from "@/domain/ngon-ngu";
import { TenLon } from "@/features/chon-qua";
import { NutNhan } from "@/features/nhan-tin";
import { chuTheo } from "@/shared/config/chu-theo";
import { lienHe } from "@/shared/config/lien-he";
import { chuTrangTin, DS_TRANG } from "@/shared/config/trang-thong-tin";
import { choLenGoogle } from "@/shared/lib/seo";
import { Logo } from "@/shared/ui/logo";
import { LienKet } from "@/shared/ui/lien-ket";
import { NutGiaoDien } from "./nut-giao-dien";
import { NutNgonNgu } from "./nut-ngon-ngu";
import { SoMau } from "./so-mau";

const LK = "inline-flex min-h-11 items-center py-1.5 leading-snug hover:underline lg:min-h-10";
const DE = "mb-2 font-b text-[1.05rem] font-bold tracking-normal";
const CAI = "inline-flex min-h-11 items-center underline underline-offset-4";

type Muc = { ten: string; href: string };
type Props = { nn: NgonNgu; mon: MonDayDu[]; bo: BoDayDu[]; dip: DipDayDu[]; rongTen: number };

function Cot({ de, ds }: { de: string; ds: Muc[] }) {
  return (
    <div>
      <h2 className={DE}>{de}</h2>
      <ul>
        {ds.map((m) => (
          <li key={m.href}>
            <LienKet href={m.href} className={LK}>
              {m.ten}
            </LienKet>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Dải tên người nhận, ba cột link, rồi dòng chữ lớn "Mẹ Nhận Nhé". rongTen: bề rộng tên mẫu, để vẽ sẵn. */
export function ChanTrang({ nn, mon, bo, dip, rongTen }: Props) {
  const chu = chuTheo(nn);
  const toi = (duong: string, ds: { slug: string; ten: string }[]) =>
    ds.map((x) => ({ ten: x.ten, href: `${duong}/${x.slug}` }));
  return (
    <>
      <div className="dai-ten hoa-van" aria-hidden="true" />
      <footer data-mau="sau" className="bg-nen bien pt-14 pb-28 text-chu lg:pt-20 lg:pb-8">
        <div className="grid grid-cols-2 gap-x-6 gap-y-9 lg:grid-cols-[1.5fr_1fr_1fr_1fr]">
          <p className="col-span-2 max-w-[34ch] text-[1.1rem] lg:col-span-1">{chu.chan.gioiThieu}</p>
          <Cot
            de={chu.chan.qua}
            ds={[{ ten: chu.chan.tatCa, href: "/#mon" }, ...toi("/qua", bo), ...toi("/dip", dip)]}
          />
          <Cot
            de={chu.chan.shop}
            ds={[
              { ten: chu.chung.dau.hoiDap, href: "/#hoi-dap" },
              ...DS_TRANG.map((t) => ({ ten: chuTrangTin(t, nn).ten, href: `/${t}` })),
            ]}
          />
          <div>
            <h2 className={DE}>{chu.chan.nhan}</h2>
            <ul>
              {Object.values(lienHe).map((k) => (
                <li key={k.ten}>
                  <NutNhan className={LK}>{k.ten}</NutNhan>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div className="ten-lon">
          <TenLon rongMau={rongTen} />
          <Logo className="ten-lon-logo" />
        </div>
        <div className="flex flex-wrap items-center gap-x-8 gap-y-1 text-[.95rem]">
          {mon.some((m) => m.demo) && (
            <p className="mr-auto max-w-[62ch] py-2 text-phu max-lg:w-full">{chu.chung.banXemThu}</p>
          )}
          <NutNgonNgu className={CAI} />
          <NutGiaoDien className={CAI} />
          {!choLenGoogle && <SoMau />}
        </div>
      </footer>
    </>
  );
}
