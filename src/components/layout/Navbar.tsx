"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/providers/AuthProvider";

const baseLinks = [
  { href: "/dashboard", label: "Tableau de bord" },
  { href: "/triage/nouveau", label: "Nouveau triage" },
  { href: "/patients", label: "Patients" },
  { href: "/medecins", label: "Médecins" },
];

export function Navbar() {
  const pathname = usePathname();
  const { user, logout } = useAuth();

  const links =
    user?.role === "admin"
      ? [
          ...baseLinks,
          { href: "/admin/parametrage", label: "Paramétrage" },
        ]
      : baseLinks;

  return (
    <header className="border-b border-slate-200 bg-white shadow-sm">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6">
        <Link href="/dashboard" className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-medical-600 text-lg font-bold text-white">
            TM
          </span>
          <div>
            <p className="text-lg font-semibold text-slate-900">Triage-Med</p>
            <p className="text-xs text-slate-500">Clinique Mecheria — Triage aux urgences</p>
          </div>
        </Link>
        <div className="flex flex-wrap items-center gap-3">
          <nav className="flex flex-wrap gap-1">
            {links.map((link) => {
              const active = pathname.startsWith(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`rounded-lg px-3 py-2 text-sm font-medium transition ${
                    active
                      ? "bg-medical-600 text-white"
                      : "text-slate-600 hover:bg-slate-100"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>
          <div className="flex items-center gap-2 border-l border-slate-200 pl-3">
            <span className="hidden text-sm text-slate-600 sm:inline">
              {user?.name}
            </span>
            <button
              type="button"
              onClick={() => logout()}
              className="rounded-lg px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100"
            >
              Déconnexion
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
