import type { ChuTrang } from "./chu-trang";

/** Bản tiếng Anh của chu-trang.ts. */
export const chuTrangEn: ChuTrang = {
  trangChu: {
    moTa: "3D printed gift sets of three with the name of the recipient, for your mum, partner, teacher or colleague. Type a name, pick a set and message us.",
  },
  xemQua: {
    tieuDe: "Your gift list",
    moTa: "The gifts saved in this link: the recipient's name, the 3D printed items, the text on each one and a reference code for messaging us.",
  },
  chinhSach: {
    capNhat: (ngay) => `Updated ${ngay}`,
    deXuat: "Proposed",
    deXuatTa: "We are not open yet. Lines marked “Proposed” are still being decided and are not promises.",
  },
  lienHe: {
    kenhDe: "Message us",
    kenhTa: "This site writes the message for you. Copy it and paste it into the chat.",
    nguoiBanDe: "Seller",
    ten: "Name",
    diaChi: "Address",
    maSoThue: "Tax code",
    dienThoai: "Phone",
    email: "Email",
    dangCapNhat: "Coming soon",
  },
  nguonMau: {
    tieuDe: "Design and photo credits",
    moDau:
      "Most items on this site are printed from designs shared online under licences that allow selling prints and making changes. This page names each designer.",
    mauDe: "Designs",
    mauTa: "Tap a design name to open the designer's original page.",
    doiDe: "What we change",
    doi: [
      "We add the name, and sometimes fill in a flat area so the text has room.",
      "We scale the item up or down or change the colour to match your order.",
      "If the original is under CC BY-SA, our edited files and photos are under that same licence.",
      "None of the designers here endorse or are connected with us. For questions about an order, message us, not the designer.",
    ],
    anhDe: "Photos",
    anhTa:
      "Item photos show the designers' own prints, under the same licences listed above. We cut out the background of some photos and placed them on a coloured name pattern, and changed nothing on the items. We will replace them with photos of our prints. Names in the photos are the designers' examples.",
    tacGiaDe: "Are you one of the designers?",
    tacGiaTa:
      "If you want your credit changed, a link updated, or your design and photos taken down, message us and we will do it.",
  },
};
