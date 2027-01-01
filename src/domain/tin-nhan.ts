import { chuanHoa } from "./chu-khac";
import { chuTrenMon, maQua, tienQua, type BoBan, type MonBan, type Qua, type RiengTu } from "./chon-qua";
import { xetDanhSach } from "./danh-sach";
import { dinhDangTien } from "./gia";
import { ngayDu } from "./lich";
import type { NgonNgu } from "./ngon-ngu";

const CAU = {
  vi: {
    mo: (ten: string) =>
      ten ? `Chào shop, mình muốn đặt quà in 3D tặng ${ten}:` : "Chào shop, mình muốn đặt quà in 3D:",
    chu: (chu: string) => `chữ "${chu}"`,
    tron: "để trơn, không có chữ",
    chuaChon: "Mình chưa chọn bộ nào, nhờ shop gợi ý.",
    ngay: "Cần trước",
    guiThang: "Gửi thẳng người nhận, không kèm giá. Mình trả đủ trước.",
    tong: "Tạm tính cả bộ",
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
    tong: "Estimate for the set",
    chua: "delivery not included",
    ma: "Reference code",
    xem: "See the gift",
    duyet: "Please suggest colours and send me an approval image before printing.",
  },
} satisfies Record<NgonNgu, object>;

/** Lời mở đầu của nút nhắn tin chung, để khách khỏi nghĩ mở lời ra sao. */
export const TIN_MO: Record<NgonNgu, string> = {
  vi: "Chào shop, mình muốn hỏi về ",
  en: "Hi, I have a question about ",
};

/** Lời nhắn đặt quà. Trang nào cũng gọi hàm này nên tên, mã món, chữ trên món không bao giờ bị thiếu. */
export function soanTinQua(qua: Qua, rieng: RiengTu, ds: readonly MonBan[], link: string, nn: NgonNgu): string {
  const c = CAU[nn];
  const mon = qua.mon.flatMap((x) => {
    const m = ds.find((y) => y.slug === x.slug);
    if (!m) return [];
    const chu = m.khac ? chuTrenMon(qua, x) : "";
    return `${m.ten} (${m.ma}), ${chu ? c.chu(chu) : c.tron}`;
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

const CAU_NHIEU = {
  vi: {
    mo: (so: number, bo: string) => `Chào shop, mình muốn đặt ${so} bộ ${bo}, mỗi bộ một tên:`,
    chuaCo: (bo: string) => `Chào shop, mình muốn đặt nhiều bộ ${bo}, mỗi bộ một tên.\nSố bộ: \nDịp: `,
    mon: "Mỗi bộ gồm",
    dai: "Tên dài quá chỗ ghi, nhờ shop gợi ý cách viết",
    cuoi: "Nhờ shop báo giá, ngày giao và gửi hình duyệt trước khi in.",
  },
  en: {
    mo: (so: number, bo: string) => `Hi, I would like ${so} of the gift set ${bo}, each with its own name:`,
    chuaCo: (bo: string) =>
      `Hi, I would like several of the gift set ${bo}, each with its own name.\nHow many sets: \nOccasion: `,
    mon: "In each set",
    dai: "These names are too long, please suggest how to write them",
    cuoi: "Please send me a price, a delivery date and an approval image before printing.",
  },
} satisfies Record<NgonNgu, object>;

/** Lời nhắn đặt nhiều bộ. Danh sách tên chỉ nằm ở đây, không vào link. */
export function soanTinNhieu(
  { ten, ngay }: { ten: readonly string[]; ngay: string },
  bo: BoBan & { ten: string },
  ds: readonly MonBan[],
  nn: NgonNgu,
): string {
  const c = CAU_NHIEU[nn];
  const mon = bo.mon.flatMap((s) => ds.find((m) => m.slug === s) ?? []);
  const tenBo = bo.ten.toLowerCase();
  const dai = xetDanhSach(ten, mon).filter((x) => x.khongVua.length);
  return [
    ten.length ? c.mo(ten.length, tenBo) : c.chuaCo(tenBo),
    ...ten.map((t, i) => `${i + 1}. ${t}`),
    "",
    `${c.mon}: ${mon.map((m) => `${m.ten} (${m.ma})`).join(", ")}.`,
    ...(dai.length ? [`${c.dai}: ${dai.map((x) => x.ten).join(", ")}.`] : []),
    ...(/^\d{4}-\d{2}-\d{2}$/.test(ngay) ? [`${CAU[nn].ngay} ${ngayDu(ngay, nn)}.`] : []),
    c.cuoi,
  ].join("\n");
}
