import { redirect } from "next/navigation";
import { getAuthenticatedAdmin } from "@/helpers/adminAuth";

const navigation = [
  ["Overview", "#overview", <><rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" /><rect x="3" y="14" width="7" height="7" rx="1" /><rect x="14" y="14" width="7" height="7" rx="1" /></>],
  ["Users", "#users", <><path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="10" cy="7" r="4" /><path d="M20 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" /></>],
  ["Hostel owners", "#owners", <><path d="M3 21h18M5 21V7l7-4 7 4v14M9 21v-6h6v6" /><path d="M9 9h.01M15 9h.01" /></>],
  ["Hostel approvals", "#hostels", <><path d="M3 21h18M5 21V7l7-4 7 4v14" /><path d="m9 13 2 2 4-4" /></>],
  ["Review approvals", "#reviews", <><path d="m12 3 2.7 5.5 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1-4.4-4.3 6.1-.9L12 3Z" /></>],
];

export default async function AdminLayout({ children }) {
  const admin = await getAuthenticatedAdmin();
  if (!admin) redirect("/login");

  return (
    <div className="min-h-screen bg-[#F4F0E6] text-slate-900">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 border-r border-emerald-900/10 bg-white p-5 lg:block">
        <div className="mb-8 flex items-center gap-3 px-2 text-emerald-950">
          <div className="grid h-10 w-10 place-items-center rounded-xl bg-[#E9F3EC] text-xl font-bold text-emerald-800">
            H
          </div>
          <div>
            <p className="font-semibold">Hostel Finder</p>
            <p className="text-xs text-emerald-700">Admin Console</p>
          </div>
        </div>
        <nav className="space-y-1 text-sm">
          {navigation.map(([label, href, icon]) => (
            <a
              key={href}
              href={href}
              className="group flex items-center gap-3 rounded-xl border border-emerald-900/10 bg-white px-3 py-2.5 font-medium text-emerald-800 shadow-sm transition-colors hover:border-emerald-700 hover:bg-emerald-700 hover:text-white"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5 shrink-0" aria-hidden="true">
                {icon}
              </svg>
              {label}
            </a>
          ))}
        </nav>
      </aside>

      <div className="lg:pl-64">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-emerald-900/10 bg-[#F4F0E6]/95 px-4 backdrop-blur sm:px-6 lg:px-8">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700">
              Administration
            </p>
            <p className="text-sm font-semibold text-slate-800">{admin.email}</p>
          </div>
          <form action="/api/admin/logout" method="post">
            <button
              type="submit"
              className="rounded-lg border border-emerald-800/15 bg-white px-3 py-2 text-sm font-medium text-emerald-900 shadow-sm hover:bg-emerald-50"
            >
              Sign out
            </button>
          </form>
        </header>
        {children}
      </div>
    </div>
  );
}
