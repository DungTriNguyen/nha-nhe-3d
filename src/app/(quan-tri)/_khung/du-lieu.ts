import { anhCoSan, getKho } from "@/data";
import type { BangAnhNho, BoCuaMon } from "@/features/quan-tri";
import { duongDanAnh } from "@/shared/ui/anh";

/** Phần dữ liệu dựng sẵn mà màn hình quản trị cần, ngoài nội dung lấy qua /quan-tri/api. */
export const dsBoGon = async (): Promise<BoCuaMon[]> =>
  (await getKho("vi").dsBo()).map(({ slug, ten, tenMau, mon }) => ({
    slug,
    ten,
    tenMau,
    mon: mon.map((m) => m.slug),
  }));

export const bangAnhNho = (): BangAnhNho =>
  Object.fromEntries(Object.entries(anhCoSan()).map(([tep, a]) => [tep, duongDanAnh({ tep, ...a }, 300)]));
