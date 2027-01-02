/**
 * Hoa văn vẽ sẵn cho các tên mẫu: public/hoa-van/<tên>.<mã>.webp và src/content/hoa-van.json.
 * Trang dựng sẵn dùng các tệp này, khách gõ tên khác thì trình duyệt tự vẽ.
 *
 *   npm run hoa-van                          vẽ lại hết, khi đổi phông hay đổi cách vẽ
 *   npx tsx scripts/hoa-van.ts --thieu       chỉ vẽ tên chưa có, tự chạy trước mỗi lần build
 */
import { createHash } from "node:crypto";
import { mkdir, readdir, readFile, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { khongDau } from "../src/domain/khong-dau";
import type { OHoaVan } from "../src/domain/hoa-van";
import { chuVi } from "../src/shared/config/chu-giao-dien";
import { chuEn } from "../src/shared/config/chu-giao-dien.en";
import { veHoaVan } from "./ve-hoa-van";

const RA = "public/hoa-van";
const BANG = "src/content/hoa-van.json";
type Bang = Record<string, OHoaVan & { tep: string }>;

const doc = async <T>(tep: string) => JSON.parse(await readFile(tep, "utf8")) as T;

async function main(chiThieu: boolean) {
  const bo = await doc<{ tenMau: string }[]>("src/content/bo.json");
  const cu = chiThieu ? await doc<Bang>(BANG) : {};
  const ds = [...new Set([chuVi.chon.tenMau, chuEn.chon.tenMau, ...bo.map((b) => b.tenMau)])];
  if (chiThieu && ds.every((ten) => cu[ten])) return;

  await mkdir(RA, { recursive: true });
  const bang: Bang = {};
  for (const ten of ds) {
    if (cu[ten]) {
      bang[ten] = cu[ten];
      continue;
    }
    const { tep, ...o } = await veHoaVan(ten);
    const noi = `${khongDau(ten)}.${createHash("sha256").update(tep).digest("hex").slice(0, 8)}.webp`;
    await writeFile(join(RA, noi), tep);
    bang[ten] = { tep: noi, ...o };
    console.log(`hoa-van: ${ten}, ${o.rong} × ${o.cao}, ${(tep.length / 1024).toFixed(1)} KB`);
  }
  await writeFile(BANG, `${JSON.stringify(bang, null, 2)}\n`);
  const giu = new Set(Object.values(bang).map((x) => x.tep));
  for (const f of await readdir(RA)) if (!giu.has(f)) await rm(join(RA, f));
}

main(process.argv.includes("--thieu")).catch((e) => {
  console.error(e);
  process.exit(1);
});
