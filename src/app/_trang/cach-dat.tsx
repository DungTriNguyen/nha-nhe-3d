import { chonBo, linkQua, RIENG_TU_TRONG } from "@/domain/chon-qua";
import { hienSoNgay } from "@/domain/gia";
import { NGAY_TANG, nhanTruoc } from "@/domain/lich";
import type { NgonNgu } from "@/domain/ngon-ngu";
import { soanTinQua } from "@/domain/tin-nhan";
import { getKho } from "@/data";
import { taoBoMon, taoDsBo } from "@/features/chon-qua";
import { chuTheo, chuTrangTheo } from "@/shared/config/chu-theo";
import { diaChi } from "@/shared/lib/seo";
import { buocTrang, seoTrang } from "@/shared/lib/seo-trang";
import { KhungDoc, MucDoc } from "@/shared/ui/khung-doc";
import { LienKet } from "@/shared/ui/lien-ket";

export const seo = (nn: NgonNgu) => seoTrang("cach-dat", getKho(nn), nn);

const DIP = [...NGAY_TANG, "sinh-nhat"] as const;
const hoaDau = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export async function Trang({ nn }: { nn: NgonNgu }) {
  const kho = getKho(nn);
  const [cs, mon, bo, dip] = await Promise.all([kho.chinhSach("cach-dat"), kho.dsMon(), kho.dsBo(), kho.dsDip()]);
  const truoc = nhanTruoc(dip);
  const chu = chuTheo(nn);
  const t = chuTrangTheo(nn).cachDat;
  // Lời nhắn mẫu do đúng hàm mà nút nhắn shop dùng, nên luôn khớp với thứ khách sẽ thấy.
  const qua = chonBo({ ten: chu.chon.tenMau, mon: [] }, taoDsBo(bo)[0]!);
  const tin = soanTinQua(qua, RIENG_TU_TRONG, taoBoMon(mon), diaChi(linkQua(qua), nn), nn);
  return (
    <KhungDoc nn={nn} buoc={buocTrang("cach-dat", nn)} tieuDe={cs.tieuDe} moDau={cs.moDau}>
      <ol className="buoc">
        {cs.muc.map((m) => (
          <li key={m.de}>
            <h2>{m.de}</h2>
            <div className="grid gap-3">
              {m.y.map((y) => (
                <p key={y.chu}>{y.chu}</p>
              ))}
            </div>
          </li>
        ))}
      </ol>
      <div className="mt-9 flex flex-wrap gap-3">
        <LienKet href="/#tang-ai" className="nut nut-son max-sm:w-full">
          {chu.chon.chonBoCho("")}
        </LienKet>
        <LienKet href="/so-luong" className="nut nut-vien max-sm:w-full">
          {chu.trangChu.nhieuNut}
        </LienKet>
      </div>
      <MucDoc de={t.hanDe} ta={t.hanTa}>
        <dl className="so-lieu">
          {DIP.map((d) => (
            <div key={d}>
              <dt>{hoaDau(chu.cau.dip[d])}</dt>
              <dd>{hienSoNgay([truoc[d], truoc[d]], nn)}</dd>
            </div>
          ))}
        </dl>
      </MucDoc>
      <MucDoc de={t.mauDe} ta={t.mauTa}>
        <p className="hop-dat break-words whitespace-pre-line">{tin}</p>
      </MucDoc>
    </KhungDoc>
  );
}
