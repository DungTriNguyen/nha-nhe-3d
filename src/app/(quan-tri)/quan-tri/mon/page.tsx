import { DsMon } from "@/features/quan-tri";
import { chuQuanTri } from "@/shared/config/chu-quan-tri";
import { bangAnhNho } from "../../_khung/du-lieu";

export const metadata = { title: chuQuanTri.mon.de };

export default function Page() {
  return <DsMon bang={bangAnhNho()} />;
}
