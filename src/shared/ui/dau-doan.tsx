import type { ReactNode } from "react";

/** Đầu mỗi đoạn: tiêu đề lớn bên trái, một câu ngắn bên phải. */
export function DauDoan({ de, ta }: { de: string; ta?: ReactNode }) {
  return (
    <div className="mb-[clamp(26px,3.4vw,48px)] flex flex-wrap items-end justify-between gap-x-12 gap-y-3">
      <h2>{de}</h2>
      {ta && <p className="max-w-[44ch] text-[1.08rem] text-phu">{ta}</p>}
    </div>
  );
}
