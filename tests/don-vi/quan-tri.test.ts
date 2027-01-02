import { exportJWK, generateKeyPair, SignJWT, type CryptoKey } from "jose";
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { getPlatformProxy } from "wrangler";
import { noiDungDangDung } from "@/data/noi-dung";
import { xuLyQuanTri, type MoiTruong } from "@/data/quan-tri";
import { khoaAnh, maTep, tenAnhTai } from "@/domain/anh-tai";
import { banDangSchema, KHOA_BAN_DANG, type NoiDung, type TrangThai } from "@/domain/noi-dung";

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
      body:
        cach === "GET"
          ? undefined
          : than instanceof Uint8Array
            ? new Blob([than as BlobPart])
            : JSON.stringify(than ?? {}),
    }),
    e,
  );
}
const xem = async () => (await (await guiThu("GET", "trang-thai")).json()) as TrangThai;
type Luu = { tep: string; noiDung: unknown; phienBan: string | null };
const luuDs = (so: number, ...ds: Luu[]) => guiThu("PUT", "nhap", { than: { so, ds } });
const luu = (zalo: string | null, phienBan: string | null, so: number) =>
  luuDs(so, { tep: "lien-he", noiDung: { ...goc["lien-he"], zalo }, phienBan });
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
    expect((await luuDs(0, { tep: "khong-co", noiDung: {}, phienBan: null })).status).toBe(422);
    expect((await luuDs(0)).status).toBe(422);
  });
  it("máy khác vừa sửa thì không ghi đè", async () => {
    const t = await sua(ZALO);
    const so2 = "https://zalo.me/0987654321";
    for (const phienBan of [null, "ban-cu"]) expect((await luu(so2, phienBan, 0)).status).toBe(409);
    expect((await dang(t)).status).toBe(200);
    // Biểu mẫu mở từ trước lần đăng, lưu lại sẽ làm mất phần vừa đăng.
    expect((await luu(so2, null, 0)).status).toBe(409);
  });
  it("lưu hai tệp thì được cả hai hoặc không đổi gì", async () => {
    const ban = (t: TrangThai, tep: string) => t.nhap.find((n) => n.tep === tep)?.phienBan ?? null;
    const coMon = { tep: "mon", noiDung: suaMon({ gia: 99_000 }).mon };
    const coLink = { tep: "lien-he", noiDung: { ...goc["lien-he"], zalo: ZALO } };
    expect((await luuDs(0, { ...coMon, phienBan: null }, { ...coLink, phienBan: null })).status).toBe(200);
    const t = await xem();
    expect(t.nhap.map((n) => n.tep).sort()).toEqual(["lien-he", "mon"]);

    // Một tệp lệch phiên bản: tệp kia cũng không được ghi hay xóa.
    const cu = { tep: "lien-he", noiDung: goc["lien-he"], phienBan: ban(t, "lien-he") };
    for (const phienBan of [null, "ban-cu"])
      for (const noiDung of [goc.mon, suaMon({ gia: 88_000 }).mon])
        expect((await luuDs(0, cu, { tep: "mon", noiDung, phienBan })).status).toBe(409);
    expect((await xem()).nhap).toEqual(t.nhap);

    expect((await luuDs(0, cu, { tep: "mon", noiDung: goc.mon, phienBan: ban(t, "mon") })).status).toBe(200);
    expect((await xem()).nhap).toEqual([]);
  });
});

/** Đủ dài để không bị coi là tệp hỏng. Nội dung khác nhau theo số đưa vào. */
const tepAnh = (dau: number[], so: number) => new Uint8Array(2000).fill(so).map((x, i) => dau[i] ?? x);
const JPEG = [255, 216, 255, 224];
const PNG = [137, 80, 78, 71];
const tenCua = async (tep: Uint8Array<ArrayBuffer>, trong = false) =>
  tenAnhTai(await maTep(tep.buffer), { rong: 1200, cao: 900, trong });
const guiAnh = (ten: string, tep: Uint8Array, loai = "image/jpeg") =>
  guiThu("PUT", `anh?ten=${ten}`, { than: tep, dau: { "content-type": loai } });
const MON = goc.mon[0]!;
const suaMon = (sua: Partial<NoiDung["mon"][number]>): NoiDung => ({
  ...goc,
  mon: goc.mon.map((m) => (m.slug === MON.slug ? { ...m, ...sua } : m)),
});

