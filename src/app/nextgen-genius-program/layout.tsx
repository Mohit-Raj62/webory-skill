import type { Metadata } from "next";

export const metadata: Metadata = {
  title: {
    default:
      "NEXTGEN GENIUS PROGRAM (NGP) | A School Technology Initiative by Webory Skills",
    template: "%s | NEXTGEN GENIUS PROGRAM (NGP)",
  },
  description:
    "Learn Smart. Think Big. Build the Future. NextGen Genius Program (NGP) — A School Technology Initiative by Webory Skills for Class 5–12 students.",
};

export default function NextGenGeniusLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
