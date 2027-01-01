"use client";

import { useState } from "react";
import type { TrangThai } from "@/domain/noi-dung";
import { chuQuanTri } from "@/shared/config/chu-quan-tri";
import { dungLai, laLoi, useWeb, type LoiGoi } from "./kho";
import { BaoLoi, dangCho } from "./khung-man";
import { hienLuc } from "./o-nhap";

const chu = chuQuanTri.tinhTrang;
const MUOI_PHUT = 600_000;

/** Web đã đổi theo lần đăng gần nhất chưa. */
export function TinhTrang({ tt, luc }: { tt: TrangThai; luc: number }) {
  const [ban, datBan] = useState(false);
  const [loi, datLoi] = useState<LoiGoi | null>(null);
  const { goiDung } = useWeb();
  const cho = dangCho(tt);
  const hong = cho && tt.coDung && goiDung === false;
  const lau = cho && tt.coDung && goiDung !== true && luc - Date.parse(tt.moi.luc ?? "") > MUOI_PHUT;
  const cau = !cho
    ? tt.moi.luc
      ? chu.moiNhat(hienLuc(tt.moi.luc, luc))
      : chu.chuaDang
    : !tt.coDung
      ? chu.chuaNoi
      : hong
        ? chu.goiHong
        : lau
          ? chu.lau
          : chu.dangDung;

  const bam = async () => {
    datBan(true);
    const kq = await dungLai();
    datLoi(laLoi(kq) ? kq : null);
    datBan(false);
  };

  return (
    <div className="grid justify-items-start gap-3">
      <p role="status" className="max-w-[60ch]">
        {cau}
      </p>
      {(hong || lau) && (
        <div className="flex flex-wrap gap-3">
          <button type="button" className="nut nut-vien" disabled={ban} onClick={() => void bam()}>
            {chu.dungLai}
          </button>
          <a
            href="https://dash.cloudflare.com/?to=/:account/workers-and-pages"
            target="_blank"
            rel="noopener"
            className="nut nut-vien"
          >
            {chu.moCloudflare} ↗
          </a>
        </div>
      )}
      {loi && <BaoLoi loi={loi} />}
    </div>
  );
}
