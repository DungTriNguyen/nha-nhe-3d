import type { NoiDung, Song } from "@/domain/noi-dung";
import { hoiDapEnSchema, hoiDapSchema, type HoiDap } from "@/domain/trang";
import { chuQuanTri } from "@/shared/config/chu-quan-tri";
import { docTenSo, doiHet, raTenSo, saiConSo } from "./con-so";
import {
  docHaiTieng,
  gon,
  kiemSong,
  raHaiTieng,
  slugMoi,
  soSai,
  type ChuForm,
  type Khuon,
  type KqDoc,
} from "./form-chung";

/** Biểu mẫu sửa một câu hỏi đáp. */

const KHUON: Khuon = { hoi: "chu", dap: "chu" };

export const raHoiDap = ({ vi, en }: Song<"hoi-dap">): ChuForm => ({
  ...doiHet(raHaiTieng(KHUON, vi, en), raTenSo, ""),
  nhom: vi.nhom,
  xem: vi.xem ?? "",
  trangChu: vi.trangChu ? "1" : "",
});

export const FORM_HOI_MOI: ChuForm = {
  ...raHaiTieng(KHUON, {}, {}),
  nhom: "mon",
  xem: "",
  trangChu: "",
};

export const slugHoiMoi = (nd: NoiDung, f: ChuForm): string =>
  slugMoi(
    nd["hoi-dap"].map((h) => h.slug),
    gon(f.hoi),
    "cau-hoi",
  );

export function docHoiDap(goc: Song<"hoi-dap"> | null, f: ChuForm, nd: NoiDung): KqDoc<Song<"hoi-dap">> {
  const { sai, bao } = soSai();
  const { vi: chu, en } = docHaiTieng(KHUON, doiHet(f, docTenSo, ""));
  const vi = {
    slug: goc?.vi.slug ?? slugHoiMoi(nd, f),
    ...chu,
    nhom: f.nhom,
    ...(f.xem && { xem: f.xem }),
    ...(f.trangChu && { trangChu: true }),
  };
  for (const o of ["hoi", "dap", "en.hoi", "en.dap"]) {
    const cau = saiConSo(docTenSo(f[o] ?? ""));
    if (cau) bao(o, cau);
  }
  const khac = nd["hoi-dap"].filter((h) => h.slug !== vi.slug);
  if (!f.trangChu && !khac.some((h) => h.trangChu)) bao("trangChu", chuQuanTri["hoi-dap"].sai.trangChu);
  const kq = kiemSong<HoiDap>(hoiDapSchema, { vi, en }, bao);
  if (!kq || Object.keys(sai).length) return { song: null, sai };
  return { song: { vi: kq, en: hoiDapEnSchema.parse(en) }, sai: null };
}
