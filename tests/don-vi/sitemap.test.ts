import { describe, expect, it, vi } from "vitest";
import { getKho } from "@/data";

// Món còn là mẫu nên sitemap thật đang trống. Giả như mọi trang đã được lên Google để kiểm phần hai ngôn ngữ.
vi.mock("@/domain/len-google", async (goc) =>
  Object.fromEntries(Object.keys(await goc<object>()).map((k) => [k, () => true])),
);

describe("sitemap", () => {
  it("mỗi trang có đủ hai ngôn ngữ, trỏ qua lại và mặc định là tiếng Việt", async () => {
    const ds = await (await import("@/app/sitemap")).default();
    const kho = getKho("vi");
    const trang = [
      ...(await kho.dsMon()).map((m) => `/mon/${m.slug}`),
      ...(await kho.dsBo()).map((b) => `/qua/${b.slug}`),
    ];
    const goc = new URL(ds[0]!.url).origin;
    const url = ds.map((x) => x.url);
    expect(new Set(url).size).toBe(url.length);
    for (const d of trang) {
      const [viet, anh] = [`${goc}${d}`, `${goc}/en${d}`];
      expect(url).toContain(viet);
      expect(url).toContain(anh);
      for (const u of [viet, anh])
        expect(ds.find((x) => x.url === u)!.alternates?.languages).toEqual({ vi: viet, en: anh, "x-default": viet });
    }
    expect(url.filter((u) => u.includes("/en")).length).toBe(url.length / 2);
  });
});
