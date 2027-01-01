import { describe, expect, it } from "vitest";
import {
  boDangChon,
  boHetMon,
  catChu,
  chonBo,
  docQua,
  linkQua,
  maQua,
  QUA_TRONG,
  RIENG_TU_TRONG,
  thamSoQua,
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
const ds = [mon("binh", 220000), mon("tulip", 85000, 6), mon("dua", 90000, null), mon("nho", 10000)];
const hoa = { slug: "hoa", mon: ["binh", "tulip"] };
const khac = { slug: "khac", mon: ["dua", "nho"] };
const dsBo = [hoa, khac];
const qua: Qua = {
  ten: "Mẹ",
  mon: [
    { slug: "binh", chu: null },
    { slug: "tulip", chu: "Mẹ ơi" },
  ],
};

describe("chọn bộ", () => {
  it("chọn bộ nào thì có đủ món của đúng bộ đó, bộ cũ được thay hẳn", () => {
    const moi = chonBo(qua, khac);
    expect(moi).toEqual({
      ten: "Mẹ",
      mon: [
        { slug: "dua", chu: null },
        { slug: "nho", chu: null },
      ],
    });
    expect(boDangChon(moi, dsBo)).toBe(khac);
  });
  it("chọn lại bộ đang có thì giữ chữ riêng, bỏ bộ thì giữ tên", () => {
    expect(chonBo(qua, hoa)).toEqual(qua);
    expect(boHetMon(qua)).toEqual({ ten: "Mẹ", mon: [] });
    expect(boDangChon(boHetMon(qua), dsBo)).toBeUndefined();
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
      chonBo({ ten: "", mon: [] }, khac),
      {
        ten: "Mẹ",
        mon: [
          { slug: "binh", chu: "Mẹ của bé Na nhé" },
          { slug: "tulip", chu: "" },
        ],
      },
      QUA_TRONG,
    ]) {
      const lai = docQua(thamSoQua(q), dsBo);
      expect(lai).toEqual(q);
      expect(maQua(lai)).toBe(maQua(q));
    }
  });
  it("dấu gõ rời hay liền đều ra một mã, đổi một dấu là đổi mã", () => {
    expect(maQua({ ...qua, ten: "Mẹ".normalize("NFD") })).toBe(maQua(qua));
    expect(maQua({ ...qua, ten: "Me" })).not.toBe(maQua(qua));
    expect(maQua(qua)).toMatch(/^[0-9A-HJKMNP-TV-Z]{4}$/);
  });
  it("link có món lẻ, thừa món, hay món của hai bộ thì không nhận, vì shop chỉ bán cả bộ", () => {
    for (const m of ["binh", "binh.tulip.nho", "binh.nho", "tulip.binh", "binh.binh", "khong-co.tulip"])
      expect(docQua(`?ten=An&mon=${m}`, dsBo)).toEqual({ ten: "An", mon: [] });
  });
  it("giá trị lạ thì bỏ, không làm hỏng trang", () => {
    const la = docQua(`?ten=${"<b>".repeat(50)}&mon=binh.tulip&chu2=An&chu4=Lạ`, dsBo);
    expect([...la.ten].length).toBeLessThanOrEqual(14);
    expect(la.mon).toEqual([
      { slug: "binh", chu: null },
      { slug: "tulip", chu: "An" },
    ]);
    expect(docQua("", dsBo)).toEqual(QUA_TRONG);
    expect(docQua("?%E0%A4%A", dsBo)).toEqual(QUA_TRONG);
  });
});

describe("tiền và lời nhắn", () => {
  const rieng = { ngay: "2027-10-18", guiThang: true };
  it("ghi đủ món, mã, chữ, ngày, cách gửi, tiền, mã đối chiếu, link", () => {
    expect(tienQua(qua, ds)).toBe(305000);
    const tin = soanTinQua(qua, rieng, ds, "https://vi.du/xem-qua", "vi");
    for (const x of [
      "tặng Mẹ",
      '1. binh (P5-01), chữ "Mẹ"',
      'chữ "Mẹ ơi"',
      "Cần trước 18/10/2027.",
      "không kèm giá",
      "Tạm tính cả bộ: 305.000đ, chưa gồm phí giao.",
      `Mã đối chiếu: ${maQua(qua)}`,
      "https://vi.du/xem-qua",
    ])
      expect(tin).toContain(x);
    expect(tin).not.toMatch(/giấy|nơ|thiệp/);
    // Giá từng món không hiện, để khách khỏi nghĩ mua lẻ được.
    expect(tin).not.toContain("220.000đ");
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
