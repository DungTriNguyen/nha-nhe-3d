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
  soLuong: {
    tieuDe: "A set for everyone, a name on each",
    moDau:
      "For a company, a class or a group of friends. Paste the list of names, see which ones are too long, and we reply with a price.",
    dipDe: "When people order in bulk",
    dip: {
      "8-3": "One set for each woman in the team, with her own name, so nobody picks up the wrong one.",
      "20-10": "The whole office chips in and orders once for every woman there.",
      "20-11": "One set from each class, or one order for every teacher in the school.",
      "sinh-nhat": "Put everyone born in the same month into one order.",
    },
    canDe: "What we need for a price",
    can: [
      "The names with every accent, because we copy them as written onto the approval image.",
      "The day you need the gifts in hand.",
      "One delivery address or several.",
      "Colours, if you have some in mind.",
    ],
    cachDat: "See how ordering and payment work",
  },
  cachDat: {
    hanDe: "How early to message us",
    hanTa:
      "This covers the approval image, printing and delivery. Carriers stop early before Lunar New Year, so allow more time.",
    mauDe: "The message this site writes",
    mauTa: "An example for the set for Mum. The name, items and text follow what you pick.",
  },
  hoiDap: {
    tieuDe: "Common questions",
    moDau: "What people ask before ordering. If your question is not here, just ask us.",
    nhom: {
      mon: "About the gifts",
      chu: "Names and colours",
      dat: "Ordering and payment",
      giao: "Delivery",
      loi: "If something is wrong",
      rieng: "Your data",
    },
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
