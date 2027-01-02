import { existsSync, readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { describe, expect, it } from "vitest";

const QUAN_TRI = /^src\/(app\/\(quan-tri\)|features\/quan-tri)\//;
const TEP = readdirSync("src", { recursive: true, encoding: "utf8" })
  .map((x) => join("src", x))
  .filter((x) => /\.tsx?$/.test(x));

const timTep = (goc: string) =>
  [goc, `${goc}.ts`, `${goc}.tsx`, `${goc}/index.ts`].find((x) => /\.tsx?$/.test(x) && existsSync(x));

/** Các tệp trong src mà một tệp nạp vào, bỏ những dòng chỉ lấy kiểu dữ liệu. */
const nap = (tep: string): string[] =>
  [...readFileSync(tep, "utf8").matchAll(/(?:^(?:import|export) (?!type )[^;]*?from|^import|import\()\s*"([^"]+)"/gm)]
    .map(([, x]) => (x!.startsWith("@/") ? join("src", x!.slice(2)) : x!.startsWith(".") ? join(dirname(tep), x!) : ""))
    .flatMap((x) => (x && timTep(x)) || []);

/** Mọi tệp đi theo một tệp xuống trình duyệt, kèm đường đi tới nó. */
function keoTheo(dau: string): Map<string, string> {
  const thay = new Map([[dau, dau]]);
  for (const [tep, duong] of thay) for (const x of nap(tep)) if (!thay.has(x)) thay.set(x, `${duong} → ${x}`);
  return thay;
}

const chayTrinhDuyet = TEP.filter((x) => /^"use client"/.test(readFileSync(x, "utf8")));

describe("phần gửi xuống trình duyệt của trang quản trị", () => {
  it("không kéo theo nội dung trong content, vì tệp .js thì ai cũng tải được, kể cả món chưa bán", () => {
    const tep = new Set(chayTrinhDuyet.filter((x) => QUAN_TRI.test(x)).flatMap((x) => [...keoTheo(x).keys()]));
    expect(tep).toContain("src/data/noi-dung-sua.ts");
    const noiDung = [...tep].flatMap((x) => readFileSync(x, "utf8").match(/@\/content\/[\w/-]+/g) ?? []);
    expect(new Set(noiDung)).toEqual(new Set(["@/content/anh", "@/content/hoa-van"]));
  });
});

describe("phần gửi xuống trình duyệt của khách", () => {
  const khach = chayTrinhDuyet.filter((x) => !QUAN_TRI.test(x));
  it("đọc đúng các dòng import", () => {
    expect(khach.length).toBeGreaterThan(20);
    expect(nap("src/app/_khung/than-web.tsx")).toContain("src/shared/config/chu-theo.ts");
  });
  it("không kéo theo chữ của cả hai thứ tiếng, dữ liệu cả web hay trang quản trị", () => {
    const cam = /^src\/(shared\/config\/(chu-theo|chu-quan-tri)\.ts|data\/)/;
    const sai = khach.flatMap((x) =>
      [...keoTheo(x)].filter(([t]) => cam.test(t) || QUAN_TRI.test(t)).map(([, d]) => d),
    );
    expect(sai).toEqual([]);
  });
  it("không kéo theo bộ kiểm dữ liệu zod, nặng thêm 36 KB cho mọi trang", () => {
    const co = /^import (?!type )[^;]*from "zod"/m;
    const sai = khach.flatMap((x) =>
      [...keoTheo(x)].filter(([t]) => co.test(readFileSync(t, "utf8"))).map(([, d]) => d),
    );
    expect(sai).toEqual([]);
  });
});
