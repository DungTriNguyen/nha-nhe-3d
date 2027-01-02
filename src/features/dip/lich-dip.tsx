"use client";

import { cauLich, cauLichCoDinh, dipKyToi, type LichDip as Lich } from "@/domain/lich";
import { useLuc } from "@/shared/lib/dung-trinh-duyet";
import { useNn } from "@/shared/lib/ngon-ngu";
import { ToLich } from "./to-lich";

type LichCuaDip = Lich & { slug: string };

/** Số ngày còn lại tính ở trình duyệt theo giờ Việt Nam. Trong HTML dựng sẵn là câu cố định. */
export function LichDip({ lich }: { lich: LichCuaDip }) {
  const luc = useLuc();
  const nn = useNn();
  return <>{(luc !== null && cauLich(dipKyToi(lich, luc), luc, nn)) || cauLichCoDinh(lich, nn)}</>;
}

/** Tờ lịch của dịp. Trang dựng sẵn từ lâu mà ngày lễ đã qua thì trình duyệt tự lật sang lần kế tiếp. */
export function ToLichDip({ lich, lucDung }: { lich: LichCuaDip; lucDung: number }) {
  const luc = useLuc();
  const nn = useNn();
  const { ngayLe } = dipKyToi(lich, luc ?? lucDung);
  return ngayLe ? <ToLich ngay={ngayLe} nn={nn} /> : null;
}
