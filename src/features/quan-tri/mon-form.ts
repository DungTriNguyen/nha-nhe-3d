import { xetMon } from "@/domain/chon-qua";
import { khongDau } from "@/domain/khong-dau";
import { ngayHomNay } from "@/domain/lich";
import {
  monEnSchema,
  monSchema,
  thieuDeThanhMonThat,
  type AnhMon,
  type Hinh,
  type Mon,
  type ThietKe,
} from "@/domain/mon";
import type { NoiDung, Song } from "@/domain/noi-dung";
import { chuQuanTri } from "@/shared/config/chu-quan-tri";
import {
  docDs,
  docHaiTieng,
  gon,
  kiemSong,
  raHaiTieng,
  soNguyen,
  soSai,
  type ChuForm,
  type Khuon,
  type KqDoc,
} from "./form-chung";

/** Biểu mẫu sửa một món. */

const t = chuQuanTri.mon;

/** Lời tả hai thứ tiếng đi kèm ảnh, nên thêm, bớt, đổi chỗ ảnh thì hai bản không bao giờ lệch. */
export type AnhForm = Pick<AnhMon, "tep" | "loai" | "viTri"> & { ta: string; taEn: string };
export type HinhForm = AnhForm & Pick<Hinh, "mau" | "canh">;
/** Một mẫu mà tác giả đã dựa vào. */
export type GocForm = ThietKe["goc"][number];

const KHUON: Khuon = { ten: "chu", cauTa: "chu", viSao: "chu", moTa: "ds", luuY: "ds", nhua: "chu" };

export const docAnh = (f: ChuForm): AnhForm[] => docDs(f.anh);
export const docHinh = (f: ChuForm): HinhForm | null => (f.hinh ? (JSON.parse(f.hinh) as HinhForm) : null);

/** Ghi theo đúng một thứ tự trường, để so chữ là biết có đổi hay không. */
const gonAnh = ({ tep, loai, viTri, ta, taEn }: AnhForm) => ({ tep, loai, ...(viTri && { viTri }), ta, taEn });
export const ghiAnh = (ds: readonly AnhForm[]): string => JSON.stringify(ds.map(gonAnh));
export const ghiHinh = (h: HinhForm | null): string =>
  h ? JSON.stringify({ ...gonAnh(h), mau: h.mau, canh: h.canh }) : "";

const soVn = (n: number) => String(n).replace(".", ",");
const so = (x = "") => (/^\d+([.,]\d+)?$/.test(x.trim()) ? Number(x.trim().replace(",", ".")) : NaN);
export const vietTien = (n: number) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
export const docTien = (x = "") => (/^\d{1,3}([. ]?\d{3})*\s*đ?$/i.test(x.trim()) ? Number(x.replace(/\D/g, "")) : NaN);

export function raMon({ vi, en }: Song<"mon">): ChuForm {
  const { ten, tacGia, link, giayPhep, goc } = vi.thietKe ?? {};
  return {
    ...raHaiTieng(KHUON, vi, en),
    gia: vietTien(vi.gia),
    kichThuocMm: vi.kichThuocMm.map(soVn).join("-"),
    soDoTam: vi.soDoTam ? "1" : "",
    soNgay: vi.soNgay.join("-"),
    khac: vi.khac ? "1" : "",
    "khac.nhan": vi.khac?.nhan ?? "",
    "en.khac.nhan": en.khac?.nhan ?? "",
    "khac.toiDa": vi.khac ? String(vi.khac.toiDa) : "",
    that: vi.demo ? "" : "1",
    ngayInThu: vi.ngayInThu ?? "",
    anh: ghiAnh(vi.anh.map((a, i) => ({ ...a, taEn: en.anh[i]?.ta ?? "" }))),
    hinh: ghiHinh(vi.hinh ? { ...vi.hinh, taEn: en.hinh?.ta ?? "" } : null),
    quyenThietKe: vi.quyenThietKe,
    "thietKe.ten": ten ?? "",
    "thietKe.tacGia": tacGia ?? "",
    "thietKe.link": link ?? "",
    "thietKe.giayPhep": giayPhep ?? "CC BY 4.0",
    "thietKe.goc": JSON.stringify(goc ?? []),
  };
}

/** Món mới: số đo là ước lượng, còn là món mẫu, mẫu in theo giấy phép. Chủ shop sửa lại khi có món thật. */
export const FORM_MON_MOI: ChuForm = {
  ...raHaiTieng(KHUON, { seo: { tieuDe: "", moTa: "" } }, { seo: { tieuDe: "", moTa: "" } }),
  nhua: "PLA",
  "en.nhua": "PLA",
  gia: "",
  kichThuocMm: "",
  soDoTam: "1",
  soNgay: "",
  khac: "1",
  "khac.nhan": "",
  "en.khac.nhan": "",
  "khac.toiDa": "",
  that: "",
  ngayInThu: "",
  anh: "[]",
  hinh: "",
  quyenThietKe: "giay-phep-ban",
  "thietKe.ten": "",
  "thietKe.tacGia": "",
  "thietKe.link": "",
  "thietKe.giayPhep": "CC BY 4.0",
  "thietKe.goc": "[]",
};

