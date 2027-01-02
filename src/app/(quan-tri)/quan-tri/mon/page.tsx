import { DsMon } from "@/features/quan-tri";
import { chuQuanTri } from "@/shared/config/chu-quan-tri";
import { bangAnhNho, dsBoGon } from "../../_khung/du-lieu";

export const metadata = { title: chuQuanTri.mon.de };

export default async function Page() {
  return <DsMon dsBo={await dsBoGon()} bang={bangAnhNho()} />;
}
