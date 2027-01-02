import { DsTrang } from "@/features/quan-tri";
import { chuQuanTri } from "@/shared/config/chu-quan-tri";

export const metadata = { title: chuQuanTri.trang.de };

export default function Page() {
  return <DsTrang />;
}
