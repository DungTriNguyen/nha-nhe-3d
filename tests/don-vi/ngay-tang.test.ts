import { describe, expect, it } from "vitest";
import dip from "@/content/dip.json";
import { amLich, cauAmLich, leSapToi, luiNgay, ngayTet, NHAN_TRUOC_NGAY, tenThu } from "@/domain/lich";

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
    expect(leSapToi(luc("2026-12-30"), 3)).toEqual([
      { le: "tet", ngay: "2027-02-06", nhanTruoc: "2027-01-25" },
      { le: "valentine", ngay: "2027-02-14", nhanTruoc: "2027-02-06" },
      { le: "8-3", ngay: "2027-03-08", nhanTruoc: "2027-02-28" },
    ]);
  });
  it("quá hạn nhắn thì bỏ, chưa tới lễ cũng bỏ", () => {
    expect(leSapToi(luc("2027-03-01"), 1)[0]!.le).toBe("20-10");
    expect(leSapToi(luc("2027-02-28"), 1)[0]!.le).toBe("8-3");
  });
  it("hạn nhắn khớp với trang dịp", () => {
    for (const d of dip)
      if (d.slug in NHAN_TRUOC_NGAY)
        expect(luiNgay(d.ngayLe, NHAN_TRUOC_NGAY[d.slug as keyof typeof NHAN_TRUOC_NGAY])).toBe(d.hanDat);
  });
});
