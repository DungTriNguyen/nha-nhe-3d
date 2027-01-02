import { z } from "zod";
import {
  KHOA_BAN_DANG,
  noiDungSchema,
  soSanh,
  TEP_QUAN_TRI,
  type BanDang,
  type LoiQuanTri,
  type NgaySua,
  type NoiDung,
  type TrangThai,
} from "@/domain/noi-dung";
import { banChay, kiemNoiDung, noiDungDangDung } from "../noi-dung";
import { goiYCaiDat, nguoiDangNhap } from "./dang-nhap";
import { banMoiNhat, banSo, boNhap, dsLanDang, dsNhap, ghiBanDang, luuNhap, taoBang } from "./kho";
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
    // Trang web khác không gửi được JSON kèm Origin của mình, nên không mượn phiên đăng nhập để ghi được.
    const goc = req.headers.get("origin");
    const json = req.headers.get("content-type")?.startsWith("application/json");
    if (!json || !goc || URL.parse(goc)?.host !== (req.headers.get("host") ?? new URL(req.url).host))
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
  tep: z.enum(TEP_QUAN_TRI),
  noiDung: z.unknown(),
  /** Hai số này cho biết người sửa đang nhìn bản nào. */
  phienBan: z.string().nullable(),
  so: z.number().int(),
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

  "PUT nhap": async (req, env) => {
    const { tep, noiDung, phienBan, so } = await docThan(req, LUU);
    const nd = noiDungSchema.shape[tep].safeParse(noiDung);
    if (!nd.success) throw new Loi(422, { loi: "sai-noi-dung", ta: z.prettifyError(nd.error) });
    const moi = await dangDung(env);
    if (moi.so !== so) throw new Loi(409, { loi: "may-khac-vua-sua" });
    // Sửa về đúng như bản đã đăng thì không còn là nháp nữa.
    if (JSON.stringify(nd.data) === JSON.stringify(moi.noiDung[tep])) {
      if (phienBan !== null && !(await boNhap(env.DB, tep, phienBan))) throw new Loi(409, { loi: "may-khac-vua-sua" });
      return { phienBan: null };
    }
    const ma = await luuNhap(env.DB, tep, nd.data, phienBan, new Date().toISOString());
    if (!ma) throw new Loi(409, { loi: "may-khac-vua-sua" });
    return { phienBan: ma };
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

    const noiDung: NoiDung = { ...cu.noiDung, ...Object.fromEntries(nhap.map((n) => [n.tep, n.noiDung])) };
    const sai = kiemNoiDung(noiDung);
    if (sai) throw new Loi(422, { loi: "sai-noi-dung", ta: sai });

    const luc = new Date();
    const hom = ngayVn(luc.getTime());
    const doi = soSanh(cu.noiDung, noiDung).map(({ tep, truong }) => ({ tep, truong }));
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
    const khac = new Set(soSanh(moi.noiDung, cu.noiDung).map((d) => d.tep));
    for (const n of nhap) await boNhap(env.DB, n.tep, n.phienBan);
    const luc = new Date().toISOString();
    for (const tep of khac) await luuNhap(env.DB, tep, cu.noiDung[tep]!, null, luc);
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
    return traVe(await viec(req, qua.env, qua.email));
  } catch (e) {
    if (e instanceof Loi) return traVe(e.noi, e.ma);
    console.error(e);
    return traVe({ loi: "loi-may-chu" } satisfies LoiQuanTri, 500);
  }
}
