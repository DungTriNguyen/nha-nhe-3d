import { describe, expect, it } from "vitest";
import { getKho } from "@/data";
import { docDanhSach, rutTenDai, xetDanhSach } from "@/domain/danh-sach";
import { soanTinNhieu } from "@/domain/tin-nhan";
import { taoBoMon, taoDsBo } from "@/features/chon-qua";

const mon = [
  { slug: "a", ma: "P5-01", ten: "Hộp", gia: 1, khac: { toiDa: 8 } },
  { slug: "b", ma: "P5-02", ten: "Lịch", gia: 1, khac: { toiDa: 14 } },
  { slug: "c", ma: "P5-03", ten: "Đế", gia: 1, khac: null },
];

describe("đọc danh sách tên khách dán", () => {
  it("mỗi dòng một tên, bỏ dòng trống, khoảng trắng thừa, số thứ tự và gạch đầu dòng", () => {
    expect(docDanhSach("1. Hạnh\r\n2) Bảo  Anh\n\n  - Chị Hà\n• An\n")).toEqual(["Hạnh", "Bảo Anh", "Chị Hà", "An"]);
  });
  it("chép từ bảng tính thì lấy cột đầu tiên có chữ", () => {
    expect(docDanhSach("1\tHạnh\tKế toán\n2\tBảo\tKho")).toEqual(["Hạnh", "Bảo"]);
  });
  it("không cắt nhầm số nằm trong tên", () => {
    expect(docDanhSach("14.2\n3-Mẹ\n-An")).toEqual(["14.2", "3-Mẹ", "-An"]);
  });
});

describe("kiểm danh sách tên", () => {
  it("tên dài quá thì báo đúng món không vừa, món không ghi tên thì bỏ qua", () => {
    const [ngan, dai] = xetDanhSach(["Hạnh", "Minh Hạnh"], mon);
    expect(ngan).toEqual({ ten: "Hạnh", dong: 1, trungDong: null, khongVua: [], kyTu: [] });
    expect(dai).toMatchObject({ dong: 2, khongVua: ["Hộp"] });
  });
  it("tên trùng thì chỉ về dòng đầu tiên, không kể chữ hoa chữ thường", () => {
    expect(xetDanhSach(["Hạnh", "An", "HẠNH"], mon).map((x) => x.trungDong)).toEqual([null, null, 1]);
  });
  it("ký tự không in được thì báo, không tự bỏ", () => {
    expect(xetDanhSach(["An ♥"], mon)[0]).toMatchObject({ ten: "An ♥", kyTu: ["♥"], khongVua: [] });
  });
});

describe("rút tên dài", () => {
  it("giữ hai chữ cuối, vẫn dài thì một chữ cuối, tên đã vừa thì để nguyên", () => {
    expect(rutTenDai(["Nguyễn Thị Lan Chi", "Trần Nguyệt Quỳnh", "Hạnh", "Christopher"], mon)).toEqual([
      "Lan Chi",
      "Quỳnh",
      "Hạnh",
      "Christopher",
    ]);
  });
});

describe("lời nhắn đặt nhiều bộ", async () => {
  const k = getKho("vi");
  const ds = taoBoMon(await k.dsMon());
  const bo = taoDsBo(await k.dsBo()).find((b) => b.slug === "cho-dong-nghiep")!;
  const tin = (ten: string[], ngay = "") => soanTinNhieu({ ten, ngay }, bo, ds, "vi");

  it("có số bộ, mã món, từng tên theo thứ tự và ngày cần", () => {
    const t = tin(["Chị Hà", "Bảo"], "2027-10-18");
    expect(t).toContain("mình muốn đặt 2 bộ cho đồng nghiệp, mỗi bộ một tên:\n1. Chị Hà\n2. Bảo\n");
    for (const s of bo.mon) expect(t).toContain(ds.find((m) => m.slug === s)!.ma);
    expect(t).toContain("Cần trước 18/10/2027.");
  });
  it("tên không vừa thì ghi rõ trong lời nhắn để shop gợi ý", () => {
    expect(tin(["Nguyễn Thị Minh Hạnh"])).toMatch(/dài quá.*Nguyễn Thị Minh Hạnh/);
    expect(tin(["Hà"])).not.toMatch(/dài quá/);
  });
  it("chưa có tên nào thì để chỗ trống cho khách điền", () => {
    expect(tin([])).toMatch(/\nSố bộ: \n/);
  });
});
