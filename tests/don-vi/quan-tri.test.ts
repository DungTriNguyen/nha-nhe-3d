import { exportJWK, generateKeyPair, SignJWT, type CryptoKey } from "jose";
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { getPlatformProxy } from "wrangler";
import { noiDungDangDung } from "@/data/noi-dung";
import { xuLyQuanTri, type MoiTruong } from "@/data/quan-tri";
import { banDangSchema, KHOA_BAN_DANG, type TrangThai } from "@/domain/noi-dung";

const DOI = "https://doi-thu.cloudflareaccess.com";
const AUD = "aud-thu";
const WEB = "https://web.thu";
const goc = noiDungDangDung();
const ZALO = "https://zalo.me/0912345678";

let may: Awaited<ReturnType<typeof getPlatformProxy<MoiTruong>>>;
let env: MoiTruong;
let khoa: CryptoKey;
let khoaLa: CryptoKey;
const goi = vi.fn<typeof fetch>();

const the = (sua: { aud?: string; iss?: string; han?: string; khoa?: CryptoKey; email?: string | null } = {}) =>
  new SignJWT(sua.email === null ? {} : { email: sua.email ?? "chu-shop@vi.du" })
    .setProtectedHeader({ alg: "RS256", kid: "k1" })
    .setIssuer(sua.iss ?? DOI)
    .setAudience(sua.aud ?? AUD)
    .setIssuedAt("-2h")
    .setExpirationTime(sua.han ?? "1h")
    .sign(sua.khoa ?? khoa);

type Goi = { than?: unknown; the?: string | null; dau?: Record<string, string>; env?: MoiTruong };
async function guiThu(cach: string, viec: string, { than, the: t, dau, env: e = env }: Goi = {}) {
  const ky = t === undefined ? await the() : t;
  return xuLyQuanTri(
    new Request(`${WEB}/quan-tri/api/${viec}`, {
      method: cach,
      headers: {
        ...(ky && { "cf-access-jwt-assertion": ky }),
        ...(cach !== "GET" && { origin: WEB, "content-type": "application/json" }),
        ...dau,
      },
      body: cach === "GET" ? undefined : JSON.stringify(than ?? {}),
    }),
    e,
  );
}
const xem = async () => (await (await guiThu("GET", "trang-thai")).json()) as TrangThai;
const luu = (zalo: string | null, phienBan: string | null, so: number) =>
  guiThu("PUT", "nhap", { than: { tep: "lien-he", noiDung: { ...goc["lien-he"], zalo }, phienBan, so } });
const dang = (t: TrangThai) =>
  guiThu("POST", "dang", {
    than: { so: t.moi.so, nhap: Object.fromEntries(t.nhap.map((n) => [n.tep, n.phienBan])) },
  });
const sua = async (zalo: string | null) => {
  const t = await xem();
  expect((await luu(zalo, t.nhap.find((n) => n.tep === "lien-he")?.phienBan ?? null, t.moi.so)).status).toBe(200);
  return xem();
};

beforeAll(async () => {
  may = await getPlatformProxy<MoiTruong>({ persist: false, envFiles: [] });
  const cap = await generateKeyPair("RS256");
  khoa = cap.privateKey;
  khoaLa = (await generateKeyPair("RS256")).privateKey;
  env = {
    DB: may.env.DB,
    KHO: may.env.KHO,
    ACCESS_TEAM: "doi-thu",
    ACCESS_AUD: AUD,
    DEPLOY_HOOK: "https://dung.web/goi",
    ACCESS_KHOA_THU: JSON.stringify({ keys: [{ ...(await exportJWK(cap.publicKey)), kid: "k1", alg: "RS256" }] }),
  };
  vi.stubGlobal("fetch", goi);
});
afterAll(() => may.dispose());
beforeEach(async () => {
  goi.mockImplementation(async () => new Response("{}"));
  await xem();
});
afterEach(async () => {
  await env.DB!.exec("DELETE FROM nhap");
  await env.DB!.exec("DELETE FROM ban_dang");
  await env.KHO!.delete(KHOA_BAN_DANG);
  goi.mockReset();
});

describe("cửa vào trang quản trị", () => {
  it("đúng người thì vào được, dán tên đội kiểu nào cũng nhận", async () => {
    expect((await xem()).email).toBe("chu-shop@vi.du");
    for (const ACCESS_TEAM of [DOI, "doi-thu.cloudflareaccess.com", " Doi-Thu "])
      expect((await guiThu("GET", "trang-thai", { env: { ...env, ACCESS_TEAM } })).status).toBe(200);
  });
  it("thẻ thiếu, giả, hết hạn, của đội khác, của ứng dụng khác đều bị chặn", async () => {
    const xau = [
      null,
      "khong-phai-jwt",
      await the({ khoa: khoaLa }),
      await the({ han: "-1h" }),
      await the({ iss: "https://doi-khac.cloudflareaccess.com" }),
      await the({ aud: "ung-dung-khac" }),
      await the({ email: null }),
    ];
    for (const t of xau) expect((await guiThu("GET", "trang-thai", { the: t })).status).toBe(401);
    for (const ACCESS_TEAM of ["xau.com/", "a.b"])
      expect((await guiThu("GET", "trang-thai", { env: { ...env, ACCESS_TEAM } })).status).toBe(401);
  });
  it("chưa cài xong thì khóa, chỉ ra thứ còn thiếu và giá trị cần chép", async () => {
    const r = await guiThu("GET", "trang-thai", { env: { DB: env.DB, KHO: env.KHO } });
    expect(r.status).toBe(503);
    expect(await r.json()).toEqual({
      loi: "chua-cai",
      thieu: ["ACCESS_TEAM", "ACCESS_AUD"],
      goiY: { team: "doi-thu", aud: AUD },
    });
  });
  it("trang web khác không mượn được phiên đăng nhập để ghi", async () => {
    const xau: Record<string, string>[] = [
      { origin: "https://web.khac" },
      { origin: "null" },
      { "content-type": "text/plain" },
    ];
    for (const dau of xau) expect((await guiThu("POST", "dung-lai", { dau })).status).toBe(403);
  });
  it("việc không có thì báo không thấy", async () => {
    expect((await guiThu("GET", "dang")).status).toBe(404);
  });
});

