import Link from "next/link";
import { redirect } from "next/navigation";
import {
  getAuthenticatedUser,
  requireHostelOwner,
  requireRegularUser,
} from "@/helpers/auth";

const navigation = [
  ["Overview", "/owner", <><rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" /><rect x="3" y="14" width="7" height="7" rx="1" /><rect x="14" y="14" width="7" height="7" rx="1" /></>],
  ["My listings", "/owner#listings", <><path d="M3 21h18M5 21V7l7-4 7 4v14M9 21v-6h6v6" /><path d="M9 9h.01M15 9h.01" /></>],
  ["Booking requests", "/owner#bookings", <><rect x="4" y="5" width="16" height="16" rx="2" /><path d="M8 3v4m8-4v4M4 10h16m-11 5h.01m3.99 0h.01m3.99 0h.01" /></>],
];

export default async function OwnerLayout({ children }) {
  const owner = await getAuthenticatedUser();

  if (requireRegularUser(owner)) {
    redirect("/dashboard");
  }
  if (!requireHostelOwner(owner)) {
    redirect("/login");
  }

  return (
    <div className="min-h-screen bg-[#F4F0E6] text-slate-900">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 border-r border-emerald-900/10 bg-white p-5 lg:block">
        <Link href="/owner" className="mb-9 flex items-center gap-3 px-2 text-emerald-950">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-[#E9F3EC] text-xl font-bold text-emerald-800">
            H
          </span>
          <span>
            <span className="block font-semibold">Hostel Finder</span>
            <span className="block text-xs text-emerald-700">Owner workspace</span>
          </span>
        </Link>
        <nav className="space-y-1">
          {navigation.map(([label, href, icon]) => (
            <Link
              key={label}
              href={href}
              className="group flex items-center gap-3 rounded-xl border border-emerald-900/10 bg-white px-3 py-2.5 text-sm font-medium text-emerald-800 shadow-sm transition-colors hover:border-emerald-700 hover:bg-emerald-700 hover:text-white"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5 shrink-0" aria-hidden="true">
                {icon}
              </svg>
              {label}
            </Link>
          ))}
        </nav>
      </aside>

      <div className="lg:pl-64">
        <header className="sticky top-0 z-30 border-b border-emerald-900/10 bg-[#F4F0E6]/95 px-4 backdrop-blur sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700">
                Owner workspace
              </p>
              <p className="text-sm font-semibold text-slate-800">{owner.name}</p>
            </div>
            <form action="/api/auth/logout" method="post">
              <button
                type="submit"
                className="rounded-lg border border-emerald-800/15 bg-white px-3 py-2 text-sm font-medium text-emerald-900 shadow-sm hover:bg-emerald-50"
              >
                Sign out
              </button>
            </form>
          </div>
          <nav className="flex gap-2 overflow-x-auto pb-3 text-sm lg:hidden">
            {navigation.map(([label, href, icon]) => (
              <Link key={label} href={href} className="group flex shrink-0 items-center gap-2 rounded-lg border border-emerald-900/10 bg-white px-3 py-2 font-medium text-emerald-800 shadow-sm transition-colors hover:border-emerald-700 hover:bg-emerald-700 hover:text-white">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4" aria-hidden="true">
                  {icon}
                </svg>
                {label}
              </Link>
            ))}
          </nav>
        </header>
        {children}
      </div>
    </div>
  );
}
