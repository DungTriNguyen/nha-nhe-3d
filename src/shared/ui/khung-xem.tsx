"use client";

import { useState } from "react";
import type { MonDayDu } from "@/domain/mon";
import { KHUNG_LON } from "@/shared/lib/co-anh";
import { useChu } from "@/shared/lib/ngon-ngu";
import { Anh } from "./anh";
import { NhanAnh } from "./nhan-anh";
import { NenMon } from "./o-mon";

/** Món ở khung lớn cao 84% khung, ở ô thường là 68%, nên bề cao tính thêm phần chênh. */
const O_LON = KHUNG_LON.map((k) => ({ ...k, cao: k.cao * 1.24 }));

/** Khung xem một món: món đứng trên hoa văn in tên, bấm ảnh nhỏ bên dưới để xem từng ảnh chụp. */
export function KhungXem({ mon }: { mon: Pick<MonDayDu, "ten" | "anh" | "hinh"> }) {
  const chu = useChu();
  const [xem, datXem] = useState(-1);
  const cho = { anh: mon.anh[0]!, hinh: mon.hinh };
  // Chưa có ảnh tách nền thì ảnh đầu tiên đã nằm ở khung lớn.
  const nho = mon.hinh ? mon.anh : mon.anh.slice(1);
  const dang = nho[xem];
  return (
    <div className="lg:sticky lg:top-[calc(var(--cao-dau)+16px)] lg:self-start">
      <div className="khung-xem tran-le">
        {dang ? (
          <>
            <Anh
              key={dang.tep}
              anh={dang}
              sizes="(min-width: 1024px) 54vw, 100vw"
              className="absolute inset-0 size-full object-cover"
            />
            <NhanAnh loai={dang.loai} chu={chu} tren="anh" />
          </>
        ) : (
          <NenMon mon={cho} chu={chu} khung={O_LON} uuTien />
        )}
      </div>
      {nho.length > 0 && (
        <div className="anh-nho" role="group" aria-label={chu.mon.anhMon(mon.ten)}>
          <button type="button" aria-pressed={!dang} aria-label={chu.mon.xemTachNen} onClick={() => datXem(-1)}>
            <span className="o-mon hoa-van" data-g={mon.hinh?.mau ?? "mo"} data-canh={mon.hinh?.canh}>
              <Anh
                anh={mon.hinh ?? cho.anh}
                sizes="116px"
                trangTri
                className={mon.hinh ? "hinh-mon" : "absolute inset-0 size-full object-cover"}
              />
            </span>
          </button>
          {nho.map((a, i) => (
            <button
              key={a.tep}
              type="button"
              aria-pressed={xem === i}
              aria-label={chu.mon.xemAnh(i + 1)}
              onClick={() => datXem(i)}
            >
              <Anh anh={a} sizes="116px" trangTri className="absolute inset-0 size-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
