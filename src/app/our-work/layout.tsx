import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  path: "/our-work",
  title: "Our Work: Lake Restoration & Women's Welfare | 5Falls Trust",
  description:
    "Lake desilting, tree planting, women's health, self-help groups and medical camps run by Five Falls Women's Welfare Trust.",
});

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
