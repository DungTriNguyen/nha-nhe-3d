import { describe, expect, it } from "vitest";
import { noiDungDangDung } from "@/data/noi-dung";
import { boEnSchema, boSchema, dipEnSchema, dipSchema, monEnSchema, monSchema } from "@/domain/mon";
import { LOAI_MUC, noiDungSchema, type ThayDoi } from "@/domain/noi-dung";
import { hoiDapEnSchema, hoiDapSchema, trangEnSchema, trangSchema } from "@/domain/trang";
import { docO, giaTriO, hienLuc, hienThayDoi, khoaO, O_SHOP, raChu, tenCuaO } from "@/features/quan-tri/o-nhap";

const o = (khoa: string) => O_SHOP.find((x) => khoaO(x) === khoa)!;
const doc = (khoa: string, chu: string) => {
  const kq = docO(o(khoa), chu);
  return kq.ok ? kq.gt : "SAI";
};

describe("ô trong trang Thông tin shop", () => {
  it("đủ mọi trường trong dữ liệu, và ô nào cũng có tên", () => {
    const co = O_SHOP.map(khoaO).sort();
    const can = (["lien-he", "nguoi-ban", "dieu-khoan"] as const).flatMap((tep) =>
      Object.keys(noiDungSchema.shape[tep].shape).map((t) => `${tep}.${t}`),
    );
    expect(co).toEqual(can.sort());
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
    const hien = (khoa: string, cu: unknown, moi: unknown) => {
      const { tep, truong } = o(khoa);
      return hienThayDoi({ tep, truong, cu, moi }, noiDungDangDung());
    };
    expect(hien("lien-he.zalo", null, "https://zalo.me/0912345678")).toEqual({
      cu: ["để trống"],
      moi: ["zalo.me/0912345678"],
    });
    expect(hien("dieu-khoan.datCocPhanTram", 50, 40)).toEqual({ cu: ["50%"], moi: ["40%"] });
    expect(hien("dieu-khoan.giaoHangNgay", [2, 5], [3, 3])).toEqual({ cu: ["2 đến 5 ngày"], moi: ["3 ngày"] });
  });
  it("giờ luôn theo Việt Nam", () => {
    const bayGio = Date.parse("2027-01-02T01:00:00Z");
    expect(hienLuc("2027-01-01T17:12:00Z", bayGio)).toBe("00:12 hôm nay");
    expect(hienLuc("2027-01-01T14:10:00Z", bayGio)).toBe("21:10 hôm qua");
    expect(hienLuc("2026-12-30T14:10:00Z", bayGio)).toBe("21:10 ngày 30/12/2026");
  });
});

describe("chỗ xem lại của các mục", () => {
  const nd = noiDungDangDung();
  const hien = (truong: string, cu: unknown, moi: unknown, tep: ThayDoi["tep"] = "mon") =>
    hienThayDoi({ tep, muc: "x", truong, cu, moi }, nd);
  const LUAT = {
    mon: [monSchema, monEnSchema],
    bo: [boSchema, boEnSchema],
    dip: [dipSchema, dipEnSchema],
    trang: [trangSchema, trangEnSchema],
    "hoi-dap": [hoiDapSchema, hoiDapEnSchema],
  } as const;

  it.each(LOAI_MUC)("trường nào của %s cũng có tên để đọc, kể cả bản tiếng Anh", (loai) => {
    const [vi, en] = LUAT[loai];
    // Hai trường này do máy tự ghi lúc đăng.
    for (const truong of Object.keys(vi.shape).filter((x) => !["capNhat", "boCu"].includes(x)))
      expect(tenCuaO({ tep: loai, truong })).not.toContain(".");
    for (const truong of Object.keys(en.shape))
      expect(tenCuaO({ tep: `en/${loai}`, truong })).toMatch(/^[^.]+, tiếng Anh$/);
  });
  it.each(LOAI_MUC)("%s viết ra chữ thường, không lộ kiểu dữ liệu hay địa chỉ", (loai) => {
    for (const x of nd[loai])
      for (const [truong, gt] of Object.entries(x)) {
        if (["slug", "slugCu", "capNhat", "boCu"].includes(truong)) continue;
        const ra = hien(truong, undefined, gt, loai).moi;
        expect([truong, ra.join(" ")]).toEqual([truong, expect.not.stringMatching(/[{}[\]]/)]);
        expect([truong, ra.filter((y) => /^[a-z0-9]+(-[a-z0-9]+)+$/.test(y))]).toEqual([truong, []]);
      }
  });
  it("đọc đúng giá trị của từng ô", () => {
    expect(hien("gia", 140_000, 99_000)).toEqual({ cu: ["140.000đ"], moi: ["99.000đ"] });
    expect(hien("kichThuocMm", [1, 2, 3], [4.5, 2, 3]).moi).toEqual(["4,5 × 2 × 3 mm"]);
    expect(hien("khac", { nhan: "Tên trên nắp", toiDa: 8 }, undefined).moi).toEqual(["để trống"]);
    expect(hien("khac", { nhan: "Name" }, { nhan: "Name on lid" }, "en/mon").moi).toEqual(["Name on lid"]);
    expect(hien("hanDat", "2027-10-10", "2027-10-08", "dip")).toEqual({ cu: ["10/10/2027"], moi: ["08/10/2027"] });
    expect(hien("boDau", undefined, "cho-me", "dip")).toEqual({ cu: ["để trống"], moi: ["Cho mẹ"] });
  });
  it("chốt một dòng đề xuất thì hiện đúng dòng đó, số đã điền", () => {
    const muc = (choDuyet?: true) => [
      { de: "Trả tiền", y: [{ chu: "Một" }, { chu: "Cọc {datCocPhanTram}%", choDuyet }] },
    ];
    expect(hien("muc", muc(true), muc(), "trang")).toEqual({ cu: ["Cọc 50% (Đề xuất)"], moi: ["Cọc 50%"] });
  });
  it("đoạn dài thì chỉ hiện dòng khác nhau, chỉ đổi thứ tự thì hiện đủ", () => {
    expect(hien("moTa", ["Một", "Hai"], ["Một", "Ba"])).toEqual({ cu: ["Hai"], moi: ["Ba"] });
    expect(hien("moTa", ["Một", "Hai"], ["Hai", "Một"])).toEqual({ cu: ["Một", "Hai"], moi: ["Hai", "Một"] });
  });
});
