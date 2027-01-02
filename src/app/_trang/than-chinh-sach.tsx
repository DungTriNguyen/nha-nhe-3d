import type { ReactNode } from "react";
import { soDeXuat } from "@/domain/con-thieu";
import { ngayDu } from "@/domain/lich";
import type { NgonNgu } from "@/domain/ngon-ngu";
import type { NoiDungTrang } from "@/domain/trang";
import { NutNhan } from "@/features/nhan-tin";
import { chuTheo, chuTrangTheo } from "@/shared/config/chu-theo";
import type { TrangThongTin } from "@/shared/config/trang-thong-tin";
import { buocTrang } from "@/shared/lib/seo-trang";
import { KhungDoc, MucDoc } from "@/shared/ui/khung-doc";

type Props = {
  nn: NgonNgu;
  ten: TrangThongTin;
  trang: NoiDungTrang;
  /** Ngày cập nhật, dạng 2027-01-02. */
  ngay: string;
  children?: ReactNode;
};

/** Khung chung của các trang chính sách. children: phần riêng của trang, đứng trước các mục trong dữ liệu. */
export function ThanChinhSach({ nn, ten, trang, ngay, children }: Props) {
  const t = chuTrangTheo(nn).chinhSach;
  return (
    <KhungDoc nn={nn} buoc={buocTrang(ten, nn)} tieuDe={trang.tieuDe} moDau={trang.moDau}>
      <div className="mt-5 grid max-w-[62ch] gap-1 text-phu">
        <p>{t.capNhat(ngayDu(ngay, nn))}</p>
        {soDeXuat(trang) > 0 && <p>{t.deXuatTa}</p>}
      </div>
      {children}
      {trang.muc.map((m) => (
        <MucDoc key={m.de} de={m.de}>
          <ul className="y-doc">
            {m.y.map((y) => (
              <li key={y.chu}>
                {y.chu}
                {y.choDuyet && (
                  <>
                    {" "}
                    <span className="rounded-full border border-current px-2 text-[.8125rem] font-medium whitespace-nowrap text-phu">
                      {t.deXuat}
                    </span>
                  </>
                )}
              </li>
            ))}
          </ul>
        </MucDoc>
      ))}
      <div className="mt-14">
        <NutNhan className="nut nut-son max-sm:w-full">{chuTheo(nn).chung.nhanShop}</NutNhan>
      </div>
    </KhungDoc>
  );
}
