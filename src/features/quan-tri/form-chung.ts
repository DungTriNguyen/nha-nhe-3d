import type { z } from "zod";
import { khongDau } from "@/domain/khong-dau";
import { laChuViet } from "@/domain/ngon-ngu";
import { chuQuanTri as chu } from "@/shared/config/chu-quan-tri";

/** Phần chung của biểu mẫu món, bộ, dịp: đổi dữ liệu thành chữ trong ô và ngược lại. Không biết gì về React. */

/** Chữ trong từng ô. Ô bật tắt là "1" hoặc trống, ô nhiều số nối bằng gạch, danh sách là JSON. */
export type ChuForm = Record<string, string>;
/** Câu báo sai theo ô. */
export type SaiForm = Record<string, string>;
export type Nhanh = Record<string, unknown>;
/** Còn ô sai thì chỉ trả về sai, không trả về dữ liệu. */
export type KqDoc<S> = { song: S; sai: null } | { song: null; sai: SaiForm };

/** Chữ dán từ máy Mac có thể viết dấu rời, gom lại thành một ký tự. */
export const gon = (x = "") => x.normalize("NFC").trim().replace(/\s+/g, " ");
const dong = (x = "") => x.split("\n").map(gon).filter(Boolean);
const noi = (x: unknown) => (Array.isArray(x) ? x.join("\n") : String(x ?? ""));
export const soNguyen = (x = "") => (/^\d{1,3}$/.test(x.trim()) ? Number(x) : NaN);
/** Ô chọn nhiều thứ, nối bằng dấu phẩy. */
export const docChon = (x = "") => x.split(",").filter(Boolean);
export const docDs = <T>(x = ""): T[] => JSON.parse(x || "[]") as T[];

/** Các ô chữ có bản tiếng Anh. ds: mỗi dòng một đoạn. */
export type Khuon = Readonly<Record<string, "chu" | "ds">>;

/** Chữ trên Google đi kèm khi loại mục đó có. */
export function raHaiTieng(khuon: Khuon, vi: Nhanh, en: Nhanh): ChuForm {
  const seo = (x: Nhanh) => x.seo as { tieuDe: string; moTa: string };
  return {
    ...Object.fromEntries(
      Object.keys(khuon).flatMap((k) => [
        [k, noi(vi[k])],
        [`en.${k}`, noi(en[k])],
      ]),
    ),
    ...(vi.seo !== undefined && {
      "seo.tieuDe": seo(vi).tieuDe,
      "en.seo.tieuDe": seo(en).tieuDe,
      "seo.moTa": seo(vi).moTa,
      "en.seo.moTa": seo(en).moTa,
    }),
  };
}

export function docHaiTieng(khuon: Khuon, f: ChuForm): { vi: Nhanh; en: Nhanh } {
  const mot = (dau: string): Nhanh => ({
    ...Object.fromEntries(
      Object.entries(khuon).map(([k, kieu]) => [k, kieu === "ds" ? dong(f[dau + k]) : gon(f[dau + k])]),
    ),
    ...("seo.tieuDe" in f && { seo: { tieuDe: gon(f[`${dau}seo.tieuDe`]), moTa: gon(f[`${dau}seo.moTa`]) } }),
  });
  return { vi: mot(""), en: mot("en.") };
}

/** Ô chứa cả danh sách hay cả ảnh: hai thứ tiếng nằm cạnh nhau, câu tiếng Anh thêm đuôi En. */
const O_GOP = new Set(["anh", "hinh", "goiY", "muc"]);
/** Trường được tách thành nhiều ô nhỏ. */
const O_TACH = new Set(["seo", "khac", "thietKe"]);

/** Chỗ này trong dữ liệu ứng với ô nào, ví dụ moTa.1 là ô moTa, anh.0.ta bản tiếng Anh là ô anh.0.taEn. */
function oCua(duong: readonly PropertyKey[], en: boolean): string {
  const [a] = duong.map(String);
  if (O_GOP.has(a!)) return duong.length === 1 ? a! : duong.join(".") + (en ? "En" : "");
  return (en ? "en." : "") + (O_TACH.has(a!) ? duong.join(".") : a!);
}

