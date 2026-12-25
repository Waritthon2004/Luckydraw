"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const ITEMS = [
  { href: "/", label: "เลข 2 หลัก" },
  { href: "/bingo", label: "บิงโก" },
  { href: "/host", label: "เจ้าภาพ" },
];

export default function Menu() {
  const pathname = usePathname();
  return (
    <nav aria-label="เมนูหลัก">
      {ITEMS.map(({ href, label }) => (
        <Link key={href} href={href} aria-current={pathname === href ? "page" : undefined}>
          {label}
        </Link>
      ))}
    </nav>
  );
}
