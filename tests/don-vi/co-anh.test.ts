import { describe, expect, it } from "vitest";
import { coVuaKhung } from "@/shared/lib/co-anh";

describe("cỡ ảnh co vừa khung", () => {
  const khung = [
    { tu: 1024, rong: 40, cao: 30 },
    { rong: 90, cao: 60 },
  ];
  it("món cao gầy lấy theo bề cao của khung", () =>
    expect(coVuaKhung({ rong: 400, cao: 1200 }, khung)).toBe("(min-width: 1024px) 10vw, 20vw"));
  it("món nằm ngang lấy theo bề ngang của khung", () =>
    expect(coVuaKhung({ rong: 1600, cao: 800 }, khung)).toBe("(min-width: 1024px) 40vw, 90vw"));
  it("ảnh chỉ chiếm một phần khung thì cỡ giảm theo, làm tròn lên cho khỏi mờ", () =>
    expect(coVuaKhung({ rong: 500, cao: 500 }, khung, { rong: 0.8, cao: 0.68 })).toBe(
      "(min-width: 1024px) 21vw, 41vw",
    ));
});