describe("ảnh món", () => {
  it("nhận ảnh chụp và ảnh tách nền, đọc lại đúng tệp đã gửi", async () => {
    for (const [dau, trong, loai] of [
      [JPEG, false, "image/jpeg"],
      [PNG, true, "image/png"],
    ] as const) {
      const tep = tepAnh([...dau], 1);
      const ten = await tenCua(tep, trong);
      expect((await guiThu("GET", `anh?ten=${ten}`)).status).toBe(404);
      expect((await guiAnh(ten, tep, loai)).status).toBe(200);
      const r = await guiThu("GET", `anh?ten=${ten}`);
      expect(r.headers.get("content-type")).toBe(loai);
      expect(r.headers.get("cache-control")).toContain("private");
      expect(r.headers.get("x-content-type-options")).toBe("nosniff");
      expect(new Uint8Array(await r.arrayBuffer())).toEqual(tep);
      await env.KHO!.delete(khoaAnh(ten));
    }
  });
  it("tệp không phải ảnh, tên không khớp nội dung, tên lạ đều không nhận", async () => {
    const tep = tepAnh(JPEG, 2);
    const ten = await tenCua(tep);
    const trang = new TextEncoder().encode(`<html>${"x".repeat(2000)}`);
    expect((await guiAnh(await tenCua(trang), trang)).status).toBe(422);
    expect((await guiAnh(ten, tepAnh(JPEG, 3))).status).toBe(422);
    expect((await guiAnh(await tenCua(tep, true), tep)).status).toBe(422);
    expect((await guiAnh("../noi-dung/ban-dang.json", tep)).status).toBe(404);
    expect((await guiThu("GET", "anh?ten=the-ten-1")).status).toBe(404);
    expect((await guiThu("GET", `anh?ten=${ten}`, { the: null })).status).toBe(401);
    expect((await env.KHO!.list({ prefix: "anh/" })).objects).toEqual([]);
  });
  it("chỉ đăng được khi ảnh đã nằm trong kho", async () => {
    const tep = tepAnh(JPEG, 4);
    const ten = await tenCua(tep);
    const nd = suaMon({ anh: [{ tep: ten, ta: "Món in xong đặt trên bàn gỗ", loai: "that" }, ...MON.anh] });
    const en = { ...goc["en/mon"], [MON.slug]: { ...goc["en/mon"][MON.slug]! } };
    en[MON.slug]!.anh = [{ ta: "The finished print on a wooden table" }, ...en[MON.slug]!.anh];
    const ds = [
      { tep: "mon", noiDung: nd.mon, phienBan: null },
      { tep: "en/mon", noiDung: en, phienBan: null },
    ];
    expect((await luuDs(0, ...ds)).status).toBe(200);
    const t = await xem();
    const r = await dang(t);
    expect(r.status).toBe(422);
    expect(await r.json()).toMatchObject({ ta: expect.stringContaining(ten) });
    await guiAnh(ten, tep);
    expect((await dang(t)).status).toBe(200);
    await env.KHO!.delete(khoaAnh(ten));
  });
  it("sửa món nào thì chỉ món đó đổi ngày cập nhật, sửa bản tiếng Anh cũng tính", async () => {
    const khac = goc.mon[1]!;
    const en = { ...goc["en/mon"], [khac.slug]: { ...goc["en/mon"][khac.slug]!, ten: "New name" } };
    await luuDs(
      0,
      { tep: "mon", noiDung: suaMon({ gia: 99_000 }).mon, phienBan: null },
      { tep: "en/mon", noiDung: en, phienBan: null },
    );
    expect((await dang(await xem())).status).toBe(200);
    const t = await xem();
    const hom = new Date(Date.now() + 7 * 3_600_000).toISOString().slice(0, 10);
    for (const m of t.moi.noiDung.mon)
      expect(m.capNhat).toBe(
        [MON.slug, khac.slug].includes(m.slug) ? hom : goc.mon.find((x) => x.slug === m.slug)!.capNhat,
      );
    expect(t.lanDang[0]!.doi).toEqual([
      { tep: "mon", muc: MON.slug, truong: "gia" },
      { tep: "en/mon", muc: khac.slug, truong: "ten" },
    ]);
  });
});

describe("bộ quà và dịp", () => {
  it("đổi món trong bộ: món bị thay nhớ bộ cũ, chỉ bộ và dịp vừa sửa đổi ngày cập nhật", async () => {
    const BO = goc.bo[0]!;
    const thay = goc.bo[1]!.mon[0]!;
    const noiDung = {
      bo: goc.bo.map((b) => (b === BO ? { ...b, mon: [thay, ...b.mon.slice(1)] } : b)),
      dip: goc.dip.map((d) => (d.slug === "20-10" ? { ...d, hanDat: "2027-10-06" } : d)),
    };
    const ds = (["bo", "dip"] as const).map((tep) => ({ tep, noiDung: noiDung[tep], phienBan: null }));
    expect((await luuDs(0, ...ds)).status).toBe(200);
    expect((await dang(await xem())).status).toBe(200);
    const { moi, lanDang } = await xem();
    const hom = new Date(Date.now() + 7 * 3_600_000).toISOString().slice(0, 10);
    expect(moi.noiDung.mon.filter((m) => m.boCu)).toMatchObject([{ slug: BO.mon[0], boCu: BO.slug }]);
    expect(moi.noiDung.mon.map((m) => m.capNhat)).toEqual(goc.mon.map((m) => m.capNhat));
    for (const [loai, slug] of [
      ["bo", BO.slug],
      ["dip", "20-10"],
    ] as const)
      for (const [i, x] of moi.noiDung[loai].entries())
        expect([x.slug, x.capNhat]).toEqual([x.slug, x.slug === slug ? hom : goc[loai][i]!.capNhat]);
    expect(lanDang[0]!.doi).toEqual([
      { tep: "bo", muc: BO.slug, truong: "mon" },
      { tep: "dip", muc: "20-10", truong: "hanDat" },
    ]);
  });
  it("hai máy sửa hai tệp, ghép lại thì hỏng, nên không đăng được", async () => {
    const thieu = goc.mon.filter((m) => m !== MON);
    const en = Object.fromEntries(Object.entries(goc["en/mon"]).filter(([k]) => k !== MON.slug));
    expect(
      (await luuDs(0, { tep: "mon", noiDung: thieu, phienBan: null }, { tep: "en/mon", noiDung: en, phienBan: null }))
        .status,
    ).toBe(200);
    const r = await dang(await xem());
    expect(r.status).toBe(422);
    expect(await r.json()).toMatchObject({ loi: "sai-noi-dung", ta: expect.stringContaining("Cho mẹ") });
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
