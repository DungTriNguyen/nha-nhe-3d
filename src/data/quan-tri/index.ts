import { z } from "zod";
import { ANH_TOI_DA, anhTaiTrong, khoaAnh, laAnhTai, loaiAnhTai, maTep, tenAnhTai } from "@/domain/anh-tai";
import {
  ghiBoCu,
  KHOA_BAN_DANG,
  loaiCua,
  noiDungSchema,
  soSanh,
  TEP_QUAN_TRI,
  type BanDang,
  type LoaiMuc,
  type LoiQuanTri,
  type NgaySua,
  type NoiDung,
  type TrangThai,
} from "@/domain/noi-dung";
import { banChay, noiDungDangDung } from "../noi-dung";
import { kiemNoiDung } from "../noi-dung-sua";
import { goiYCaiDat, nguoiDangNhap } from "./dang-nhap";
import { banMoiNhat, banSo, dsLanDang, dsNhap, ghiBanDang, luuNhap, taoBang, type LuuNhap } from "./kho";
import type { MoiTruong } from "./moi-truong";

export type { MoiTruong } from "./moi-truong";

/** Lớn hơn nhiều so với mọi tệp nội dung, chỉ để chặn gửi nhầm. */
const TOI_DA = 300_000;

class Loi extends Error {
  constructor(
    readonly ma: number,
    readonly noi: LoiQuanTri,
  ) {
    super(noi.loi);
  }
}

const DAU = { "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff", "X-Robots-Tag": "noindex" };
const traVe = (x: unknown, ma = 200) => Response.json(x, { status: ma, headers: DAU });

type DaCai = MoiTruong & Required<Pick<MoiTruong, "DB" | "KHO">>;

/** Mọi lượt gọi đều qua đây trước: cài đủ chưa, ai đang gọi, có phải từ chính trang quản trị không. */
async function vaoCua(req: Request, env: MoiTruong, emailThu?: string): Promise<{ email: string; env: DaCai }> {
  const can = ["DB", "KHO", ...(emailThu ? [] : (["ACCESS_TEAM", "ACCESS_AUD"] as const))] as const;
  const thieu = can.filter((k) => !env[k]);
  if (thieu.length) throw new Loi(503, { loi: "chua-cai", thieu, goiY: goiYCaiDat(req) });
  const email = emailThu ?? (await nguoiDangNhap(req, env));
  if (!email) throw new Loi(401, { loi: "chua-dang-nhap" });
  if (req.method !== "GET") {
    // Trang web khác không gửi được JSON hay ảnh kèm Origin của mình, nên không mượn phiên đăng nhập để ghi được.
    const goc = req.headers.get("origin");
    const loai = /^(application\/json|image\/(jpeg|png))\b/.test(req.headers.get("content-type") ?? "");
    if (!loai || !goc || URL.parse(goc)?.host !== (req.headers.get("host") ?? new URL(req.url).host))
      throw new Loi(403, { loi: "sai-nguon" });
  }
  await taoBang(env.DB!);
  return { email, env: env as DaCai };
}

async function docThan<T>(req: Request, mau: z.ZodType<T>): Promise<T> {
  const chu = await req.text();
  if (chu.length > TOI_DA) throw new Loi(422, { loi: "sai-noi-dung", ta: "quá dài" });
  const kq = mau.safeParse(await new Response(chu).json().catch(() => undefined));
  if (!kq.success) throw new Loi(422, { loi: "sai-noi-dung", ta: z.prettifyError(kq.error) });
  return kq.data;
}

type DangDung = { so: number; luc: string | null; sua: NgaySua; noiDung: NoiDung };

/** Bản mới nhất đã đăng. Phần chưa đăng lần nào thì lấy nội dung đã dựng vào web này. */
async function dangDung(env: DaCai): Promise<DangDung> {
  const goc = noiDungDangDung();
  const ban = await banMoiNhat(env.DB);
  return ban ? { ...ban, noiDung: { ...goc, ...ban.noiDung } } : { so: 0, luc: null, sua: {}, noiDung: goc };
}

const LUU = z.object({
  /** Số này cùng phienBan của từng tệp cho biết người sửa đang nhìn bản nào. */
  so: z.number().int(),
  ds: z.array(z.object({ tep: z.enum(TEP_QUAN_TRI), noiDung: z.unknown(), phienBan: z.string().nullable() })).min(1),
});
const DANG = z.object({ so: z.number().int(), nhap: z.record(z.string(), z.string()) });

/** Chép bản mới nhất sang R2 rồi gọi Cloudflare dựng lại web. Gọi lại bao nhiêu lần cũng được. */
async function dungWeb(env: DaCai, ban: BanDang): Promise<boolean> {
  await env.KHO.put(KHOA_BAN_DANG, JSON.stringify(ban), { httpMetadata: { contentType: "application/json" } });
  if (!env.DEPLOY_HOOK) return false;
  const r = await fetch(env.DEPLOY_HOOK, { method: "POST" });
  if (!r.ok) console.error(`Deploy Hook trả về ${r.status}`);
  return r.ok;
}

