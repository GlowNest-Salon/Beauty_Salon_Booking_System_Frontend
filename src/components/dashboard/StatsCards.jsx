import { CheckCircle2, KeyRound, PauseCircle, Shield } from 'lucide-react';

export function StatsCards({ stats, loading }) {
  const cards = [
    {
      label: 'Total Roles',
      value: stats.totalRoles,
      helper: 'Configured access profiles',
      icon: Shield,
    },
    {
      label: 'Active Roles',
      value: stats.activeRoles,
      helper: 'Currently assignable to staff',
      icon: CheckCircle2,
    },
    {
      label: 'Inactive Roles',
      value: stats.inactiveRoles,
      helper: 'Archived or suspended roles',
      icon: PauseCircle,
    },
    {
      label: 'Total Permissions',
      value: stats.totalPermissions,
      helper: 'Granular system capabilities',
      icon: KeyRound,
    },
  ];

  return (
    <section aria-label="Role and permission statistics">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="rounded-[14px] border border-[#E9DED2] bg-[#FBF6F0] p-5 shadow-[0_1px_3px_rgba(37,37,37,0.03)] transition-colors hover:border-[#D9D8D2]"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-medium tracking-wide text-[#85786E]">
                    {card.label}
                  </p>
                  {loading ? (
                    <div className="mt-2.5 h-8 w-14 animate-pulse rounded-[8px] bg-[#E9DED2]" />
                  ) : (
                    <p className="mt-2 font-display text-3xl font-semibold tracking-tight text-[#252525]">
                      {card.value}
                    </p>
                  )}
                </div>

                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[12px] border border-[#E9DED2] bg-white text-[#252525]">
                  <Icon className="h-4.5 w-4.5" strokeWidth={1.75} />
                </div>
              </div>

              <p className="mt-3 text-xs text-[#85786E]">{card.helper}</p>
            </div>
          );
        })}
      </div>
    </section>
  );
}
