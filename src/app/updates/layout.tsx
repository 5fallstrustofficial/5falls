import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  path: "/updates",
  title: "Field Updates & News | 5Falls Trust",
  description:
    "Latest news from our restoration sites: excavation milestones, civic inspections, tree plantations and rainwater retention.",
});

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
