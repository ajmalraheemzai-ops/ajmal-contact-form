import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Contact Ajmal Abdulrahimzai",
  description: "Send a message to Ajmal Abdulrahimzai."
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}