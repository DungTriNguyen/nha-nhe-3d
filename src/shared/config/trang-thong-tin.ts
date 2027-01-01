import type { NgonNgu } from "@/domain/ngon-ngu";

/**
 * Các trang thông tin: tên trên menu và phần SEO. Chân trang, sitemap cùng đọc ở đây.
 * Sửa nội dung trang nào thì sửa capNhat của trang đó, vì sitemap báo ngày này cho Google.
 */
export const trangThongTin = {
  "chinh-sach/giao-hang": {
    ten: "Giao hàng và thanh toán",
    seo: {
      tieuDe: "Giao hàng và thanh toán",
      moTa: "Phí giao, thời gian giao, tiền cọc và cách gửi thẳng quà in 3D tới người nhận mà không kèm giá. Shop giao toàn quốc.",
    },
    anhChiaSe: "trang-chu",
    capNhat: "2027-01-01",
  },
  "chinh-sach/doi-tra": {
    ten: "Đổi trả và hoàn tiền",
    seo: {
      tieuDe: "Đổi trả và hoàn tiền",
      moTa: "Khi nào shop làm lại món in 3D, cách báo lỗi, hủy đơn và nhận lại tiền. Sai tên hay gãy lúc giao thì shop chịu.",
    },
    anhChiaSe: "trang-chu",
    capNhat: "2027-01-01",
  },
  "chinh-sach/du-lieu-khach": {
    ten: "Dữ liệu của bạn",
    seo: {
      tieuDe: "Dữ liệu của bạn và người nhận",
      moTa: "Thứ gì nằm trên máy bạn, thứ gì shop nhận qua tin nhắn, ai xem được, giữ bao lâu và cách nhờ shop sửa hoặc xóa.",
    },
    anhChiaSe: "trang-chu",
    capNhat: "2027-01-01",
  },
  "lien-he": {
    ten: "Liên hệ và người bán",
    seo: {
      tieuDe: "Liên hệ và thông tin người bán",
      moTa: "Các kênh nhắn shop, thông tin người bán và cách shop tiếp nhận, trả lời khi bạn có phản ánh hay khiếu nại về đơn hàng.",
    },
    anhChiaSe: "trang-chu",
    capNhat: "2027-01-01",
  },
  "nguon-mau": {
    ten: "Nguồn mẫu và ảnh",
    seo: {
      tieuDe: "Nguồn mẫu 3D và ảnh trên web",
      moTa: "Tên tác giả, link gốc và giấy phép của từng mẫu in 3D trên web, cùng ảnh bản in của họ. Tác giả cần sửa gì thì nhắn shop.",
    },
    anhChiaSe: "trang-chu",
    capNhat: "2026-12-30",
  },
} as const;

type ChuTrangTin = Record<keyof typeof trangThongTin, { ten: string; seo: { tieuDe: string; moTa: string } }>;

const tiengAnh: ChuTrangTin = {
  "chinh-sach/giao-hang": {
    ten: "Delivery and payment",
    seo: {
      tieuDe: "Delivery and payment",
      moTa: "Delivery fees and times, deposits, and how we ship 3D printed gifts straight to the recipient with no price inside. Vietnam only.",
    },
  },
  "chinh-sach/doi-tra": {
    ten: "Returns and refunds",
    seo: {
      tieuDe: "Returns and refunds",
      moTa: "When we reprint a 3D printed gift, how to report a problem, cancel an order and get your money back if the mistake is ours.",
    },
  },
  "chinh-sach/du-lieu-khach": {
    ten: "Your data",
    seo: {
      tieuDe: "Your data and the recipient's",
      moTa: "What stays on your device, what reaches us in the chat, who can see it, how long we keep it and how to have it corrected or deleted.",
    },
  },
  "lien-he": {
    ten: "Contact and seller",
    seo: {
      tieuDe: "Contact and seller details",
      moTa: "How to message us, who the seller is, and how we receive and answer questions or complaints about an order.",
    },
  },
  "nguon-mau": {
    ten: "Design and photo credits",
    seo: {
      tieuDe: "Credits for 3D designs and photos",
      moTa: "Designer, original link and licence for every 3D design on this site, with photos of their own prints. Designers can ask for changes at any time.",
    },
  },
};

export type TrangThongTin = keyof typeof trangThongTin;

/** Tên và phần SEO của một trang theo ngôn ngữ. */
export const chuTrangTin = (trang: TrangThongTin, nn: NgonNgu): ChuTrangTin[TrangThongTin] =>
  nn === "en" ? tiengAnh[trang] : trangThongTin[trang];

export const DS_TRANG = Object.keys(trangThongTin) as TrangThongTin[];
