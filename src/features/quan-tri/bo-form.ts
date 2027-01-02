import { chuanHoa, kyTuKhongKhacDuoc } from "@/domain/chu-khac";
import { SO_MON_BO, xetMon } from "@/domain/chon-qua";
import { NGUOI_NHAN, type NguoiNhan } from "@/domain/goi-y";
import { BO_TOI_THIEU, boEnSchema, boSchema, type Bo } from "@/domain/mon";
import type { NoiDung, Song } from "@/domain/noi-dung";
import { chuQuanTri } from "@/shared/config/chu-quan-tri";
import { docChon, docHaiTieng, kiemSong, raHaiTieng, soSai, type ChuForm, type Khuon, type KqDoc } from "./form-chung";

/** Biểu mẫu sửa một bộ quà. Ba món là ba ô mon.0, mon.1, mon.2. */

const t = chuQuanTri.bo;
const KHUON: Khuon = { ten: "chu", tieuDe: "chu", cauTa: "chu", moTa: "ds" };

export const O_MON_BO = Array.from({ length: SO_MON_BO }, (_, i) => `mon.${i}`);

export const raBo = ({ vi, en }: Song<"bo">): ChuForm => ({
  ...raHaiTieng(KHUON, vi, en),
  tenMau: vi.tenMau,
  ai: vi.ai.join(","),
  ...Object.fromEntries(O_MON_BO.map((o, i) => [o, vi.mon[i]!])),
  mau: vi.mau,
  dip: vi.dip.join(","),
});

export function docBo(goc: Song<"bo"> | null, f: ChuForm, nd: NoiDung): KqDoc<Song<"bo">> {
  const { sai, bao } = soSai();
  const chu = docHaiTieng(KHUON, f);
  const vi = {
    ...goc!.vi,
    ...chu.vi,
    tenMau: chuanHoa(f.tenMau ?? ""),
    ai: docChon(f.ai) as NguoiNhan[],
    mon: O_MON_BO.map((o) => f[o]!),
    mau: f.mau as Bo["mau"],
    dip: docChon(f.dip),
  };
  const khac = nd.bo.filter((b) => b.slug !== vi.slug);

  const kyTu = kyTuKhongKhacDuoc(vi.tenMau);
  if (kyTu.length) bao("tenMau", t.sai.kyTu(kyTu.join(" ")));
  vi.mon.forEach((slug, i) => {
    if (vi.mon.indexOf(slug) < i) bao(O_MON_BO[i]!, t.sai.trungMon);
    const mon = nd.mon.find((m) => m.slug === slug);
    const loi = mon && xetMon({ ten: vi.tenMau }, { slug, chu: null }, { khac: mon.khac ?? null });
    if (loi?.loai === "qua-dai") bao("tenMau", t.sai.tenDai(loi.dai, mon!.ten, loi.toiDa));
  });
  // Câu chọn quà ở trang chủ cần người nhận nào cũng có bộ.
  const moCoi = NGUOI_NHAN.filter((ai) => ![vi, ...khac].some((b) => b.ai.includes(ai)));
  if (moCoi.length) bao("ai", t.sai.moCoi(moCoi.map((ai) => t.tenAi[ai]).join(", ")));
  for (const d of nd.dip.filter((x) => !vi.dip.includes(x.slug))) {
    const con = khac.filter((b) => b.dip.includes(d.slug)).length;
    if (d.boDau === vi.slug) bao("dip", t.sai.dungDau(d.ten));
    else if (con < BO_TOI_THIEU) bao("dip", t.sai.dipThieu(d.ten, con, BO_TOI_THIEU));
  }

  const kq = kiemSong<Bo>(boSchema, { vi, en: chu.en }, bao);
  if (!kq || Object.keys(sai).length) return { song: null, sai };
  return { song: { vi: kq, en: boEnSchema.parse(chu.en) }, sai: null };
}
