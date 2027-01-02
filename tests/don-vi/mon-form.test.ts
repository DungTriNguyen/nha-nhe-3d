import { describe, expect, it } from "vitest";
import { noiDungDangDung } from "@/data/noi-dung";
import { kiemNoiDung } from "@/data/noi-dung-sua";
import type { NoiDung } from "@/domain/noi-dung";
import type { ChuForm } from "@/features/quan-tri/form-chung";
import { docAnh, docHinh, docMon, FORM_MON_MOI, ghiAnh, ghiHinh, raMon } from "@/features/quan-tri/mon-form";
import { songCua, thaySong } from "@/features/quan-tri/muc";

const goc = noiDungDangDung();
const song = goc.mon.map((m) => songCua(goc, "mon", m.slug)!);
const A = song[0]!;
/** Bộ có món A đang in tên mẫu dài bảy ký tự. */
const nd: NoiDung = {
  ...goc,
  bo: goc.bo.map((b) => (b.mon.includes(A.vi.slug) ? { ...b, tenMau: "Cô Hạnh" } : b)),
};
const sua = (them: ChuForm) => docMon(A, { ...raMon(A), ...them }, nd);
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
      const kq = docMon(s, raMon(s), goc);
      expect(kq.sai).toBeNull();
      expect(JSON.stringify(kq.song)).toBe(JSON.stringify(s));
      expect(raMon(kq.song!)).toEqual(raMon(s));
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
    expect(s!.vi).toMatchObject({ ten: "Hộp quà nhỏ", gia: 1_250_000, kichThuocMm: [12.5, 80, 60], soNgay: [3, 3] });
    expect(s!.vi.moTa).toHaveLength(2);
    expect(sua({ gia: "95000" }).song!.vi.gia).toBe(95_000);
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
      ["thietKe.ten", ""],
      ["thietKe.tacGia", " "],
      ["thietKe.link", "http://printables.com/model/1"],
    ] as const) {
      expect([o, chu, saiO({ [o]: chu })]).toEqual([o, chu, [o]]);
      expect(sua({ [o]: chu }).song).toBeNull();
    }
  });
  it("lời tả hai thứ tiếng phải cùng số dòng", () => {
    const them = `${raMon(A).moTa}\nThêm một đoạn nữa dài hơn bốn mươi ký tự cho đủ luật.`;
    expect(sua({ moTa: them }).sai).toEqual({ "en.moTa": "Cần đúng 3 dòng như bản tiếng Việt." });
  });
  it("tên mẫu của bộ phải vừa chỗ ghi tên", () => {
    expect(sua({ "khac.toiDa": "7" }).sai).toBeNull();
    expect(sua({ "khac.toiDa": "6" }).sai!["khac.toiDa"]).toContain("Cô Hạnh");
  });
  it("bỏ chỗ ghi tên hoặc ảnh tách nền thì bản tiếng Anh bỏ theo", () => {
    const { song: s } = sua({ khac: "", hinh: "" });
    expect(s!.vi.khac).toBeUndefined();
    expect(s!.en.khac).toBeUndefined();
    expect(s!.vi.hinh).toBeUndefined();
    expect(s!.en.hinh).toBeUndefined();
  });
  it("thêm, đổi chỗ ảnh thì lời tả hai thứ tiếng đi theo ảnh", () => {
    const ds = docAnh(raMon(A));
    const { song: s } = sua({ anh: ghiAnh([ds[1]!, ANH_THAT, ds[0]!]) });
    expect(s!.vi.anh.map((a) => a.tep)).toEqual([ds[1]!.tep, ANH_THAT.tep, ds[0]!.tep]);
    expect(s!.en.anh.map((a) => a.ta)).toEqual([ds[1]!.taEn, ANH_THAT.taEn, ds[0]!.taEn]);
  });
  it("ảnh thiếu lời tả thì báo đúng ảnh, không còn ảnh nào cũng báo", () => {
    const ds = docAnh(raMon(A));
    expect(saiO({ anh: ghiAnh([ds[0]!, { ...ANH_THAT, ta: "", taEn: "" }]) })).toEqual(["anh.1.ta", "anh.1.taEn"]);
    expect(saiO({ anh: "[]" })).toEqual(["anh"]);
    expect(saiO({ hinh: ghiHinh({ ...docHinh(raMon(A))!, taEn: "" }) })).toEqual(["hinh.taEn"]);
  });
  it("chỉ thành món thật khi đủ ảnh thật, ngày in thử, số đo thật", () => {
    expect(sua({ that: "1" }).sai).toEqual({
      that: "Còn phải chụp ảnh món shop in, thay hết ảnh mượn, ghi ngày in thử, nhập số đo thật.",
    });
    const { song: s, sai } = sua({
      that: "1",
      anh: ghiAnh([ANH_THAT]),
      hinh: "",
      soDoTam: "",
      ngayInThu: "2027-01-02",
    });
    expect(sai).toBeNull();
    expect(s!.vi).toMatchObject({ demo: false, ngayInThu: "2027-01-02" });
  });
  it("câu báo nói rõ cần bao nhiêu ký tự", () => {
    expect(sua({ ten: "A", cauTa: "Ngắn quá", moTa: "Ngắn", "en.viSao": "Short" }).sai).toEqual({
      ten: "Cần từ 2 ký tự.",
      cauTa: "Cần từ 20 ký tự.",
      moTa: "Mỗi dòng cần từ 40 ký tự.",
      "en.moTa": "Cần đúng 1 dòng như bản tiếng Việt.",
      "en.viSao": "Cần từ 12 ký tự.",
    });
  });
  it("nguồn mẫu: mẫu sửa từ mẫu khác phải ghi đủ, mẫu tự vẽ thì không cần", () => {
    const mau = { ten: "Daisy", tacGia: "Ann", link: "https://vi.du/1", giayPhep: "CC0" };
    expect(sua({ "thietKe.goc": JSON.stringify([mau]) }).song!.vi.thietKe!.goc).toEqual([mau]);
    expect(saiO({ "thietKe.goc": JSON.stringify([mau, { ...mau, tacGia: "", link: "vi.du" }]) })).toEqual([
      "thietKe.goc.1.tacGia",
      "thietKe.goc.1.link",
    ]);
    const { song: s } = sua({ quyenThietKe: "tu-ve" });
    expect(s!.vi).toMatchObject({ quyenThietKe: "tu-ve", thietKe: undefined });
  });
});

