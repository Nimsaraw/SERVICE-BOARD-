import "./globals.css";
import Link from "next/link";
import { AuthProvider } from "@/lib/auth";
import NavActions from "@/components/NavActions";
import Navbar from "@/components/Navbar";

export const metadata = {
  title: "Service Request Board",
  description: "Post and browse local trade service requests.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <AuthProvider>
          <header className="border-b bg-white">
            <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
              <Link href="/" className="text-lg font-semibold">
                Service Board
              </Link>
              <NavActions />
            </div>
          </header>
          <main className="mx-auto max-w-5xl px-6 py-8">{children}</main>
        </AuthProvider>
      </body>
    </html>
  );
}
