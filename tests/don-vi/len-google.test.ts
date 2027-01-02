import { describe, expect, it } from "vitest";
import { getKho } from "@/data";
import { boLenGoogle, dipLenGoogle, monLenGoogle, trangChungLenGoogle } from "@/domain/len-google";

const that = { demo: false };
const mau = { demo: true };
const bo = (demo = false, monDemo = false) => ({ demo, dip: ["20-10"], mon: [that, { demo: monDemo }] });

describe("trang nào được lên Google", () => {
  it("bộ quà còn một món mẫu thì chưa", () => {
    expect(boLenGoogle(bo())).toBe(true);
    expect(boLenGoogle(bo(true))).toBe(false);
    expect(boLenGoogle(bo(false, true))).toBe(false);
  });
  it("dịp cần ba bộ thật", () => {
    expect(dipLenGoogle("20-10", [bo(), bo(), bo(true)])).toBe(false);
    expect(dipLenGoogle("20-10", [bo(), bo(), bo()])).toBe(true);
    expect(dipLenGoogle("8-3", [bo(), bo(), bo()])).toBe(false);
  });
  it("trang chung cần một món thật và không còn việc gì trước khi mở bán", () => {
    expect(trangChungLenGoogle([that, mau], [{ viec: "kenh" }])).toBe(false);
    expect(trangChungLenGoogle([mau], [])).toBe(false);
    expect(trangChungLenGoogle([that, mau], [])).toBe(true);
  });
  it("dữ liệu tạm hiện tại chưa trang nào được lên", async () => {
    const k = getKho("vi");
    expect((await k.dsMon()).some(monLenGoogle)).toBe(false);
    for (const d of await k.dsDip()) expect([d.slug, dipLenGoogle(d.slug, d.bo)]).toEqual([d.slug, false]);
  });
});
