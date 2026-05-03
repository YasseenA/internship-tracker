'use client';

import { Card } from '@/components/ui/card';
import { Briefcase, TrendingUp, Percent, Calendar } from 'lucide-react';

interface DashboardStats {
  totalApplications: number;
  activePipeline: number;
  responseRate: number;
  upcomingDeadlines: {
    id: string;
    company_name: string;
    role_title: string;
    deadline: string | null;
  }[];
}

export function StatCards({ stats }: { stats: DashboardStats }) {
  const cards = [
    {
      label: 'Total Applications',
      value: stats.totalApplications,
      icon: Briefcase,
      color: 'text-[#185FA5]',
      bg: 'bg-blue-50',
    },
    {
      label: 'Active Pipeline',
      value: stats.activePipeline,
      icon: TrendingUp,
      color: 'text-emerald-600',
      bg: 'bg-emerald-50',
    },
    {
      label: 'Response Rate',
      value: `${stats.responseRate}%`,
      icon: Percent,
      color: 'text-amber-600',
      bg: 'bg-amber-50',
    },
    {
      label: 'Deadlines (7 days)',
      value: stats.upcomingDeadlines.length,
      icon: Calendar,
      color: 'text-rose-600',
      bg: 'bg-rose-50',
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {cards.map((card) => (
        <Card key={card.label} className="p-5">
          <div className="flex items-center gap-4">
            <div className={`flex h-10 w-10 items-center justify-center rounded-lg ${card.bg}`}>
              <card.icon className={`h-5 w-5 ${card.color}`} />
            </div>
            <div>
              <p className="text-sm text-gray-500">{card.label}</p>
              <p className="text-2xl font-semibold text-gray-900">{card.value}</p>
            </div>
          </div>
        </Card>
      ))}
    </div>
  );
}

export function StatCardsSkeleton() {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {Array.from({ length: 4 }).map((_, i) => (
        <Card key={i} className="p-5">
          <div className="flex items-center gap-4">
            <div className="h-10 w-10 animate-pulse rounded-lg bg-gray-100" />
            <div className="space-y-2">
              <div className="h-3 w-24 animate-pulse rounded bg-gray-100" />
              <div className="h-7 w-16 animate-pulse rounded bg-gray-100" />
            </div>
          </div>
        </Card>
      ))}
    </div>
  );
}

export function DeadlinesList({
  deadlines,
}: {
  deadlines: DashboardStats['upcomingDeadlines'];
}) {
  if (deadlines.length === 0) {
    return (
      <p className="py-8 text-center text-sm text-gray-400">
        No upcoming deadlines in the next 7 days
      </p>
    );
  }

  return (
    <ul className="divide-y divide-gray-100">
      {deadlines.map((d) => {
        const daysLeft = d.deadline
          ? Math.ceil(
              (new Date(d.deadline).getTime() - Date.now()) / (1000 * 60 * 60 * 24)
            )
          : null;

        return (
          <li key={d.id} className="flex items-center justify-between py-3">
            <div>
              <p className="text-sm font-medium text-gray-900">{d.role_title}</p>
              <p className="text-xs text-gray-500">{d.company_name}</p>
            </div>
            {daysLeft !== null && (
              <span
                className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                  daysLeft <= 2
                    ? 'bg-rose-100 text-rose-700'
                    : daysLeft <= 4
                      ? 'bg-amber-100 text-amber-700'
                      : 'bg-gray-100 text-gray-600'
                }`}
              >
                {daysLeft === 0 ? 'Today' : daysLeft === 1 ? 'Tomorrow' : `${daysLeft}d left`}
              </span>
            )}
          </li>
        );
      })}
    </ul>
  );
}
