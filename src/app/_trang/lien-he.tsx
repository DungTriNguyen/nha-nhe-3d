import { DS_KENH } from "@/domain/lien-he";
import type { NgonNgu } from "@/domain/ngon-ngu";
import { getKho } from "@/data";
import { chuTrangTheo } from "@/shared/config/chu-theo";
import { kenhNhan } from "@/shared/config/lien-he";
import { MucDoc } from "@/shared/ui/khung-doc";
import { seo as seoChinhSach, Trang as TrangChinhSach } from "./chinh-sach";

export const seo = (nn: NgonNgu) => seoChinhSach("lien-he", nn);

export async function Trang({ nn }: { nn: NgonNgu }) {
  const [nb, lienHe] = await Promise.all([getKho(nn).nguoiBan(), getKho(nn).lienHe()]);
  const t = chuTrangTheo(nn).lienHe;
  // Điện thoại và email có thì hiện. Ba dòng đầu luôn hiện, thiếu thì ghi đang cập nhật.
  const nguoiBan = [
    [t.ten, nb.ten ?? t.dangCapNhat],
    [t.diaChi, nb.diaChi ?? t.dangCapNhat],
    [t.maSoThue, nb.maSoThue ?? t.dangCapNhat],
    ...(nb.dienThoai ? [[t.dienThoai, nb.dienThoai]] : []),
    ...(nb.email ? [[t.email, nb.email]] : []),
  ] as [string, string][];
  return (
    <TrangChinhSach trang="lien-he" nn={nn}>
      <MucDoc de={t.kenhDe} ta={t.kenhTa}>
        <dl>
          {DS_KENH.map((k) => {
            const link = lienHe[k];
            return (
              <Dong key={k} ten={kenhNhan[k].ten}>
                {link ? (
                  <a
                    href={link}
                    target="_blank"
                    rel="noopener"
                    className="inline-flex min-h-11 items-center break-all underline underline-offset-4"
                  >
                    {link.replace(/^https?:\/\//, "")}
                  </a>
                ) : (
                  t.dangCapNhat
                )}
              </Dong>
            );
          })}
        </dl>
      </MucDoc>
      <MucDoc de={t.nguoiBanDe}>
        <dl>
          {nguoiBan.map(([ten, x]) => (
            <Dong key={ten} ten={ten}>
              {x}
            </Dong>
          ))}
        </dl>
      </MucDoc>
    </TrangChinhSach>
  );
}

function Dong({ ten, children }: { ten: string; children: React.ReactNode }) {
  return (
    <div className="grid min-h-12 grid-cols-[minmax(0,2fr)_minmax(0,5fr)] items-center gap-x-4 border-t border-ke py-1.5 last:border-b">
      <dt className="font-semibold">{ten}</dt>
      <dd className="break-words text-phu">{children}</dd>
    </div>
  );
}
