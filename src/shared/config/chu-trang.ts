import type { Rong } from "./chu-giao-dien";

/** Chữ của các trang chỉ máy chủ vẽ. Tách khỏi chu-giao-dien.ts để điện thoại không phải tải kèm. */
export const chuTrangVi = {
  trangChu: {
    moTa: "Bộ quà in 3D ba món có tên người nhận, cho mẹ, người yêu, thầy cô, đồng nghiệp. Gõ tên, chọn bộ rồi nhắn shop qua Zalo.",
  },
  xemQua: {
    tieuDe: "Xem lại phần quà",
    moTa: "Phần quà bạn vừa mở từ link: tên người nhận, các món in 3D, chữ trên từng món và mã đối chiếu để nhắn shop cho đúng.",
  },
  soLuong: {
    tieuDe: "Mỗi\u00a0người\u00a0một\u00a0bộ, mỗi\u00a0bộ\u00a0một\u00a0tên",
    moDau:
      "Công ty tặng nhân viên, lớp tặng thầy cô, nhóm bạn tặng nhau. Bạn dán danh sách tên, web chỉ ra tên nào dài quá, rồi shop báo giá.",
    dipDe: "Hay đặt vào dịp nào",
    dip: {
      "8-3": "Mỗi chị em trong phòng một bộ có tên mình, không ai cầm nhầm của ai.",
      "20-10": "Cả phòng góp chung, đặt một lần cho mọi chị em.",
      "20-11": "Mỗi lớp một bộ cho cô chủ nhiệm, hoặc cả trường đặt chung cho các thầy cô.",
      "sinh-nhat": "Gom những người sinh cùng tháng rồi đặt một lần.",
    },
    canDe: "Shop cần biết gì để báo giá",
    can: [
      "Danh sách tên đúng dấu, vì shop chép y như vậy lên hình duyệt.",
      "Ngày bạn cần có quà trong tay.",
      "Giao về một chỗ hay nhiều chỗ.",
      "Màu bạn muốn, nếu đã có ý.",
    ],
    cachDat: "Xem cách đặt và trả tiền",
  },
  cachDat: {
    hanDe: "Nên nhắn trước bao lâu",
    hanTa: "Đã tính duyệt hình, in và giao. Tết các đơn vị giao hàng nghỉ sớm nên cần lâu hơn.",
    mauDe: "Lời nhắn web soạn sẵn",
    mauTa: "Đây là ví dụ cho bộ tặng mẹ. Tên, món và chữ trên món đổi theo bạn chọn.",
  },
  hoiDap: {
    tieuDe: "Hỏi đáp",
    moDau: "Những câu khách hay hỏi trước khi đặt. Chưa thấy câu bạn cần thì hỏi thẳng shop.",
    nhom: {
      mon: "Về món quà",
      chu: "Tên và màu",
      dat: "Đặt và trả tiền",
      giao: "Giao hàng",
      loi: "Khi có lỗi",
      rieng: "Dữ liệu của bạn",
    },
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
