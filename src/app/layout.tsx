import type { Metadata, Viewport } from "next";
import { ChatAssistant } from "@/components/chat-assistant";
import { SmoothScrollProvider } from "@/components/motion/smooth-scroll-provider";
import "./globals.css";

export const metadata: Metadata = {
  title: "DE Launchpad — Build your data career",
  description:
    "A practical launchpad for aspiring data engineers. Learn the tools, build your skills, and get interview-ready.",
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    title: "DE Launchpad",
    statusBarStyle: "black-translucent",
  },
  icons: {
    apple: "/images/de-launchpad-thumbnail.png",
  },
};

export const viewport: Viewport = {
  themeColor: "#0f172a",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body suppressHydrationWarning>
        <SmoothScrollProvider>
          {children}
          <ChatAssistant />
        </SmoothScrollProvider>
      </body>
    </html>
  );
}
