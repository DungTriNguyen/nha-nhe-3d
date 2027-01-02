import type { ReactNode } from "react";
import type { NgonNgu } from "@/domain/ngon-ngu";
import type { TrangThongTin } from "@/shared/config/trang-thong-tin";
import { JsonLd } from "@/shared/lib/json-ld";
import { duongDanLd } from "@/shared/lib/seo";
import { buocTrang } from "@/shared/lib/seo-trang";

/** Dữ liệu đường dẫn cho Google, đi kèm nội dung của mọi trang thông tin. Bản xem thử không cần. */
export const KemDuongDan = ({ trang, nn, children }: { trang: TrangThongTin; nn: NgonNgu; children: ReactNode }) => (
  <>
    <JsonLd data={duongDanLd(buocTrang(trang, nn), nn)} />
    {children}
  </>
);
