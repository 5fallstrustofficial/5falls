import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  path: "/donate",
  title: "Donate to Lake Restoration by UPI / GPay | 5Falls Trust",
  description:
    "Help bring Puduthangal Lake back to life. Donate to Five Falls Women's Welfare Trust by GPay, UPI or bank transfer.",
});

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
