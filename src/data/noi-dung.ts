/** Phần nội dung do trang quản trị giữ (ADR-008). */
import { NGON_NGU } from "@/domain/ngon-ngu";
import { banChaySchema, noiDungSchema, type BanChay, type NoiDung, type TepQuanTri } from "@/domain/noi-dung";
import banChayTho from "@/content/ban-chay.json";
import dieuKhoan from "@/content/dieu-khoan.json";
import lienHe from "@/content/lien-he.json";
import nguoiBan from "@/content/nguoi-ban.json";
import { duLieuTho, taoKho, type DuLieuTho } from "./index";

/** Bản đang chạy trên web. Máy dựng web ghi tệp này mỗi lần dựng, trong repo luôn là số 0. */
export const banChay: BanChay = banChaySchema.parse(banChayTho);

/** Nội dung đã dựng vào web này. Chưa đăng lần nào thì đó là nội dung trong repo. */
export const noiDungDangDung = (): NoiDung =>
  noiDungSchema.parse({ "lien-he": lienHe, "nguoi-ban": nguoiBan, "dieu-khoan": dieuKhoan });

const TRUONG: Record<TepQuanTri, keyof DuLieuTho> = {
  "lien-he": "lienHe",
  "nguoi-ban": "nguoiBan",
  "dieu-khoan": "dieuKhoan",
};

/** Ghép thử vào cả web rồi kiểm bằng đúng luật lúc dựng, ở mọi ngôn ngữ. Được thì trả null, không thì trả câu lỗi. */
export function kiemNoiDung(nd: NoiDung): string | null {
  const thay = Object.fromEntries(Object.entries(nd).map(([tep, x]) => [TRUONG[tep as TepQuanTri], x]));
  try {
    for (const nn of NGON_NGU) taoKho({ ...duLieuTho(nn), ...thay }, nn);
    return null;
  } catch (e) {
    return e instanceof Error ? e.message : String(e);
  }
}
