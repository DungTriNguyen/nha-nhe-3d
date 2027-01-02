import { describe, expect, it } from "vitest";
import { noiDungDangDung } from "@/data/noi-dung";
import { docAnh, docForm, docHinh, ghiAnh, ghiHinh, raForm, type ChuForm } from "@/features/quan-tri/mon-form";

const nd = noiDungDangDung();
const song = nd.mon.map((mon) => ({ mon, en: nd["en/mon"][mon.slug]! }));
const A = song[0]!;
const BO = [{ slug: "cho-me", ten: "Cho mẹ", tenMau: "Cô Hạnh", mon: [A.mon.slug] }];
const sua = (them: ChuForm) => docForm(A, { ...raForm(A), ...them }, BO);
const saiO = (them: ChuForm) => Object.keys(sua(them).sai ?? {});

const ANH_THAT = {
  tep: "tai-0123456789abcdef-1200x900",
  loai: "that",
  ta: "Món in xong đặt trên bàn gỗ",
  taEn: "The finished print on a table",
} as const;

describe("biểu mẫu sửa món", () => {
  it("mở ra rồi lưu lại thì không có gì đổi, với mọi món đang có", () => {
    for (const s of song) {
      const kq = docForm(s, raForm(s), []);
      expect(kq.sai).toBeNull();
      expect(JSON.stringify(kq.song)).toBe(JSON.stringify(s));
      expect(raForm(kq.song!)).toEqual(raForm(s));
    }
  });
  it("đọc đúng chữ gõ kiểu thường gặp", () => {
    const { song: s } = sua({
      ten: "  Hộp   quà nhỏ ",
      gia: "1.250.000đ",
      kichThuocMm: "12,5-80-60",
      soNgay: "3-3",
      moTa: `${"Đoạn một dài hơn bốn mươi ký tự cho đủ luật của web."}\n\n  ${"Đoạn hai cũng dài hơn bốn mươi ký tự cho đủ luật."}  `,
    });
    expect(s!.mon).toMatchObject({ ten: "Hộp quà nhỏ", gia: 1_250_000, kichThuocMm: [12.5, 80, 60], soNgay: [3, 3] });
    expect(s!.mon.moTa).toHaveLength(2);
    expect(sua({ gia: "95000" }).song!.mon.gia).toBe(95_000);
  });
  it("sai ô nào thì báo đúng ô đó, và không trả về dữ liệu", () => {
    for (const [o, chu] of [
      ["ten", "A"],
      ["cauTa", "Ngắn quá"],
      ["viSao", ""],
      ["gia", "140k"],
      ["gia", "0"],
      ["gia", "1.40.000"],
      ["kichThuocMm", "110-110-"],
      ["kichThuocMm", "0-110-60"],
      ["nhua", ""],
      ["soNgay", "5-2"],
      ["soNgay", "3-"],
      ["khac.nhan", ""],
      ["khac.toiDa", "1"],
      ["khac.toiDa", "21"],
      ["seo.tieuDe", "x".repeat(71)],
      ["seo.moTa", "Ngắn"],
      ["en.ten", ""],
      ["en.ten", "Hộp nhỏ"],
      ["en.seo.moTa", "Too short"],
      ["en.khac.nhan", ""],
    ] as const) {
      expect([o, chu, saiO({ [o]: chu })]).toEqual([o, chu, [o]]);
      expect(sua({ [o]: chu }).song).toBeNull();
    }
  });
  it("lời tả hai thứ tiếng phải cùng số dòng", () => {
    const them = `${raForm(A).moTa}\nThêm một đoạn nữa dài hơn bốn mươi ký tự cho đủ luật.`;
    expect(sua({ moTa: them }).sai).toEqual({ "en.moTa": "Cần đúng 3 dòng như bản tiếng Việt." });
  });
  it("tên mẫu của bộ phải vừa chỗ ghi tên", () => {
    expect(sua({ "khac.toiDa": "7" }).sai).toBeNull();
    expect(sua({ "khac.toiDa": "6" }).sai!["khac.toiDa"]).toContain("Cô Hạnh");
  });
  it("bỏ chỗ ghi tên hoặc ảnh tách nền thì bản tiếng Anh bỏ theo", () => {
    const { song: s } = sua({ khac: "", hinh: "" });
    expect(s!.mon.khac).toBeUndefined();
    expect(s!.en.khac).toBeUndefined();
    expect(s!.mon.hinh).toBeUndefined();
    expect(s!.en.hinh).toBeUndefined();
  });
  it("thêm, đổi chỗ ảnh thì lời tả hai thứ tiếng đi theo ảnh", () => {
    const ds = docAnh(raForm(A));
    const { song: s } = sua({ anh: ghiAnh([ds[1]!, ANH_THAT, ds[0]!]) });
    expect(s!.mon.anh.map((a) => a.tep)).toEqual([ds[1]!.tep, ANH_THAT.tep, ds[0]!.tep]);
    expect(s!.en.anh.map((a) => a.ta)).toEqual([ds[1]!.taEn, ANH_THAT.taEn, ds[0]!.taEn]);
  });
  it("ảnh thiếu lời tả thì báo đúng ảnh, không còn ảnh nào cũng báo", () => {
    const ds = docAnh(raForm(A));
    expect(saiO({ anh: ghiAnh([ds[0]!, { ...ANH_THAT, ta: "", taEn: "" }]) })).toEqual(["anh.1.ta", "anh.1.taEn"]);
    expect(saiO({ anh: "[]" })).toEqual(["anh"]);
    expect(saiO({ hinh: ghiHinh({ ...docHinh(raForm(A))!, taEn: "" }) })).toEqual(["hinh.taEn"]);
  });
  it("chỉ thành món thật khi đủ ảnh thật, ngày in thử, số đo thật", () => {
    expect(sua({ that: "1" }).sai).toEqual({
      that: "Còn thiếu ảnh món shop in, thay ảnh mượn, ngày in thử, số đo thật.",
    });
    const { song: s, sai } = sua({
      that: "1",
      anh: ghiAnh([ANH_THAT]),
      hinh: "",
      soDoTam: "",
      ngayInThu: "2027-01-02",
    });
    expect(sai).toBeNull();
    expect(s!.mon).toMatchObject({ demo: false, ngayInThu: "2027-01-02" });
  });
});
