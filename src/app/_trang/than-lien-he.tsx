import type { ReactNode } from "react";
import type { NguoiBan } from "@/domain/dieu-khoan";
import { DS_KENH, type LienHe } from "@/domain/lien-he";
import type { NgonNgu } from "@/domain/ngon-ngu";
import type { NoiDungTrang } from "@/domain/trang";
import { chuTrangTheo } from "@/shared/config/chu-theo";
import { kenhNhan } from "@/shared/config/lien-he";
import { MucDoc } from "@/shared/ui/khung-doc";
import { ThanChinhSach } from "./than-chinh-sach";

type Props = { nn: NgonNgu; trang: NoiDungTrang; ngay: string; nguoiBan: NguoiBan; lienHe: LienHe };

export function ThanLienHe({ nn, trang, ngay, nguoiBan: nb, lienHe }: Props) {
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
    <ThanChinhSach nn={nn} ten="lien-he" trang={trang} ngay={ngay}>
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
    </ThanChinhSach>
  );
}

function Dong({ ten, children }: { ten: string; children: ReactNode }) {
  return (
    <div className="grid min-h-12 grid-cols-[minmax(0,2fr)_minmax(0,5fr)] items-center gap-x-4 border-t border-ke py-1.5 last:border-b">
      <dt className="font-semibold">{ten}</dt>
      <dd className="break-words text-phu">{children}</dd>
    </div>
  );
}
