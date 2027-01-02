/** Vẽ một ô hoa văn in tên, giống hệt bản trình duyệt vẽ khi khách gõ tên (ADR-010). */
import sharp from "sharp";
import type { OHoaVan } from "../src/domain/hoa-van";
import { CO_CHU, NET, NO, NO_TU, xepHoaVan } from "../src/shared/lib/hoa-van";

/** Tách từ sansitaswashed.woff2 ở độ đậm 800, vì sharp không đọc được woff2. */
const PHONG = { ten: "Sansita Swashed", tep: "brand/chu/sansitaswashed-800.ttf" };

const xml = (x: string) => x.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);

/** Bề rộng phần mực khi chữ cao 1000 px. Lần gọi này cũng nạp phông vào sharp, nên phải chạy trước khi vẽ SVG. */
const rongMuc = async (chu: string) =>
  (
    await sharp({ text: { text: xml(chu), font: `${PHONG.ten} 1000`, fontfile: PHONG.tep, dpi: 72, rgba: true } })
      .png()
      .toBuffer({ resolveWithObject: true })
  ).info.width;

/** Bề rộng thật của tên gồm cả lề hai đầu chữ, nên đo khi kẹp giữa hai chữ H rồi trừ đi. */
const rongTen = async (ten: string) => (await rongMuc(`H${ten}H`)) - (await rongMuc("HH"));

export async function veHoaVan(ten: string): Promise<OHoaVan & { tep: Buffer }> {
  const { ten: choTen, no, tiLeNo, ...o } = xepHoaVan(((await rongTen(ten)) * CO_CHU) / 1000);
  const chu = choTen.map((c) => `<text x="${c.x}" y="${c.y}">${xml(ten)}</text>`).join("");
  const hinhNo = no
    .map(
      (c) =>
        `<path transform="translate(${c.x} ${c.y}) scale(${tiLeNo}) translate(${-NO_TU[0]} ${-NO_TU[1]})" d="${NO}"/>`,
    )
    .join("");
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${o.rong * NET}" height="${o.cao * NET}" viewBox="0 0 ${o.rong} ${o.cao}"><g text-anchor="middle" font-family="${PHONG.ten}" font-size="${CO_CHU}">${chu}</g>${hinhNo}</svg>`;
  return { ...o, tep: await sharp(Buffer.from(svg)).webp({ lossless: true, effort: 6 }).toBuffer() };
}
