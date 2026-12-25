import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "น้องแพะบิงโก",
  description: "ให้แพะสองตัวช่วยขานเลขบิงโก 1 ถึง 60",
};

export default function BingoLayout({ children }: { children: React.ReactNode }) {
  return children;
}
