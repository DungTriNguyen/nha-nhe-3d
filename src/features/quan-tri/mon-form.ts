import { xetMon } from "@/domain/chon-qua";
import {
  monEnSchema,
  monSchema,
  thieuDeThanhMonThat,
  type AnhMon,
  type Hinh,
  type Mon,
  type MonEn,
} from "@/domain/mon";
import { laChuViet } from "@/domain/ngon-ngu";
import type { NoiDung } from "@/domain/noi-dung";
import { chuQuanTri } from "@/shared/config/chu-quan-tri";

/** Biểu mẫu sửa một món: đổi dữ liệu thành chữ trong ô và ngược lại. Không biết gì về React. */

const t = chuQuanTri.mon;

/** Bản tiếng Việt và tiếng Anh của một món, luôn sửa và lưu cùng nhau. */
export type MonSong = { mon: Mon; en: MonEn };
/** Lời tả hai thứ tiếng đi kèm ảnh, nên thêm, bớt, đổi chỗ ảnh thì hai bản không bao giờ lệch. */
export type AnhForm = Pick<AnhMon, "tep" | "loai" | "viTri"> & { ta: string; taEn: string };
export type HinhForm = AnhForm & Pick<Hinh, "mau" | "canh">;
/** Chữ trong từng ô. Ô bật tắt là "1" hoặc trống, ô nhiều số nối bằng gạch, ảnh và hinh là JSON. */
export type ChuForm = Record<string, string>;
/** Câu báo sai theo ô. */
export type SaiForm = Record<string, string>;
/** Phần của bộ quà mà biểu mẫu cần: tên mẫu in trên hoa văn phải vừa mọi món trong bộ. */
export type BoCuaMon = { slug: string; ten: string; tenMau: string; mon: readonly string[] };

export function songCua(nd: NoiDung, slug: string): MonSong | null {
  const mon = nd.mon.find((m) => m.slug === slug);
  const en = nd["en/mon"][slug];
  return mon && en ? { mon, en } : null;
}

/** Hai tệp món sau khi thay đúng một món, các món khác giữ nguyên như đang sửa. */
export const thayMon = (nd: NoiDung, { mon, en }: MonSong) => [
  { tep: "mon" as const, noiDung: nd.mon.map((m) => (m.slug === mon.slug ? mon : m)) },
  { tep: "en/mon" as const, noiDung: { ...nd["en/mon"], [mon.slug]: en } },
];

/** Các ô chữ có bản tiếng Anh. ds: mỗi dòng một đoạn. */
const HAI_TIENG = {
  ten: "chu",
  cauTa: "chu",
  viSao: "chu",
  moTa: "ds",
  luuY: "ds",
  nhua: "chu",
} as const;
type OHaiTieng = keyof typeof HAI_TIENG;
const DS_HAI_TIENG = Object.keys(HAI_TIENG) as OHaiTieng[];

/** Trường nào sửa câu tiếng Việt thì nên xem lại câu tiếng Anh. */
export const O_HAI_TIENG: ReadonlySet<string> = new Set([...DS_HAI_TIENG, "seo"]);

export const docAnh = (f: ChuForm): AnhForm[] => JSON.parse(f.anh || "[]") as AnhForm[];
export const docHinh = (f: ChuForm): HinhForm | null => (f.hinh ? (JSON.parse(f.hinh) as HinhForm) : null);

/** Ghi theo đúng một thứ tự trường, để so chữ là biết có đổi hay không. */
const gonAnh = ({ tep, loai, viTri, ta, taEn }: AnhForm) => ({ tep, loai, ...(viTri && { viTri }), ta, taEn });
export const ghiAnh = (ds: readonly AnhForm[]): string => JSON.stringify(ds.map(gonAnh));
export const ghiHinh = (h: HinhForm | null): string =>
  h ? JSON.stringify({ ...gonAnh(h), mau: h.mau, canh: h.canh }) : "";

const noi = (x: string | readonly string[]) => (typeof x === "string" ? x : x.join("\n"));
const soVn = (n: number) => String(n).replace(".", ",");
export const vietTien = (n: number) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ".");

