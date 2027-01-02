/** Làm đủ các cỡ của một ảnh: public/anh/<tên>.<mã>-<rộng>.{avif,webp}. Dùng chung cho ảnh trong repo và ảnh tải lên. */
import { createHash } from "node:crypto";
import { existsSync } from "node:fs";
import { join } from "node:path";
import sharp, { type AvifOptions, type WebpOptions } from "sharp";
import type { ThongSoAnh } from "../src/domain/mon";

export const RA = "public/anh";
/** Cỡ nhỏ chia dày, vì trên điện thoại một món chỉ hiện rộng 80 đến 200 px. */
const CO = [160, 240, 300, 360, 450, 540, 660, 800, 1200, 1800, 2600];

export type MucNen = { avif: AvifOptions; webp: WebpOptions };
/** Ảnh trong repo chỉ nén một lần nên nén kỹ. */
export const NEN_KY: MucNen = { avif: { quality: 50, effort: 5 }, webp: { quality: 80, effort: 5 } };
/** Ảnh tải lên nén lúc dựng web: nhanh gấp sáu, tệp nặng thêm khoảng 3% (ADR-009). */
export const NEN_NHANH: MucNen = { avif: { quality: 50, effort: 3 }, webp: { quality: 80, effort: 4 } };

/** Mã tính từ nội dung ảnh và mức nén, nên thay ảnh là đổi địa chỉ ảnh và trình duyệt không giữ bản cũ. */
export const maAnh = (duLieu: Buffer, { avif, webp }: MucNen) =>
  createHash("sha256")
    .update(duLieu)
    .update(JSON.stringify([avif, webp]))
    .digest("hex")
    .slice(0, 8);

/** Tên tệp của mọi cỡ, không kèm thư mục. */
export const tepCua = (ten: string, a: Pick<ThongSoAnh, "ma" | "co">) =>
  a.co.flatMap((c) => ["avif", "webp"].map((d) => `${ten}.${a.ma}-${c}.${d}`));

export async function thuNho(ten: string, duLieu: Buffer, nen: MucNen, ra = RA): Promise<ThongSoAnh> {
  const ma = maAnh(duLieu, nen);
  const anh = sharp(duLieu).rotate();
  const { width: rong = 0, height: cao = 0 } = await sharp(await anh.toBuffer()).metadata();
  const co = [...new Set([...CO.filter((c) => c < rong * 0.95), Math.min(rong, CO.at(-1)!)])];
  if (!tepCua(ten, { ma, co }).every((f) => existsSync(join(ra, f))))
    await Promise.all(
      co.flatMap((c) => {
        const nho = anh.clone().resize({ width: c, withoutEnlargement: true });
        const tep = join(ra, `${ten}.${ma}-${c}`);
        return [nho.clone().avif(nen.avif).toFile(`${tep}.avif`), nho.clone().webp(nen.webp).toFile(`${tep}.webp`)];
      }),
    );
  const { dominant: d, isOpaque } = await sharp(duLieu).resize(64).stats();
  const mau = `#${[d.r, d.g, d.b].map((n) => n.toString(16).padStart(2, "0")).join("")}`;
  return { ma, rong, cao, co, nen: mau, ...(isOpaque ? {} : { trong: true }) };
}
