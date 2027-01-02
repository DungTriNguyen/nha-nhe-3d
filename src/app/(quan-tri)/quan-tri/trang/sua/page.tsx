import { chuQuanTri } from "@/shared/config/chu-quan-tri";
import { bangAnhNho } from "../../../_khung/du-lieu";
import { Sua } from "../../../_khung/sua";

export const metadata = { title: chuQuanTri.trang.suaDe };

export default function Page() {
  return <Sua loai="trang" bang={bangAnhNho()} />;
}