export function raForm({ mon, en }: MonSong): ChuForm {
  return {
    ...Object.fromEntries(
      DS_HAI_TIENG.flatMap((k) => [
        [k, noi(mon[k])],
        [`en.${k}`, noi(en[k])],
      ]),
    ),
    gia: vietTien(mon.gia),
    kichThuocMm: mon.kichThuocMm.map(soVn).join("-"),
    soDoTam: mon.soDoTam ? "1" : "",
    soNgay: mon.soNgay.join("-"),
    khac: mon.khac ? "1" : "",
    "khac.nhan": mon.khac?.nhan ?? "",
    "en.khac.nhan": en.khac?.nhan ?? "",
    "khac.toiDa": mon.khac ? String(mon.khac.toiDa) : "",
    that: mon.demo ? "" : "1",
    ngayInThu: mon.ngayInThu ?? "",
    "seo.tieuDe": mon.seo.tieuDe,
    "en.seo.tieuDe": en.seo.tieuDe,
    "seo.moTa": mon.seo.moTa,
    "en.seo.moTa": en.seo.moTa,
    anh: ghiAnh(mon.anh.map((a, i) => ({ ...a, taEn: en.anh[i]?.ta ?? "" }))),
    hinh: ghiHinh(mon.hinh ? { ...mon.hinh, taEn: en.hinh?.ta ?? "" } : null),
  };
}

/** Chữ dán từ máy Mac có thể viết dấu rời, gom lại thành một ký tự. */
const gon = (x = "") => x.normalize("NFC").trim().replace(/\s+/g, " ");
const dong = (x = "") => x.split("\n").map(gon).filter(Boolean);
const so = (x = "") => (/^\d+([.,]\d+)?$/.test(x.trim()) ? Number(x.trim().replace(",", ".")) : NaN);
const soNguyen = (x = "") => (/^\d{1,3}$/.test(x.trim()) ? Number(x) : NaN);
export const docTien = (x = "") => (/^\d{1,3}([. ]?\d{3})*\s*đ?$/i.test(x.trim()) ? Number(x.replace(/\D/g, "")) : NaN);

/** Chỗ sai trong dữ liệu ứng với ô nào. Lời tả tiếng Anh của ảnh nằm ở taEn. */
function oCua(duong: readonly PropertyKey[], en: boolean): string {
  const [a, b] = duong.map(String);
  const duoi = en ? "taEn" : "ta";
  if (a === "anh") return b === undefined ? "anh" : `anh.${b}.${duoi}`;
  if (a === "hinh") return `hinh.${duoi}`;
  const o = a === "seo" || a === "khac" ? `${a}.${b}` : a!;
  return en ? `en.${o}` : o;
}

const cauSai = (o: string) => t.sai[o.replace(/^en\./, "").replace(/^.*\.(ta|taEn)$/, "ta")] ?? chuQuanTri.sai.chung;

/** Ghép bản tiếng Anh lên bản tiếng Việt như lúc dựng web, để kiểm độ dài bằng cùng một luật. */
const ghepEn = (mon: object, en: MonEn) => {
  const m = mon as Mon;
  return {
    ...m,
    ...en,
    khac: m.khac && { ...m.khac, ...en.khac },
    anh: m.anh.map((a, i) => ({ ...a, ...en.anh[i] })),
    hinh: m.hinh && { ...m.hinh, ...en.hinh },
  };
};

/**
 * Chữ trong các ô đổi thành dữ liệu để lưu. goc: món đang lưu, giữ lại những phần biểu mẫu không có.
 * Còn ô sai thì chỉ trả về sai, không trả về dữ liệu.
 */
