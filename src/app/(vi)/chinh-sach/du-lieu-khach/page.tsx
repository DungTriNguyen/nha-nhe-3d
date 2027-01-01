import { seo, Trang } from "@/app/_trang/chinh-sach";

export const generateMetadata = () => seo("chinh-sach/du-lieu-khach", "vi");

export default function Page() {
  return <Trang trang="chinh-sach/du-lieu-khach" nn="vi" />;
}
