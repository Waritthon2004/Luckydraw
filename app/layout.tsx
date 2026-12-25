import type { Metadata } from "next";
import { Mali } from "next/font/google";
import Menu from "./Menu";
import SoundToggle from "./SoundToggle";
import "./globals.css";

const mali = Mali({ subsets: ["thai", "latin"], weight: ["500", "700"] });

export const metadata: Metadata = {
  title: "น้องแพะสุ่มเลข",
  description: "ให้แพะสองตัวช่วยสุ่มเลข 2 หลัก 00 ถึง 99",
  authors: [{ name: "Waritthon Prapapunkul" }],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="th">
      <body className={mali.className}>
        <div className="topbar">
          <Menu />
          <SoundToggle />
        </div>
        {children}
        <footer>จัดทำโดย <strong>Waritthon Prapapunkul</strong></footer>
      </body>
    </html>
  );
}
