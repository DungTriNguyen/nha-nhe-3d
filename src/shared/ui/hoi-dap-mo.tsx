import type { NgonNgu } from "@/domain/ngon-ngu";
import type { HoiDap } from "@/domain/trang";
import { tenTrang } from "@/shared/config/trang-thong-tin";
import { LienKet } from "./lien-ket";

/** Danh sách câu hỏi, bấm vào câu nào thì mở câu đó. mo: slug của câu mở sẵn. */
export function HoiDapMo({ ds, nn, mo }: { ds: readonly HoiDap[]; nn: NgonNgu; mo?: string }) {
  return (
    <div>
      {ds.map((h) => (
        <details key={h.slug} className="gap-mo" open={h.slug === mo}>
          <summary>{h.hoi}</summary>
          <div>
            <p>{h.dap}</p>
            {h.xem && (
              <LienKet
                href={`/${h.xem}`}
                className="inline-flex min-h-11 items-center font-semibold text-chu underline underline-offset-4"
              >
                {tenTrang(h.xem, nn)}
              </LienKet>
            )}
          </div>
        </details>
      ))}
    </div>
  );
}
