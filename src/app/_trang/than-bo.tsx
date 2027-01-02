import { dinhDangTien } from "@/domain/gia";
import type { BoDayDu } from "@/domain/mon";
import type { NgonNgu } from "@/domain/ngon-ngu";
import { DatMon, LuoiMon } from "@/features/chon-qua";
import { chuTheo } from "@/shared/config/chu-theo";
import { KHUNG_LON } from "@/shared/lib/co-anh";
import { DuongDan } from "@/shared/ui/duong-dan";
import { BaMon, LuoiBo } from "@/shared/ui/luoi-bo";

type Props = { nn: NgonNgu; bo: BoDayDu; dsBo: BoDayDu[] };

export const buocBo = (nn: NgonNgu, bo: BoDayDu) => [
  { ten: chuTheo(nn).chung.trangChu, href: "/" },
  { ten: bo.ten, href: `/qua/${bo.slug}` },
];

/** Nội dung trang bộ quà. Trang quản trị cũng vẽ bằng phần này ở bản xem thử, nên không đọc dữ liệu ở đây. */
export function ThanBo({ nn, bo, dsBo }: Props) {
  const chu = chuTheo(nn);
  return (
    <>
      <div className="bien pt-1 lg:pt-3">
        <DuongDan nn={nn} buoc={buocBo(nn, bo)} className="mb-1 lg:mb-3" />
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
        <LuoiBo ds={dsBo.filter((b) => b.slug !== bo.slug)} nn={nn} />
      </section>
    </>
  );
}
