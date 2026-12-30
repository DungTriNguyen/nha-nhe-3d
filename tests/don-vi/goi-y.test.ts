import { describe, expect, it } from "vitest";
import { getKho } from "@/data";
import { DIP_CAU, goiY, NGUOI_NHAN, TAM_GIA } from "@/domain/goi-y";

describe("câu chọn quà", async () => {
  const ds = await getKho("vi").dsMon();
  it("hợp người nhận đứng trước, hợp dịp xếp cao hơn", () => {
    const g = goiY(ds, { ai: "me", dip: "8-3", tam: "nao-cung-duoc" });
    expect(g.map((m) => m.slug)).toEqual(["binh-hoa-trai-tim", "hop-tim-hoa-hong", "the-ten-vien-hoa"]);
  });
  it("không bao giờ gợi ý món ngoài tầm giá", () => {
    expect(goiY(ds, { ai: "nguoi-yeu", dip: "valentine", tam: "duoi-100" }).every((m) => m.gia < 100_000)).toBe(true);
    expect(goiY(ds, { ai: "ban", dip: "tet", tam: "tren-200" }).every((m) => m.gia >= 200_000)).toBe(true);
  });
  it("câu nào cũng ra đủ ba món", () => {
    for (const ai of NGUOI_NHAN)
      for (const dip of DIP_CAU) for (const tam of TAM_GIA) expect(goiY(ds, { ai, dip, tam })).toHaveLength(3);
  });
  it("ai cũng có ít nhất ba món hợp", () => {
    for (const ai of NGUOI_NHAN) expect(ds.filter((m) => m.hopVoi.ai.includes(ai)).length).toBeGreaterThanOrEqual(3);
  });
});
