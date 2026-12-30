import type { NgonNgu } from "@/domain/ngon-ngu";
import { BanXemQua } from "@/features/chon-qua";
import { chuTrangTheo } from "@/shared/config/chu-theo";
import { pageMetadata } from "@/shared/lib/seo";

/** Phần quà khách đã chọn, mở từ link. Tham số đọc ở trình duyệt nên trang vẫn dựng sẵn được. */
export const seo = (nn: NgonNgu) =>
  pageMetadata({ nn, duong: "/xem-qua", ...chuTrangTheo(nn).xemQua, anhChiaSe: "trang-chu", lenGoogle: false });

export function Trang({ nn }: { nn: NgonNgu }) {
  return (
    <section data-mau="sau" className="bg-nen bien pt-6 pb-16 text-chu lg:pb-24">
      <h1 className="mb-1 font-b text-base font-semibold text-phu">{chuTrangTheo(nn).xemQua.tieuDe}</h1>
      <BanXemQua />
    </section>
  );
}
