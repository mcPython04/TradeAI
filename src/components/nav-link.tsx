"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

// "/trades" also covers a trade's detail and edit pages, but not "/trades/new".
function isActive(pathname: string, href: string) {
  if (href === "/trades") {
    return pathname.startsWith("/trades") && pathname !== "/trades/new";
  }
  return pathname === href;
}

export default function NavLink({
  href,
  children,
}: {
  href: string;
  children: React.ReactNode;
}) {
  const active = isActive(usePathname(), href);

  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={`inline-flex min-h-11 items-center border-b-2 ${
        active
          ? "border-accent font-semibold text-ink"
          : "border-transparent font-medium text-muted hover:text-ink"
      }`}
    >
      {children}
    </Link>
  );
}
