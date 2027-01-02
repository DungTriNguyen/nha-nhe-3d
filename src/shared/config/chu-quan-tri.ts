import type { TepQuanTri } from "@/domain/noi-dung";
import { kenhNhan } from "./lien-he";

/** Chữ của trang quản trị. Tách riêng để máy khách không phải tải, và chỉ có tiếng Việt vì chỉ chủ shop dùng. */
export const chuQuanTri = {
  ten: "Quản trị",
  dangMo: "Đang mở…",
  taiLai: "Tải lại trang",
  xemWeb: "Xem web",
  veTongQuan: "Về trang Quản trị",
  boSua: "Bỏ sửa",
  giuNhap: "Giữ nháp",
  dangGiu: "Đang giữ…",
  xemLaiNCho: (n: number) => `Xem lại ${n} chỗ đã sửa`,
  nhan: { dangSua: "Đang sửa", chuaGiu: "Chưa giữ nháp" },

  tongQuan: {
    de: "Quản trị",
    shopTa: "Link nhắn tin, tên và địa chỉ người bán, tiền cọc, số ngày giao.",
    dangTa: "Xem các chỗ đã sửa, đăng lên web, quay lại bản cũ.",
    conThieu: (ds: string) => `Còn thiếu ${ds}.`,
    thieu: { link: "link nhắn tin", ten: "tên người bán", diaChi: "địa chỉ", maSoThue: "mã số thuế" },
    dangVao: (email: string) => `Đang vào bằng ${email}.`,
    dangXuat: "Đăng xuất",
  },

  tinhTrang: {
    chuaDang: "Web đang dùng nội dung có sẵn, bạn chưa đăng lần nào.",
    moiNhat: (luc: string) => `Web đang chạy bản mới nhất, đăng lúc ${luc}.`,
    dangDung: "Đã đăng. Cloudflare đang dựng lại web, thường mất 1 đến 2 phút. Trang này tự báo khi xong.",
    lau: "Web dựng lâu hơn thường lệ. Bấm Dựng lại, vẫn không được thì mở Cloudflare xem lần dựng gần nhất báo gì.",
    goiHong: "Đã lưu bản mới, nhưng chưa gọi được Cloudflare dựng web. Bấm Dựng lại để gọi lần nữa.",
    chuaNoi: "Đã lưu bản mới, nhưng chưa nối nút dựng web (DEPLOY_HOOK), nên web chưa tự đổi.",
    dungLai: "Dựng lại",
    moCloudflare: "Mở Cloudflare",
  },

  shop: {
    de: "Thông tin shop",
    nhom: {
      "lien-he": {
        de: "Link nhắn tin",
        ta: "Hiện ở nút Nhắn shop và trang Liên hệ. Để trống thì web ghi đang cập nhật.",
      },
      "nguoi-ban": { de: "Người bán", ta: "Hiện công khai ở trang Liên hệ." },
      "dieu-khoan": { de: "Con số trong chính sách", ta: "Sửa một lần, mọi trang có con số này đổi theo." },
    } satisfies Record<TepQuanTri, { de: string; ta: string }>,
    daGiu: "Đã giữ nháp. Web chưa đổi cho tới khi bạn đăng.",
    daBo: "Đã bỏ các chỗ vừa sửa.",
    layLai: "Lấy lại",
    conSai: (n: number) => `Còn ${n} ô chưa đúng.`,
  },

  xemLai: {
    de: "Xem lại và đăng",
    nCho: (n: number) => `${n} chỗ đã sửa`,
    khongCo: "Chưa có chỗ nào được sửa",
    khongCoTa: "Sửa ở trang Thông tin shop rồi bấm Giữ nháp, các chỗ đã sửa sẽ hiện ở đây.",
    conChuaGiu: (n: number) => `Còn ${n} ô chưa giữ nháp, chưa nằm trong lần đăng này.`,
    moShop: "Mở Thông tin shop",
    trenWeb: "Trên web",
    thanh: "Đổi thành",
    dang: "Đăng lên web",
    dangDang: "Đang đăng…",
    truocDe: "Các lần đăng trước",
    chuaLan: "Chưa đăng lần nào.",
    banGoc: "Nội dung có sẵn, trước lần đăng đầu",
    sua: (ds: string) => `Sửa ${ds}`,
    vaKhac: (n: number) => ` và ${n} chỗ khác`,
    banNay: "Bản mới nhất",
    quayLai: "Quay lại bản này",
    hoiBo: "Các chỗ đang sửa dở sẽ bị bỏ. Vẫn quay lại?",
    van: "Vẫn quay lại",
    thoi: "Thôi",
    daLay: "Đã lấy nội dung bản cũ. Xem lại ở trên rồi bấm Đăng lên web.",
    giongHet: "Bản đó giống hệt bản mới nhất, không có gì để đổi.",
  },

  /** Tên từng ô, dùng ở biểu mẫu, chỗ xem lại và tên các lần đăng. */
  o: {
    "lien-he.zalo": { ten: kenhNhan.zalo.ten, goiY: "Số điện thoại Zalo, hoặc link zalo.me" },
    "lien-he.messenger": { ten: kenhNhan.messenger.ten, goiY: "Link trang Facebook, hoặc link m.me" },
    "lien-he.instagram": { ten: kenhNhan.instagram.ten, goiY: "Link trang Instagram, hoặc @tên" },
    "lien-he.telegram": { ten: kenhNhan.telegram.ten, goiY: "Link t.me, hoặc @tên" },
    "nguoi-ban.ten": { ten: "Tên người bán", goiY: "Tên trên giấy đăng ký kinh doanh, hoặc họ tên" },
    "nguoi-ban.diaChi": { ten: "Địa chỉ" },
    "nguoi-ban.maSoThue": { ten: "Mã số thuế" },
    "nguoi-ban.dienThoai": { ten: "Số điện thoại", goiY: "Có thì mới hiện trên web" },
    "nguoi-ban.email": { ten: "Email", goiY: "Có thì mới hiện trên web" },
    "dieu-khoan.datCocPhanTram": { ten: "Tiền cọc" },
    "dieu-khoan.giaoHangNgay": { ten: "Hàng đi trên đường" },
    "dieu-khoan.suaHinhLan": { ten: "Sửa hình không tính tiền" },
    "dieu-khoan.baoLoiNgay": { ten: "Hạn khách báo lỗi", goiY: "Tính từ lúc khách nhận hàng" },
    "dieu-khoan.hoanTienNgay": { ten: "Hạn shop hoàn tiền" },
    "dieu-khoan.phanHoiNgay": { ten: "Hạn shop trả lời phản ánh" },
    "dieu-khoan.giaiQuyetNgay": { ten: "Hạn shop giải quyết phản ánh" },
  } as Record<string, { ten: string; goiY?: string } | undefined>,
  deTrong: "để trống",
  tu: "từ",
  den: "đến",

  /** Câu báo khi một ô điền chưa đúng. */
  sai: {
    zalo: "Chưa đọc được. Điền số điện thoại 10 số, hoặc link bắt đầu bằng zalo.me/",
    messenger: "Chưa đọc được. Chép link trang Facebook, dạng facebook.com/tên-trang",
    instagram: "Chưa đọc được. Chép link dạng instagram.com/tên",
    telegram: "Chưa đọc được. Chép link dạng t.me/tên",
    maSoThue: "Mã số thuế có 10 hoặc 12 số, chi nhánh thì thêm gạch và 3 số.",
    email: "Email chưa đúng, ví dụ ten@gmail.com",
    so: "Điền một số từ 1 trở lên.",
    phanTram: "Điền một số từ 0 đến 100.",
    khoang: "Điền hai số, số sau không nhỏ hơn số trước.",
    chung: "Ô này chưa đúng.",
  },

  /** Câu báo khi gọi máy chủ không được. */
  loi: {
    "chua-dang-nhap":
      "Chưa nhận ra bạn. Tải lại trang để đăng nhập. Vẫn vậy thì xem lại ACCESS_TEAM và ACCESS_AUD trên Cloudflare.",
    "het-phien": "Phiên đăng nhập đã hết. Tải lại trang để đăng nhập, những ô bạn vừa gõ vẫn còn.",
    "khong-goi-duoc": "Không gọi được máy chủ. Kiểm tra mạng rồi tải lại trang, những ô bạn vừa gõ vẫn còn.",
    "sai-nguon": "Máy chủ không nhận vì yêu cầu không đến từ trang này. Tải lại trang rồi thử lại.",
    "may-khac-vua-sua": "Nội dung vừa được sửa ở chỗ khác. Trang đã tải bản mới, bạn xem lại rồi bấm lần nữa.",
    "khong-co-gi": "Không có chỗ nào đã sửa để đăng.",
    "khong-thay": "Không thấy bản này nữa.",
    "loi-may-chu": "Máy chủ gặp lỗi. Thử lại sau ít phút.",
    "sai-noi-dung": (ta: string) => `Nội dung chưa đúng nên chưa lưu: ${ta}`,
  },

  caiDat: {
    de: "Còn bước cài đặt trên Cloudflare",
    ta: "Trang quản trị đang khóa cho tới khi đủ các thứ dưới đây. Cách làm từng bước nằm ở tệp docs/trang-quan-tri.md.",
    thu: {
      DB: "Kho dữ liệu D1, tự tạo khi deploy bản main. Cần thêm quyền D1 cho khóa build.",
      KHO: "Kho ảnh và nội dung R2, tự tạo khi deploy bản main. Cần bật R2 trước.",
      ACCESS_TEAM: "Tên đội Zero Trust",
      ACCESS_AUD: "Mã AUD của ứng dụng Access",
    } as Record<string, string>,
    chep: "Giá trị để chép:",
    chuaCoAccess: "Chưa thấy Cloudflare Access đứng trước trang này, nên chưa lấy được giá trị để chép.",
  },
} as const;
