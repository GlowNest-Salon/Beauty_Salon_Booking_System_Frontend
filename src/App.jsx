import { useState } from 'react'
import Branches from './features/branches/Branches'

export default function App() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [branchMenuOpen, setBranchMenuOpen] = useState(true)

  return (
    <div className="flex min-h-screen bg-glow-cream text-glow-black">
      {/* Mobile Sidebar Backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Left Dark Sidebar (#1C1C1C) */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col bg-glow-black text-white transition-transform duration-200 lg:static lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* GlowNest Branding */}
        <div className="flex h-16 items-center justify-between border-b border-white/10 px-5">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-glow-gold/15 text-glow-gold ring-1 ring-glow-gold/35">
              <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M12 3c1.8 3.2 4.8 5.2 8 6-3.2.8-6.2 2.8-8 6-1.8-3.2-4.8-5.2-8-6 3.2-.8 6.2-2.8 8-6zM12 15v6M9 18h6"
                />
              </svg>
            </div>
            <div>
              <span className="block text-base font-semibold tracking-wide text-white">
                GlowNest
              </span>
              <span className="block text-[10px] font-medium tracking-[0.18em] text-glow-gold uppercase">
                Beauty Salon
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close sidebar"
            className="rounded-lg p-1.5 text-white/60 hover:bg-white/10 hover:text-white lg:hidden"
          >
            <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Sidebar Navigation */}
        <nav className="flex-1 space-y-1.5 overflow-y-auto px-3.5 py-5 text-sm">
          {/* Dashboard (inactive reference item) */}
          <div className="flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-white/65">
            <svg className="h-4.5 w-4.5 text-glow-gold/75" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
              <rect x="3" y="3" width="7" height="7" rx="1.5" />
              <rect x="14" y="3" width="7" height="7" rx="1.5" />
              <rect x="3" y="14" width="7" height="7" rx="1.5" />
              <rect x="14" y="14" width="7" height="7" rx="1.5" />
            </svg>
            <span>Dashboard</span>
          </div>

          {/* Branch Management > Branches (Active in Champagne Gold #D8BFA5) */}
          <div className="pt-1">
            <button
              type="button"
              onClick={() => setBranchMenuOpen((prev) => !prev)}
              aria-expanded={branchMenuOpen}
              className="flex w-full items-center justify-between rounded-xl bg-white/5 px-3.5 py-2.5 text-left font-medium text-glow-gold transition-colors hover:bg-white/10"
            >
              <span className="flex items-center gap-3">
                <svg className="h-4.5 w-4.5 text-glow-gold" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M3 9l1.5-5h15L21 9M3 9a3 3 0 006 0 3 3 0 006 0 3 3 0 006 0M5 12v8h14v-8M9 20v-5h6v5"
                  />
                </svg>
                <span>Branch Management</span>
              </span>
              <svg
                className={`h-4 w-4 text-glow-gold transition-transform ${
                  branchMenuOpen ? 'rotate-180' : ''
                }`}
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
              </svg>
            </button>

            {branchMenuOpen && (
              <div className="mt-1.5 ml-4 border-l border-glow-gold/30 pl-3">
                <a
                  href="#branches"
                  onClick={(e) => {
                    e.preventDefault()
                    setSidebarOpen(false)
                  }}
                  aria-current="page"
                  className="flex items-center gap-2.5 rounded-xl bg-glow-gold px-3.5 py-2 font-semibold text-glow-black shadow-xs"
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-glow-black" />
                  <span>Branches</span>
                </a>
              </div>
            )}
          </div>

          {/* Reference Navigation Sections */}
          <div className="flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-white/65">
            <svg className="h-4.5 w-4.5 text-glow-gold/75" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
              <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            <span>Appointments</span>
          </div>

          <div className="flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-white/65">
            <svg className="h-4.5 w-4.5 text-glow-gold/75" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
              <path strokeLinecap="round" strokeLinejoin="round" d="M14.121 14.121L19 19m-7-7l7-7m-7 7l-2.879 2.879M12 12L9.121 9.121m0 5.758a3 3 0 10-4.243 4.243 3 3 0 004.243-4.243zm0-5.758a3 3 0 10-4.243-4.243 3 3 0 004.243 4.243z" />
            </svg>
            <span>Services &amp; Stylists</span>
          </div>

          <div className="flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-white/65">
            <svg className="h-4.5 w-4.5 text-glow-gold/75" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
              <path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a4 4 0 00-5-3.87M9 20H4v-2a4 4 0 015-3.87m6-4.13a4 4 0 11-8 0 4 4 0 018 0zm6 2a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
            <span>Customers</span>
          </div>
        </nav>

        {/* Sidebar Footer */}
        <div className="border-t border-white/10 px-5 py-4">
          <p className="text-xs font-medium text-glow-gold">GlowNest Admin Suite</p>
          <p className="mt-0.5 text-[11px] text-white/50">Salon Management Portal</p>
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Header Bar */}
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-glow-border bg-white px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation menu"
              className="rounded-lg border border-glow-border p-2 text-glow-black hover:bg-glow-soft lg:hidden"
            >
              <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>

            <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-sm">
              <span className="text-glow-muted">Branch Management</span>
              <svg className="h-3.5 w-3.5 text-glow-beige" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
              </svg>
              <span className="font-semibold text-glow-black">Branches</span>
            </nav>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden text-right sm:block">
              <p className="text-xs font-semibold text-glow-black">GlowNest Admin</p>
              <p className="text-[11px] text-glow-muted">Branch Operations</p>
            </div>
            <div className="flex h-9 w-9 items-center justify-center rounded-full border border-glow-gold bg-glow-soft text-xs font-semibold text-glow-black">
              GN
            </div>
          </div>
        </header>

        {/* Milk Cream (#F8F4EF) Content Area */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <div className="mx-auto max-w-7xl">
            <Branches />
          </div>
        </main>
      </div>
    </div>
  )
}
