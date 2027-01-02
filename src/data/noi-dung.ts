/** Phần nội dung do trang quản trị giữ (ADR-008). */
import { banChaySchema, noiDungSchema, type BanChay, type NoiDung } from "@/domain/noi-dung";
import banChayTho from "@/content/ban-chay.json";
import { NGUON } from "./index";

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
    trang: NGUON.goc.trang,
    "en/trang": NGUON.dich.trang,
    "hoi-dap": NGUON.goc.hoiDap,
    "en/hoi-dap": NGUON.dich.hoiDap,
  });
