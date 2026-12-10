import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  path: "/about",
  title: "About Us | Five Falls Women's Welfare Trust",
  description:
    "Meet Five Falls Women's Welfare Trust, founded by S. Shanthi in Tambaram, Chennai, working on lake restoration and women's welfare.",
});

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
