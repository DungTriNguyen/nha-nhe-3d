/** Phần nội dung do trang quản trị giữ (ADR-008). */
import { anhTaiTrong, duongAnhGoc, thongSoTam } from "@/domain/anh-tai";
import { NGON_NGU, type NgonNgu } from "@/domain/ngon-ngu";
import { banChaySchema, noiDungSchema, type BanChay, type NoiDung } from "@/domain/noi-dung";
import type { HoaVanSan } from "@/domain/hoa-van";
import banChayTho from "@/content/ban-chay.json";
import { timHoaVan } from "./hoa-van";
import { duLieuTho, NGUON, taoKho, type Kho, type Nguon } from "./index";

/** Bản đang chạy trên web. Máy dựng web ghi tệp này mỗi lần dựng, trong repo luôn là số 0. */
export const banChay: BanChay = banChaySchema.parse(banChayTho);

/** Nội dung đã dựng vào web này. Chưa đăng lần nào thì đó là nội dung trong repo. */
export const noiDungDangDung = (): NoiDung =>
  noiDungSchema.parse({
    "lien-he": NGUON.goc.lienHe,
    "nguoi-ban": NGUON.goc.nguoiBan,
    "dieu-khoan": NGUON.goc.dieuKhoan,
    mon: NGUON.goc.mon,
    "en/mon": NGUON.dich.mon,
    bo: NGUON.goc.bo,
    "en/bo": NGUON.dich.bo,
    dip: NGUON.goc.dip,
    "en/dip": NGUON.dich.dip,
  });

/** Đặt nội dung đang sửa vào chỗ của nó giữa các tệp còn lại. Ảnh vừa tải lên chưa có trong web này thì mở ảnh gốc. */
function ghepVaoWeb(nd: NoiDung): Nguon {
  const anhTam = Object.fromEntries(anhTaiTrong(nd.mon).map((tep) => [tep, thongSoTam(tep, duongAnhGoc(tep))]));
  return {
    goc: {
      ...NGUON.goc,
      lienHe: nd["lien-he"],
      nguoiBan: nd["nguoi-ban"],
      dieuKhoan: nd["dieu-khoan"],
      mon: nd.mon,
      bo: nd.bo,
      dip: nd.dip,
      anh: { ...anhTam, ...NGUON.goc.anh },
    },
    dich: { ...NGUON.dich, mon: nd["en/mon"], bo: nd["en/bo"], dip: nd["en/dip"] },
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
