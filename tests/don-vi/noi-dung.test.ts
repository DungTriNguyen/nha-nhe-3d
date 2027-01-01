import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { kiemNoiDung, noiDungDangDung } from "@/data/noi-dung";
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
  it("kiểm bằng đúng luật lúc dựng web", () => {
    expect(kiemNoiDung(goc)).toBeNull();
    expect(kiemNoiDung({ ...goc, "dieu-khoan": { ...goc["dieu-khoan"], demo: false } })).toContain("chưa chốt");
  });
  it("ngày cập nhật của trang lấy ngày muộn hơn", () => {
    expect(ngayMuonNhat("2027-01-02", {}, ["lien-he"])).toBe("2027-01-02");
    expect(ngayMuonNhat("2027-01-02", { "lien-he": "2027-03-01" }, ["lien-he"])).toBe("2027-03-01");
    expect(ngayMuonNhat("2027-01-02", { "lien-he": "2027-03-01" }, ["dieu-khoan"])).toBe("2027-01-02");
  });
});
