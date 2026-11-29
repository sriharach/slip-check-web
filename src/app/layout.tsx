import type { Metadata } from "next";
import TanstackProvider from "@/providers/TanstackProvider";
import "@/css/globals.css";

export const metadata: Metadata = {
  title: {
    template: "%s | ระบบตรวจสอบสลิป QR Code",
    default: "ระบบตรวจสอบสลิป QR Code",
  },
  description: "ตรวจสอบ ความถูกต้องของสลิป QR Code ด้วยระบบตรวจสอบสลิปออนไลน์",
  robots: {
    index: false,
    follow: false,
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="th">
      <body>
        <TanstackProvider>{children}</TanstackProvider>
      </body>
    </html>
  );
}
