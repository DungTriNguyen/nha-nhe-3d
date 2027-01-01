import { describe, expect, it } from "vitest";
import { noiDungDangDung } from "@/data/noi-dung";
import { noiDungSchema, TEP_QUAN_TRI } from "@/domain/noi-dung";
import { docO, giaTriO, hienGiaTri, hienLuc, khoaO, O_SHOP, raChu, tenCuaO } from "@/features/quan-tri/o-nhap";

const o = (khoa: string) => O_SHOP.find((x) => khoaO(x) === khoa)!;
const doc = (khoa: string, chu: string) => {
  const kq = docO(o(khoa), chu);
  return kq.ok ? kq.gt : "SAI";
};

describe("ô trong trang Thông tin shop", () => {
  it("đủ mọi trường trong dữ liệu, trừ cờ demo, và ô nào cũng có tên", () => {
    const co = O_SHOP.map(khoaO).sort();
    const can = TEP_QUAN_TRI.flatMap((tep) => Object.keys(noiDungSchema.shape[tep].shape).map((t) => `${tep}.${t}`));
    expect(co).toEqual(can.filter((x) => x !== "dieu-khoan.demo").sort());
    for (const x of O_SHOP) expect(tenCuaO(x)).not.toBe(khoaO(x));
  });
  it("viết ra rồi đọc lại vẫn đúng giá trị đang lưu", () => {
    const nd = noiDungDangDung();
    for (const x of O_SHOP) expect(doc(khoaO(x), raChu(giaTriO(nd, x)))).toEqual(giaTriO(nd, x));
  });
  it("nhận chữ gõ kiểu thường gặp, để trống thành null", () => {
    expect(doc("lien-he.zalo", " 0912 345 678 ")).toBe("https://zalo.me/0912345678");
    expect(doc("lien-he.zalo", "  ")).toBeNull();
    expect(doc("nguoi-ban.ten", "  Nguyễn   Văn A ")).toBe("Nguyễn Văn A");
    expect(doc("nguoi-ban.maSoThue", "0312 345 678")).toBe("0312345678");
    expect(doc("nguoi-ban.email", "")).toBeNull();
    expect(doc("dieu-khoan.datCocPhanTram", "0")).toBe(0);
    expect(doc("dieu-khoan.giaoHangNgay", "3-3")).toEqual([3, 3]);
  });
  it("chữ sai thì báo, không tự sửa thành số khác", () => {
    for (const [khoa, chu] of [
      ["lien-he.zalo", "zalo.me/abc"],
      ["lien-he.messenger", "https://lua-dao.com/shop"],
      ["nguoi-ban.maSoThue", "12345"],
      ["nguoi-ban.email", "abc"],
      ["dieu-khoan.datCocPhanTram", "150"],
      ["dieu-khoan.datCocPhanTram", ""],
      ["dieu-khoan.baoLoiNgay", "0"],
      ["dieu-khoan.baoLoiNgay", "7 ngày"],
      ["dieu-khoan.giaoHangNgay", "5-2"],
      ["dieu-khoan.giaoHangNgay", "5-"],
    ] as const)
      expect([khoa, chu, doc(khoa, chu)]).toEqual([khoa, chu, "SAI"]);
  });
  it("giá trị viết ra cho người đọc", () => {
    expect(hienGiaTri(o("lien-he.zalo"), "https://zalo.me/0912345678")).toBe("zalo.me/0912345678");
    expect(hienGiaTri(o("nguoi-ban.ten"), null)).toBe("để trống");
    expect(hienGiaTri(o("dieu-khoan.datCocPhanTram"), 50)).toBe("50%");
    expect(hienGiaTri(o("dieu-khoan.giaoHangNgay"), [2, 5])).toBe("2 đến 5 ngày");
    expect(hienGiaTri(o("dieu-khoan.giaoHangNgay"), [3, 3])).toBe("3 ngày");
  });
  it("giờ luôn theo Việt Nam", () => {
    const bayGio = Date.parse("2027-01-02T01:00:00Z");
    expect(hienLuc("2027-01-01T17:12:00Z", bayGio)).toBe("00:12 hôm nay");
    expect(hienLuc("2027-01-01T14:10:00Z", bayGio)).toBe("21:10 hôm qua");
    expect(hienLuc("2026-12-30T14:10:00Z", bayGio)).toBe("21:10 ngày 30/12/2026");
  });
});
