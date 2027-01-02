"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState, type MouseEvent, type ReactNode } from "react";
import { tachNgonNgu, type NgonNgu } from "@/domain/ngon-ngu";
import type { NoiDung } from "@/domain/noi-dung";
import { chuQuanTri as chu } from "@/shared/config/chu-quan-tri";
import { LienKet } from "@/shared/ui/lien-ket";
import { taiWeb, useWeb } from "./kho";
import { BaoLoi } from "./khung-man";
import { noiSuaCua } from "./muc";
import { ghepNhap } from "./o-nhap";

const t = chu.xemThu;

/** nd: bản đã đăng cộng các bản nháp. duong: địa chỉ ghi theo bản tiếng Việt. cau: câu hỏi mở sẵn. */
export type TrangXemThu = { nd: NoiDung; nn: NgonNgu; duong: string; cau?: string };

type Noi = Omit<TrangXemThu, "nd">;
const diaChi = ({ duong, nn, cau }: Noi, khung: boolean) =>
  `/quan-tri/xem-thu?trang=${duong}${cau ? `&cau=${cau}` : ""}${nn === "en" ? "&nn=en" : ""}${khung ? "&khung=1" : ""}`;

/**
 * Khung của bản xem thử: tải nháp, thanh công cụ, giữ cho link không đưa ra web thật.
 * Trên máy tính có thêm cỡ điện thoại: mở chính trang này trong một khung hẹp, tham số khung=1 thì bỏ thanh công cụ.
 */
export function KhungXemThu({ children }: { children: (x: TrangXemThu) => ReactNode }) {
  const thamSo = useSearchParams();
  const duong = thamSo.get("trang") ?? "";
  const nn: NgonNgu = thamSo.get("nn") === "en" ? "en" : "vi";
  const cau = thamSo.get("cau") ?? undefined;
  const day: Noi = { duong, nn, cau };
  const trongKhung = thamSo.has("khung");
  const { push } = useRouter();
  const { tt, loi } = useWeb();
  const [hep, datHep] = useState(false);
  const [bao, datBao] = useState(false);
  useEffect(() => void taiWeb(), []);
  const nd = useMemo(() => tt && ghepNhap(tt.moi.noiDung, tt.nhap), [tt]);

  /** Link sang trang có trong bản xem thử thì mở ngay ở đây. Link khác thì giữ lại và nói vì sao. */
  const giuLink = (e: MouseEvent) => {
    const a = (e.target as Element).closest("a");
    if (!a || a.target === "_blank" || a.getAttribute("href")?.startsWith("#")) return;
    e.preventDefault();
    // Nút đổi ngôn ngữ trỏ tới bản kia của trang đang mở, ở đây là chính trang xem thử.
    const noi: Noi = a.hreflang ? { ...day, nn: nn === "vi" ? "en" : "vi" } : tachNgonNgu(a.pathname);
    const co = a.origin === location.origin && noiSuaCua(noi.duong) !== null;
    datBao(!co);
    if (co) push(diaChi(noi, trongKhung) + a.hash);
  };

  const veSua = noiSuaCua(duong, cau) ?? "/quan-tri";
  const thuong = "inline-flex min-h-11 items-center px-1 font-semibold aria-pressed:underline aria-current:underline";
  const gachChan = "underline-offset-4 decoration-2";

  return (
    <>
      {!trongKhung && (
        <div role="region" aria-label={t.de} className="bg-chu bien text-nen">
          <div className="flex min-h-14 flex-wrap items-center gap-x-5">
            <LienKet
              href={veSua}
              className="inline-flex min-h-11 items-center font-semibold underline underline-offset-4"
            >
              {t.veSua}
            </LienKet>
            <p className="min-w-0 flex-1 max-sm:hidden">{t.ta}</p>
            <div className="flex flex-wrap gap-x-4">
              {(["vi", "en"] as const).map((x) => (
                <LienKet
                  key={x}
                  href={diaChi({ ...day, nn: x }, false)}
                  aria-current={x === nn ? "true" : undefined}
                  className={`${thuong} ${gachChan}`}
                >
                  {x === "vi" ? t.tiengViet : t.tiengAnh}
                </LienKet>
              ))}
            </div>
            <div className="flex gap-4 max-lg:hidden">
              {[false, true].map((x) => (
                <button
                  key={String(x)}
                  type="button"
                  aria-pressed={x === hep}
                  className={`${thuong} ${gachChan}`}
                  onClick={() => datHep(x)}
                >
                  {x ? t.dienThoai : t.mayTinh}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
      {loi && (
        <div className="bien py-6">
          {loi.loi === "chua-cai" ? (
            <LienKet href="/quan-tri" className="nut nut-vien">
              {chu.veTongQuan}
            </LienKet>
          ) : (
            <BaoLoi loi={loi} taiLai />
          )}
        </div>
      )}
      {!nd ? (
        !loi && (
          <p role="status" className="bien py-8">
            {chu.dangMo}
          </p>
        )
      ) : hep && !trongKhung ? (
        <div className="grid justify-items-center bg-o py-8">
          <iframe
            key={nn + duong + cau}
            src={diaChi(day, true)}
            title={`${t.de}, ${t.dienThoai}`}
            className="h-[844px] max-h-[calc(100dvh-8rem)] w-[390px] rounded-3xl border-4 border-chu bg-nen"
          />
        </div>
      ) : (
        <div onClickCapture={giuLink}>{children({ nd, ...day })}</div>
      )}
      <p
        role="status"
        className={bao ? "fixed inset-x-4 bottom-6 z-50 mx-auto w-fit rounded-xl bg-chu px-4 py-3 text-nen" : "sr-only"}
      >
        {bao && t.chiCo}
      </p>
    </>
  );
}
