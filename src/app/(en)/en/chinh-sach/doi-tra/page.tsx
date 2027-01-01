import { seo, Trang } from "@/app/_trang/chinh-sach";

export const generateMetadata = () => seo("chinh-sach/doi-tra", "en");

export default function Page() {
  return <Trang trang="chinh-sach/doi-tra" nn="en" />;
}
