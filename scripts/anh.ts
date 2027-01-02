/**
 * Thu nhỏ ảnh gốc: assets-src/<tên>.{jpg,png} thành các cỡ trong public/anh/ (scripts/thu-nho.ts)
 * và ghi thông số vào src/content/anh.json. Ảnh gốc không nằm trong repo: máy nào thiếu ảnh gốc thì giữ thông số cũ.
 *
 *   npm run anh
 */
import { existsSync } from "node:fs";
import { mkdir, readFile, readdir, rm, writeFile } from "node:fs/promises";
import { join, parse } from "node:path";
import type { ThongSoAnh } from "../src/domain/mon";
import { NEN_KY, RA, tepCua, thuNho } from "./thu-nho";

const GOC = "assets-src";
const BANG = "src/content/anh.json";

async function main() {
  await mkdir(RA, { recursive: true });
  const bang: Record<string, ThongSoAnh> = existsSync(BANG) ? JSON.parse(await readFile(BANG, "utf8")) : {};
  const tep = existsSync(GOC) ? (await readdir(GOC)).filter((f) => /\.(jpe?g|png|webp)$/i.test(f)).sort() : [];

  for (const f of tep) {
    const { name } = parse(f);
    if (!/^[a-z0-9-]+$/.test(name)) throw new Error(`Tên ảnh chỉ gồm chữ thường không dấu, số, gạch nối: ${f}`);
    bang[name] = await thuNho(name, await readFile(join(GOC, f)), NEN_KY);
  }

  const xep = Object.fromEntries(Object.entries(bang).sort(([a], [b]) => (a < b ? -1 : 1)));
  await writeFile(BANG, `${JSON.stringify(xep, null, 2)}\n`);
  const giu = new Set(Object.entries(xep).flatMap(([ten, a]) => tepCua(ten, a)));
  for (const f of await readdir(RA)) if (!giu.has(f)) await rm(join(RA, f));
  console.log(`anh: ${tep.length} ảnh gốc, ${giu.size} tệp trong ${RA}/`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
