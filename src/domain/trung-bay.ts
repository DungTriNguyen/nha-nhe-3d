/** Món đang bán là món nằm trong ít nhất một bộ quà (ADR-010). */
export const monDangBan = <T extends { slug: string }>(
  mon: readonly T[],
  bo: readonly { mon: readonly string[] }[],
): T[] => mon.filter((m) => bo.some((b) => b.mon.includes(m.slug)));

/** Món đứng ở trang chủ: ba món phần mở đầu, rồi hai món ở dải đặt số lượng. */
const CHO = ["lot-ly-hoa-cuc", "hop-tim-xoay", "gia-de-kinh", "chan-dung-anh", "lich-de-ban"];

/** Món nào thôi bán thì món khác thế chỗ, ưu tiên món có ảnh tách nền. */
export function monTrungBay<T extends { slug: string; hinh?: unknown }>(dangBan: readonly T[]): T[] {
  const thay = dangBan
    .filter((m) => !CHO.includes(m.slug))
    .sort((a, b) => Number(Boolean(b.hinh)) - Number(Boolean(a.hinh)));
  return CHO.map((slug) => dangBan.find((m) => m.slug === slug) ?? thay.shift() ?? dangBan[0]!);
}
