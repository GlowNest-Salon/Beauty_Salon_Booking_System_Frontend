import {
  CalendarCheck,
  LayoutDashboard,
  Scissors,
  Settings,
  ShieldCheck,
  Sparkles,
  Users,
  X,
} from 'lucide-react';

const NAV_ITEMS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard, href: '#overview' },
  {
    id: 'appointments',
    label: 'Appointments',
    icon: CalendarCheck,
    href: '#appointments',
  },
  { id: 'services', label: 'Salon Services', icon: Scissors, href: '#services' },
  { id: 'staff', label: 'Staff & Stylists', icon: Users, href: '#staff' },
  {
    id: 'roles',
    label: 'Roles & Permissions',
    icon: ShieldCheck,
    href: '#roles-permissions',
    active: true,
  },
  { id: 'settings', label: 'System Settings', icon: Settings, href: '#settings' },
];

export function Sidebar({ isOpen, onClose, apiConnected }) {
  return (
    <>
      {/* Mobile / Tablet backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 z-30 bg-[#252525]/45 backdrop-blur-[1px] lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        aria-label="Sidebar navigation"
        className={`fixed inset-y-0 left-0 z-40 flex w-64 shrink-0 flex-col border-r border-[#3D3530] bg-[#292522] text-[#FBF6F0] shadow-[8px_0_28px_rgba(41,37,34,0.16)] transition-transform duration-200 ease-out lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 ${isOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
      >
        {/* Brand Header */}
        <div className="flex h-18 items-center justify-between border-b border-white/10 px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-[10px] border border-[#E8D8B9] bg-[#F8EEDB] text-[#9A7742]">
              <Sparkles className="h-4 w-4" />
            </div>
            <div>
              <p className="font-display text-sm font-semibold tracking-tight text-[#FFFDF9]">
                GlowNest-Salon
              </p>
              <p className="text-[11px] text-white/55">Salon Enterprise</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close navigation"
            className="flex h-8 w-8 items-center justify-center rounded-[10px] text-white/70 hover:bg-white/10 hover:text-white lg:hidden cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Navigation Links */}
        <div className="flex-1 overflow-y-auto px-3.5 py-6">
          <p className="mb-2.5 px-3 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#C4A978]">
            Administration
          </p>
          <nav className="space-y-1" aria-label="Main navigation">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <a
                  key={item.id}
                  href={item.href}
                  onClick={(event) => {
                    if (!item.active) {
                      event.preventDefault();
                    }
                    onClose?.();
                  }}
                  aria-current={item.active ? 'page' : undefined}
                  className={`flex items-center gap-3 rounded-[10px] px-3 py-2.5 text-sm transition-colors ${item.active
                      ? 'bg-[#B99A62] font-medium text-[#292522] shadow-xs'
                      : 'text-white/75 hover:bg-white/8 hover:text-white'
                    }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </a>
              );
            })}
          </nav>

          <div className="mt-8 px-3">
            <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#C4A978]">
              Quick Jump
            </p>
            <div className="space-y-1 border-l border-white/15 pl-3">
              <a
                href="#role-management"
                onClick={onClose}
                className="block py-1.5 text-xs text-white/65 transition-colors hover:text-[#E7D4AE]"
              >
                Role Management
              </a>
              <a
                href="#permission-management"
                onClick={onClose}
                className="block py-1.5 text-xs text-white/65 transition-colors hover:text-[#E7D4AE]"
              >
                Permission Management
              </a>
            </div>
          </div>
        </div>

        {/* Bottom API Status Card */}
        <div className="border-t border-white/10 p-4">
          <div className="rounded-[12px] border border-white/10 bg-white/5 p-3">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-medium text-white/85">
                Laravel REST API
              </span>
              <span
                className={`inline-flex items-center gap-1.5 text-[11px] ${apiConnected ? 'text-[#86EFAC]' : 'text-white/55'
                  }`}
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${apiConnected ? 'bg-[#4ADE80]' : 'bg-white/40'
                    }`}
                />
                {apiConnected ? 'Connected' : 'Standby'}
              </span>
            </div>
            <p className="mt-1.5 text-[11px] leading-relaxed text-white/50">
              Dynamic RBAC synchronization enabled.
            </p>
          </div>
        </div>
      </aside>
    </>
  );
}
