import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "DE Launchpad — Build your data career",
  description:
    "A practical launchpad for aspiring data engineers. Learn the tools, build your skills, and get interview-ready.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
