import { privateMetadata } from "@/lib/seo";

export const metadata = privateMetadata("Complete Your Profile");

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
