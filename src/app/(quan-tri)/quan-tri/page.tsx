import { TongQuan } from "@/features/quan-tri";
import { chuQuanTri } from "@/shared/config/chu-quan-tri";

export const metadata = { title: chuQuanTri.tongQuan.de };

export default function Page() {
  return <TongQuan />;
}
