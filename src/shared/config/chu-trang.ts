import type { Rong } from "./chu-giao-dien";

/** Chữ của các trang chỉ máy chủ vẽ. Tách khỏi chu-giao-dien.ts để điện thoại không phải tải kèm. */
export const chuTrangVi = {
  trangChu: {
    moTa: "Quà in 3D có tên người nhận: bình hoa trái tim, cành tulip, hộp tim hoa hồng, thẻ tên, móc khóa. Gõ tên, chọn món rồi nhắn shop qua Zalo.",
  },
  xemQua: {
    tieuDe: "Xem lại phần quà",
    moTa: "Phần quà bạn vừa mở từ link: tên người nhận, các món in 3D, chữ trên từng món và mã đối chiếu để nhắn shop cho đúng.",
  },
  chinhSach: {
    capNhat: (ngay: string) => `Cập nhật ${ngay}`,
    deXuat: "Đề xuất",
    deXuatTa: "Shop chưa mở bán. Dòng nào gắn nhãn “Đề xuất” là shop còn cân nhắc, chưa phải cam kết.",
  },
  lienHe: {
    kenhDe: "Nhắn shop",
    kenhTa: "Web soạn sẵn lời nhắn, bạn chép rồi dán vào khung chat.",
    nguoiBanDe: "Người bán",
    ten: "Tên",
    diaChi: "Địa chỉ",
    maSoThue: "Mã số thuế",
    dienThoai: "Điện thoại",
    email: "Email",
    dangCapNhat: "Đang cập nhật",
  },
  nguonMau: {
    tieuDe: "Nguồn mẫu và ảnh",
    moDau:
      "Phần lớn món trên web in từ mẫu của các tác giả chia sẻ trên mạng, loại giấy phép cho in bán và cho chỉnh sửa. Trang này ghi tên từng người.",
    mauDe: "Mẫu in",
    mauTa: "Bấm tên mẫu để tới trang gốc của tác giả.",
    doiDe: "Shop đổi gì trên mẫu",
    doi: [
      "Thêm phần ghi tên, có chỗ thì đắp một mảng liền để chữ nằm vừa.",
      "Phóng to, thu nhỏ hoặc đổi màu theo món bạn đặt.",
      "Mẫu gốc ghi CC BY-SA thì tệp và ảnh shop chỉnh cũng theo đúng giấy phép đó.",
      "Không tác giả nào ở đây bảo trợ hay liên kết với shop. Hỏi về món đã đặt thì bạn nhắn shop, đừng nhắn tác giả.",
    ],
    anhDe: "Ảnh",
    anhTa:
      "Ảnh món là ảnh bản in của chính tác giả mẫu, theo cùng giấy phép ghi ở trên. Shop tách nền một số ảnh rồi đặt lên nền màu in tên người nhận, ngoài ra không sửa gì trên món. Shop sẽ thay bằng ảnh món shop in. Tên trong ảnh chỉ là ví dụ của tác giả.",
    tacGiaDe: "Bạn là tác giả?",
    tacGiaTa:
      "Bạn muốn sửa cách ghi tên, đổi link, hoặc muốn shop thôi dùng mẫu và ảnh của bạn thì nhắn shop, shop sẽ sửa.",
  },
} as const;

export type ChuTrang = Rong<typeof chuTrangVi>;
