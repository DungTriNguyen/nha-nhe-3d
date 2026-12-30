import { describe, expect, it } from "vitest";
import {
  catChu,
  docQua,
  linkQua,
  maQua,
  MON_TOI_DA,
  QUA_TRONG,
  RIENG_TU_TRONG,
  thamSoQua,
  themMon,
  tienQua,
  xetMon,
  type Qua,
} from "@/domain/chon-qua";
import { soanTinQua } from "@/domain/tin-nhan";

const mon = (slug: string, gia: number, toiDa: number | null = 10) => ({
  slug,
  ma: "P5-01",
  ten: slug,
  gia,
  khac: toiDa === null ? null : { toiDa },
});
const ds = [
  mon("binh", 220000),
  mon("tulip", 85000, 6),
  mon("dua", 90000, null),
  mon("nho", 10000),
  mon("a", 1),
  mon("b", 1),
  mon("c", 1),
];
const qua: Qua = {
  ten: "Mẹ",
  mon: [
    { slug: "binh", chu: null },
    { slug: "tulip", chu: "Mẹ ơi" },
  ],
};

describe("thêm món", () => {
  it("món đã có thì giữ nguyên chữ riêng, món lạ thì bỏ qua", () => {
    const moi = themMon(qua, ["tulip", "khong-co", "nho"], ds);
    expect(moi.qua.mon).toEqual([...qua.mon, { slug: "nho", chu: null }]);
    expect(moi.thua).toEqual([]);
  });
  it("quá số món thì trả lại phần thừa để báo, không tự bỏ im lặng", () => {
    const moi = themMon(qua, ["dua", "nho", "a", "b", "c"], ds);
    expect(moi.qua.mon).toHaveLength(MON_TOI_DA);
    expect(moi.thua).toEqual(["c"]);
  });
});

describe("chữ trên món", () => {
  const tulip = ds[1]!;
  it("tên dài quá thì báo, không tự bỏ", () => {
    expect(xetMon({ ten: "Bà ngoại" }, { slug: "tulip", chu: null }, tulip)).toEqual({
      loai: "qua-dai",
      dai: 8,
      toiDa: 6,
    });
    expect(xetMon({ ten: "Bà ngoại" }, { slug: "tulip", chu: "Bà" }, tulip)).toBeNull();
    expect(xetMon({ ten: "Bà ngoại" }, { slug: "tulip", chu: "" }, tulip)).toBeNull();
  });
  it("ký tự lạ thì báo, món không khắc thì bỏ qua", () => {
    expect(xetMon({ ten: "Mẹ ♥" }, { slug: "tulip", chu: null }, tulip)).toEqual({ loai: "ky-tu", kyTu: ["♥"] });
    expect(xetMon({ ten: "Nguyễn Phượng" }, { slug: "dua", chu: null }, ds[2]!)).toBeNull();
  });
  it("đếm theo chữ nhìn thấy, dấu gõ rời vẫn là một chữ", () => {
    expect(catChu("Trưởng Ẩn".normalize("NFD"), 9)).toBe("Trưởng Ẩn");
  });
});

describe("phần quà thành link và ngược lại", () => {
  it("mở link ra đúng món, đúng chữ, đúng mã", () => {
    for (const q of [
      qua,
      { ...qua, ten: "Bà Ngoại Út" },
      { ten: "Mẹ", mon: [{ slug: "binh", chu: "Mẹ của bé Na nhé" }] },
      { ten: "", mon: [{ slug: "tulip", chu: "" }] },
      QUA_TRONG,
    ]) {
      const lai = docQua(thamSoQua(q), ds);
      expect(lai).toEqual(q);
      expect(maQua(lai)).toBe(maQua(q));
    }
  });
  it("dấu gõ rời hay liền đều ra một mã, đổi một dấu là đổi mã", () => {
    expect(maQua({ ...qua, ten: "Mẹ".normalize("NFD") })).toBe(maQua(qua));
    expect(maQua({ ...qua, ten: "Me" })).not.toBe(maQua(qua));
    expect(maQua(qua)).toMatch(/^[0-9A-HJKMNP-TV-Z]{4}$/);
  });
  it("giá trị lạ thì bỏ, không làm hỏng trang", () => {
    const la = docQua(`?ten=${"<b>".repeat(50)}&mon=binh.binh.khong-co.tulip&chu4=An`, ds);
    expect([...la.ten].length).toBeLessThanOrEqual(14);
    expect(la.mon).toEqual([
      { slug: "binh", chu: null },
      { slug: "tulip", chu: "An" },
    ]);
    expect(docQua("", ds)).toEqual(QUA_TRONG);
    expect(docQua("?%E0%A4%A", ds)).toEqual(QUA_TRONG);
  });
});

describe("tiền và lời nhắn", () => {
  const rieng = { ngay: "2027-10-18", guiThang: true };
  it("ghi đủ món, mã, chữ, ngày, cách gửi, tiền, mã đối chiếu, link", () => {
    expect(tienQua(qua, ds)).toBe(305000);
    const tin = soanTinQua(qua, rieng, ds, "https://vi.du/xem-qua", "vi");
    for (const x of [
      "tặng Mẹ",
      '1. binh (P5-01), chữ "Mẹ", 220.000đ',
      'chữ "Mẹ ơi"',
      "Cần trước 18/10/2027.",
      "không kèm giá",
      "Tạm tính: 305.000đ, chưa gồm phí giao.",
      `Mã đối chiếu: ${maQua(qua)}`,
      "https://vi.du/xem-qua",
    ])
      expect(tin).toContain(x);
    expect(tin).not.toMatch(/giấy|nơ|thiệp/);
  });
  it("bản tiếng Anh không lẫn tiếng Việt", () => {
    const tin = soanTinQua({ ten: "Grace", mon: [] }, RIENG_TU_TRONG, ds, "x", "en");
    expect(tin).not.toMatch(/[À-ỹĐđ]/);
    expect(tin).toContain("Grace");
  });
  it("ngày cần và cách gửi không bao giờ nằm trong link", () => {
    expect(linkQua({ ...qua, ...rieng } as Qua)).not.toMatch(/2027|guiThang/);
  });
});
