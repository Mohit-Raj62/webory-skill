import type { Metadata } from "next";

export const metadata: Metadata = {
  title: {
    default:
      "NEXT GEN SCHOOL TECHNOLOGY | A School Technology Initiative by Webory Skills",
    template: "%s | NEXT GEN SCHOOL TECHNOLOGY",
  },
  description:
    "Technology Built for Better Learning. Next Gen School Technology — A School Technology Initiative by Webory Skills for Class 5–12 students.",
  icons: {
    icon: "/images/ngp/ngp-icon.png",
    apple: "/images/ngp/ngp-icon.png",
  },
};

export default function NextGenSchoolTechnologyLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
