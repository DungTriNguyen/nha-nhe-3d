"use client";

import { Suspense, type ComponentProps } from "react";
import type { NoiDung } from "@/domain/noi-dung";
import { SuaBo, SuaDip, SuaMon } from "@/features/quan-tri";

/** Nạp dữ liệu cả web lúc bấm Giữ nháp, để mở trang sửa không phải chờ. */
const kiem = async (nd: NoiDung) => (await import("@/data/noi-dung")).kiemNoiDung(nd);

const TRANG = { mon: SuaMon, bo: SuaBo, dip: SuaDip };

/** Mục nào thì nằm ở tham số m, chỉ trình duyệt đọc được, nên phần này vẽ ở trình duyệt. */
export function Sua({ loai, bang }: { loai: keyof typeof TRANG } & Pick<ComponentProps<typeof SuaMon>, "bang">) {
  const Trang = TRANG[loai];
  return (
    <Suspense>
      <Trang bang={bang} kiem={kiem} />
    </Suspense>
  );
}
