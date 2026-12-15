import type { Metadata } from "next";
import { Toaster } from "sonner";
import { AuthProvider } from "../Context/AuthProvider";
import "../index.css";

export const metadata: Metadata = {
  title: "Monica | Your conversations",
  description: "Your conversations, together.",
  icons: { icon: "/next.svg" },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <AuthProvider>{children}</AuthProvider>
        <Toaster position="top-center" richColors theme="dark" />
      </body>
    </html>
  );
}
