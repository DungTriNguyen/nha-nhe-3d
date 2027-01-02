import type { NgonNgu } from "@/domain/ngon-ngu";
import { ngayMuonNhat, type NgaySua, type TepQuanTri } from "@/domain/noi-dung";

/**
 * Các trang thông tin: tên trên menu và phần SEO. Chân trang, sitemap cùng đọc ở đây.
 * Sửa nội dung trang nào thì sửa capNhat của trang đó, vì sitemap báo ngày này cho Google.
 */
export const trangThongTin = {
  "so-luong": {
    ten: "Đặt số lượng",
    seo: {
      tieuDe: "Quà tặng doanh nghiệp in 3D, mỗi bộ một tên",
      moTa: "Đặt quà in 3D số lượng cho công ty, lớp học, cả nhóm. Dán danh sách tên, web đếm số bộ và chỉ ra tên dài quá, từ mười bộ shop báo giá riêng.",
    },
    anhChiaSe: "qua-cho-dong-nghiep",
    capNhat: "2027-01-02",
  },
  "cach-dat": {
    ten: "Cách đặt",
    seo: {
      tieuDe: "Cách đặt quà in 3D có tên người nhận",
      moTa: "Năm bước đặt bộ quà in 3D: gõ tên, nhắn shop, duyệt hình, cọc, nhận quà. Kèm lời nhắn mẫu và nên nhắn shop trước bao nhiêu ngày.",
    },
    anhChiaSe: "trang-chu",
    capNhat: "2027-01-02",
    dung: ["dieu-khoan", "dip"],
  },
  "hoi-dap": {
    ten: "Hỏi đáp",
    seo: {
      tieuDe: "Hỏi đáp về quà in 3D có tên",
      moTa: "Tên có dấu in được không, món có giống ảnh không, trả tiền lúc nào, phí giao ra sao, gửi thẳng người nhận được không, món gãy thì sao.",
    },
    anhChiaSe: "trang-chu",
    capNhat: "2027-01-02",
    dung: ["dieu-khoan"],
  },
  "chinh-sach/giao-hang": {
    ten: "Giao hàng và thanh toán",
    seo: {
      tieuDe: "Giao hàng và thanh toán",
      moTa: "Phí giao, thời gian giao, tiền cọc và cách gửi thẳng quà in 3D tới người nhận mà không kèm giá. Shop giao toàn quốc.",
    },
    anhChiaSe: "trang-chu",
    capNhat: "2027-01-01",
    dung: ["dieu-khoan"],
  },
  "chinh-sach/doi-tra": {
    ten: "Đổi trả và hoàn tiền",
    seo: {
      tieuDe: "Đổi trả và hoàn tiền",
      moTa: "Khi nào shop làm lại món in 3D, cách báo lỗi, hủy đơn và nhận lại tiền. Sai tên hay gãy lúc giao thì shop chịu.",
    },
    anhChiaSe: "trang-chu",
    capNhat: "2027-01-01",
    dung: ["dieu-khoan"],
  },
  "chinh-sach/du-lieu-khach": {
    ten: "Dữ liệu của bạn",
    seo: {
      tieuDe: "Dữ liệu của bạn và người nhận",
      moTa: "Thứ gì nằm trên máy bạn, thứ gì shop nhận qua tin nhắn, ai xem được, giữ bao lâu và cách nhờ shop sửa hoặc xóa.",
    },
    anhChiaSe: "trang-chu",
    capNhat: "2027-01-02",
    dung: ["dieu-khoan"],
  },
  "lien-he": {
    ten: "Liên hệ và người bán",
    seo: {
      tieuDe: "Liên hệ và thông tin người bán",
      moTa: "Các kênh nhắn shop, thông tin người bán và cách shop tiếp nhận, trả lời khi bạn có phản ánh hay khiếu nại về đơn hàng.",
    },
    anhChiaSe: "trang-chu",
    capNhat: "2027-01-01",
    dung: ["lien-he", "nguoi-ban", "dieu-khoan"],
  },
  "nguon-mau": {
    ten: "Nguồn mẫu và ảnh",
    seo: {
      tieuDe: "Nguồn mẫu 3D và ảnh trên web",
      moTa: "Tên tác giả, link gốc và giấy phép của từng mẫu in 3D trên web, cùng ảnh bản in của họ. Tác giả cần sửa gì thì nhắn shop.",
    },
    anhChiaSe: "trang-chu",
    capNhat: "2026-12-30",
    dung: ["mon", "bo"],
  },
} as const;

type ChuTrangTin = Record<keyof typeof trangThongTin, { ten: string; seo: { tieuDe: string; moTa: string } }>;

const tiengAnh: ChuTrangTin = {
  "so-luong": {
    ten: "Bulk orders",
    seo: {
      tieuDe: "3D printed corporate gifts, a name on each",
      moTa: "3D printed gift sets for a company, class or team. Paste the list of names, see which ones are too long, and get a separate price from ten sets.",
    },
  },
  "cach-dat": {
    ten: "How to order",
    seo: {
      tieuDe: "How to order 3D printed name gifts",
      moTa: "Five steps: type a name, message us, approve the image, pay a deposit, get the gift. With a sample message and how many days ahead to write.",
    },
  },
  "hoi-dap": {
    ten: "FAQ",
    seo: {
      tieuDe: "Questions about 3D printed name gifts",
      moTa: "Can you print accents, will it look like the photos, when do I pay, how much is delivery, can it go straight to the recipient, what if it breaks.",
    },
  },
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

export const laTrang = (x: string): x is TrangThongTin => x in trangThongTin;

/** Ngày cập nhật hiện trên trang và trong sitemap. dung: các tệp chủ shop sửa trong trang quản trị mà trang này đọc. */
export function ngayCapNhat(trang: TrangThongTin, sua: NgaySua): string {
  const t: { capNhat: string; dung?: readonly TepQuanTri[] } = trangThongTin[trang];
  return ngayMuonNhat(t.capNhat, sua, t.dung ?? []);
}
