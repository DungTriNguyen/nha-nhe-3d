import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import brand from "@brand/brand.json";
import { MAU_O } from "@/domain/mon";

const css = readFileSync("brand/mau.css", "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
/** Từng khối màu: phần chọn và các biến là mã màu. */
const khoi = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].map(([, chon, than]) => ({
  chon: chon!.trim().replace(/\s+/g, " "),
  bien: Object.fromEntries([...than!.matchAll(/(--[\w-]+):\s*(#[0-9a-f]{6})\b/gi)].map((m) => [m[1]!, m[2]!])),
}));

const sang = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  }) as [number, number, number];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const tuongPhan = (a: string, b: string) => {
  const [x, y] = [sang(a), sang(b)].sort((m, n) => n - m) as [number, number];
  return (x + 0.05) / (y + 0.05);
};

const tep = (d: string): string[] =>
  readdirSync(d).flatMap((f) => {
    const p = join(d, f);
    return statSync(p).isDirectory() ? tep(p) : /\.(tsx?|css)$/.test(f) ? [p] : [];
  });

describe("bảng màu", () => {
  const day = khoi.filter((k) => k.bien["--nen"] && k.bien["--chu"]);
  it("có đủ Vàng mơ, dải màu, Lá và tối", () => expect(day.length).toBeGreaterThanOrEqual(4));
  it.each(day)("$chon: chữ đọc rõ", ({ bien }) => {
    const cap: [string, string, number][] = [
      ["--chu", "--nen", 4.5],
      ["--chu", "--o", 4.5],
      ["--phu", "--nen", 4.5],
      ["--phu", "--o", 4.5],
      ["--diem", "--nen", 4.5],
      ["--tren-nhan", "--nhan", 4.5],
      ["--ke-dam", "--nen", 3],
      ["--vien-focus", "--nen", 3],
    ];
    const kem = cap
      .filter(([a, b]) => bien[a] && bien[b])
      .map(([a, b, can]) => ({ a, b, co: Number(tuongPhan(bien[a]!, bien[b]!).toFixed(2)), can }))
      .filter((x) => x.co < x.can);
    expect(kem).toEqual([]);
  });
  it("chữ trên hoa văn, trên ô món và trên thẻ giá đọc rõ", () => {
    const goc = khoi.find((k) => k.chon === ":root")!.bien;
    const o = khoi.filter((k) => k.chon.startsWith("[data-g="));
    expect(o).toHaveLength(MAU_O.length);
    const kem = [
      ...khoi
        .filter((k) => k.bien["--giay"])
        .flatMap(({ chon, bien }) => [
          { chon, ten: "mực trên giấy, chữ lớn", co: tuongPhan(bien["--muc"]!, bien["--giay"]!), can: 3 },
          { chon, ten: "chữ thường trên giấy", co: tuongPhan(bien["--chu"]!, bien["--giay"]!), can: 4.5 },
        ]),
      ...o.map(({ chon, bien }) => ({ chon, ten: "chữ trên ô", co: tuongPhan(bien["--c"]!, bien["--n"]!), can: 4.5 })),
      { chon: "thẻ giá", ten: "chữ", co: tuongPhan(goc["--the-chu"]!, goc["--the"]!), can: 4.5 },
    ].filter((x) => x.co < x.can);
    expect(kem).toEqual([]);
  });
  it("màu ô món trong brand.json khớp với mau.css", () => {
    for (const [ten, m] of Object.entries(brand.papers.colors)) {
      const { bien } = khoi.find((k) => k.chon === `[data-g="${ten}"]`)!;
      expect([bien["--n"], bien["--d"], bien["--c"]]).toEqual([m.nen, m.muc, m.chu]);
    }
  });
  it("mọi biến được dùng đều có khai báo", () => {
    const nguon = [...tep("src"), "brand/mau.css"].map((p) => readFileSync(p, "utf8")).join("\n");
    const co = new Set([...nguon.matchAll(/["']?(--[\w-]+)["']?\s*\]?\s*:/g)].map((m) => m[1]!));
    // Phông do next/font khai báo lúc build, Tailwind tự có sẵn --spacing và --tw-*.
    for (const x of nguon.matchAll(/variable: "(--[\w-]+)"/g)) co.add(x[1]!);
    const dung = [...nguon.matchAll(/var\((--[\w-]+)\s*\)/g), ...nguon.matchAll(/-\((--[\w-]+)\)/g)].map((m) => m[1]!);
    expect([...new Set(dung)].filter((x) => !co.has(x) && !/^--(tw-|spacing)/.test(x))).toEqual([]);
  });
});
