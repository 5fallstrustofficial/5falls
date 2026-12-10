import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  path: "/contact",
  title: "Contact & Volunteer | 5Falls Trust",
  description:
    "Contact Five Falls Women's Welfare Trust in Selaiyur, East Tambaram, Chennai to volunteer, sponsor or partner with us.",
});

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
