"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

const links = [
  { href: "/admin/dashboard", label: "Reservations" },
  { href: "/admin/rooms", label: "Rooms" },
  { href: "/admin/menu", label: "Menu" },
  { href: "/admin/kitchen", label: "Kitchen" },
  { href: "/admin/requests", label: "Requests" },
  { href: "/admin/analytics", label: "Analytics" },
];

export default function AdminNav() {
  const pathname = usePathname();
  const router = useRouter();

  if (pathname === "/admin/login") return null;

  function logout() {
    localStorage.removeItem("adminToken");
    router.push("/admin/login");
  }

  return (
    <div className="border-b border-white/10 px-5 py-4 sm:px-6 md:px-10">
      <div className="mx-auto flex max-w-6xl items-center justify-between overflow-x-auto">
        <nav className="flex gap-5 text-sm whitespace-nowrap">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className={pathname === l.href ? "text-brass-light" : "text-ivory/60 hover:text-brass-light"}
            >
              {l.label}
            </Link>
          ))}
        </nav>
        <button onClick={logout} className="ml-4 flex-shrink-0 text-xs text-ivory/40 hover:text-brass-light">
          Log out
        </button>
      </div>
    </div>
  );
}
