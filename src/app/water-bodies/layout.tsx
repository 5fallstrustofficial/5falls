import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  path: "/water-bodies",
  title: "Water Bodies We Are Restoring | 5Falls Trust",
  description:
    "The lakes and ponds Five Falls Trust is working to revive, including Puduthangal Lake on Mudichur Road, Tambaram.",
});

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
