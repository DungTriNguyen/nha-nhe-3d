import sharp from "sharp";
import { describe, expect, it } from "vitest";
import bang from "@/content/hoa-van.json";
import { khongDau } from "@/domain/khong-dau";
import { veHoaVan } from "../../scripts/ve-hoa-van";

const muc = async (x: string | Buffer) => sharp(x).ensureAlpha().extractChannel("alpha").raw().toBuffer();

describe("hoa văn vẽ lúc dựng web", () => {
  it("vẽ ra đúng như tệp đang có trong repo", async () => {
    for (const [ten, { tep, rong, cao, chuRong }] of Object.entries(bang)) {
      const { tep: moi, ...o } = await veHoaVan(ten);
      expect([ten, o.rong, o.cao]).toEqual([ten, rong, cao]);
      // Trình duyệt đo chữ ở cỡ 66 rồi nhân lên, máy dựng web đo ở cỡ 1000, nên lệch nhau vài phần nghìn.
      expect(Math.abs(o.chuRong - chuRong)).toBeLessThan(5);
      const [a, b] = await Promise.all([muc(`public/hoa-van/${tep}`), muc(moi)]);
      expect(a.length).toBe(b.length);
      // Mép chữ mỗi máy làm mịn một kiểu, nên chỉ đếm điểm ảnh khác hẳn.
      const lech = a.reduce((t, x, i) => t + Number(Math.abs(x - b[i]!) > 128), 0) / a.length;
      expect([ten, lech < 0.002]).toEqual([ten, true]);
    }
  });
  it("tên có dấu &, < vẫn vẽ được", async () => {
    expect((await veHoaVan("Hà & Vy")).rong).toBeGreaterThan(300);
    expect((await veHoaVan("A<B")).tep.length).toBeGreaterThan(500);
  });
  it("tên tệp, địa chỉ không dấu", () => {
    expect(khongDau("Đèn ngủ 2 lớp!")).toBe("den-ngu-2-lop");
    expect(khongDau("  Hộp quà – Mẹ ")).toBe("hop-qua-me");
  });
});
