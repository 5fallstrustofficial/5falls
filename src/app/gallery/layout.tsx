import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  path: "/gallery",
  title: "Photos & Videos of Puduthangal Lake Restoration | 5Falls Trust",
  description:
    "Photographs and video reels of the Puduthangal Lake revival and the community work of Five Falls Trust.",
});

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
