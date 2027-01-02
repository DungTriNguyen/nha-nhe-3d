import { dinhDangTien } from "@/domain/gia";
import { boLenGoogle } from "@/domain/len-google";
import { getKho } from "@/data";
import { thuongHieu } from "@/shared/config/brand";
import { chuTheo } from "@/shared/config/chu-theo";
import { DS_TRANG, tenTrang } from "@/shared/config/trang-thong-tin";
import { diaChi } from "@/shared/lib/seo";
import { chungLenGoogle } from "@/shared/lib/seo-trang";

export const dynamic = "force-static";

/** Bản tóm tắt cho trợ lý AI, sinh từ cùng dữ liệu với web. Google nói tệp này không giúp cũng không hại SEO. */
export async function GET() {
  const chu = chuTheo("vi");
  const kho = getKho("vi");
  const bo = (await kho.dsBo()).filter(boLenGoogle);
  const trang = (await chungLenGoogle(kho)) ? DS_TRANG : [];
  const bai = [
    `# ${thuongHieu.ten}`,
    "",
    `> ${chu.chan.gioiThieu}`,
    "",
    `English version: ${diaChi("/", "en")}. Add /en before any path.`,
    "",
    ...(bo.length ? [`## ${chu.chan.tatCa}`, ""] : []),
    ...bo.map((b) => `- [${b.tieuDe}](${diaChi(`/qua/${b.slug}`)}): ${dinhDangTien(b.gia, "vi")}. ${b.cauTa}`),
    "",
    ...(await Promise.all(
      trang.map(async (t) => `- [${tenTrang(t, "vi")}](${diaChi(`/${t}`)}): ${(await kho.trang(t)).seo.moTa}`),
    )),
  ];
  return new Response(bai.join("\n"), { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
