import { chuQuanTri } from "@/shared/config/chu-quan-tri";
import { bangAnhNho } from "../../../_khung/du-lieu";
import { Sua } from "../../../_khung/sua";

export const metadata = { title: chuQuanTri["hoi-dap"].suaDe };

export default function Page() {
  return <Sua loai="hoi-dap" bang={bangAnhNho()} />;
}
