/**
 * Chạy trước mỗi lần build: lấy nội dung chủ shop đã đăng từ kho R2, ghi đè vào src/content (ADR-008).
 * Chỉ tự chạy trên máy dựng của Cloudflare. Trên máy mình luôn dùng nội dung trong repo, trừ khi gõ
 * `npx tsx scripts/lay-noi-dung.ts --thu` để lấy bản vừa đăng thử ở `npm run preview` (xong thì git restore src/content).
 */
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { unstable_readConfig } from "wrangler";
import { banDangSchema, KHOA_BAN_DANG, type BanDang } from "../src/domain/noi-dung";

/** Chưa bật R2, chưa có kho, hoặc chưa đăng lần nào. Mọi lỗi khác thì dừng, để web không lùi về nội dung cũ. */
const CHUA_CO = /The specified key does not exist|"code":\s*(10006|10042)\b/;

export function docKho(lay: (tep: string) => void): BanDang | null {
  const tam = mkdtempSync(join(tmpdir(), "noi-dung-"));
  const tep = join(tam, "ban-dang.json");
  try {
    lay(tep);
    return banDangSchema.parse(JSON.parse(readFileSync(tep, "utf8")));
  } catch (e) {
    const { stdout = "", stderr = "" } = e as { stdout?: string; stderr?: string };
    const noi = `${stdout}${stderr}`;
    if (CHUA_CO.test(noi)) return null;
    throw new Error(`Không đọc được nội dung đã đăng trong kho R2, nên dừng build.\n${noi || String(e)}`, { cause: e });
  } finally {
    rmSync(tam, { recursive: true, force: true });
  }
}

export function ghiNoiDung({ noiDung, ...chay }: BanDang, thuMuc = "src/content"): void {
  for (const [ten, x] of Object.entries({ ...noiDung, "ban-chay": chay }))
    writeFileSync(join(thuMuc, `${ten}.json`), `${JSON.stringify(x, null, 2)}\n`);
}

function chay(noi: "--remote" | "--local") {
  const kho = unstable_readConfig({ config: "wrangler.jsonc" }).r2_buckets.find((x) => x.binding === "KHO");
  const ban = docKho((tep) =>
    execFileSync(
      "npx",
      ["wrangler", "r2", "object", "get", `${kho?.bucket_name}/${KHOA_BAN_DANG}`, noi, "--file", tep],
      {
        encoding: "utf8",
        stdio: "pipe",
      },
    ),
  );
  if (ban) ghiNoiDung(ban);
  console.log(
    ban
      ? `Dùng nội dung chủ shop đăng lần ${ban.so}, lúc ${ban.luc}.`
      : "Chưa có bản đăng nào, dùng nội dung trong repo.",
  );
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  if (process.argv.includes("--thu")) chay("--local");
  else if (process.env.WORKERS_CI === "1") chay("--remote");
}
