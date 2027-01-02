import { Suspense } from "react";
import { chuQuanTri } from "@/shared/config/chu-quan-tri";
import { bangAnhNho, dsBoGon } from "../../../_khung/du-lieu";
import { SuaMonCoKiem } from "../../../_khung/sua-mon";

export const metadata = { title: chuQuanTri.mon.suaDe };

/** Món nào thì nằm ở tham số m, chỉ trình duyệt đọc được, nên phần này vẽ ở trình duyệt. */
export default async function Page() {
  return (
    <Suspense>
      <SuaMonCoKiem dsBo={await dsBoGon()} bang={bangAnhNho()} />
    </Suspense>
  );
}
