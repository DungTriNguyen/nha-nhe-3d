import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import type { ComponentType, ReactNode } from "react";
import icon192 from "@brand/logo/bieu-tuong/icon-192.png";
import tao180 from "@brand/logo/bieu-tuong/apple-touch-icon-180.png";
import type { NgonNgu } from "@/domain/ngon-ngu";
import { getKho } from "@/data";
import { hoaVanSan } from "@/data/hoa-van";
import { ChanTrang, DauTrang } from "@/features/khung-trang";
import { BangChon, GoiQua, HoaVan, NguonQua, taoBoMon, taoDsBo } from "@/features/chon-qua";
import { HopNhanTin } from "@/features/nhan-tin";
import { mauTrinhDuyet, thuongHieu } from "@/shared/config/brand";
import { chuTheo } from "@/shared/config/chu-theo";
import { MA_DAT_GIAO_DIEN } from "@/shared/lib/giao-dien";
import { kieuHoaVan } from "@/shared/lib/hoa-van";
import { diaChi } from "@/shared/lib/seo";
import "../globals.css";

const phongDe = localFont({
  src: "../../../brand/chu/web/sansitaswashed.woff2",
  variable: "--f-d",
  display: "swap",
  weight: "300 900",
  fallback: ["Georgia", "serif"],
  adjustFontFallback: "Times New Roman",
});
const phongThan = localFont({
  src: [
    { path: "../../../brand/chu/web/livvic-regular.woff2", weight: "400" },
    { path: "../../../brand/chu/web/livvic-medium.woff2", weight: "500" },
    { path: "../../../brand/chu/web/livvic-semibold.woff2", weight: "600" },
    { path: "../../../brand/chu/web/livvic-bold.woff2", weight: "700" },
  ],
  variable: "--f-b",
  display: "swap",
  fallback: ["Segoe UI", "sans-serif"],
});

/** Từng trang tự khai tiêu đề và luật lên Google qua pageMetadata, ở đây chỉ có phần dùng chung. */
export const metadataChung: Metadata = {
  metadataBase: new URL(diaChi("/")),
  title: thuongHieu.ten,
  applicationName: thuongHieu.ten,
  icons: { icon: { url: icon192.src, sizes: "192x192", type: "image/png" }, apple: tao180.src },
  formatDetection: { telephone: false },
};

export const viewportChung: Viewport = {
  themeColor: mauTrinhDuyet.sang,
  colorScheme: "dark light",
  viewportFit: "cover",
};

type Props = {
  nn: NgonNgu;
  /** Nơi đưa chữ của ngôn ngữ này cho phần chạy ở trình duyệt. */
  Nguon: ComponentType<{ children: ReactNode; khongThay?: boolean }>;
  khongThay?: boolean;
  children: ReactNode;
};

/** Khung html chung cho cả hai ngôn ngữ và trang 404. */
export async function KhungWeb({ nn, Nguon, khongThay, children }: Props) {
  const kho = getKho(nn);
  const [mon, bo, dip, lienHe] = await Promise.all([kho.dsMon(), kho.dsBo(), kho.dsDip(), kho.lienHe()]);
  const chu = chuTheo(nn);
  const tenMau = hoaVanSan(chu.chon.tenMau);
  return (
    <html lang={nn} className={`${phongDe.variable} ${phongThan.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: MA_DAT_GIAO_DIEN }} />
      </head>
      {/* Hoa văn mặc định đặt ở body, tên khách gõ do HoaVan đặt ở html rồi body nhường (globals.css). */}
      <body style={kieuHoaVan(tenMau.duong, tenMau)}>
        <Nguon khongThay={khongThay}>
          <NguonQua ds={taoBoMon(mon)} dsBo={taoDsBo(bo)}>
            {" "}
            <a href="#noi-dung" className="nut nut-son absolute top-3 left-3 z-50 -translate-y-24 focus:translate-y-0">
              {chu.chung.boQua}
            </a>
            <DauTrang nn={nn} bo={bo} dip={dip} />
            <main id="noi-dung" tabIndex={-1}>
              {children}
            </main>
            <ChanTrang nn={nn} mon={mon} bo={bo} dip={dip} rongTen={tenMau.chuRong} />
            <BangChon />
            <GoiQua />
            <HopNhanTin lienHe={lienHe} />
            <HoaVan />
          </NguonQua>{" "}
        </Nguon>
      </body>
    </html>
  );
}
