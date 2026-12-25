import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "น้องแพะสุ่มเจ้าภาพ",
  description: "ให้น้องแพะช่วยเลือกว่าใครเป็นเจ้าภาพ",
};

export default function HostLayout({ children }: { children: React.ReactNode }) {
  return children;
}
