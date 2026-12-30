import { describe, expect, it } from "vitest";
import { getKho } from "@/data";
import { tienQua, themMon, xetMon } from "@/domain/chon-qua";
import { taoBoMon } from "@/features/chon-qua";

const k = getKho("vi");

describe("dữ liệu món và bộ quà", () => {
  it("tên mẫu vừa mọi món trong bộ, và giá trên trang bằng tổng tiền khi chọn cả bộ", async () => {
    const ds = taoBoMon(await k.dsMon());
    for (const b of await k.dsBo()) {
      const slug = b.mon.map((m) => m.slug);
      const { qua, thua } = themMon({ ten: b.tenMau, mon: [] }, slug, ds);
      expect(thua).toEqual([]);
      expect(tienQua(qua, ds)).toBe(b.gia);
      for (const x of qua.mon)
        expect([
          x.slug,
          xetMon(
            qua,
            x,
            ds.find((m) => m.slug === x.slug)!,
          ),
        ]).toEqual([x.slug, null]);
    }
  });
  it("còn là mẫu thì phải ghi demo", async () => {
    for (const m of await k.dsMon()) if (m.soDoTam) expect(m.demo).toBe(true);
  });
  it("shop chỉ bán đồ in 3D: dữ liệu món nào cũng có nhựa và nguồn mẫu", async () => {
    for (const m of await k.dsMon()) {
      expect(m.nhua).toMatch(/PLA|PETG/);
      if (m.quyenThietKe === "giay-phep-ban") expect(m.thietKe?.link).toMatch(/^https:/);
    }
  });
});
