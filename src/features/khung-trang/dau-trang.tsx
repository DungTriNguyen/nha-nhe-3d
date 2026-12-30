import type { BoDayDu, DipDayDu } from "@/domain/mon";
import type { NgonNgu } from "@/domain/ngon-ngu";
import { NutQua } from "@/features/chon-qua";
import { NutNhan } from "@/features/nhan-tin";
import { thuongHieu } from "@/shared/config/brand";
import { chuTheo } from "@/shared/config/chu-theo";
import { chuTrangTin, DS_TRANG } from "@/shared/config/trang-thong-tin";
import { Logo } from "@/shared/ui/logo";
import { LienKet } from "@/shared/ui/lien-ket";
import { ThucDon } from "./thuc-don";

/** Ba cột: thực đơn, logo, hộp quà đang chọn. Hai cột bên rộng bằng nhau nên logo luôn nằm đúng giữa trang. */
export function DauTrang({ nn, bo, dip }: { nn: NgonNgu; bo: BoDayDu[]; dip: DipDayDu[] }) {
  const chu = chuTheo(nn);
  const { dau } = chu.chung;
  const ngang = [
    { ten: dau.mon, href: "/#mon" },
    { ten: dau.tangAi, href: "/#tang-ai" },
    { ten: dau.dip, href: "/#dip" },
    { ten: dau.hoiDap, href: "/#hoi-dap" },
  ];
  const doc = [
    ngang[0]!,
    ...bo.map((b) => ({ ten: b.ten, href: `/qua/${b.slug}` })),
    ...dip.map((d) => ({ ten: d.ten, href: `/dip/${d.slug}` })),
    ngang[3]!,
  ];
  const trang = DS_TRANG.map((t) => ({ ten: chuTrangTin(t, nn).ten, href: `/${t}` }));
  return (
    <header
      data-mau="sau"
      className="sticky top-0 z-30 grid h-(--cao-dau) grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-3 bg-nen bien text-chu"
    >
      <div className="flex">
        <ThucDon muc={doc} trang={trang} />
        <nav
          aria-label={chu.chung.dieuHuong}
          className="hidden gap-[clamp(12px,3.6vw-25px,30px)] text-[.95rem] lg:flex xl:text-base"
        >
          {ngang.map((m) => (
            <LienKet
              key={m.href}
              href={m.href}
              className="border-b-[2.5px] border-transparent py-2.5 font-semibold whitespace-nowrap hover:border-current"
            >
              {m.ten}
            </LienKet>
          ))}
        </nav>
      </div>
      <LienKet
        href="/"
        aria-label={`${thuongHieu.ten}, ${chu.chung.trangChu.toLowerCase()}`}
        className="inline-flex min-h-11 items-center"
      >
        <Logo className="h-10 w-auto lg:h-12" />
      </LienKet>
      <div className="flex items-center justify-end gap-2">
        <NutQua className="max-lg:-mr-2.5" />
        <NutNhan className="nut nut-dam min-h-11 px-5 py-2 max-lg:hidden">{chu.chung.nhanShop}</NutNhan>
      </div>
    </header>
  );
}
