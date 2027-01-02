import type { ReactNode } from "react";

/** Nhãn nhỏ cạnh tên. dam: việc còn dở, cần để ý. */
export const Nhan = ({ dam, children }: { dam?: boolean; children: ReactNode }) => (
  <span
    className={`rounded-md px-2.5 py-0.5 text-[.9rem] font-semibold text-chu ${dam ? "bg-(--giay)" : "border border-ke"}`}
  >
    {children}
  </span>
);
