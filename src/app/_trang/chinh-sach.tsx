import type { ReactNode } from "react";
import { ngayDu } from "@/domain/lich";
import type { NgonNgu } from "@/domain/ngon-ngu";
import { getKho } from "@/data";
import { banChay } from "@/data/noi-dung";
import { NutNhan } from "@/features/nhan-tin";
import { chuTheo, chuTrangTheo } from "@/shared/config/chu-theo";
import { ngayCapNhat, type TrangThongTin } from "@/shared/config/trang-thong-tin";
import { buocTrang, seoTrang } from "@/shared/lib/seo-trang";
import { KhungDoc, MucDoc } from "@/shared/ui/khung-doc";

export type TrangChinhSach = Extract<TrangThongTin, `chinh-sach/${string}` | "lien-he">;

export const seo = (trang: TrangChinhSach, nn: NgonNgu) => seoTrang(trang, getKho(nn), nn);

/** Khung chung của các trang chính sách. children: phần riêng của trang, đứng trước các mục trong dữ liệu. */
export async function Trang({ trang, nn, children }: { trang: TrangChinhSach; nn: NgonNgu; children?: ReactNode }) {
  const cs = await getKho(nn).chinhSach(trang);
  const t = chuTrangTheo(nn).chinhSach;
  const conDeXuat = cs.muc.some((m) => m.y.some((y) => y.choDuyet));
  return (
    <KhungDoc nn={nn} buoc={buocTrang(trang, nn)} tieuDe={cs.tieuDe} moDau={cs.moDau}>
      <div className="mt-5 grid max-w-[62ch] gap-1 text-phu">
        <p>{t.capNhat(ngayDu(ngayCapNhat(trang, banChay.sua), nn))}</p>
        {conDeXuat && <p>{t.deXuatTa}</p>}
      </div>
      {children}
      {cs.muc.map((m) => (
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
