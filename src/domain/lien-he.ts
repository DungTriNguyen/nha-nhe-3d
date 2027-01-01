import { z } from "zod";

/** Các kênh nhắn shop, theo thứ tự hiện trên web. */
export const DS_KENH = ["zalo", "messenger", "instagram", "telegram"] as const;
export type Kenh = (typeof DS_KENH)[number];

/** may: tên miền được nhận. ten: tên tài khoản hợp lệ. goc: link chuẩn lưu lại. */
const LUAT: Record<Kenh, { goc: string; may: readonly string[]; ten: RegExp }> = {
  zalo: { goc: "https://zalo.me/", may: ["zalo.me"], ten: /^(0\d{9}|[1-9]\d{9,20})$/ },
  messenger: {
    goc: "https://m.me/",
    may: ["m.me", "facebook.com", "m.facebook.com", "fb.com", "messenger.com"],
    ten: /^[\w.-]{3,60}$/,
  },
  instagram: { goc: "https://www.instagram.com/", may: ["instagram.com", "ig.me"], ten: /^[\w.]{1,30}$/ },
  telegram: { goc: "https://t.me/", may: ["t.me", "telegram.me"], ten: /^\w{5,32}$/ },
};

/**
 * Nhận link, tên tài khoản hoặc số Zalo như người ta hay chép, trả về link chuẩn.
 * Không đúng kênh hoặc không đọc được thì trả null.
 */
export function chuanLink(kenh: Kenh, nhap: string): string | null {
  const { goc, may, ten } = LUAT[kenh];
  let chu = nhap.trim();
  if (/^(https?:\/\/)?[\w-]+(\.[\w-]+)+\//i.test(chu)) {
    const diaChi = /^https?:/i.test(chu) ? chu : `https://${chu}`;
    if (!URL.canParse(diaChi)) return null;
    const url = new URL(diaChi);
    if (!may.includes(url.hostname.replace(/^www\./, ""))) return null;
    // messenger.com/t/<tên> và ig.me/m/<tên> có thêm một chữ cái ở giữa.
    const phan = url.pathname.split("/").filter(Boolean);
    if (phan.length === 2 && /^[tm]$/.test(phan[0]!)) phan.shift();
    if (phan.length !== 1) return null;
    chu = phan[0]!;
  } else if (kenh === "zalo") chu = chu.replace(/[\s.-]/g, "").replace(/^\+?84(?=\d{9}$)/, "0");
  else chu = chu.replace(/^@/, "");
  return ten.test(chu) ? goc + chu : null;
}

const oLink = (kenh: Kenh) =>
  z
    .string()
    .refine((x) => chuanLink(kenh, x) === x)
    .nullable();

/** Chưa có link thì để null: web vẫn soạn và chép lời nhắn, nút ghi "đang cập nhật". */
export const lienHeSchema = z.object({
  zalo: oLink("zalo"),
  messenger: oLink("messenger"),
  instagram: oLink("instagram"),
  telegram: oLink("telegram"),
});
export type LienHe = z.infer<typeof lienHeSchema>;
