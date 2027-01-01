import { seo, Trang } from "@/app/_trang/so-luong";

export const generateMetadata = () => seo("en");

export default function Page() {
  return <Trang nn="en" />;
}
