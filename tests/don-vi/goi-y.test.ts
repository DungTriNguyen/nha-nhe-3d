import { describe, expect, it } from "vitest";
import { getKho } from "@/data";
import { goiY, NGUOI_NHAN } from "@/domain/goi-y";
import { hanNhanLe, NHAN_TRUOC_NGAY } from "@/domain/lich";

describe("câu chọn quà", async () => {
  const ds = await getKho("vi").dsBo();
  it("tặng ai thì ra đúng bộ hợp với người đó", () => {
    expect(NGUOI_NHAN.map((ai) => [ai, goiY(ds, ai).slug])).toEqual([
      ["me", "cho-me"],
      ["ba", "cho-thay-co"],
      ["nguoi-yeu", "cho-nguoi-yeu"],
      ["ban", "cho-dong-nghiep"],
      ["thay-co", "cho-thay-co"],
      ["dong-nghiep", "cho-dong-nghiep"],
    ]);
  });
  it("hạn nhắn shop là lần lễ gần nhất còn kịp, qua hạn thì sang năm sau", () => {
    expect(hanNhanLe("20-10", Date.parse("2027-10-10T03:00:00Z"), NHAN_TRUOC_NGAY)).toBe("2027-10-10");
    expect(hanNhanLe("20-10", Date.parse("2027-10-11T03:00:00Z"), NHAN_TRUOC_NGAY)).toBe("2028-10-10");
  });
});
