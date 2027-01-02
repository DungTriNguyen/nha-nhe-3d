import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { noiDungDangDung } from "@/data/noi-dung";
import { khoVoi, kiemNoiDung } from "@/data/noi-dung-sua";
import { duongAnhGoc } from "@/domain/anh-tai";
import { ngayMuonNhat, soSanh, TEP_QUAN_TRI } from "@/domain/noi-dung";

const goc = noiDungDangDung();

describe("nội dung do trang quản trị giữ", () => {
  it("mỗi tên tệp là một tệp có thật", () => {
    for (const t of TEP_QUAN_TRI) expect(existsSync(`src/content/${t}.json`)).toBe(true);
  });
  it("chỉ ra đúng ô đã đổi, tệp không gửi lên thì coi như giữ nguyên", () => {
    const moi = {
      "lien-he": { ...goc["lien-he"], zalo: "https://zalo.me/0912345678" },
      "dieu-khoan": { ...goc["dieu-khoan"], giaoHangNgay: [3, 6] as [number, number] },
    };
    expect(soSanh(goc, moi)).toEqual([
      { tep: "lien-he", truong: "zalo", cu: goc["lien-he"].zalo, moi: "https://zalo.me/0912345678" },
      { tep: "dieu-khoan", truong: "giaoHangNgay", cu: goc["dieu-khoan"].giaoHangNgay, moi: [3, 6] },
    ]);
    expect(soSanh(goc, goc)).toEqual([]);
  });
  it("món thì chỉ ra từng món, bỏ qua ngày cập nhật do máy ghi", () => {
    const [a, b] = goc.mon;
    const moi = {
      mon: goc.mon.map((m) => ({ ...m, capNhat: "2030-01-01", ...(m === a && { gia: 1000 }) })),
      "en/mon": { ...goc["en/mon"], [b!.slug]: { ...goc["en/mon"][b!.slug]!, ten: "New" } },
    };
    expect(soSanh(goc, moi)).toEqual([
      { tep: "mon", muc: a!.slug, truong: "gia", cu: a!.gia, moi: 1000 },
      { tep: "en/mon", muc: b!.slug, truong: "ten", cu: goc["en/mon"][b!.slug]!.ten, moi: "New" },
    ]);
  });
  it("ảnh vừa tải lên thì xem thử bằng ảnh gốc, ảnh đã có các cỡ thì dùng như trên web", async () => {
    const tep = "tai-0123456789abcdef-1200x900";
    const m = goc.mon[0]!;
    const nd = {
      ...goc,
      mon: goc.mon.map((x) => (x === m ? { ...m, anh: [{ ...m.anh[0]!, tep }, ...m.anh.slice(1)] } : x)),
    };
    expect(kiemNoiDung(nd)).toBeNull();
    const { anh } = (await khoVoi(nd, "en").mon(m.slug))!;
    expect(anh[0]).toMatchObject({ rong: 1200, cao: 900, goc: duongAnhGoc(tep) });
    for (const a of anh.slice(1)) expect(a.goc).toBeUndefined();
  });
  it("kiểm bằng đúng luật lúc dựng web", () => {
    expect(kiemNoiDung(goc)).toBeNull();
    expect(kiemNoiDung({ ...goc, bo: goc.bo.slice(1) })).toContain("Chưa có bộ quà nào cho");
  });
  it("ngày cập nhật của trang lấy ngày muộn nhất", () => {
    expect(ngayMuonNhat(["2027-01-02", "2026-12-30"], {}, ["lien-he"])).toBe("2027-01-02");
    expect(ngayMuonNhat(["2027-01-02"], { "lien-he": "2027-03-01" }, ["lien-he"])).toBe("2027-03-01");
    expect(ngayMuonNhat(["2027-01-02"], { "lien-he": "2027-03-01" }, ["dieu-khoan"])).toBe("2027-01-02");
  });
});
