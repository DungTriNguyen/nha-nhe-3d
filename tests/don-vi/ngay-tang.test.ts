import { describe, expect, it } from "vitest";
import dip from "@/content/dip.json";
import {
  amLich,
  cauAmLich,
  cauLich,
  cauLichCoDinh,
  dipKyToi,
  leSapToi,
  ngayLechLich,
  ngayTet,
  nhanTruoc,
  NHAN_TRUOC_NGAY,
  tenThu,
} from "@/domain/lich";

const luc = (iso: string) => Date.parse(`${iso}T05:00:00Z`);

describe("âm lịch", () => {
  it.each([
    [2023, "2023-01-22"],
    [2024, "2024-02-10"],
    [2025, "2025-01-29"],
    [2026, "2026-02-17"],
    [2027, "2027-02-06"],
    [2028, "2028-01-26"],
    [2030, "2030-02-02"],
  ])("Tết %i", (nam, ngay) => expect(ngayTet(nam)).toBe(ngay));

  it("Trung thu và tháng nhuận", () => {
    expect(amLich("2025-10-06")).toEqual({ ngay: 15, thang: 8, nhuan: false, nam: 2025 });
    expect(amLich("2025-07-25")).toEqual({ ngay: 1, thang: 6, nhuan: true, nam: 2025 });
  });
  it("câu ghi trên tờ lịch", () => {
    expect(cauAmLich("2027-02-06", "vi")).toBe("Mùng 1 tháng Giêng, Đinh Mùi");
    expect(cauAmLich("2027-02-06", "en")).toBe("Lunar 1/1");
    expect(tenThu("2027-02-14", "vi")).toBe("Chủ nhật");
  });
});

describe("ngày lễ sắp tới", () => {
  it("cuối năm thì sang Tết, Valentine, 8/3", () => {
    expect(leSapToi(luc("2026-12-30"), 3, NHAN_TRUOC_NGAY)).toEqual([
      { le: "tet", ngay: "2027-02-06", nhanTruoc: "2027-01-25" },
      { le: "valentine", ngay: "2027-02-14", nhanTruoc: "2027-02-06" },
      { le: "8-3", ngay: "2027-03-08", nhanTruoc: "2027-02-28" },
    ]);
  });
  it("quá hạn nhắn thì bỏ, chưa tới lễ cũng bỏ", () => {
    expect(leSapToi(luc("2027-03-01"), 1, NHAN_TRUOC_NGAY)[0]!.le).toBe("20-10");
    expect(leSapToi(luc("2027-02-28"), 1, NHAN_TRUOC_NGAY)[0]!.le).toBe("8-3");
  });
  it("trang chủ theo đúng hạn ghi ở dịp, dịp chưa có trang thì theo số mặc định", () => {
    const truoc = nhanTruoc(dip.map((d) => (d.slug === "8-3" ? { ...d, hanDat: "2027-02-20" } : d)));
    expect(truoc).toEqual({ ...NHAN_TRUOC_NGAY, "8-3": 16 });
    expect(leSapToi(luc("2027-02-20"), 1, truoc)[0]).toMatchObject({ le: "8-3", nhanTruoc: "2027-02-20" });
    expect(nhanTruoc(dip.map((d) => (d.slug === "sinh-nhat" ? { ...d, nhanTruoc: 15 } : d)))["sinh-nhat"]).toBe(15);
    expect(leSapToi(luc("2027-02-21"), 1, truoc)[0]!.le).toBe("20-10");
  });
});

describe("trang dịp tự sang năm sau", () => {
  const d = { slug: "20-10", ngayLe: "2027-10-20", moTu: "2027-08-20", hanDat: "2027-10-10" };
  it("chưa qua ngày lễ thì giữ nguyên, kể cả đúng ngày", () => {
    expect(dipKyToi(d, luc("2026-12-30"))).toEqual(d);
    expect(dipKyToi(d, luc("2027-10-20"))).toEqual(d);
  });
  it("qua ngày lễ thì cả ba ngày sang năm sau, tính cả năm nhuận", () => {
    const toi = { ...d, ngayLe: "2028-10-20", moTu: "2028-08-20", hanDat: "2028-10-10" };
    expect(dipKyToi(d, luc("2027-10-21"))).toEqual(toi);
    expect(cauLich(dipKyToi(d, luc("2027-10-21")), luc("2027-10-21"), "vi")).toBe("Nhận đặt từ 20/8");
    expect(dipKyToi(d, luc("2030-11-01")).ngayLe).toBe("2031-10-20");
  });
  it("câu dựng sẵn ghi đúng ngày mở và hạn đặt, chỉ ra ngày viết tay không khớp lịch", () => {
    expect(cauLichCoDinh(d, "vi")).toBe("Nhận đặt từ 20/8, nhắn trước 10/10.");
    expect(cauLichCoDinh(d, "en")).toBe("Orders open 20 August, message us before 10 October.");
    expect(cauLichCoDinh({}, "vi")).toBeNull();
    expect(cauLichCoDinh({ nhanTruoc: 9 }, "vi")).toBe("Nhận đặt quanh năm, nhắn trước ngày sinh 9 ngày.");
    expect(cauLichCoDinh({ nhanTruoc: 9 }, "en")).toBe("Orders open all year, message us 9 days before the birthday.");
    expect(cauLichCoDinh({ nhanTruoc: 1 }, "en")).toContain("1 day before");
    expect(ngayLechLich("Quà 20/10, nhắn trước 12/10 hoặc 12/10.", d, "vi")).toEqual(["12/10"]);
    expect(ngayLechLich("For 20 October, message us before 12 October.", d, "en")).toEqual(["12 October"]);
    expect(ngayLechLich("Ngày 20/10/2027, từ 20/8 tới 10/10.", d, "vi")).toEqual([]);
  });
  it("Tết đi theo âm lịch, dịp không có trong danh sách ngày lễ thì giữ nguyên", () => {
    const tet = { slug: "tet", ngayLe: "2027-02-06", moTu: "2026-12-01", hanDat: "2027-01-25" };
    expect(dipKyToi(tet, luc("2027-02-07"))).toMatchObject({ ngayLe: "2028-01-26", hanDat: "2028-01-14" });
    const rieng = { ...d, slug: "khai-truong" };
    expect(dipKyToi(rieng, luc("2028-01-01"))).toEqual(rieng);
  });
  it("trang chủ và trang dịp chỉ cùng một ngày lễ", () => {
    for (const nay of ["2027-01-01", "2027-10-05", "2027-10-25", "2028-05-01"]) {
      const o = leSapToi(luc(nay), 5, NHAN_TRUOC_NGAY).find((x) => x.le === "20-10")!;
      expect(dipKyToi(d, luc(nay))).toMatchObject({ ngayLe: o.ngay, hanDat: o.nhanTruoc });
    }
  });
});
