import { ChevronRight, Menu, RefreshCw } from 'lucide-react';
import { Button } from '../ui/Button';

export function PageHeader({
  onOpenSidebar,
  onRefresh,
  isRefreshing,
  apiConnected,
}) {
  return (
    <header className="border-b border-[#E9DED2] bg-white">
      <div className="mx-auto max-w-7xl px-4 py-5 sm:px-6 lg:px-8">
        {/* Top row: mobile menu trigger + breadcrumb + status/sync */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onOpenSidebar}
              aria-label="Open navigation"
              className="flex h-9 w-9 items-center justify-center rounded-[10px] border border-[#E9DED2] bg-white text-[#252525] hover:bg-[#FBF6F0] lg:hidden cursor-pointer"
            >
              <Menu className="h-4 w-4" />
            </button>

            <nav
              aria-label="Breadcrumb"
              className="flex items-center gap-1.5 text-xs"
            >
              <span className="text-[#85786E]">Dashboard</span>
              <ChevronRight className="h-3.5 w-3.5 text-[#85786E]" />
              <span className="text-[#85786E]">Access Control</span>
              <ChevronRight className="h-3.5 w-3.5 text-[#85786E]" />
              <span className="font-medium text-[#252525]">
                Role &amp; Permission Management
              </span>
            </nav>
          </div>

          <div className="flex items-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E9DED2] bg-[#FBF6F0] px-2.5 py-1 text-[11px] font-medium text-[#333333]">
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  apiConnected ? 'bg-[#2E7D4F]' : 'bg-[#85786E]'
                }`}
              />
              {apiConnected ? 'API Connected' : 'API Standby'}
            </span>

            <Button
              variant="subtle"
              size="sm"
              onClick={onRefresh}
              loading={isRefreshing}
            >
              {!isRefreshing && <RefreshCw className="h-3.5 w-3.5" />}
              <span className="hidden sm:inline">Sync Data</span>
            </Button>
          </div>
        </div>

        {/* Title & subtitle */}
        <div className="mt-4">
          <h1 className="font-display text-2xl font-semibold tracking-tight text-[#252525] sm:text-[26px]">
            Role &amp; Permission Management
          </h1>
          <p className="mt-1 max-w-2xl text-sm leading-relaxed text-[#85786E]">
            Define staff access roles, govern module privileges, and maintain
            granular permission assignments across your salon operations.
          </p>
        </div>
      </div>
    </header>
  );
}
