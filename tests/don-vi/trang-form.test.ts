import { describe, expect, it } from "vitest";
import { noiDungDangDung } from "@/data/noi-dung";
import { kiemNoiDung } from "@/data/noi-dung-sua";
import { CA_MUC, soSanh, type NoiDung } from "@/domain/noi-dung";
import { TEN_SO } from "@/domain/dieu-khoan";
import { docTenSo, khachThay, raTenSo, saiConSo } from "@/features/quan-tri/con-so";
import { docDs, slugMoi, type ChuForm } from "@/features/quan-tri/form-chung";
import { docHoiDap, FORM_HOI_MOI, raHoiDap } from "@/features/quan-tri/hoi-dap-form";
import { noiChuaGiu, noiCua, noiSuaCua, noiXemThu, songCua, tenMuc, thaySong } from "@/features/quan-tri/muc";
import { docTrang, raTrang, type MucForm } from "@/features/quan-tri/trang-form";

const nd = noiDungDangDung();
const sauKhiSua = (ds: ReturnType<typeof thaySong>) =>
  ({ ...nd, ...Object.fromEntries(ds.map((x) => [x.tep, x.noiDung])) }) as NoiDung;

describe("con số trong câu chữ", () => {
  it("hiện tên đọc được, gõ lại thì về đúng mã, thiếu dấu vẫn nhận", () => {
    for (const ma of TEN_SO) expect(docTenSo(raTenSo(`a {${ma}} b`))).toBe(`a {${ma}} b`);
    expect(raTenSo("cọc {datCocPhanTram}%")).toBe("cọc {phần trăm cọc}%");
    expect(docTenSo("cọc { Phan tram COC }%")).toBe("cọc {datCocPhanTram}%");
  });
  it("tên lạ hay ngoặc lẻ thì báo, và không làm hỏng câu xem trước", () => {
    expect(saiConSo("cọc {datCocPhanTram}%")).toBeNull();
    for (const [chu, la] of [
      ["cọc {tiền}", "{tiền}"],
      ["cọc {datCocPhanTram", "{datCocPhanTram"],
      ["cọc }", "}"],
      ["cọc {}", "{}"],
    ] as const)
      expect(saiConSo(chu)).toContain(la);
    expect(khachThay("cọc {phần trăm cọc}%", nd["dieu-khoan"], "vi")).toBe("cọc 50%");
    expect(khachThay("cọc {tiền}", nd["dieu-khoan"], "vi")).toBe("cọc {tiền}");
  });
});

describe("biểu mẫu sửa trang", () => {
  const GIAO = songCua(nd, "trang", "chinh-sach/giao-hang")!;
  const sua = (them: ChuForm) => docTrang(GIAO, { ...raTrang(GIAO), ...them });
  const suaMuc = (lam: (ds: MucForm[]) => void) => {
    const ds = docDs<MucForm>(raTrang(GIAO).muc);
    lam(ds);
    return sua({ muc: JSON.stringify(ds) });
  };

  it("mở ra rồi lưu lại thì không có gì đổi", () => {
    for (const { slug } of nd.trang) {
      const s = songCua(nd, "trang", slug)!;
      const kq = docTrang(s, raTrang(s));
      expect([slug, kq.sai]).toEqual([slug, null]);
      expect(soSanh(nd, sauKhiSua(thaySong(nd, "trang", slug, kq.song)))).toEqual([]);
    }
  });
  it("chốt một dòng thì chỉ dòng đó mất nhãn đề xuất", () => {
    const { song } = suaMuc((ds) => delete ds[0]!.y[2]!.choDuyet);
    expect(song!.vi.muc[0]!.y.map((y) => y.choDuyet)).toEqual([undefined, undefined, undefined, true]);
    expect(song!.vi.muc.slice(1)).toEqual(GIAO.vi.muc.slice(1));
    const sau = sauKhiSua(thaySong(nd, "trang", GIAO.vi.slug, song));
    expect(soSanh(nd, sau).map((d) => [d.tep, d.truong])).toEqual([["trang", "muc"]]);
    expect(kiemNoiDung(sau)).toBeNull();
  });
  it("thêm dòng thì phải đủ hai thứ tiếng, câu có số lưu bằng mã", () => {
    const them = (chu: string, chuEn: string) => suaMuc((ds) => ds[1]!.y.push({ chu, chuEn }));
    expect(them("Cọc {phần trăm cọc}% nhé bạn.", "").sai).toEqual({ "muc.1.y.4.chuEn": "Chưa có câu tiếng Anh." });
    expect(Object.keys(them("Cọc {tiền}% nhé bạn.", "Pay {tien}% now.").sai!)).toEqual([
      "muc.1.y.4.chu",
      "muc.1.y.4.chuEn",
    ]);
    const { song } = them("Cọc {phần trăm cọc}% nhé bạn.", "Pay {phần trăm cọc}% now.");
    expect(song!.vi.muc[1]!.y[4]).toEqual({ chu: "Cọc {datCocPhanTram}% nhé bạn." });
    expect(song!.en.muc![1]!.y[4]).toEqual({ chu: "Pay {datCocPhanTram}% now." });
  });
  it("mục phải có dòng, trang chính sách phải có mục, tiêu đề không dài quá", () => {
    expect(suaMuc((ds) => (ds[0]!.y = [])).sai).toHaveProperty(["muc.0.y"]);
    expect(sua({ muc: "[]" }).sai).toEqual({ muc: "Cần ít nhất một mục." });
    expect(Object.keys(sua({ tieuDe: "a".repeat(61) }).sai!)).toEqual(["tieuDe"]);
  });
});

