/** Ảnh món chủ shop tải lên (ADR-009). Tên ảnh gồm mã nội dung và cỡ, nên không cần cất thông số ở chỗ khác. */
import type { Mon, ThongSoAnh } from "./mon";

const TEN = /^tai-[0-9a-f]{16}-(\d{1,4})x(\d{1,4})(-trong)?$/;
/** Nặng hơn nhiều so với ảnh trình duyệt đã vẽ lại, chỉ để chặn gửi nhầm. */
export const ANH_TOI_DA = 8_000_000;
/** Chỗ cất trong kho R2: từng ảnh gốc, và gói các cỡ máy dựng web đã làm. */
export const khoaAnh = (tep: string) => `anh/${tep}`;
export const KHOA_GOI_ANH = "anh/da-thu-nho.tar";

export const laAnhTai = (tep: string): boolean => TEN.test(tep);
/** trong: ảnh đã tách nền, lưu PNG. Ảnh chụp thì lưu JPEG. */
export const loaiAnhTai = (tep: string) => (tep.endsWith("-trong") ? "image/png" : "image/jpeg");

/** Mã SHA-256 của tệp, viết bằng số hệ 16. */
export async function maTep(tep: ArrayBuffer): Promise<string> {
  const ma = new Uint8Array(await crypto.subtle.digest("SHA-256", tep));
  return Array.from(ma, (b) => b.toString(16).padStart(2, "0")).join("");
}
/** Không đưa cỡ thì chỉ trả về phần đầu, để so mã nội dung. */
export const tenAnhTai = (ma: string, co?: { rong: number; cao: number; trong: boolean }): string =>
  `tai-${ma.slice(0, 16)}-${co ? `${co.rong}x${co.cao}${co.trong ? "-trong" : ""}` : ""}`;

/** Thông số tạm của ảnh chưa qua máy dựng web: chỉ có ảnh gốc, mở bằng địa chỉ goc. */
export function thongSoTam(tep: string, goc: string): ThongSoAnh {
  const [, rong, cao, trong] = TEN.exec(tep) ?? [];
  if (!rong || !cao) throw new Error(`Tên ảnh tải lên không đúng: ${tep}`);
  return {
    ma: "goc",
    rong: Number(rong),
    cao: Number(cao),
    co: [Number(rong)],
    nen: "#888888",
    ...(trong && { trong: true }),
    goc,
  };
}

/** Các ảnh tải lên mà danh sách món đang dùng, mỗi ảnh một lần. */
export const anhTaiTrong = (ds: readonly Pick<Mon, "anh" | "hinh">[]): string[] => [
  ...new Set(ds.flatMap((m) => [...m.anh, ...(m.hinh ? [m.hinh] : [])].map((a) => a.tep)).filter(laAnhTai)),
];

/** Mở ảnh gốc qua máy chủ quản trị, phải đăng nhập. */
export const duongAnhGoc = (tep: string): string => `/quan-tri/api/anh?ten=${tep}`;
