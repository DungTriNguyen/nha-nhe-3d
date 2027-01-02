import type { Song } from "@/domain/noi-dung";
import { coMuc, trangEnSchema, trangSchema, type NoiDungTrang } from "@/domain/trang";
import { docTenSo, doiHet, raTenSo, saiConSo } from "./con-so";
import {
  docDs,
  docHaiTieng,
  gon,
  kiemSong,
  raHaiTieng,
  soSai,
  type ChuForm,
  type Khuon,
  type KqDoc,
} from "./form-chung";

/** Biểu mẫu sửa chữ của một trang. Các mục nằm chung một ô JSON, hai thứ tiếng cạnh nhau nên không bao giờ lệch dòng. */

export type DongForm = { chu: string; chuEn: string; choDuyet?: true };
export type MucForm = { de: string; deEn: string; y: DongForm[] };

const KHUON: Khuon = { tieuDe: "chu", moDau: "chu" };

export const raTrang = ({ vi, en }: Song<"trang">): ChuForm => ({
  ...doiHet(raHaiTieng(KHUON, vi, en), raTenSo, "muc"),
  muc: JSON.stringify(
    vi.muc.map((m, i): MucForm => {
      const mEn = en.muc?.[i];
      return {
        de: raTenSo(m.de),
        deEn: raTenSo(mEn?.de ?? ""),
        y: m.y.map((y, j) => ({
          chu: raTenSo(y.chu),
          chuEn: raTenSo(mEn?.y[j]?.chu ?? ""),
          ...(y.choDuyet && { choDuyet: true }),
        })),
      };
    }),
  ),
});

export function docTrang(goc: Song<"trang"> | null, f: ChuForm): KqDoc<Song<"trang">> {
  const { sai, bao } = soSai();
  const cu = goc!.vi;
  const doc = (x: string) => docTenSo(gon(x));
  const chu = docHaiTieng(KHUON, doiHet(f, docTenSo, "muc"));
  const muc = docDs<MucForm>(f.muc);
  const vi = {
    ...cu,
    ...chu.vi,
    muc: muc.map((m) => ({
      de: doc(m.de),
      y: m.y.map((y) => ({ chu: doc(y.chu), ...(y.choDuyet && { choDuyet: true as const }) })),
    })),
  };
  const en = {
    ...chu.en,
    ...(coMuc(cu.slug) && { muc: muc.map((m) => ({ de: doc(m.deEn), y: m.y.map((y) => ({ chu: doc(y.chuEn) })) })) }),
  };

  const soO = (o: string, x: string) => {
    const cau = saiConSo(docTenSo(x));
    if (cau) bao(o, cau);
  };
  for (const [o, x] of Object.entries(f)) if (o !== "muc") soO(o, x);
  muc.forEach((m, i) => {
    soO(`muc.${i}.de`, m.de);
    soO(`muc.${i}.deEn`, m.deEn);
    m.y.forEach((y, j) => {
      soO(`muc.${i}.y.${j}.chu`, y.chu);
      soO(`muc.${i}.y.${j}.chuEn`, y.chuEn);
    });
  });
  const kq = kiemSong<NoiDungTrang>(trangSchema, { vi, en }, bao);
  if (!kq || Object.keys(sai).length) return { song: null, sai };
  return { song: { vi: kq, en: trangEnSchema.parse(en) }, sai: null };
}
