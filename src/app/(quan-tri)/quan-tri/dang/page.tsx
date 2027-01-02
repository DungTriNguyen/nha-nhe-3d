import { XemLai } from "@/features/quan-tri";
import { chuQuanTri } from "@/shared/config/chu-quan-tri";
import { bangAnhNho } from "../../_khung/du-lieu";

export const metadata = { title: chuQuanTri.xemLai.de };

export default function Page() {
  return <XemLai bang={bangAnhNho()} />;
}
