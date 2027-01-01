import { createLocalJWKSet, createRemoteJWKSet, decodeJwt, jwtVerify, type JSONWebKeySet } from "jose";
import type { MoiTruong } from "./moi-truong";

const TEN_TIEU_DE = "cf-access-jwt-assertion";

/** Chủ shop có thể dán tên đội, tên miền hay cả địa chỉ. */
const diaChiDoi = (x: string): string | null => {
  const ten = x
    .trim()
    .replace(/^https?:\/\//, "")
    .replace(/\.cloudflareaccess\.com\/?$/, "");
  return /^[a-z0-9-]+$/i.test(ten) ? `https://${ten.toLowerCase()}.cloudflareaccess.com` : null;
};

/** jose tự nhớ khóa công khai của Access, nên giữ lại giữa các lượt gọi. */
const khoaTheoDoi = new Map<string, ReturnType<typeof createRemoteJWKSet>>();
function khoaCua(doi: string, env: MoiTruong) {
  if (env.ACCESS_KHOA_THU) return createLocalJWKSet(JSON.parse(env.ACCESS_KHOA_THU) as JSONWebKeySet);
  const co = khoaTheoDoi.get(doi) ?? createRemoteJWKSet(new URL(`${doi}/cdn-cgi/access/certs`));
  khoaTheoDoi.set(doi, co);
  return co;
}

/**
 * Email của người đã qua Cloudflare Access, hoặc null. Không chỉ tin là Access đứng trước:
 * kiểm chữ ký, đúng đội, đúng ứng dụng, còn hạn. Cấu hình sai thì cũng là null.
 */
export async function nguoiDangNhap(req: Request, env: MoiTruong): Promise<string | null> {
  const the = req.headers.get(TEN_TIEU_DE);
  const doi = env.ACCESS_TEAM && diaChiDoi(env.ACCESS_TEAM);
  const aud = env.ACCESS_AUD?.trim();
  if (!the || !doi || !aud) return null;
  try {
    const { payload } = await jwtVerify(the, khoaCua(doi, env), { issuer: doi, audience: aud, algorithms: ["RS256"] });
    return typeof payload.email === "string" && payload.email ? payload.email : null;
  } catch {
    return null;
  }
}

/**
 * Lúc chưa cài xong, đọc hai giá trị Access vừa gửi để chủ shop chép vào Cloudflare.
 * Chưa kiểm chữ ký, nên chỉ dùng để hiện lại cho chính người gửi.
 */
export function goiYCaiDat(req: Request): { team?: string; aud?: string } | undefined {
  try {
    const { iss, aud } = decodeJwt(req.headers.get(TEN_TIEU_DE) ?? "");
    return { team: iss && /^https:\/\/([a-z0-9-]+)\.cloudflareaccess\.com$/.exec(iss)?.[1], aud: [aud].flat()[0] };
  } catch {
    return undefined;
  }
}
