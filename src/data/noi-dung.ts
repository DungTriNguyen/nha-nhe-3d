/** Phần nội dung do trang quản trị giữ (ADR-008). */
import { anhTaiTrong, duongAnhGoc, thongSoTam } from "@/domain/anh-tai";
import { NGON_NGU, type NgonNgu } from "@/domain/ngon-ngu";
import { banChaySchema, noiDungSchema, type BanChay, type NoiDung } from "@/domain/noi-dung";
import banChayTho from "@/content/ban-chay.json";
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
      anh: { ...anhTam, ...NGUON.goc.anh },
    },
    dich: { ...NGUON.dich, mon: nd["en/mon"] },
  };
}

/** Cả web với nội dung đang sửa, kiểm bằng đúng luật lúc dựng. Sai thì ném lỗi. */
export const khoVoi = (nd: NoiDung, nn: NgonNgu): Kho => taoKho(duLieuTho(nn, ghepVaoWeb(nd)), nn);

/** Được ở mọi ngôn ngữ thì trả null, không thì trả câu lỗi. */
export function kiemNoiDung(nd: NoiDung): string | null {
  try {
    for (const nn of NGON_NGU) khoVoi(nd, nn);
    return null;
  } catch (e) {
    return e instanceof Error ? e.message : String(e);
  }
}