type Loi = z.core.$ZodIssue;
function cauSai(loi: Loi, o: string): string {
  const khoa = o
    .replace(/^en\./, "")
    .replace(/\.\d+(?=\.)/, "")
    .replace(/En$/, "");
  const rieng = chu.saiO[khoa];
  if (rieng) return rieng;
  if (loi.code === "too_small" && loi.origin === "array") return chu.sai.motDong;
  if (loi.code === "too_small" && loi.origin === "string")
    return (typeof loi.path.at(-1) === "number" ? chu.sai.dongTuDay : chu.sai.tuDay)(Number(loi.minimum));
  if (loi.code === "too_big" && loi.origin === "string") return chu.sai.toiDa(Number(loi.maximum));
  return chu.sai.chung;
}

const laNhanh = (x: unknown): x is Nhanh => typeof x === "object" && x !== null && !Array.isArray(x);
/** Ghép bản tiếng Anh lên bản tiếng Việt như lúc dựng web, để kiểm độ dài bằng cùng một luật. */
function ghep(vi: unknown, en: unknown): unknown {
  if (en === undefined) return vi;
  if (Array.isArray(vi) && Array.isArray(en) && en.some(laNhanh)) return vi.map((x, i) => ghep(x, en[i]));
  if (laNhanh(vi) && laNhanh(en))
    return { ...vi, ...Object.fromEntries(Object.entries(en).map(([k, x]) => [k, ghep(vi[k], x)])) };
  return en;
}

/** Từng câu tiếng Anh và ô của nó. Đoạn nhiều dòng là một ô. */
function cacCau(x: unknown, duong: string[] = []): [o: string, cau: string | string[]][] {
  if (x === undefined) return [];
  if (typeof x === "string" || (Array.isArray(x) && !O_GOP.has(duong[0]!)))
    return [[oCua(duong, true), x as string | string[]]];
  return Object.entries(x as object).flatMap(([k, y]) => cacCau(y, [...duong, k]));
}

/**
 * Kiểm một mục vừa gõ: bản tiếng Việt theo luật dữ liệu, rồi bản tiếng Anh thiếu câu, sót chữ tiếng Việt, lệch số
 * dòng, và độ dài theo cùng luật đó. boQua: lỗi đã báo ở ô khác.
 */
export function kiemSong<T>(
  luat: z.ZodType<T>,
  { vi, en }: { vi: Nhanh; en: Nhanh },
  bao: (o: string, cau: string) => void,
  boQua: (loi: Loi) => boolean = () => false,
): T | null {
  const kq = luat.safeParse(vi);
  for (const loi of kq.error?.issues ?? []) {
    const o = oCua(loi.path, false);
    if (!boQua(loi)) bao(o, cauSai(loi, o));
  }
  const cau = cacCau(en);
  for (const [o, x] of cau) {
    if (!x.length) bao(o, chu.sai.thieuAnh);
    else if (laChuViet(noi(x))) bao(o, chu.sai.conChuViet);
  }
  for (const [k, x] of Object.entries(en)) {
    const goc = vi[k];
    if (Array.isArray(x) && Array.isArray(goc) && x.length !== goc.length) bao(`en.${k}`, chu.sai.lechDong(goc.length));
  }
  const oAnh = new Set(cau.map(([o]) => o));
  for (const loi of luat.safeParse(ghep(vi, en)).error?.issues ?? []) {
    const o = oCua(loi.path, true);
    if (oAnh.has(o)) bao(o, cauSai(loi, o));
  }
  return kq.success ? kq.data : null;
}

/** Tên trên máy của mục mới, lấy từ chữ vừa gõ. Trùng với mục đang có thì thêm số. */
export function slugMoi(daCo: readonly string[], chu: string, trong: string): string {
  const goc =
    khongDau(chu)
      .slice(0, 60)
      .replace(/-[^-]*$/, (duoi) => (khongDau(chu).length > 60 ? "" : duoi)) || trong;
  let slug = goc;
  for (let i = 2; daCo.includes(slug); i++) slug = `${goc}-${i}`;
  return slug;
}

/** Gom câu báo sai, ô nào chỉ giữ câu đầu tiên. */
export function soSai(): { sai: SaiForm; bao: (o: string, cau: string) => void } {
  const sai: SaiForm = {};
  return { sai, bao: (o, cau) => void (sai[o] ??= cau) };
}
