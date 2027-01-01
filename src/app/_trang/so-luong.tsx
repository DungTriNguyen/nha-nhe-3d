import type { NgonNgu } from "@/domain/ngon-ngu";
import { getKho } from "@/data";
import { DatNhieu } from "@/features/so-luong";
import { chuTrangTheo } from "@/shared/config/chu-theo";
import type { Khung } from "@/shared/lib/co-anh";
import { buocTrang, seoTrang } from "@/shared/lib/seo-trang";
import { KhungDoc, MucDoc, YDoc } from "@/shared/ui/khung-doc";
import { LienKet } from "@/shared/ui/lien-ket";
import { BaMon } from "@/shared/ui/luoi-bo";

export const seo = (nn: NgonNgu) => seoTrang("so-luong", getKho(nn), nn);

/** Cỡ một ô bộ quà trong phần chọn bộ: hai ô một hàng. */
const O_CHON: Khung = [
  { tu: 1024, rong: 25, cao: 19 },
  { rong: 45, cao: 34 },
];

export async function Trang({ nn }: { nn: NgonNgu }) {
  const kho = getKho(nn);
  const [bo, dip] = await Promise.all([kho.dsBo(), kho.dsDip()]);
  const t = chuTrangTheo(nn).soLuong;
  const hinh = Object.fromEntries(
    bo.map((b) => [b.slug, <BaMon key={b.slug} bo={b} nn={nn} khung={O_CHON} trangTri className="aspect-[4/3]" />]),
  );
  const hop = dip.flatMap((d) => (d.slug in t.dip ? [{ ...d, ta: t.dip[d.slug as keyof typeof t.dip] }] : []));
  return (
    <KhungDoc nn={nn} buoc={buocTrang("so-luong", nn)} tieuDe={t.tieuDe} moDau={t.moDau}>
      <div className="mt-9 lg:mt-14">
        <DatNhieu hinh={hinh} />
      </div>
      <MucDoc de={t.canDe}>
        <YDoc ds={t.can} />
        <LienKet href="/cach-dat" className="nut nut-vien justify-self-start max-sm:w-full">
          {t.cachDat}
        </LienKet>
      </MucDoc>
      <MucDoc de={t.dipDe}>
        <ul>
          {hop.map((d) => (
            <li key={d.slug} className="border-t border-ke py-3 last:border-b">
              <LienKet
                href={`/dip/${d.slug}`}
                className="inline-flex min-h-11 items-center font-semibold underline underline-offset-4"
              >
                {d.ten}
              </LienKet>
              <p className="text-phu">{d.ta}</p>
            </li>
          ))}
        </ul>
      </MucDoc>
    </KhungDoc>
  );
}