const thuDungWeb = (env: DaCai, ban: BanDang) =>
  dungWeb(env, ban).catch((e: unknown) => {
    console.error("Chưa gọi được Cloudflare dựng web", e);
    return false;
  });

const ANH_HONG: LoiQuanTri = { loi: "sai-noi-dung", ta: "tệp ảnh không đúng" };
/** Ba byte đầu của tệp JPEG và PNG. */
const DAU_TEP = { "image/jpeg": "255,216,255", "image/png": "137,80,78" };
function tenAnh(req: Request): string {
  const ten = new URL(req.url).searchParams.get("ten") ?? "";
  if (!laAnhTai(ten)) throw new Loi(404, { loi: "khong-thay" });
  return ten;
}

/** Ảnh mới dùng mà không có trong kho thì lúc dựng web sẽ hỏng, nên chặn từ lúc đăng. */
async function anhMat(env: DaCai, cu: NoiDung, moi: NoiDung): Promise<string[]> {
  const daCo = new Set(anhTaiTrong(cu.mon));
  const can = anhTaiTrong(moi.mon).filter((x) => !daCo.has(x));
  const co = await Promise.all(can.map((x) => env.KHO.head(khoaAnh(x))));
  return can.filter((_, i) => !co[i]);
}

const ngayVn = (luc: number) => new Date(luc + 7 * 3_600_000).toISOString().slice(0, 10);

type Viec = (req: Request, env: DaCai, email: string) => Promise<unknown>;

