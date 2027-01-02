import { describe, expect, it } from "vitest";
import { getKho, NGUON } from "@/data";
import { taoKho } from "@/data/dung-kho";
import { conThieu } from "@/domain/con-thieu";
import { dieuKhoanSchema, dienSo, nguoiBanSchema, type NguoiBan } from "@/domain/dieu-khoan";
import { coMuc, TEN_TRANG, type NoiDungTrang } from "@/domain/trang";
import dieuKhoan from "@/content/dieu-khoan.json";
import { ngayCapNhat } from "@/shared/config/trang-thong-tin";

const trong: NguoiBan = { ten: null, diaChi: null, maSoThue: null, dienThoai: null, email: null };
const du: NguoiBan = { ...trong, ten: "A", diaChi: "B", maSoThue: "0123456789" };
const khongKenh = { zalo: null, messenger: null, instagram: null, telegram: null };
const coKenh = { ...khongKenh, telegram: "https://t.me/shop" };
const khoan = dieuKhoanSchema.parse(dieuKhoan);

describe("chữ của các trang", () => {
  it("đủ mọi trang ở hai ngôn ngữ, số đã điền, cùng dòng đề xuất", async () => {
    for (const ten of TEN_TRANG) {
      const [vi, en] = await Promise.all([getKho("vi").trang(ten), getKho("en").trang(ten)]);
      const co = (t: NoiDungTrang) => t.muc.map((m) => m.y.map((y) => y.choDuyet ?? false));
      expect(co(en)).toEqual(co(vi));
      expect(vi.muc.length > 0).toBe(coMuc(ten));
      expect(
        JSON.stringify([vi, en].map((t) => [t.tieuDe, t.moDau, t.muc.map((m) => m.y.map((y) => y.chu))])),
      ).not.toMatch(/[{}]/);
    }
  });
  it("thiếu một trang, hoặc trang chủ không còn câu hỏi nào thì dừng", () => {
    const tho = NGUON.goc;
    expect(() => taoKho({ ...tho, trang: tho.trang.slice(1) })).toThrow(/trang-chu/);
    const hoiDap = tho.hoiDap.map((h) => ({ ...(h as object), trangChu: undefined }));
    expect(() => taoKho({ ...tho, hoiDap })).toThrow(/ít nhất một câu hỏi/);
  });
  it("điền số vào câu, tên lạ hay ngoặc lẻ thì dừng", () => {
    expect(dienSo("Cọc {datCocPhanTram}%, giao {giaoHangNgay}", khoan, "vi")).toBe("Cọc 50%, giao 2 đến 5 ngày");
    for (const chu of ["{tien}", "{toString}", "{", "a } b", "{tiền cọc}"])
      expect(() => dienSo(chu, khoan, "vi")).toThrow(/Không có con số/);
  });
  it("ngày cập nhật là ngày muộn nhất trong code, chữ của trang và các tệp trang đó in ra", () => {
    const ngay = (capNhat: string, sua = {}) => ngayCapNhat({ slug: "lien-he", capNhat }, sua);
    expect(ngay("2020-01-01")).toBe("2027-01-01");
    expect(ngay("2027-05-01")).toBe("2027-05-01");
    expect(ngay("2027-05-01", { "nguoi-ban": "2027-06-01", mon: "2027-07-01" })).toBe("2027-06-01");
  });
});

describe("việc còn thiếu trước khi mở bán", () => {
  const trang = (choDuyet?: true) =>
    ({ slug: "lien-he", muc: [{ de: "X", y: [{ chu: "Một" }, { chu: "Hai", choDuyet }] }] }) as unknown as NoiDungTrang;

  it("kể kênh nhắn, người bán và số dòng đề xuất", () => {
    expect(conThieu({ trang: [trang()], nguoiBan: du, lienHe: coKenh })).toEqual([]);
    expect(conThieu({ trang: [trang(true)], nguoiBan: { ...du, diaChi: null }, lienHe: khongKenh })).toEqual([
      { viec: "kenh" },
      { viec: "nguoi-ban", thieu: ["diaChi"] },
      { viec: "dong", trang: "lien-he", so: 1 },
    ]);
  });
  it("mã số thuế là 10 số, 13 số có gạch, hoặc 12 số định danh", () => {
    const hop = (maSoThue: string) => nguoiBanSchema.safeParse({ ...du, maSoThue }).success;
    for (const x of ["0123456789", "0123456789-001", "012345678901"]) expect(hop(x)).toBe(true);
    for (const x of ["", "123", "01234567890"]) expect(hop(x)).toBe(false);
  });
});
