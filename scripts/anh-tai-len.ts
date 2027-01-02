/**
 * Ảnh món chủ shop tải lên (ADR-009): lấy ảnh gốc ở R2 về, làm đủ các cỡ, ghi thông số vào anh.json.
 * Các cỡ đã làm được gói lại cất ở R2, nên lần dựng sau chỉ làm ảnh mới.
 */
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { KHOA_GOI_ANH, khoaAnh, loaiAnhTai } from "../src/domain/anh-tai";
import type { ThongSoAnh } from "../src/domain/mon";
import { maAnh, NEN_NHANH, RA, tepCua, thuNho } from "./thu-nho";

type Bang = Record<string, ThongSoAnh>;
export type KhoTep = {
  /** Chép một tệp trong kho ra máy. Trả về false khi kho không có tệp đó, lỗi khác thì ném. */
  lay(khoa: string, tep: string): Promise<boolean>;
  cat(khoa: string, tep: string): Promise<void>;
};

const BANG = "thong-so.json";
/** Đổi mức nén thì gói cũ không dùng được nữa. */
const KIEU = maAnh(Buffer.alloc(0), NEN_NHANH);

async function moGoi(kho: KhoTep, tam: string, ra: string): Promise<Bang> {
  const goi = join(tam, "goi.tar");
  if (!(await kho.lay(KHOA_GOI_ANH, goi))) return {};
  try {
    execFileSync("tar", ["-xf", goi, "-C", ra]);
    const { kieu, anh } = JSON.parse(readFileSync(join(ra, BANG), "utf8")) as { kieu: string; anh: Bang };
    return kieu === KIEU ? anh : {};
  } catch (e) {
    console.warn("Gói ảnh đã thu nhỏ không mở được, làm lại từ ảnh gốc.", e);
    return {};
  } finally {
    rmSync(join(ra, BANG), { force: true });
  }
}

/** can: tên các ảnh tải lên đang dùng. Trả về thông số của đúng những ảnh đó. */
export async function dungAnhTaiLen(can: readonly string[], kho: KhoTep, ra = RA): Promise<Bang> {
  if (!can.length) return {};
  mkdirSync(ra, { recursive: true });
  const tam = mkdtempSync(join(tmpdir(), "anh-"));
  try {
    const cu = await moGoi(kho, tam, ra);
    const bang: Bang = {};
    let moi = 0;
    for (const ten of can) {
      const daCo = cu[ten];
      if (daCo && tepCua(ten, daCo).every((f) => existsSync(join(ra, f)))) {
        bang[ten] = daCo;
        continue;
      }
      const goc = join(tam, ten);
      if (!(await kho.lay(khoaAnh(ten), goc))) throw new Error(`Kho R2 không còn ảnh ${ten}, nên dừng build.`);
      const co = await thuNho(ten, readFileSync(goc), NEN_NHANH, ra);
      bang[ten] = loaiAnhTai(ten) === "image/png" ? { ...co, trong: true } : co;
      moi++;
    }
    console.log(`Ảnh tải lên: ${can.length} ảnh, ${moi} ảnh mới phải thu nhỏ.`);
    if (moi) await catGoi(kho, tam, ra, bang);
    return bang;
  } finally {
    rmSync(tam, { recursive: true, force: true });
  }
}

/** Không cất được thì chỉ mất công làm lại ở lần sau, web vẫn dựng bình thường. */
async function catGoi(kho: KhoTep, tam: string, ra: string, bang: Bang): Promise<void> {
  try {
    const goi = join(tam, "goi-moi.tar");
    writeFileSync(join(tam, BANG), JSON.stringify({ kieu: KIEU, anh: bang }));
    const tep = Object.entries(bang).flatMap(([ten, a]) => tepCua(ten, a));
    execFileSync("tar", ["-cf", goi, "-C", tam, BANG, "-C", resolve(ra), ...tep]);
    await kho.cat(KHOA_GOI_ANH, goi);
  } catch (e) {
    console.warn("Chưa cất được gói ảnh đã thu nhỏ, lần dựng sau sẽ làm lại.", e);
  }
}