export function docForm(
  goc: MonSong,
  f: ChuForm,
  dsBo: readonly BoCuaMon[],
): { song: MonSong; sai: null } | { song: null; sai: SaiForm } {
  const sai: SaiForm = {};
  const bao = (o: string, cau: string) => (sai[o] ??= cau);

  const anh = docAnh(f);
  const hinh = docHinh(f);
  const chuVi = (k: OHaiTieng) => (HAI_TIENG[k] === "ds" ? dong(f[k]) : gon(f[k]));
  const chuEn = (k: OHaiTieng) => (HAI_TIENG[k] === "ds" ? dong(f[`en.${k}`]) : gon(f[`en.${k}`]));
  const coKhac = f.khac === "1";

  const mon = {
    ...goc.mon,
    ...Object.fromEntries(DS_HAI_TIENG.map((k) => [k, chuVi(k)])),
    seo: { tieuDe: gon(f["seo.tieuDe"]), moTa: gon(f["seo.moTa"]) },
    gia: docTien(f.gia),
    kichThuocMm: (f.kichThuocMm ?? "").split("-").map(so),
    soDoTam: f.soDoTam === "1",
    soNgay: (f.soNgay ?? "").split("-").map(soNguyen),
    khac: coKhac ? { nhan: gon(f["khac.nhan"]), toiDa: soNguyen(f["khac.toiDa"]) } : undefined,
    anh: anh.map(({ tep, loai, viTri, ta }) => ({ tep, ta: gon(ta), loai, viTri })),
    hinh: hinh
      ? { tep: hinh.tep, ta: gon(hinh.ta), loai: hinh.loai, viTri: hinh.viTri, mau: hinh.mau, canh: hinh.canh }
      : undefined,
    ngayInThu: f.ngayInThu || undefined,
    demo: f.that !== "1",
  };
  const en = {
    ...Object.fromEntries(DS_HAI_TIENG.map((k) => [k, chuEn(k)])),
    seo: { tieuDe: gon(f["en.seo.tieuDe"]), moTa: gon(f["en.seo.moTa"]) },
    ...(coKhac && { khac: { nhan: gon(f["en.khac.nhan"]) } }),
    anh: anh.map((a) => ({ ta: gon(a.taEn) })),
    ...(hinh && { hinh: { ta: gon(hinh.taEn) } }),
  } as MonEn;

  if (!mon.demo) {
    const thieu = thieuDeThanhMonThat(mon);
    if (thieu.length) bao("that", t.conThieu(thieu.map((k) => t.thieu[k]).join(", ")));
  }
  const kqVi = monSchema.safeParse(mon);
  // Điều kiện của món thật đã báo ở ô that, không báo lần nữa ở từng ô.
  for (const i of kqVi.error?.issues ?? [])
    if (!sai.that || i.code !== "custom" || i.path[0] === "soNgay")
      bao(oCua(i.path, false), cauSai(oCua(i.path, false)));

  // Tiếng Anh: thiếu câu, sót chữ tiếng Việt, lệch số dòng, rồi mới tới độ dài.
  const cauEn: [string, string | string[]][] = [
    ...DS_HAI_TIENG.map((k): [string, string | string[]] => [`en.${k}`, en[k]]),
    ["en.seo.tieuDe", en.seo.tieuDe],
    ["en.seo.moTa", en.seo.moTa],
    ...(en.khac ? ([["en.khac.nhan", en.khac.nhan]] as [string, string][]) : []),
    ...en.anh.map((a, i): [string, string] => [`anh.${i}.taEn`, a.ta]),
    ...(en.hinh ? ([["hinh.taEn", en.hinh.ta]] as [string, string][]) : []),
  ];
  for (const [o, x] of cauEn) {
    if (!x.length) bao(o, t.thieuAnh);
    else if (laChuViet(noi(x))) bao(o, t.conChuViet);
  }
  for (const k of ["moTa", "luuY"] as const)
    if (en[k].length !== (mon as unknown as Mon)[k].length)
      bao(`en.${k}`, t.lechDong((mon as unknown as Mon)[k].length));
  const oEn = new Set(cauEn.map(([o]) => o));
  for (const i of monSchema.safeParse(ghepEn(mon, en)).error?.issues ?? []) {
    const o = oCua(i.path, true);
    if (oEn.has(o)) bao(o, cauSai(o));
  }

  if (mon.khac && !sai["khac.toiDa"])
    for (const b of dsBo.filter((x) => x.mon.includes(goc.mon.slug))) {
      const loi = xetMon({ ten: b.tenMau }, { slug: goc.mon.slug, chu: null }, { khac: mon.khac });
      if (loi?.loai === "qua-dai") bao("khac.toiDa", t.tenMauDai(b.ten, b.tenMau, loi.dai));
    }

  if (!kqVi.success || Object.keys(sai).length) return { song: null, sai };
  return { song: { mon: kqVi.data, en: monEnSchema.parse(en) }, sai: null };
}
