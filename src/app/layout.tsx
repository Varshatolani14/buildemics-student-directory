import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Buildemics Student Directory", template: "%s | Buildemics" },
  description: "Discover Buildemics students, their research, projects and skills.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
