import { describe, expect, it } from "vitest";
import { chuanLink, lienHeSchema } from "@/domain/lien-he";

describe("chuẩn hóa link liên hệ", () => {
  it.each([
    ["zalo", "0912 345 678", "https://zalo.me/0912345678"],
    ["zalo", "+84 912.345.678", "https://zalo.me/0912345678"],
    ["zalo", "zalo.me/0912345678", "https://zalo.me/0912345678"],
    ["zalo", "https://zalo.me/1234567890123456789", "https://zalo.me/1234567890123456789"],
    ["messenger", "https://www.facebook.com/nhannhe3d?locale=vi_VN", "https://m.me/nhannhe3d"],
    ["messenger", "m.me/nhannhe3d/", "https://m.me/nhannhe3d"],
    ["messenger", "https://www.messenger.com/t/100089", "https://m.me/100089"],
    ["instagram", "@nhan.nhe", "https://www.instagram.com/nhan.nhe"],
    ["instagram", "https://instagram.com/nhan.nhe/", "https://www.instagram.com/nhan.nhe"],
    ["telegram", "t.me/nhannhe", "https://t.me/nhannhe"],
  ] as const)("%s: %s", (kenh, nhap, ra) => expect(chuanLink(kenh, nhap)).toBe(ra));

  it.each([
    ["zalo", "https://zalo.me.lua-dao.com/0912345678"],
    ["zalo", "javascript:alert(1)"],
    ["zalo", "091234"],
    ["zalo", "nhắn shop"],
    ["messenger", "https://zalo.me/0912345678"],
    ["messenger", "https://www.facebook.com/"],
    ["instagram", "https://www.instagram.com/"],
    ["telegram", "a b"],
  ] as const)("%s không nhận: %s", (kenh, nhap) => expect(chuanLink(kenh, nhap)).toBeNull());

  it("dữ liệu chỉ nhận link đã chuẩn hóa hoặc để trống", () => {
    const trong = { zalo: null, messenger: null, instagram: null, telegram: null };
    expect(lienHeSchema.safeParse(trong).success).toBe(true);
    expect(lienHeSchema.safeParse({ ...trong, zalo: "https://zalo.me/0912345678" }).success).toBe(true);
    for (const zalo of ["0912345678", "http://zalo.me/0912345678", "https://t.me/nhannhe", ""])
      expect(lienHeSchema.safeParse({ ...trong, zalo }).success).toBe(false);
  });
});
