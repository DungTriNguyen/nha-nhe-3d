/**
 * Chạy trước mỗi lần build: lấy nội dung chủ shop đã đăng từ kho R2, ghi đè vào src/content (ADR-008).
 * Chỉ tự chạy trên máy dựng của Cloudflare. Trên máy mình luôn dùng nội dung trong repo, trừ khi gõ
 * `npx tsx scripts/lay-noi-dung.ts --thu` để lấy bản vừa đăng thử ở `npm run preview` (xong thì git restore src/content).
 */
import { execFile } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";
import { unstable_readConfig } from "wrangler";
import { anhTaiTrong } from "../src/domain/anh-tai";
import type { Bo, Mon } from "../src/domain/mon";
import { banDangSchema, KHOA_BAN_DANG, type BanDang } from "../src/domain/noi-dung";
import { monDangBan } from "../src/domain/trung-bay";
import { dungAnhTaiLen, type KhoTep } from "./anh-tai-len";

/** Chưa bật R2, chưa có kho, hoặc kho chưa có tệp này. Mọi lỗi khác thì dừng, để web không lùi về nội dung cũ. */
const CHUA_CO = /The specified key does not exist|"code":\s*(10006|10042)\b/;

const chayLenh = promisify(execFile);

/** Đọc ghi kho R2 bằng wrangler, vì máy dựng web đã có sẵn khóa cho wrangler. */
export function khoR2(
  noi: "--remote" | "--local",
  { ghi = true, chay = chayLenh as (lenh: string, ts: string[]) => Promise<unknown> } = {},
): KhoTep {
  const kho = unstable_readConfig({ config: "wrangler.jsonc" }).r2_buckets.find((x) => x.binding === "KHO");
  const r2 = (viec: "get" | "put", khoa: string, tep: string) =>
    chay("npx", ["wrangler", "r2", "object", viec, `${kho?.bucket_name}/${khoa}`, noi, "--file", tep]);
  return {
    async lay(khoa, tep) {
      try {
        await r2("get", khoa, tep);
      } catch (e) {
        const { stdout = "", stderr = "" } = e as { stdout?: string; stderr?: string };
        const loi = `${stdout}${stderr}`;
        if (CHUA_CO.test(loi)) return false;
        throw new Error(`Không đọc được ${khoa} trong kho R2, nên dừng build.\n${loi || String(e)}`, { cause: e });
      }
      if (!existsSync(tep)) throw new Error(`Đọc ${khoa} trong kho R2 mà không thấy tệp, nên dừng build.`);
      return true;
    },
    async cat(khoa, tep) {
      if (ghi) await r2("put", khoa, tep);
    },
  };
}

/** Bản chủ shop đăng gần nhất, null là chưa đăng lần nào. */
export async function docBanDang(kho: KhoTep): Promise<BanDang | null> {
  const tam = mkdtempSync(join(tmpdir(), "noi-dung-"));
  const tep = join(tam, "ban-dang.json");
  try {
    return (await kho.lay(KHOA_BAN_DANG, tep)) ? banDangSchema.parse(JSON.parse(readFileSync(tep, "utf8"))) : null;
  } catch (e) {
    throw new Error("Không dùng được nội dung đã đăng, nên dừng build.", { cause: e });
  } finally {
    rmSync(tam, { recursive: true, force: true });
  }
}

const docJson = <T>(tep: string) => JSON.parse(readFileSync(tep, "utf8")) as T;
const ghiJson = (tep: string, x: unknown) => writeFileSync(tep, `${JSON.stringify(x, null, 2)}\n`);

export function ghiNoiDung({ noiDung, ...chay }: BanDang, thuMuc = "src/content"): void {
  for (const [ten, x] of Object.entries({ ...noiDung, "ban-chay": chay })) ghiJson(join(thuMuc, `${ten}.json`), x);
}

async function main(kho: KhoTep) {
  const ban = await docBanDang(kho);
  if (!ban) return console.log("Chưa có bản đăng nào, dùng nội dung trong repo.");
  ghiNoiDung(ban);
  const bang = "src/content/anh.json";
  // Ảnh trong public/ thì ai có địa chỉ cũng mở được, nên món chưa bán thì chưa chép ảnh ra.
  const dangBan = monDangBan(docJson<Mon[]>("src/content/mon.json"), docJson<Bo[]>("src/content/bo.json"));
  const anh = await dungAnhTaiLen(anhTaiTrong(dangBan), kho);
  ghiJson(bang, { ...docJson<object>(bang), ...anh });
  console.log(`Dùng nội dung chủ shop đăng lần ${ban.so}, lúc ${ban.luc}.`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const kho = process.argv.includes("--thu")
    ? khoR2("--local")
    : process.env.WORKERS_CI === "1"
      ? // Nhánh chưa gộp có thể đổi cách nén ảnh, nên chỉ bản main được ghi lại gói ảnh.
        khoR2("--remote", { ghi: process.env.WORKERS_CI_BRANCH === "main" })
      : null;
  if (kho)
    main(kho).catch((e) => {
      console.error(e);
      process.exit(1);
    });
}
