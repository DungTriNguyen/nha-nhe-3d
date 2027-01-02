"use client";

import { useEffect, useState } from "react";
import type { NgonNgu } from "@/domain/ngon-ngu";
import type { NoiDung } from "@/domain/noi-dung";
import { kieuTenMau, ThanWeb } from "@/app/_khung/than-web";
import { ThanBo } from "@/app/_trang/than-bo";
import { ThanMon } from "@/app/_trang/than-mon";
import { khoVoi } from "@/data/noi-dung";
import { KhungXemThu, type TrangXemThu } from "@/features/quan-tri";
import { chuQuanTri } from "@/shared/config/chu-quan-tri";
import { NgonNguEn } from "@/shared/lib/ngon-ngu-en";
import { NgonNguVi } from "@/shared/lib/ngon-ngu-vi";

const t = chuQuanTri.xemThu;

async function docWeb(nd: NoiDung, nn: NgonNgu) {
  const kho = khoVoi(nd, nn);
  const [mon, bo, dip, lienHe] = await Promise.all([kho.dsMon(), kho.dsBo(), kho.dsDip(), kho.lienHe()]);
  return { nn, mon, bo, dip, lienHe };
}
type Web = Awaited<ReturnType<typeof docWeb>>;

/** Bản xem thử vẽ bằng chính các thành phần của trang khách, chỉ khác là dữ liệu lấy từ nháp. */
export function XemThu() {
  return <KhungXemThu>{(x) => <Trang {...x} />}</KhungXemThu>;
}

function Trang({ nd, nn, duong }: TrangXemThu) {
  const [web, datWeb] = useState<Web | string | null>(null);
  useEffect(() => {
    let thoi = false;
    docWeb(nd, nn).then(
      (x) => !thoi && datWeb(x),
      (e: unknown) => !thoi && datWeb(e instanceof Error ? e.message : String(e)),
    );
    return () => {
      thoi = true;
    };
  }, [nd, nn]);

  if (!web) return <p className="bien py-8">{chuQuanTri.dangMo}</p>;
  if (typeof web === "string")
    return (
      <p role="alert" className="bien py-8 font-semibold text-diem">
        {t.hong} {web}
      </p>
    );
  const Nguon = web.nn === "en" ? NgonNguEn : NgonNguVi;
  const [, loai, slug] = duong.split("/");
  const mon = loai === "mon" && web.mon.find((m) => m.slug === slug);
  const bo = loai === "qua" && web.bo.find((b) => b.slug === slug);
  return (
    <div lang={web.nn} data-hv="" style={kieuTenMau(web.nn)}>
      <Nguon>
        <ThanWeb {...web}>
          {mon ? (
            <ThanMon key={slug} nn={web.nn} mon={mon} dsBo={web.bo} />
          ) : bo ? (
            <ThanBo key={slug} nn={web.nn} bo={bo} dsBo={web.bo} />
          ) : (
            <h1 className="bien py-16 text-[1.6rem]">{t.khongCo}</h1>
          )}
        </ThanWeb>
      </Nguon>
    </div>
  );
}
