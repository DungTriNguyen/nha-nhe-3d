import { seo, Trang } from "@/app/_trang/chinh-sach";

export const generateMetadata = () => seo("chinh-sach/doi-tra", "vi");

export default function Page() {
  return <Trang trang="chinh-sach/doi-tra" nn="vi" />;
}
