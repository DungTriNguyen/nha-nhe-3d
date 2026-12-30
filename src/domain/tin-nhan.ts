import { chuanHoa } from "./chu-khac";
import { chuTrenMon, maQua, tienQua, type MonBan, type Qua, type RiengTu } from "./chon-qua";
import { dinhDangTien } from "./gia";
import { ngayDu } from "./lich";
import type { NgonNgu } from "./ngon-ngu";

const CAU = {
  vi: {
    mo: (ten: string) =>
      ten ? `Chào shop, mình muốn đặt quà in 3D tặng ${ten}:` : "Chào shop, mình muốn đặt quà in 3D:",
    chu: (chu: string) => `chữ "${chu}"`,
    tron: "để trơn, không có chữ",
    chuaChon: "Mình chưa chọn món, nhờ shop gợi ý.",
    ngay: "Cần trước",
    guiThang: "Gửi thẳng người nhận, không kèm giá. Mình trả đủ trước.",
    tong: "Tạm tính",
    chua: "chưa gồm phí giao",
    ma: "Mã đối chiếu",
    xem: "Xem lại",
    duyet: "Nhờ shop gợi ý màu và gửi hình duyệt trước khi in.",
  },
  en: {
    mo: (ten: string) =>
      ten ? `Hi, I would like 3D printed gifts for ${ten}:` : "Hi, I would like to order 3D printed gifts:",
    chu: (chu: string) => `text "${chu}"`,
    tron: "plain, no text",
    chuaChon: "I have not picked anything yet, please suggest something.",
    ngay: "Needed by",
    guiThang: "Ship straight to the recipient, no price inside. I pay in full first.",
    tong: "Estimate",
    chua: "delivery not included",
    ma: "Reference code",
    xem: "See the gift",
    duyet: "Please suggest colours and send me an approval image before printing.",
  },
} satisfies Record<NgonNgu, object>;

/** Lời mở đầu của các nút nhắn tin chung, để khách khỏi nghĩ mở lời ra sao. */
export const TIN_MO: Record<NgonNgu, { chung: string; nhieu: string }> = {
  vi: {
    chung: "Chào shop, mình muốn hỏi về ",
    nhieu:
      "Chào shop, mình muốn đặt nhiều món, mỗi món một tên.\nSố lượng: \nDịp: \nCần trước ngày: \nMón mình thích: ",
  },
  en: {
    chung: "Hi, I have a question about ",
    nhieu:
      "Hi, I would like several items, each with its own name.\nHow many: \nOccasion: \nNeeded by: \nItems I like: ",
  },
};

/** Lời nhắn đặt quà. Trang nào cũng gọi hàm này nên tên, mã món, chữ trên món không bao giờ bị thiếu. */
export function soanTinQua(qua: Qua, rieng: RiengTu, ds: readonly MonBan[], link: string, nn: NgonNgu): string {
  const c = CAU[nn];
  const mon = qua.mon.flatMap((x) => {
    const m = ds.find((y) => y.slug === x.slug);
    if (!m) return [];
    const chu = m.khac ? chuTrenMon(qua, x) : "";
    return `${m.ten} (${m.ma}), ${chu ? c.chu(chu) : c.tron}, ${dinhDangTien(m.gia, nn)}`;
  });
  const them = [
    ...(/^\d{4}-\d{2}-\d{2}$/.test(rieng.ngay) ? [`${c.ngay} ${ngayDu(rieng.ngay, nn)}.`] : []),
    ...(rieng.guiThang ? [c.guiThang] : []),
  ];
  return [
    c.mo(chuanHoa(qua.ten)),
    ...(mon.length ? mon.map((m, i) => `${i + 1}. ${m}`) : [c.chuaChon]),
    ...(them.length ? ["", ...them] : []),
    "",
    ...(mon.length ? [`${c.tong}: ${dinhDangTien(tienQua(qua, ds), nn)}, ${c.chua}.`] : []),
    `${c.ma}: ${maQua(qua)}`,
    `${c.xem}: ${link}`,
    c.duyet,
  ].join("\n");
}
