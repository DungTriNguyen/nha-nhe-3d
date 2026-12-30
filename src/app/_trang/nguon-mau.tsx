import type { NgonNgu } from "@/domain/ngon-ngu";
import { getKho } from "@/data";
import { NutNhan } from "@/features/nhan-tin";
import { chuTheo, chuTrangTheo } from "@/shared/config/chu-theo";
import { buocTrang, seoTrang } from "@/shared/lib/seo-trang";
import { GhiCong } from "@/shared/ui/ghi-cong";
import { KhungDoc, MucDoc, YDoc } from "@/shared/ui/khung-doc";

export const seo = (nn: NgonNgu) => seoTrang("nguon-mau", getKho(nn), nn);

export async function Trang({ nn }: { nn: NgonNgu }) {
  const mon = await getKho(nn).dsMon();
  const t = chuTrangTheo(nn).nguonMau;
  return (
    <KhungDoc nn={nn} buoc={buocTrang("nguon-mau", nn)} tieuDe={t.tieuDe} moDau={t.moDau}>
      <MucDoc de={t.mauDe} ta={t.mauTa}>
        <ul>
          {mon.map(
            (m) =>
              m.thietKe && (
                <li key={m.slug} className="border-t border-ke py-3 last:border-b">
                  <h3 className="font-b text-base font-semibold">{m.ten}</h3>
                  <GhiCong nn={nn} gon mau={m.thietKe} className="break-words text-phu" />
                </li>
              ),
          )}
        </ul>
      </MucDoc>
      <MucDoc de={t.doiDe}>
        <YDoc ds={t.doi} />
      </MucDoc>
      <MucDoc de={t.anhDe}>
        <p>{t.anhTa}</p>
      </MucDoc>
      <MucDoc de={t.tacGiaDe}>
        <p>{t.tacGiaTa}</p>
        <NutNhan className="nut nut-son justify-self-start max-sm:w-full">{chuTheo(nn).chung.nhanShop}</NutNhan>
      </MucDoc>
    </KhungDoc>
  );
}
