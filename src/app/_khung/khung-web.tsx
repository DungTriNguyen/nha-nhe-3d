import type { Metadata, Viewport } from "next";
import type { ComponentType, ReactNode } from "react";
import icon192 from "@brand/logo/bieu-tuong/icon-192.png";
import tao180 from "@brand/logo/bieu-tuong/apple-touch-icon-180.png";
import type { NgonNgu } from "@/domain/ngon-ngu";
import { getKho } from "@/data";
import { mauTrinhDuyet, thuongHieu } from "@/shared/config/brand";
import { chuTheo } from "@/shared/config/chu-theo";
import { MA_DAT_GIAO_DIEN } from "@/shared/lib/giao-dien";
import { diaChi } from "@/shared/lib/seo";
import { lopPhong } from "./phong";
import { kieuTenMau, ThanWeb } from "./than-web";
import "../globals.css";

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
  return (
    <html lang={nn} className={lopPhong} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: MA_DAT_GIAO_DIEN }} />
      </head>
      {/* Hoa văn mặc định đặt ở body, tên khách gõ do HoaVan đặt ở html rồi body nhường (globals.css). */}
      <body style={kieuTenMau(nn)}>
        <a href="#noi-dung" className="nut nut-son absolute top-3 left-3 z-50 -translate-y-24 focus:translate-y-0">
          {chuTheo(nn).chung.boQua}
        </a>
        <Nguon khongThay={khongThay}>
          <ThanWeb {...{ nn, mon, bo, dip, lienHe }}>{children}</ThanWeb>
        </Nguon>
      </body>
    </html>
  );
}
