/**
 * Để `npm run preview` mở được trang quản trị mà không cần Cloudflare Access: tạo một cặp khóa chỉ dùng trên máy này.
 * Khóa công khai vào .dev.vars cho Worker, thẻ đăng nhập vào .wrangler/the-thu cho bài thử trình duyệt.
 * Cả hai đều nằm trong .gitignore và không được đưa lên Cloudflare.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { exportJWK, generateKeyPair, SignJWT } from "jose";

export const TEP_THE = ".wrangler/the-thu";
async function taoKhoa() {
  const DOI = "may-thu";
  const AUD = "may-thu";

  const cu = existsSync(".dev.vars") ? readFileSync(".dev.vars", "utf8") : "";
  const giu = cu.split("\n").filter((x) => x && !/^ACCESS_(TEAM|AUD|KHOA_THU)=/.test(x));

  const { publicKey, privateKey } = await generateKeyPair("RS256");
  const khoa = JSON.stringify({ keys: [{ ...(await exportJWK(publicKey)), alg: "RS256" }] });
  const the = await new SignJWT({ email: "may-thu@vi.du" })
    .setProtectedHeader({ alg: "RS256" })
    .setIssuer(`https://${DOI}.cloudflareaccess.com`)
    .setAudience(AUD)
    .setExpirationTime("7d")
    .sign(privateKey);

  mkdirSync(".wrangler", { recursive: true });
  writeFileSync(
    ".dev.vars",
    [...giu, `ACCESS_TEAM=${DOI}`, `ACCESS_AUD=${AUD}`, `ACCESS_KHOA_THU='${khoa}'`, ""].join("\n"),
  );
  writeFileSync(TEP_THE, the);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) await taoKhoa();
