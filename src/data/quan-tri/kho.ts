import type { D1Database } from "@cloudflare/workers-types";
import {
  banDangSchema,
  laTepQuanTri,
  noiDungSchema,
  type BanDang,
  type BanNhap,
  type LanDang,
  type NoiDung,
  type TepQuanTri,
  type ThayDoi,
} from "@/domain/noi-dung";

/** nhap: mỗi tệp một bản nháp. ban_dang: mỗi lần đăng một dòng, chứa trọn nội dung, không sửa không xóa. */
const BANG = [
  `CREATE TABLE IF NOT EXISTS nhap (
    tep TEXT PRIMARY KEY, noi_dung TEXT NOT NULL, phien_ban TEXT NOT NULL, luc TEXT NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS ban_dang (
    so INTEGER PRIMARY KEY, luc TEXT NOT NULL, sua TEXT NOT NULL, doi TEXT NOT NULL, noi_dung TEXT NOT NULL)`,
];
const daTao = new WeakSet<D1Database>();

export async function taoBang(db: D1Database): Promise<void> {
  if (daTao.has(db)) return;
  await db.batch(BANG.map((x) => db.prepare(x)));
  daTao.add(db);
}

type DongDang = { so: number; luc: string; sua: string; noi_dung: string };
const docDong = (x: DongDang): BanDang =>
  banDangSchema.parse({ so: x.so, luc: x.luc, sua: JSON.parse(x.sua), noiDung: JSON.parse(x.noi_dung) });

export async function banMoiNhat(db: D1Database): Promise<BanDang | null> {
  const x = await db.prepare("SELECT so, luc, sua, noi_dung FROM ban_dang ORDER BY so DESC LIMIT 1").first<DongDang>();
  return x && docDong(x);
}

export async function banSo(db: D1Database, so: number): Promise<BanDang | null> {
  const x = await db.prepare("SELECT so, luc, sua, noi_dung FROM ban_dang WHERE so = ?").bind(so).first<DongDang>();
  return x && docDong(x);
}

export async function dsLanDang(db: D1Database): Promise<LanDang[]> {
  const { results } = await db
    .prepare("SELECT so, luc, doi FROM ban_dang ORDER BY so DESC LIMIT 50")
    .all<{ so: number; luc: string; doi: string }>();
  return results.map((x) => ({ so: x.so, luc: x.luc, doi: JSON.parse(x.doi) as LanDang["doi"] }));
}

/** Nháp lưu từ trước khi đổi kiểu dữ liệu mà không còn đọc được thì bỏ, để người sửa lưu lại được. */
export async function dsNhap(db: D1Database): Promise<BanNhap[]> {
  const { results } = await db
    .prepare("SELECT tep, noi_dung, phien_ban, luc FROM nhap")
    .all<{ tep: string; noi_dung: string; phien_ban: string; luc: string }>();
  const ds: BanNhap[] = [];
  for (const x of results) {
    if (!laTepQuanTri(x.tep)) continue;
    const nd = noiDungSchema.shape[x.tep].safeParse(JSON.parse(x.noi_dung));
    if (nd.success) ds.push({ tep: x.tep, noiDung: nd.data, phienBan: x.phien_ban, luc: x.luc } as BanNhap);
    else await boNhap(db, x.tep, x.phien_ban);
  }
  return ds;
}

/** Lưu nháp. cu: phiên bản người sửa đang nhìn, null là chưa có nháp. Máy khác đã đổi thì không ghi, trả về null. */
export async function luuNhap(
  db: D1Database,
  tep: TepQuanTri,
  noiDung: NoiDung[TepQuanTri],
  cu: string | null,
  luc: string,
): Promise<string | null> {
  const moi = crypto.randomUUID();
  const chu = JSON.stringify(noiDung);
  const { meta } = await (
    cu === null
      ? db
          .prepare("INSERT INTO nhap (tep, noi_dung, phien_ban, luc) VALUES (?, ?, ?, ?) ON CONFLICT DO NOTHING")
          .bind(tep, chu, moi, luc)
      : db
          .prepare("UPDATE nhap SET noi_dung = ?, phien_ban = ?, luc = ? WHERE tep = ? AND phien_ban = ?")
          .bind(chu, moi, luc, tep, cu)
  ).run();
  return meta.changes ? moi : null;
}

export async function boNhap(db: D1Database, tep: TepQuanTri, cu: string): Promise<boolean> {
  const { meta } = await db.prepare("DELETE FROM nhap WHERE tep = ? AND phien_ban = ?").bind(tep, cu).run();
  return meta.changes > 0;
}

type BanMoi = Omit<BanDang, "so"> & { doi: Pick<ThayDoi, "tep" | "truong">[] };

/**
 * Ghi các bản đăng theo thứ tự và xóa đúng những bản nháp đã xem lại, tất cả trong một lần.
 * soCu: bản mới nhất lúc người đăng xem lại. Vừa có lần đăng khác chen vào thì không ghi gì, trả về null.
 */
export async function ghiBanDang(
  db: D1Database,
  ds: BanMoi[],
  nhap: readonly BanNhap[],
  soCu: number,
): Promise<number | null> {
  const so = (i: number) => soCu + 1 + i;
  try {
    // Số ghi sẵn: hai lần đăng cùng lúc thì lần sau trùng khóa chính, cả lô bị hủy.
    await db.batch([
      ...ds.map((b, i) =>
        db
          .prepare("INSERT INTO ban_dang (so, luc, sua, doi, noi_dung) VALUES (?, ?, ?, ?, ?)")
          .bind(so(i), b.luc, JSON.stringify(b.sua), JSON.stringify(b.doi), JSON.stringify(b.noiDung)),
      ),
      ...nhap.map((n) => db.prepare("DELETE FROM nhap WHERE tep = ? AND phien_ban = ?").bind(n.tep, n.phienBan)),
    ]);
    return so(ds.length - 1);
  } catch (e) {
    if (String(e).includes("UNIQUE constraint failed")) return null;
    throw e;
  }
}