/** Địa chỉ trang của món mới, lấy từ tên. Trùng với món đang có, kể cả địa chỉ cũ, thì thêm số. */
export function slugMonMoi(nd: NoiDung, ten: string): string {
  const goc = khongDau(ten) || "mon";
  const coRoi = new Set(nd.mon.flatMap((m) => [m.slug, ...m.slugCu]));
  let slug = goc;
  for (let i = 2; coRoi.has(slug); i++) slug = `${goc}-${i}`;
  return slug;
}
const monMoi = (nd: NoiDung, ten: string) => ({
  slug: slugMonMoi(nd, ten),
  ma: `P5-${String(Math.max(0, ...nd.mon.map((m) => Number(m.ma.slice(3)))) + 1).padStart(2, "0")}`,
  slugCu: [],
  capNhat: ngayHomNay(Date.now()),
});

/** goc: món đang lưu, giữ lại những phần biểu mẫu không có. null là món mới. */
export function docMon(goc: Song<"mon"> | null, f: ChuForm, nd: NoiDung): KqDoc<Song<"mon">> {
  const { sai, bao } = soSai();
  const chu = docHaiTieng(KHUON, f);
  const nen = goc?.vi ?? monMoi(nd, gon(f.ten));
  const anh = docAnh(f);
  const hinh = docHinh(f);
  const coKhac = f.khac === "1";
  const nguon = (x: GocForm) => ({ ten: gon(x.ten), tacGia: gon(x.tacGia), link: x.link.trim(), giayPhep: x.giayPhep });

  const vi = {
    ...nen,
    ...chu.vi,
    gia: docTien(f.gia),
    kichThuocMm: (f.kichThuocMm ?? "").split("-").map(so),
    soDoTam: f.soDoTam === "1",
    soNgay: (f.soNgay ?? "").split("-").map(soNguyen),
    khac: coKhac ? { nhan: gon(f["khac.nhan"]), toiDa: soNguyen(f["khac.toiDa"]) } : undefined,
    anh: anh.map(({ tep, loai, viTri, ta }) => ({ tep, ta: gon(ta), loai, viTri })),
    hinh: hinh
      ? { tep: hinh.tep, ta: gon(hinh.ta), loai: hinh.loai, viTri: hinh.viTri, mau: hinh.mau, canh: hinh.canh }
      : undefined,
    quyenThietKe: f.quyenThietKe,
    thietKe:
      f.quyenThietKe === "giay-phep-ban"
        ? {
            ...nguon({
              ten: f["thietKe.ten"] ?? "",
              tacGia: f["thietKe.tacGia"] ?? "",
              link: f["thietKe.link"] ?? "",
              giayPhep: f["thietKe.giayPhep"] as GocForm["giayPhep"],
            }),
            goc: docDs<GocForm>(f["thietKe.goc"]).map(nguon),
          }
        : undefined,
    ngayInThu: f.ngayInThu || undefined,
    demo: f.that !== "1",
  };
  const en = {
    ...chu.en,
    ...(coKhac && { khac: { nhan: gon(f["en.khac.nhan"]) } }),
    anh: anh.map((a) => ({ ta: gon(a.taEn) })),
    ...(hinh && { hinh: { ta: gon(hinh.taEn) } }),
  };

  if (!vi.demo) {
    const thieu = thieuDeThanhMonThat(vi);
    if (thieu.length) bao("that", t.conThieu(thieu.map((k) => t.thieu[k]).join(", ")));
  }
  // Điều kiện của món thật đã báo ở ô that, không báo lần nữa ở từng ô.
  const kq = kiemSong<Mon>(monSchema, { vi, en }, bao, (i) =>
    Boolean(sai.that && i.code === "custom" && i.path[0] !== "soNgay"),
  );
  if (vi.khac && !sai["khac.toiDa"])
    for (const b of nd.bo.filter((x) => x.mon.includes(vi.slug))) {
      const loi = xetMon({ ten: b.tenMau }, { slug: vi.slug, chu: null }, { khac: vi.khac });
      if (loi?.loai === "qua-dai") bao("khac.toiDa", t.tenMauDai(b.ten, b.tenMau, loi.dai));
    }

  if (!kq || Object.keys(sai).length) return { song: null, sai };
  return { song: { vi: kq, en: monEnSchema.parse(en) }, sai: null };
}
