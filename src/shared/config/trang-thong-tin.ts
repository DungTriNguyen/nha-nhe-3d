import type { NgonNgu } from "@/domain/ngon-ngu";
import { ngayMuonNhat, type NgaySua, type TepQuanTri } from "@/domain/noi-dung";
import { TEN_TRANG, type NoiDungTrang, type TenTrang } from "@/domain/trang";

/** Các trang thông tin. Chân trang, menu và sitemap cùng đọc ở đây. */
export type TrangThongTin = Exclude<TenTrang, "trang-chu">;
export const DS_TRANG = TEN_TRANG.filter((t) => t !== "trang-chu");

type Trang = {
  /** Tên trên menu. */
  ten: Record<NgonNgu, string>;
  anhChiaSe: string;
  /** Ngày sửa phần chữ nằm trong code của trang này. */
  capNhat: string;
  /** Các tệp chủ shop sửa ở trang quản trị mà trang này in ra, ngoài chữ của chính nó trong trang.json. */
  dung?: readonly TepQuanTri[];
};

/** Tiêu đề, lời mở đầu, chữ trên Google nằm ở content/trang.json. Sửa chữ trong code của trang nào thì sửa capNhat. */
const trangThongTin: Record<TrangThongTin, Trang> = {
  "so-luong": {
    ten: { vi: "Đặt số lượng", en: "Bulk orders" },
    anhChiaSe: "qua-cho-dong-nghiep",
    capNhat: "2027-01-02",
  },
  "cach-dat": {
    ten: { vi: "Cách đặt", en: "How to order" },
    anhChiaSe: "trang-chu",
    capNhat: "2027-01-02",
    dung: ["dieu-khoan", "dip"],
  },
  "hoi-dap": {
    ten: { vi: "Hỏi đáp", en: "FAQ" },
    anhChiaSe: "trang-chu",
    capNhat: "2027-01-02",
    dung: ["hoi-dap", "en/hoi-dap", "dieu-khoan"],
  },
  "chinh-sach/giao-hang": {
    ten: { vi: "Giao hàng và thanh toán", en: "Delivery and payment" },
    anhChiaSe: "trang-chu",
    capNhat: "2027-01-01",
    dung: ["dieu-khoan"],
  },
  "chinh-sach/doi-tra": {
    ten: { vi: "Đổi trả và hoàn tiền", en: "Returns and refunds" },
    anhChiaSe: "trang-chu",
    capNhat: "2027-01-01",
    dung: ["dieu-khoan"],
  },
  "chinh-sach/du-lieu-khach": {
    ten: { vi: "Dữ liệu của bạn", en: "Your data" },
    anhChiaSe: "trang-chu",
    capNhat: "2027-01-02",
    dung: ["dieu-khoan"],
  },
  "lien-he": {
    ten: { vi: "Liên hệ và người bán", en: "Contact and seller" },
    anhChiaSe: "trang-chu",
    capNhat: "2027-01-01",
    dung: ["lien-he", "nguoi-ban", "dieu-khoan"],
  },
  "nguon-mau": {
    ten: { vi: "Nguồn mẫu và ảnh", en: "Design and photo credits" },
    anhChiaSe: "trang-chu",
    capNhat: "2026-12-30",
    dung: ["mon", "bo"],
  },
};

export const tenTrang = (trang: TrangThongTin, nn: NgonNgu): string => trangThongTin[trang].ten[nn];
export const anhTrang = (trang: TrangThongTin): string => trangThongTin[trang].anhChiaSe;

/** Ngày cập nhật hiện trên trang và trong sitemap. */
export function ngayCapNhat({ slug, capNhat }: Pick<NoiDungTrang, "slug" | "capNhat">, sua: NgaySua): string {
  if (slug === "trang-chu") return capNhat;
  const t = trangThongTin[slug];
  return ngayMuonNhat([capNhat, t.capNhat], sua, t.dung ?? []);
}
