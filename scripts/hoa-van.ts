/**
 * Vẽ sẵn hoa văn cho các tên mặc định: public/hoa-van/<tên>.<mã>.webp và src/content/hoa-van.json.
 * Trang dựng sẵn dùng các tệp này, khách gõ tên khác thì trình duyệt tự vẽ bằng cùng một hàm.
 * Đổi phông, đổi tên mẫu hay đổi cách vẽ thì chạy lại:
 *
 *   npm run hoa-van
 */
import { createHash } from "node:crypto";
import { mkdir, readFile, readdir, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { chromium } from "@playwright/test";
import sharp from "sharp";
import { chuVi } from "../src/shared/config/chu-giao-dien";
import { chuEn } from "../src/shared/config/chu-giao-dien.en";
import { NO, veHoaVan } from "../src/shared/lib/hoa-van";

const RA = "public/hoa-van";
const BANG = "src/content/hoa-van.json";

const khongDau = (x: string) =>
  x
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/đ/gi, "d")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-");

async function main() {
  const bo = JSON.parse(await readFile("src/content/bo.json", "utf8")) as { tenMau: string }[];
  const ds = [...new Set([chuVi.chon.tenMau, chuEn.chon.tenMau, ...bo.map((b) => b.tenMau)])];
  const phong = (await readFile("brand/chu/web/sansitaswashed.woff2")).toString("base64");
  await mkdir(RA, { recursive: true });

  const may = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
  const trang = await may.newPage();
  await trang.setContent(
    `<style>@font-face{font-family:P;font-weight:300 900;src:url(data:font/woff2;base64,${phong})}</style><canvas></canvas>`,
  );
  // tsx chèn hàm __name vào mã đã dịch, trong trình duyệt không có nên phải tự khai.
  await trang.evaluate("globalThis.__name = (f) => f; document.fonts.load('800 66px P', 'Mẹ')");
  const ve = `(ten, no) => { const c = document.querySelector("canvas"); const o = (${veHoaVan.toString()})(c, ten, "P", no); return { ...o, anh: c.toDataURL("image/png") }; }`;

  const bang: Record<string, { tep: string; rong: number; cao: number; chuRong: number }> = {};
  for (const ten of ds) {
    const { anh, ...o } = (await trang.evaluate(`(${ve})(${JSON.stringify(ten)}, ${JSON.stringify(NO)})`)) as {
      anh: string;
      rong: number;
      cao: number;
      chuRong: number;
    };
    const tep = await sharp(Buffer.from(anh.split(",")[1]!, "base64"))
      .webp({ lossless: true, effort: 6 })
      .toBuffer();
    const ma = createHash("sha256").update(tep).digest("hex").slice(0, 8);
    const noi = `${khongDau(ten)}.${ma}.webp`;
    await writeFile(join(RA, noi), tep);
    bang[ten] = { tep: noi, ...o };
    console.log(`hoa-van: ${ten}, ${o.rong} × ${o.cao}, ${(tep.length / 1024).toFixed(1)} KB`);
  }
  await may.close();
  await writeFile(BANG, `${JSON.stringify(bang, null, 2)}\n`);
  const giu = new Set(Object.values(bang).map((x) => x.tep));
  for (const f of await readdir(RA)) if (!giu.has(f)) await rm(join(RA, f));
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
