import type { HoiDap } from "@/domain/dieu-khoan";
import type { NgonNgu } from "@/domain/ngon-ngu";
import { chuTrangTin, laTrang } from "@/shared/config/trang-thong-tin";
import { LienKet } from "./lien-ket";

/** Danh sách câu hỏi, bấm vào câu nào thì mở câu đó. */
export function HoiDapMo({ ds, nn }: { ds: HoiDap[]; nn: NgonNgu }) {
  return (
    <div>
      {ds.map((h) => (
        <details key={h.hoi} className="gap-mo">
          <summary>{h.hoi}</summary>
          <div>
            <p>{h.dap}</p>
            {h.xem && laTrang(h.xem) && (
              <LienKet
                href={`/${h.xem}`}
                className="inline-flex min-h-11 items-center font-semibold text-chu underline underline-offset-4"
              >
                {chuTrangTin(h.xem, nn).ten}
              </LienKet>
            )}
          </div>
        </details>
      ))}
    </div>
  );
}
