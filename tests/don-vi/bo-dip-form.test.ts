import { describe, expect, it } from "vitest";
import { noiDungDangDung } from "@/data/noi-dung";
import { kiemNoiDung } from "@/data/noi-dung-sua";
import type { NoiDung, Song } from "@/domain/noi-dung";
import { docBo, raBo } from "@/features/quan-tri/bo-form";
import { docDip, lichDangGo, raDip } from "@/features/quan-tri/dip-form";
import type { ChuForm } from "@/features/quan-tri/form-chung";
import { songCua, thaySong } from "@/features/quan-tri/muc";

const nd = noiDungDangDung();
const sauKhiSua = (ds: ReturnType<typeof thaySong>) =>
  ({ ...nd, ...Object.fromEntries(ds.map((x) => [x.tep, x.noiDung])) }) as NoiDung;

describe("biểu mẫu sửa bộ quà", () => {
  const ME = songCua(nd, "bo", "cho-me")!;
  const sua = (them: ChuForm) => docBo(ME, { ...raBo(ME), ...them }, nd);

  it("mở ra rồi lưu lại thì không có gì đổi", () => {
    for (const { slug } of nd.bo) {
      const s = songCua(nd, "bo", slug)!;
      const kq = docBo(s, raBo(s), nd);
      expect([slug, kq.sai]).toEqual([slug, null]);
      expect(JSON.stringify(kq.song)).toBe(JSON.stringify(s));
    }
  });
  it("đổi món, tên mẫu, màu thì lưu đúng, và cả web vẫn dựng được", () => {
    const { song, sai } = sua({ "mon.0": "hop-tim-xoay", tenMau: " Má  Ba ", mau: "troi" });
    expect(sai).toBeNull();
    expect(song!.vi).toMatchObject({ tenMau: "Má Ba", mau: "troi" });
    expect(song!.vi.mon[0]).toBe("hop-tim-xoay");
    expect(kiemNoiDung(sauKhiSua(thaySong(nd, "bo", "cho-me", song)))).toBeNull();
  });
  it("chọn một món hai lần thì báo ở ô sau", () => {
    expect(sua({ "mon.2": ME.vi.mon[0]! }).sai).toHaveProperty(["mon.2"]);
  });
  it("tên mẫu phải vừa mọi món và in được", () => {
    const dai = sua({ tenMau: "Mẹ của con yêu" }).sai!;
    expect(Object.keys(dai)).toEqual(["tenMau"]);
    expect(dai.tenMau).toContain("14 ký tự");
    expect(sua({ tenMau: "Mẹ ❤" }).sai!.tenMau).toContain("❤");
    expect(Object.keys(sua({ tenMau: "" }).sai!)).toEqual(["tenMau"]);
  });
  it("người nhận nào cũng phải còn bộ", () => {
    expect(sua({ ai: "ba" }).sai!.ai).toMatch(/mẹ/i);
    expect(Object.keys(sua({ ai: "" }).sai!)).toEqual(["ai"]);
    expect(sua({ ai: "me,ban" }).sai).toBeNull();
  });
  it("không bỏ được bộ đang đứng đầu dịp, hay khiến dịp còn dưới ba bộ", () => {
    const bo = (d: string) => sua({ dip: ME.vi.dip.filter((x) => x !== d).join(",") }).sai;
    expect(bo("8-3")!.dip).toContain("Mùng 8 tháng 3");
    expect(bo("20-11")!.dip).toContain("2 bộ");
    expect(bo("20-10")).toBeNull();
  });
});

describe("biểu mẫu sửa dịp", () => {
  const LE = songCua(nd, "dip", "20-10")!;
  const SN = songCua(nd, "dip", "sinh-nhat")!;
  const sua = (them: ChuForm, goc: Song<"dip"> = LE) => docDip(goc, { ...raDip(goc), ...them });

  it("mở ra rồi lưu lại thì không có gì đổi", () => {
    for (const { slug } of nd.dip) {
      const s = songCua(nd, "dip", slug)!;
      const kq = docDip(s, raDip(s));
      expect([slug, kq.sai]).toEqual([slug, null]);
      expect(kq.song).toEqual(s);
    }
  });
  it("gõ số ngày thì ra đúng ngày mở và hạn đặt", () => {
    expect(raDip(LE)).toMatchObject({ moTu: "61", hanDat: "10" });
    const { song } = sua({ moTu: "30", hanDat: "12", boDau: "cho-me" });
    expect(song!.vi).toMatchObject({
      ngayLe: "2027-10-20",
      moTu: "2027-09-20",
      hanDat: "2027-10-08",
      boDau: "cho-me",
    });
    expect(kiemNoiDung(sauKhiSua(thaySong(nd, "dip", "20-10", song)))).toBeNull();
  });
  it("số ngày sai thì báo đúng ô, lịch đang xem giữ ngày cũ", () => {
    expect(Object.keys(sua({ hanDat: "" }).sai!)).toEqual(["hanDat"]);
    for (const moTu of ["5", "10", "400", "x"]) expect(Object.keys(sua({ moTu }).sai!)).toEqual(["moTu"]);
    expect(lichDangGo(LE.vi, { ...raDip(LE), hanDat: "0" }).hanDat).toBe(LE.vi.hanDat);
  });
  it("thêm gợi ý thì phải đủ hai thứ tiếng", () => {
    const moi = { de: "Cho sếp", ta: "Ngắn", deEn: "", taEn: "Một hộp đựng" };
    const ds = [...(JSON.parse(raDip(LE).goiY!) as object[]), moi];
    expect(Object.keys(sua({ goiY: JSON.stringify(ds) }).sai!)).toEqual(["goiY.3.ta", "goiY.3.deEn", "goiY.3.taEn"]);
    expect(sua({ goiY: "[]" }).song!.vi.goiY).toEqual([]);
  });
  it("dịp quanh năm chỉ có số ngày phải nhắn trước", () => {
    expect(raDip(SN)).toMatchObject({ moTu: "", hanDat: "", nhanTruoc: "8" });
    expect(raDip(LE).nhanTruoc).toBe("");
    expect(sua({ nhanTruoc: "15" }, SN).song!.vi.nhanTruoc).toBe(15);
    for (const nhanTruoc of ["", "0", "x", "61"])
      expect(Object.keys(sua({ nhanTruoc }, SN).sai!)).toEqual(["nhanTruoc"]);
  });
});
