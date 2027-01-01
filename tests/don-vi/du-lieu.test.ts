import { describe, expect, it } from "vitest";
import { duLieuThoVi, getKho, taoKho } from "@/data";
import bo from "@/content/bo.json";
import dip from "@/content/dip.json";
import { chonBo, SO_MON_BO, tienQua, xetMon } from "@/domain/chon-qua";
import { NHOM_HOI } from "@/domain/dieu-khoan";
import { NHAN_TRUOC_NGAY } from "@/domain/lich";
import { taoBoMon, taoDsBo } from "@/features/chon-qua";
import { DS_TRANG } from "@/shared/config/trang-thong-tin";

const k = getKho("vi");

describe("dữ liệu món và bộ quà", () => {
  it("tên mẫu vừa mọi món trong bộ, và giá trên trang bằng tổng tiền khi chọn cả bộ", async () => {
    const ds = taoBoMon(await k.dsMon());
    for (const b of taoDsBo(await k.dsBo())) {
      const qua = chonBo({ ten: (await k.bo(b.slug))!.tenMau, mon: [] }, b);
      expect(qua.mon).toHaveLength(SO_MON_BO);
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
  it("món nào cũng chỉ nằm trong một bộ, vì shop không bán lẻ", async () => {
    const trong = (await k.dsBo()).flatMap((b) => b.mon.map((m) => m.slug)).sort();
    expect(trong).toEqual((await k.dsMon()).map((m) => m.slug).sort());
  });
  it("mỗi mẫu in chỉ dùng cho một món", async () => {
    const link = (await k.dsMon()).flatMap((m) => m.thietKe?.link ?? []);
    expect(new Set(link).size).toBe(link.length);
  });
  it("năm dịp có trang riêng, bộ hợp nhất đứng đầu", async () => {
    const dau = Object.fromEntries((await k.dsDip()).map((d) => [d.slug, d.bo[0]!.slug]));
    expect(dau).toEqual({
      "20-10": bo[0]!.slug,
      valentine: "cho-nguoi-yeu",
      "8-3": "cho-me",
      "20-11": "cho-thay-co",
      "sinh-nhat": "cho-nguoi-yeu",
    });
  });
  it("trang sinh nhật ghi đúng số ngày phải nhắn trước", async () => {
    for (const nn of ["vi", "en"] as const)
      expect((await getKho(nn).dip("sinh-nhat"))!.cauTa).toContain(String(NHAN_TRUOC_NGAY["sinh-nhat"]));
  });
  it("câu hỏi đáp chỉ dẫn tới trang có thật, nhóm nào cũng có câu, trang chủ có vài câu", async () => {
    const hoi = await k.hoiDap();
    for (const h of hoi) if (h.xem) expect(DS_TRANG).toContain(h.xem);
    expect(new Set(hoi.map((h) => h.nhom))).toEqual(new Set(NHOM_HOI));
    expect(hoi.filter((h) => h.trangChu)).toHaveLength(6);
  });
  it("bộ đứng đầu không thuộc dịp đó thì dừng", () => {
    const sai = dip.map((d) => (d.slug === "valentine" ? { ...d, boDau: "cho-thay-co" } : d));
    expect(() => taoKho({ ...duLieuThoVi(), dip: sai })).toThrow(/Dịp valentine.*cho-thay-co/);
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