describe("biểu mẫu sửa câu hỏi", () => {
  const moi = { ...FORM_HOI_MOI, hoi: "Có giao hỏa tốc không?", "en.hoi": "Do you deliver fast?" };
  const dap = { dap: "Có, bạn hỏi shop trong khung chat.", "en.dap": "Yes, ask us in the chat." };

  it("mở ra rồi lưu lại thì không có gì đổi", () => {
    for (const { slug } of nd["hoi-dap"]) {
      const s = songCua(nd, "hoi-dap", slug)!;
      const kq = docHoiDap(s, raHoiDap(s), nd);
      expect([slug, kq.sai]).toEqual([slug, null]);
      expect(soSanh(nd, sauKhiSua(thaySong(nd, "hoi-dap", slug, kq.song)))).toEqual([]);
    }
  });
  it("sửa câu hỏi thì giữ slug, nên không mất bản tiếng Anh", () => {
    const s = songCua(nd, "hoi-dap", "phi-giao-bao-nhieu")!;
    const { song } = docHoiDap(s, { ...raHoiDap(s), hoi: "Tiền giao là bao nhiêu?" }, nd);
    expect(song!.vi.slug).toBe("phi-giao-bao-nhieu");
    expect(kiemNoiDung(sauKhiSua(thaySong(nd, "hoi-dap", song!.vi.slug, song)))).toBeNull();
  });
  it("thêm câu mới, thiếu dấu hỏi hay thiếu tiếng Anh thì báo", () => {
    const { song } = docHoiDap(null, { ...moi, ...dap }, nd);
    expect(song!.vi).toMatchObject({ slug: "co-giao-hoa-toc-khong", nhom: "mon" });
    expect(song!.vi).not.toHaveProperty("trangChu");
    const sau = sauKhiSua(thaySong(nd, "hoi-dap", song!.vi.slug, song));
    expect(kiemNoiDung(sau)).toBeNull();
    expect(soSanh(nd, sau)).toMatchObject([{ tep: "hoi-dap", truong: CA_MUC }]);
    expect(Object.keys(docHoiDap(null, { ...moi, hoi: "Có giao hỏa tốc" }, nd).sai!).sort()).toEqual([
      "dap",
      "en.dap",
      "hoi",
    ]);
  });
  it("xóa một câu thì được, trang chủ hết câu thì không", () => {
    expect(kiemNoiDung(sauKhiSua(thaySong(nd, "hoi-dap", "phi-giao-bao-nhieu", null)))).toBeNull();
    const mot = { ...nd, "hoi-dap": nd["hoi-dap"].filter((h) => !h.trangChu || h.slug === "shop-ban-nhung-gi") };
    const s = songCua(mot, "hoi-dap", "shop-ban-nhung-gi")!;
    expect(docHoiDap(s, { ...raHoiDap(s), trangChu: "" }, mot).sai).toHaveProperty("trangChu");
  });
  it("slug dài thì cắt ở chỗ hết chữ, trùng thì thêm số", () => {
    expect(slugMoi(["a", "a-2"], "A", "x")).toBe("a-3");
    expect(slugMoi([], "???", "x")).toBe("x");
    const dai = slugMoi([], "chữ ".repeat(30), "x");
    expect(dai).toMatch(/^(chu-)*chu$/);
    expect(dai.length).toBeLessThanOrEqual(60);
  });
});

describe("đường đi giữa chỗ sửa và bản xem thử", () => {
  it("từ chỗ sửa sang xem thử rồi quay về đúng chỗ", () => {
    for (const [loai, slug] of [
      ["mon", "hop-tim-xoay"],
      ["bo", "cho-me"],
      ["dip", "20-10"],
      ["trang", "trang-chu"],
      ["trang", "chinh-sach/doi-tra"],
      ["hoi-dap", "phi-giao-bao-nhieu"],
    ] as const) {
      const q = new URL(noiXemThu(loai, slug), "http://x").searchParams;
      expect(noiSuaCua(q.get("trang")!, q.get("cau"))).toBe(`/quan-tri/${loai}/sua?m=${slug}`);
    }
    expect(noiSuaCua("/hoi-dap")).toBe("/quan-tri/trang/sua?m=hoi-dap");
    for (const x of ["/xem-qua", "/mon", "", "/quan-tri", "/mon/a/b"]) expect(noiSuaCua(x)).toBeNull();
  });
  it("gọi tên nơi còn chữ gõ dở, kể cả trang có gạch chéo trong địa chỉ", () => {
    const soan = { "trang:chinh-sach/doi-tra:muc": "[]", "hoi-dap:_moi:hoi": "A", "shop:lien-he.zalo": "1" };
    expect(noiChuaGiu(soan, nd)).toEqual([
      { href: "/quan-tri/trang/sua?m=chinh-sach/doi-tra", ten: "Đổi trả và hoàn tiền" },
      { href: "/quan-tri/hoi-dap/sua?m=_moi", ten: "Thêm câu hỏi" },
      { href: "/quan-tri/thong-tin-shop", ten: "Thông tin shop" },
    ]);
    expect(tenMuc(nd, "trang", "trang-chu")).toBe("Trang chủ");
  });
  it("câu hỏi vừa xóa thì dẫn về danh sách, nơi có nút lấy lại", () => {
    const cu = nd["hoi-dap"][0]!;
    const sau = sauKhiSua(thaySong(nd, "hoi-dap", cu.slug, null));
    expect(noiCua(sau, soSanh(nd, sau)[0]!)).toEqual({ href: "/quan-tri/trang", ten: cu.hoi });
  });
});