const VIEC: Record<string, Viec> = {
  "GET trang-thai": async (_, env, email): Promise<TrangThai> => {
    const [moi, nhap, lanDang] = await Promise.all([dangDung(env), dsNhap(env.DB), dsLanDang(env.DB)]);
    return {
      email,
      moi: { so: moi.so, luc: moi.luc, noiDung: moi.noiDung },
      soDangChay: banChay.so,
      nhap,
      lanDang,
      coDung: Boolean(env.DEPLOY_HOOK),
    };
  },

  /** Lưu một hay nhiều tệp cùng lúc, được hết hoặc không đổi gì. */
  "PUT nhap": async (req, env) => {
    const { ds, so } = await docThan(req, LUU);
    const moi = await dangDung(env);
    if (moi.so !== so) throw new Loi(409, { loi: "may-khac-vua-sua" });
    const luu = ds.map(({ tep, noiDung, phienBan }): LuuNhap => {
      const nd = noiDungSchema.shape[tep].safeParse(noiDung);
      if (!nd.success) throw new Loi(422, { loi: "sai-noi-dung", ta: z.prettifyError(nd.error) });
      // Sửa về đúng như bản đã đăng thì không còn là nháp nữa.
      const nhuCu = !soSanh(moi.noiDung, { [tep]: nd.data }).length;
      return { tep, noiDung: nhuCu ? null : nd.data, cu: phienBan };
    });
    if (!(await luuNhap(env.DB, luu, new Date().toISOString()))) throw new Loi(409, { loi: "may-khac-vua-sua" });
    return {};
  },

  /** Nhận một ảnh món. Tên ảnh lấy từ mã nội dung, nên gửi lại cùng một ảnh thì không có gì đổi. */
  "PUT anh": async (req, env) => {
    const ten = tenAnh(req);
    if (Number(req.headers.get("content-length")) > ANH_TOI_DA) throw new Loi(422, ANH_HONG);
    const tep = await req.arrayBuffer();
    const dung =
      tep.byteLength > 1000 &&
      tep.byteLength <= ANH_TOI_DA &&
      new Uint8Array(tep, 0, 3).join() === DAU_TEP[loaiAnhTai(ten)] &&
      ten.startsWith(tenAnhTai(await maTep(tep)));
    if (!dung) throw new Loi(422, ANH_HONG);
    await env.KHO.put(khoaAnh(ten), tep, { httpMetadata: { contentType: loaiAnhTai(ten) } });
    return {};
  },

  "GET anh": async (req, env) => {
    const ten = tenAnh(req);
    const x = await env.KHO.get(khoaAnh(ten));
    if (!x) throw new Loi(404, { loi: "khong-thay" });
    return new Response(await x.arrayBuffer(), {
      headers: { ...DAU, "Content-Type": loaiAnhTai(ten), "Cache-Control": "private, max-age=31536000, immutable" },
    });
  },

  "POST dang": async (req, env) => {
    const xem = await docThan(req, DANG);
    const [cu, nhap] = await Promise.all([dangDung(env), dsNhap(env.DB)]);
    if (!nhap.length) throw new Loi(422, { loi: "khong-co-gi" });
    // Chỉ đăng đúng những gì người đăng vừa xem lại.
    const dung =
      cu.so === xem.so &&
      nhap.length === Object.keys(xem.nhap).length &&
      nhap.every((n) => xem.nhap[n.tep] === n.phienBan);
    if (!dung) throw new Loi(409, { loi: "may-khac-vua-sua" });

    const sua: NoiDung = { ...cu.noiDung, ...Object.fromEntries(nhap.map((n) => [n.tep, n.noiDung])) };
    const mat = await anhMat(env, cu.noiDung, sua);
    const sai = mat.length ? `chưa thấy ảnh ${mat.join(", ")}, chọn lại ảnh đó` : kiemNoiDung(sua);
    if (sai) throw new Loi(422, { loi: "sai-noi-dung", ta: sai });

    const luc = new Date();
    const hom = ngayVn(luc.getTime());
    const doi = soSanh(cu.noiDung, sua).map(({ tep, muc, truong }) => ({ tep, ...(muc && { muc }), truong }));
    // Sitemap báo ngày sửa của từng trang, sửa bản tiếng Anh cũng tính.
    const mucDoi = new Set(doi.map((d) => `${loaiCua(d.tep)}/${d.muc}`));
    const ghiNgay = <T extends { slug: string; capNhat: string }>(loai: LoaiMuc, ds: T[]) =>
      ds.map((x) => (mucDoi.has(`${loai}/${x.slug}`) ? { ...x, capNhat: hom } : x));
    const noiDung = {
      ...sua,
      mon: ghiNgay("mon", ghiBoCu(cu.noiDung, sua)),
      bo: ghiNgay("bo", sua.bo),
      dip: ghiNgay("dip", sua.dip),
      trang: ghiNgay("trang", sua.trang),
    };
    const moi = {
      luc: luc.toISOString(),
      sua: { ...cu.sua, ...Object.fromEntries(doi.map((d) => [d.tep, hom])) },
      doi,
      noiDung,
    };
    // Lần đầu thì cất cả bản gốc trong repo, để còn đường quay lại.
    const goc = { luc: luc.toISOString(), sua: {}, doi: [], noiDung: cu.noiDung };
    const so = await ghiBanDang(env.DB, cu.so === 0 ? [goc, moi] : [moi], nhap, cu.so);
    if (so === null) throw new Loi(409, { loi: "may-khac-vua-sua" });
    return { so, daGoi: await thuDungWeb(env, { so, luc: moi.luc, sua: moi.sua, noiDung }) };
  },

  /** Lần trước ghi xong mà chưa gọi được Cloudflare thì gọi lại. */
  "POST dung-lai": async (_, env) => {
    const ban = await banMoiNhat(env.DB);
    if (!ban) throw new Loi(422, { loi: "khong-co-gi" });
    return { so: ban.so, daGoi: await thuDungWeb(env, ban) };
  },

  /** Lấy nội dung cũ về làm nháp, thay cho mọi bản nháp đang có. Người dùng xem lại rồi đăng như thường. */
  "POST lay-lai": async (req, env) => {
    const { so } = await docThan(req, z.object({ so: z.number().int() }));
    const [cu, moi, nhap] = await Promise.all([banSo(env.DB, so), dangDung(env), dsNhap(env.DB)]);
    if (!cu) throw new Loi(404, { loi: "khong-thay" });
    const khac = new Set(
      TEP_QUAN_TRI.filter((tep) => soSanh(moi.noiDung, cu.noiDung[tep] ? { [tep]: cu.noiDung[tep] } : {}).length),
    );
    const ds = TEP_QUAN_TRI.map((tep) => ({
      tep,
      noiDung: khac.has(tep) ? cu.noiDung[tep]! : null,
      cu: nhap.find((n) => n.tep === tep)?.phienBan ?? null,
    }));
    if (!(await luuNhap(env.DB, ds, new Date().toISOString()))) throw new Loi(409, { loi: "may-khac-vua-sua" });
    return { soTep: khac.size };
  },
};

/**
 * Cửa vào duy nhất của dữ liệu quản trị: /quan-tri/api/<việc>.
 * emailThu: chỉ `npm run dev` mới đưa vào, để sửa giao diện trên máy mình mà không cần Access.
 */
export async function xuLyQuanTri(req: Request, env: MoiTruong, emailThu?: string): Promise<Response> {
  try {
    const qua = await vaoCua(req, env, emailThu);
    const viec = VIEC[`${req.method} ${new URL(req.url).pathname.split("/").at(-1)}`];
    if (!viec) throw new Loi(404, { loi: "khong-thay" });
    const kq = await viec(req, qua.env, qua.email);
    return kq instanceof Response ? kq : traVe(kq);
  } catch (e) {
    if (e instanceof Loi) return traVe(e.noi, e.ma);
    console.error(e);
    return traVe({ loi: "loi-may-chu" } satisfies LoiQuanTri, 500);
  }
}
