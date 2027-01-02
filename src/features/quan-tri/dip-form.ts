import { cachNgay, luiNgay } from "@/domain/lich";
import { dipEnSchema, dipSchema, type Dip } from "@/domain/mon";
import type { Song } from "@/domain/noi-dung";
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

/**
 * Biểu mẫu sửa một dịp. Ngày mở và hạn đặt gõ bằng số ngày trước ngày lễ, vì ngày lễ tự sang năm sau còn số ngày thì
 * không đổi. Dịp quanh năm chỉ có số ngày phải nhắn trước. Câu về lịch ở đầu trang do web tự ghi từ các số này.
 */

const t = chuQuanTri.dip;
export type GoiYForm = { de: string; ta: string; deEn: string; taEn: string };

const KHUON: Khuon = { ten: "chu", tieuDe: "chu", moDau: "ds" };

export const raDip = ({ vi, en }: Song<"dip">): ChuForm => ({
  ...raHaiTieng(KHUON, vi, en),
  goiY: JSON.stringify(vi.goiY.map((g, i) => ({ ...g, deEn: en.goiY[i]?.de ?? "", taEn: en.goiY[i]?.ta ?? "" }))),
  moTu: vi.ngayLe ? String(cachNgay(vi.moTu!, vi.ngayLe)) : "",
  hanDat: vi.ngayLe ? String(cachNgay(vi.hanDat!, vi.ngayLe)) : "",
  nhanTruoc: String(vi.nhanTruoc ?? ""),
  boDau: vi.boDau ?? "",
});

/** Ba ngày của dịp theo số đang gõ. Chưa gõ đúng số thì giữ ngày đang lưu. */
export function lichDangGo(d: Dip, f: ChuForm): Pick<Dip, "ngayLe" | "moTu" | "hanDat"> {
  const ngay = (o: "moTu" | "hanDat") => {
    const so = soNguyen(f[o]);
    return d.ngayLe && so > 0 ? luiNgay(d.ngayLe, so) : d[o];
  };
  return { ngayLe: d.ngayLe, moTu: ngay("moTu"), hanDat: ngay("hanDat") };
}

export function docDip(goc: Song<"dip"> | null, f: ChuForm): KqDoc<Song<"dip">> {
  const { sai, bao } = soSai();
  const cu = goc!.vi;
  const chu = docHaiTieng(KHUON, f);
  const goiY = docDs<GoiYForm>(f.goiY);
  const vi = {
    ...cu,
    ...chu.vi,
    ...lichDangGo(cu, f),
    nhanTruoc: cu.ngayLe ? undefined : soNguyen(f.nhanTruoc),
    goiY: goiY.map((g) => ({ de: gon(g.de), ta: gon(g.ta) })),
    boDau: f.boDau || undefined,
  };
  const en = { ...chu.en, goiY: goiY.map((g) => ({ de: gon(g.deEn), ta: gon(g.taEn) })) };

  if (cu.ngayLe) {
    const [mo, han] = [soNguyen(f.moTu), soNguyen(f.hanDat)];
    if (!(han > 0)) bao("hanDat", t.sai.soNgay);
    if (!(mo > 0)) bao("moTu", t.sai.soNgay);
    else if (mo <= han) bao("moTu", t.sai.moSauHan);
    else if (mo > 300) bao("moTu", t.sai.moSom);
  } else if (!(vi.nhanTruoc! > 0)) bao("nhanTruoc", t.sai.soNgay);
  else if (vi.nhanTruoc! > 60) bao("nhanTruoc", t.sai.nhanSom);
  const kq = kiemSong<Dip>(dipSchema, { vi, en }, bao, (i) =>
    ["ngayLe", "moTu", "hanDat", "nhanTruoc"].includes(String(i.path[0])),
  );
  if (!kq || Object.keys(sai).length) return { song: null, sai };
  return { song: { vi: kq, en: dipEnSchema.parse(en) }, sai: null };
}
