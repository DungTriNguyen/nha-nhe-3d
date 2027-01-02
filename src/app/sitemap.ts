import type { MetadataRoute } from "next";
import { boLenGoogle, dipLenGoogle, monLenGoogle } from "@/domain/len-google";
import { MAC_DINH, NGON_NGU } from "@/domain/ngon-ngu";
import { getKho } from "@/data";
import { banChay } from "@/data/noi-dung";
import { DS_TRANG, ngayCapNhat } from "@/shared/config/trang-thong-tin";
import { cacBan, diaChi } from "@/shared/lib/seo";
import { chungLenGoogle } from "@/shared/lib/seo-trang";
import { duongDanAnh } from "@/shared/ui/anh";

type Muc = { duong: string; lastModified?: string; images?: string[] };

/**
 * Chỉ có trang được lên Google, mỗi trang một dòng cho từng ngôn ngữ.
 * Ngày cập nhật là ngày sửa thật ghi trong dữ liệu, không phải ngày build.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const kho = getKho(MAC_DINH);
  const [mon, bo, dip, chung] = await Promise.all([kho.dsMon(), kho.dsBo(), kho.dsDip(), chungLenGoogle(kho)]);
  const monThat = mon.filter(monLenGoogle);
  const boThat = bo.filter(boLenGoogle);
  const dipThat = dip.filter((d) => dipLenGoogle(d.slug, bo));
  const trang = chung ? await Promise.all(DS_TRANG.map(kho.trang)) : [];
  const moiNhat = [...monThat, ...boThat, ...dipThat, await kho.trang("trang-chu")]
    .map((x) => x.capNhat)
    .sort()
    .at(-1);
  const ds: Muc[] = [
    ...(chung ? [{ duong: "/", lastModified: moiNhat }] : []),
    ...monThat.map((m) => ({
      duong: `/mon/${m.slug}`,
      lastModified: m.capNhat,
      images: m.anh.map((a) => diaChi(duongDanAnh(a, 1200))),
    })),
    ...boThat.map((b) => ({ duong: `/qua/${b.slug}`, lastModified: b.capNhat })),
    ...dipThat.map((d) => ({ duong: `/dip/${d.slug}`, lastModified: d.capNhat })),
    ...trang.map((t) => ({ duong: `/${t.slug}`, lastModified: ngayCapNhat(t, banChay.sua) })),
  ];
  return ds.flatMap(({ duong, ...con }) =>
    NGON_NGU.map((nn) => ({ url: diaChi(duong, nn), ...con, alternates: { languages: cacBan(duong) } })),
  );
}
