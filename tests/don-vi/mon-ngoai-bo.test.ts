import { cpSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { NGUON } from "@/data";
import { taoKho } from "@/data/dung-kho";
import { noiDungDangDung } from "@/data/noi-dung";
import { khoVoi, kiemNoiDung } from "@/data/noi-dung-sua";
import { anhTaiTrong } from "@/domain/anh-tai";
import { CA_MUC, ghiBoCu, soSanh, type NoiDung } from "@/domain/noi-dung";
import { monDangBan, monTrungBay } from "@/domain/trung-bay";
import { diaChiCu } from "../../scripts/dia-chi-cu";

const goc = noiDungDangDung();
const BO = goc.bo[0]!;
const CU = BO.mon[0]!;
const MOI = "khay-de-chia-khoa";

/** Thêm một món mới, chép từ món cũ cho đủ trường. */
const them: NoiDung = {
  ...goc,
  mon: [
    ...goc.mon,
    {
      ...goc.mon[0]!,
      slug: MOI,
      ma: "P5-99",
      ten: "Khay để chìa khóa",
      seo: { ...goc.mon[0]!.seo, tieuDe: "Khay để chìa khóa in 3D", moTa: `${goc.mon[0]!.seo.moTa} Mới.` },
    },
  ],
  "en/mon": {
    ...goc["en/mon"],
    [MOI]: {
      ...goc["en/mon"][CU]!,
      ten: "Key tray",
      seo: { tieuDe: "3D printed key tray", moTa: `${goc["en/mon"][CU]!.seo.moTa} New.` },
    },
  },
};
/** Đưa món mới vào thay món đầu của bộ đầu. */
const thay: NoiDung = {
  ...them,
  bo: goc.bo.map((b) => (b === BO ? { ...b, mon: [MOI, ...b.mon.slice(1)] } : b)),
};

describe("món nằm ngoài bộ quà (ADR-010)", () => {
  it("thêm món chưa xếp vào bộ thì web vẫn dựng được, chưa hiện món đó", async () => {
    expect(kiemNoiDung(them)).toBeNull();
    const kho = khoVoi(them, "vi");
    expect(await kho.mon(MOI)).toBeNull();
    expect(await kho.dsMon()).toHaveLength(goc.mon.length);
  });
  it("món chưa bán thì ảnh tải lên chưa ra web, xếp vào bộ rồi mới bắt buộc có", () => {
    const anh = [{ tep: "tai-0123456789abcdef-1200x900", ta: "Khay trên bàn gỗ", loai: "that" as const }];
    const mon = them.mon.map((m) => (m.slug === MOI ? { ...m, anh } : m));
    expect(anhTaiTrong(monDangBan(mon, them.bo))).toEqual([]);
    expect(anhTaiTrong(monDangBan(mon, thay.bo))).toEqual([anh[0]!.tep]);
    const tho = NGUON.goc;
    expect(() => taoKho({ ...tho, mon })).not.toThrow();
    expect(() => taoKho({ ...tho, mon, bo: thay.bo })).toThrow(`Thiếu ảnh ${anh[0]!.tep}`);
  });
  it("đưa món khác vào thay thì món cũ thôi hiện, giá bộ tính lại", async () => {
    expect(kiemNoiDung(thay)).toBeNull();
    const kho = khoVoi({ ...thay, mon: thay.mon.map((m) => (m.slug === MOI ? { ...m, gia: 1000 } : m)) }, "en");
    expect(await kho.mon(CU)).toBeNull();
    expect((await kho.mon(MOI))!.ten).toBe("Key tray");
    const gia = (slug: string) => goc.mon.find((m) => m.slug === slug)!.gia;
    expect((await kho.bo(BO.slug))!.gia).toBe(1000 + gia(BO.mon[1]!) + gia(BO.mon[2]!));
  });
  it("trang chủ lấy món khác thế chỗ món thôi bán", async () => {
    const ds = monTrungBay(await khoVoi(thay, "vi").dsMon()).map((m) => m.slug);
    expect(ds).not.toContain(CU);
    expect(new Set(ds).size).toBe(5);
    expect(monTrungBay(await khoVoi(goc, "vi").dsMon())[0]!.slug).toBe("lot-ly-hoa-cuc");
  });
  it("còn một món mẫu thì cả bộ là mẫu", async () => {
    expect((await khoVoi(goc, "vi").bo(BO.slug))!.demo).toBe(true);
  });
  it("bỏ bộ khiến dịp còn dưới ba bộ, hoặc chọn trùng món, thì không đăng được", () => {
    const it20 = { ...goc, bo: goc.bo.map((b, i) => (i < 2 ? { ...b, dip: b.dip.filter((d) => d !== "20-10") } : b)) };
    expect(kiemNoiDung(it20)).toMatch(/Ngày 20 tháng 10.*có 2 bộ quà/);
    const trung = { ...goc, bo: goc.bo.map((b) => (b === BO ? { ...b, mon: [CU, CU, b.mon[2]!] } : b)) };
    expect(kiemNoiDung(trung)).toMatch(/Cho mẹ.*hai lần/);
  });
  it("tên mẫu mới chưa có hoa văn thì vẫn đăng được, bản xem thử dùng hoa văn đưa vào", async () => {
    const nd = { ...goc, bo: goc.bo.map((b) => (b === BO ? { ...b, tenMau: "Má" } : b)) };
    expect(kiemNoiDung(nd)).toBeNull();
    const ve = { duong: "data:image/png;base64,AA", rong: 9, cao: 9, chuRong: 9 };
    expect((await khoVoi(nd, "vi", { Má: ve }).bo(BO.slug))!.hoaVan).toBe(ve);
  });
  it("thêm một món chỉ kể một chỗ sửa, nhưng xét riêng tệp tiếng Anh vẫn thấy khác", () => {
    expect(soSanh(goc, them)).toMatchObject([{ tep: "mon", muc: MOI, truong: CA_MUC, cu: undefined }]);
    expect(soSanh(goc, { "en/mon": them["en/mon"] })).toMatchObject([{ tep: "en/mon", muc: MOI, truong: CA_MUC }]);
    expect(soSanh(them, goc)).toMatchObject([{ tep: "mon", muc: MOI, truong: CA_MUC, moi: undefined }]);
    expect(soSanh(goc, thay).map((d) => `${d.tep}.${d.truong}`)).toEqual(["mon.*", "bo.mon"]);
  });
  it("món thôi bán nhớ bộ cũ, bán lại thì quên", () => {
    const sau = { ...thay, mon: ghiBoCu(goc, thay) };
    const boCu = (nd: Pick<NoiDung, "mon">, slug: string) => nd.mon.find((m) => m.slug === slug)!.boCu;
    expect(boCu(sau, CU)).toBe(BO.slug);
    expect(boCu(sau, MOI)).toBeUndefined();
    expect(boCu({ mon: ghiBoCu(sau, sau) }, CU)).toBe(BO.slug);
    expect(boCu({ mon: ghiBoCu(sau, { ...sau, bo: goc.bo }) }, CU)).toBeUndefined();
    expect(boCu({ mon: ghiBoCu(goc, them) }, MOI)).toBeUndefined();
    expect(soSanh(goc, { mon: ghiBoCu(goc, { ...goc, bo: thay.bo }) })).toEqual([]);
  });
  it("địa chỉ món thôi bán chuyển tạm về bộ cũ, ở cả hai ngôn ngữ", () => {
    const tam = mkdtempSync(join(tmpdir(), "dia-chi-"));
    cpSync("src/content", tam, { recursive: true });
    const mon = ghiBoCu(goc, thay).map((m) => (m.slug === CU ? { ...m, slugCu: ["lot-ly"] } : m));
    writeFileSync(join(tam, "mon.json"), JSON.stringify(mon));
    const ds = diaChiCu(tam);
    rmSync(tam, { recursive: true });
    for (const dau of ["", "/en"])
      for (const cu of [CU, "lot-ly"])
        expect(ds).toContainEqual({
          source: `${dau}/mon/${cu}`,
          destination: `${dau}/qua/${BO.slug}`,
          permanent: false,
        });
  });
});
