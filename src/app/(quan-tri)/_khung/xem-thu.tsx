"use client";

import { useEffect, useState } from "react";
import type { HoaVanSan } from "@/domain/hoa-van";
import type { NgonNgu } from "@/domain/ngon-ngu";
import type { NoiDung } from "@/domain/noi-dung";
import { kieuTenMau, ThanWeb } from "@/app/_khung/than-web";
import { ThanBo } from "@/app/_trang/than-bo";
import { ThanDip } from "@/app/_trang/than-dip";
import { ThanMon } from "@/app/_trang/than-mon";
import { timHoaVan } from "@/data/hoa-van";
import { khoVoi } from "@/data/noi-dung";
import { KhungXemThu, type TrangXemThu } from "@/features/quan-tri";
import { chuQuanTri } from "@/shared/config/chu-quan-tri";
import { CO_CHU, veHoaVan } from "@/shared/lib/hoa-van";
import { NgonNguEn } from "@/shared/lib/ngon-ngu-en";
import { NgonNguVi } from "@/shared/lib/ngon-ngu-vi";

const t = chuQuanTri.xemThu;

/** Tên mẫu mới thì máy dựng web chưa vẽ hoa văn, nên vẽ tạm ngay trong trình duyệt. */
async function veTenMoi(nd: NoiDung): Promise<Record<string, HoaVanSan>> {
  const phong = getComputedStyle(document.documentElement).getPropertyValue("--f-d");
  const ds = nd.bo.map((b) => b.tenMau).filter((ten) => !timHoaVan(ten));
  const ve = async (ten: string) => {
    await document.fonts.load(`800 ${CO_CHU}px ${phong}`, ten).catch(() => {});
    const vai = document.createElement("canvas");
    const o = veHoaVan(vai, ten, phong);
    return [ten, { ...o, duong: vai.toDataURL("image/png") }] as const;
  };
  return Object.fromEntries(await Promise.all(ds.map(ve)));
}

async function docWeb(nd: NoiDung, nn: NgonNgu) {
  const kho = khoVoi(nd, nn, await veTenMoi(nd));
  const [mon, bo, dip, lienHe] = await Promise.all([kho.dsMon(), kho.dsBo(), kho.dsDip(), kho.lienHe()]);
  return { nn, mon, bo, dip, lienHe, luc: Date.now() };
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
  const dip = loai === "dip" && web.dip.find((d) => d.slug === slug);
  return (
    <div lang={web.nn} data-hv="" style={kieuTenMau(web.nn)}>
      <Nguon>
        <ThanWeb {...web}>
          {mon ? (
            <ThanMon key={slug} nn={web.nn} mon={mon} dsBo={web.bo} />
          ) : bo ? (
            <ThanBo key={slug} nn={web.nn} bo={bo} dsBo={web.bo} />
          ) : dip ? (
            <ThanDip key={slug} nn={web.nn} dip={dip} luc={web.luc} />
          ) : (
            <h1 className="bien py-16 text-[1.6rem]">{t.khongCo}</h1>
          )}
        </ThanWeb>
      </Nguon>
    </div>
  );
}
