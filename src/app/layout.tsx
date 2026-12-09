import type { Metadata } from "next";
import "../index.css";

export const metadata: Metadata = {
  title: "Monica | Your conversations",
  description: "Your conversations, together.",
  icons: { icon: "/next.svg" },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
