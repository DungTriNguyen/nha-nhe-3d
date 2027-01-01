import { describe, expect, it } from "vitest";
import { getKho } from "@/data";
import { conThieuTruocKhiMo, nguoiBanSchema, type ChinhSach, type NguoiBan } from "@/domain/dieu-khoan";
import { DS_TRANG } from "@/shared/config/trang-thong-tin";

/** Chữ của các trang này nằm ở shared/config/chu-trang.ts hoặc hoi-dap.json. */
const KHONG_CO_CHU = ["nguon-mau", "so-luong", "hoi-dap"];
const trong: NguoiBan = { ten: null, diaChi: null, maSoThue: null, dienThoai: null, email: null };
const du: NguoiBan = { ...trong, ten: "A", diaChi: "B", maSoThue: "0123456789" };
const trang = (choDuyet?: true): ChinhSach => ({
  slug: "x",
  tieuDe: "X",
  moDau: "X",
  muc: [{ de: "X", y: [{ chu: "Một" }, { chu: "Hai", choDuyet }] }],
});

describe("trang chính sách", () => {
  it("còn dòng đề xuất hoặc thiếu người bán thì chưa bỏ demo được", () => {
    expect(conThieuTruocKhiMo([trang()], du)).toEqual([]);
    expect(conThieuTruocKhiMo([trang(true)], du)).toEqual(["x còn 1 dòng đề xuất chưa chốt"]);
    expect(conThieuTruocKhiMo([trang()], trong)).toHaveLength(3);
  });
  it("mã số thuế là 10 số, 13 số có gạch, hoặc 12 số định danh", () => {
    const hop = (maSoThue: string) => nguoiBanSchema.safeParse({ ...du, maSoThue }).success;
    for (const x of ["0123456789", "0123456789-001", "012345678901"]) expect(hop(x)).toBe(true);
    for (const x of ["", "123", "01234567890"]) expect(hop(x)).toBe(false);
  });
  it("trang nào cũng có nội dung ở hai ngôn ngữ, số đã điền, cùng dòng đề xuất", async () => {
    for (const t of DS_TRANG.filter((x) => !KHONG_CO_CHU.includes(x))) {
      const [vi, en] = await Promise.all([getKho("vi").chinhSach(t), getKho("en").chinhSach(t)]);
      const co = (c: ChinhSach) => c.muc.map((m) => m.y.map((y) => y.choDuyet ?? false));
      expect(co(en)).toEqual(co(vi));
      expect(JSON.stringify([vi, en].map((c) => c.muc.map((m) => m.y.map((y) => y.chu))))).not.toMatch(/[{}]/);
    }
  });
});
