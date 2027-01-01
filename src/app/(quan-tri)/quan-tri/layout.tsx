import type { Metadata } from "next";
import type { ReactNode } from "react";
import { metadataChung, viewportChung } from "@/app/_khung/khung-web";
import { lopPhong } from "@/app/_khung/phong";
import { thuongHieu } from "@/shared/config/brand";
import { chuQuanTri } from "@/shared/config/chu-quan-tri";
import { MA_DAT_GIAO_DIEN } from "@/shared/lib/giao-dien";
import { NgonNguVi } from "@/shared/lib/ngon-ngu-vi";

export const metadata: Metadata = {
  ...metadataChung,
  title: { default: chuQuanTri.ten, template: `%s | ${chuQuanTri.ten} ${thuongHieu.ten}` },
  robots: { index: false, follow: false },
};
export const viewport = viewportChung;

/** Khung riêng của trang quản trị, chỉ có tiếng Việt. Các trang là vỏ trống dựng sẵn, dữ liệu lấy qua /quan-tri/api. */
export default function Khung({ children }: { children: ReactNode }) {
  return (
    <html lang="vi" className={lopPhong} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: MA_DAT_GIAO_DIEN }} />
      </head>
      <body>
        <NgonNguVi>{children}</NgonNguVi>
      </body>
    </html>
  );
}
