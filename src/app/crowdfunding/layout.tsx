import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  path: "/crowdfunding",
  title: "Crowdfunding Campaigns | 5Falls Trust",
  description:
    "Support people in need through fundraising campaigns run by Five Falls Women's Welfare Trust.",
});

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
