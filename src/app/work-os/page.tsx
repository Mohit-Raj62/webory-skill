import type { Metadata, Viewport } from "next";
import { WorkOSDesktop } from "@/components/work-os/WorkOSDesktop";

export const viewport: Viewport = {
  themeColor: "#059669",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  viewportFit: "cover",
};

export const metadata: Metadata = {
  title: "Webory Workforce OS | Virtual MNC Workspace",
  description: "Multi-department MNC employee & intern operating system in Eco Mode.",
  manifest: "/work-os-manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "Webory Skills",
  },
};

export default function WorkOSPage() {
  return <WorkOSDesktop />;
}
