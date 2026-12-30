"use client";

import { useRef } from "react";
import { useChu } from "@/shared/lib/ngon-ngu";
import { BieuTuong } from "@/shared/ui/bieu-tuong";
import { Logo } from "@/shared/ui/logo";
import { LienKet } from "@/shared/ui/lien-ket";
import { NutGiaoDien } from "./nut-giao-dien";
import { NutNgonNgu } from "./nut-ngon-ngu";

export type Muc = { ten: string; href: string };

/** Thực đơn toàn màn hình trên điện thoại. Chọn xong thì tự đóng. */
export function ThucDon({ muc, trang }: { muc: Muc[]; trang: Muc[] }) {
  const chu = useChu();
  const hop = useRef<HTMLDialogElement>(null);
  const dong = () => hop.current?.close();
  return (
    <>
      <button
        type="button"
        className="nut-tron -ml-2.5 lg:hidden"
        aria-label={chu.chung.moMenu}
        onClick={() => hop.current?.showModal()}
      >
        <BieuTuong ten="list" className="size-7" />
      </button>
      <dialog
        ref={hop}
        aria-label={chu.chung.menu}
        data-mau="sau"
        className="m-0 h-dvh max-h-none w-screen max-w-none overflow-y-auto overscroll-contain bg-nen text-chu"
      >
        <div className="grid h-(--cao-dau) grid-cols-[1fr_auto_1fr] items-center gap-3 bien">
          <button type="button" className="nut-tron -ml-2.5" aria-label={chu.chung.dong} onClick={dong}>
            <BieuTuong ten="x" className="size-7" />
          </button>
          <Logo className="h-10 w-auto" />
        </div>
        <ul className="bien">
          {muc.map((m) => (
            <li key={m.href}>
              <LienKet
                href={m.href}
                onClick={dong}
                className="block border-b border-ke py-3 font-d text-[1.9rem] leading-tight font-extrabold"
              >
                {m.ten}
              </LienKet>
            </li>
          ))}
        </ul>
        <ul aria-label={chu.chung.giupDo} className="bien py-6">
          {trang.map((m) => (
            <li key={m.href}>
              <LienKet href={m.href} onClick={dong} className="flex min-h-12 items-center text-[1.1rem]">
                {m.ten}
              </LienKet>
            </li>
          ))}
          <li>
            <NutNgonNgu className="flex min-h-12 items-center text-[1.1rem]" />
          </li>
          <li>
            <NutGiaoDien className="flex min-h-12 items-center text-[1.1rem]" />
          </li>
        </ul>
      </dialog>
    </>
  );
}