describe("bản nháp", () => {
  it("lưu, lưu tiếp, rồi sửa về như cũ thì hết nháp", async () => {
    const t = await sua(ZALO);
    expect(t.nhap).toMatchObject([{ tep: "lien-he", noiDung: { zalo: ZALO } }]);
    expect(t.moi.noiDung["lien-he"].zalo).toBe(goc["lien-he"].zalo);
    expect((await sua("https://zalo.me/0987654321")).nhap).toHaveLength(1);
    expect((await sua(goc["lien-he"].zalo)).nhap).toEqual([]);
  });
  it("sai luật thì không lưu", async () => {
    const r = await luu("https://lua-dao.com", null, 0);
    expect(r.status).toBe(422);
    expect((await xem()).nhap).toEqual([]);
    expect((await guiThu("PUT", "nhap", { than: { tep: "mon", noiDung: {}, phienBan: null, so: 0 } })).status).toBe(
      422,
    );
  });
  it("máy khác vừa sửa thì không ghi đè", async () => {
    const t = await sua(ZALO);
    const so2 = "https://zalo.me/0987654321";
    for (const phienBan of [null, "ban-cu"]) expect((await luu(so2, phienBan, 0)).status).toBe(409);
    expect((await dang(t)).status).toBe(200);
    // Biểu mẫu mở từ trước lần đăng, lưu lại sẽ làm mất phần vừa đăng.
    expect((await luu(so2, null, 0)).status).toBe(409);
  });
});

describe("đăng", () => {
  it("ghi bản mới, cất bản gốc, chép sang R2 rồi gọi dựng web", async () => {
    const r = await dang(await sua(ZALO));
    expect(await r.json()).toEqual({ so: 2, daGoi: true });
    expect(goi).toHaveBeenCalledWith("https://dung.web/goi", { method: "POST" });

    const t = await xem();
    expect(t.nhap).toEqual([]);
    expect(t.moi).toMatchObject({ so: 2, noiDung: { "lien-he": { zalo: ZALO } } });
    expect(t.soDangChay).toBe(0);
    expect(t.lanDang.map((x) => [x.so, x.doi])).toEqual([
      [2, [{ tep: "lien-he", truong: "zalo" }]],
      [1, []],
    ]);
    const o = banDangSchema.parse(await (await env.KHO!.get(KHOA_BAN_DANG))!.json());
    expect(o).toMatchObject({ so: 2, noiDung: { "lien-he": { zalo: ZALO }, "nguoi-ban": goc["nguoi-ban"] } });
    expect(Object.keys(o.sua)).toEqual(["lien-he"]);
  });
  it("chỉ đăng đúng bản vừa xem lại", async () => {
    const t = await sua(ZALO);
    await sua("https://zalo.me/0987654321");
    expect((await dang(t)).status).toBe(409);
    expect((await dang({ ...(await xem()), nhap: [] })).status).toBe(409);
    expect((await xem()).moi.so).toBe(0);
    expect(goi).not.toHaveBeenCalled();
  });
  it("hai máy đăng cùng lúc thì chỉ một lần được ghi", async () => {
    const t = await sua(ZALO);
    const ma = (await Promise.all([dang(t), dang(t)])).map((r) => r.status);
    expect(ma).toContain(200);
    expect((await xem()).lanDang).toHaveLength(2);
  });
  it("không có gì để đăng thì báo", async () => {
    expect((await dang(await xem())).status).toBe(422);
    expect((await guiThu("POST", "dung-lai")).status).toBe(422);
  });
  it("Cloudflare không trả lời thì vẫn giữ bản đã đăng, gọi lại sau được", async () => {
    goi.mockRejectedValueOnce(new Error("mất mạng"));
    expect(await (await dang(await sua(ZALO))).json()).toEqual({ so: 2, daGoi: false });
    expect(await (await guiThu("POST", "dung-lai")).json()).toEqual({ so: 2, daGoi: true });
  });
  it("lấy lại bản cũ thành nháp, xem lại rồi mới đăng", async () => {
    await dang(await sua(ZALO));
    expect((await guiThu("POST", "lay-lai", { than: { so: 9 } })).status).toBe(404);
    expect((await guiThu("POST", "lay-lai", { than: { so: 1 } })).status).toBe(200);
    const t = await xem();
    expect(t.moi.noiDung["lien-he"].zalo).toBe(ZALO);
    expect(t.nhap).toMatchObject([{ tep: "lien-he", noiDung: goc["lien-he"] }]);
    expect(await (await dang(t)).json()).toEqual({ so: 3, daGoi: true });
    expect((await xem()).moi.noiDung).toEqual(goc);
  });
});
