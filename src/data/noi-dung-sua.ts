/** Web với nội dung đang sửa. Chạy ở máy chủ lúc đăng, và trong trình duyệt của trang quản trị. */
import { anhTaiTrong, duongAnhGoc, thongSoTam } from "@/domain/anh-tai";
import type { HoaVanSan } from "@/domain/hoa-van";
import { NGON_NGU, type NgonNgu } from "@/domain/ngon-ngu";
import type { NoiDung } from "@/domain/noi-dung";
import anhCoSan from "@/content/anh.json";
import { duLieuTho, taoKho, type Kho, type Nguon } from "./dung-kho";
import { timHoaVan } from "./hoa-van";

/** Đặt nội dung đang sửa vào chỗ của nó giữa các tệp còn lại. Ảnh vừa tải lên chưa có trong web này thì mở ảnh gốc. */
function ghepVaoWeb(nd: NoiDung): Nguon {
  const anhTam = Object.fromEntries(anhTaiTrong(nd.mon).map((tep) => [tep, thongSoTam(tep, duongAnhGoc(tep))]));
  return {
    goc: {
      lienHe: nd["lien-he"],
      nguoiBan: nd["nguoi-ban"],
      dieuKhoan: nd["dieu-khoan"],
      mon: nd.mon,
      bo: nd.bo,
      dip: nd.dip,
      trang: nd.trang,
      hoiDap: nd["hoi-dap"],
      anh: { ...anhTam, ...anhCoSan },
    },
    dich: {
      mon: nd["en/mon"],
      bo: nd["en/bo"],
      dip: nd["en/dip"],
      trang: nd["en/trang"],
      hoiDap: nd["en/hoi-dap"],
    },
  };
}

/** Giữ chỗ cho hoa văn của tên mẫu mới, máy dựng web mới vẽ (ADR-010). */
const CHUA_VE: HoaVanSan = { duong: "", rong: 200, cao: 200, chuRong: 1000 };

/**
 * Cả web với nội dung đang sửa, kiểm bằng đúng luật lúc dựng. Sai thì ném lỗi.
 * veThem: hoa văn của các tên mẫu chưa có sẵn, bản xem thử vẽ trong trình duyệt rồi đưa vào.
 */
export const khoVoi = (nd: NoiDung, nn: NgonNgu, veThem: Record<string, HoaVanSan> = {}): Kho =>
  taoKho(duLieuTho(nn, ghepVaoWeb(nd)), nn, (ten) => timHoaVan(ten) ?? veThem[ten] ?? CHUA_VE);

/** Được ở mọi ngôn ngữ thì trả null, không thì trả câu lỗi. */
export function kiemNoiDung(nd: NoiDung): string | null {
  try {
    for (const nn of NGON_NGU) khoVoi(nd, nn);
    return null;
  } catch (e) {
    return e instanceof Error ? e.message : String(e);
  }
}
