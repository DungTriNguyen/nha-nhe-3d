import { Suspense } from "react";
import { chuQuanTri } from "@/shared/config/chu-quan-tri";
import { XemThu } from "../../_khung/xem-thu";

export const metadata = { title: chuQuanTri.xemThu.de };

export default function Page() {
  return (
    <Suspense>
      <XemThu />
    </Suspense>
  );
}