describe("thêm món", () => {
  const day: ChuForm = {
    ...FORM_MON_MOI,
    ...Object.fromEntries(Object.entries(raMon(A)).filter(([k]) => /^(en\.)?(cauTa|viSao|moTa|luuY|seo|khac)/.test(k))),
    ten: "Đèn ngủ  đám mây",
    "en.ten": "Cloud night light",
    "seo.tieuDe": "Đèn ngủ đám mây in 3D có tên",
    "en.seo.tieuDe": "3D-printed cloud night light with a name",
    "seo.moTa":
      "Đèn ngủ in 3D hình đám mây, ghi tên người nhận ở chân đèn, ánh sáng dịu, hợp đặt đầu giường cho bé hay bạn thân.",
    "en.seo.moTa":
      "A 3D-printed cloud night light with a name on the base, soft light for a bedside table, for a child or a close friend.",
    gia: "210.000",
    kichThuocMm: "100-100-80",
    soNgay: "3-5",
    "thietKe.ten": "Cloud lamp",
    "thietKe.tacGia": "Ann",
    "thietKe.link": "https://vi.du/den",
    anh: ghiAnh([ANH_THAT]),
  };
  const ghep = (n: NoiDung, ds: ReturnType<typeof thaySong>) =>
    ({ ...n, ...Object.fromEntries(ds.map((x) => [x.tep, x.noiDung])) }) as NoiDung;

  it("biểu mẫu trống thì báo từng ô còn thiếu, không hỏng", () => {
    const { sai, song: s } = docMon(null, FORM_MON_MOI, goc);
    expect(s).toBeNull();
    expect(Object.keys(sai!)).toEqual(expect.arrayContaining(["ten", "gia", "anh", "thietKe.link", "en.ten"]));
  });
  it("địa chỉ lấy từ tên, mã món nối tiếp, còn là món mẫu", () => {
    const { song: s, sai } = docMon(null, day, goc);
    expect(sai).toBeNull();
    expect(s!.vi).toMatchObject({ slug: "den-ngu-dam-may", ten: "Đèn ngủ đám mây", demo: true, soDoTam: true });
    expect(s!.vi.ma).toBe("P5-24");
    expect(goc.mon.map((m) => m.ma)).not.toContain(s!.vi.ma);
  });
  it("trùng với địa chỉ cũ của món khác thì thêm số", () => {
    const co = { ...goc, mon: goc.mon.map((m, i) => (i ? m : { ...m, slugCu: ["den-ngu-dam-may"] })) };
    expect(docMon(null, day, co).song!.vi.slug).toBe("den-ngu-dam-may-2");
  });
  it("lưu thì thêm vào cả hai tệp, bỏ thì mất ở cả hai", () => {
    const s = docMon(null, day, goc).song!;
    const sau = ghep(goc, thaySong(goc, "mon", s.vi.slug, s));
    expect(kiemNoiDung(sau)).toBeNull();
    expect(songCua(sau, "mon", s.vi.slug)).toEqual(s);
    expect(ghep(sau, thaySong(sau, "mon", s.vi.slug, null))).toEqual(goc);
  });
});
