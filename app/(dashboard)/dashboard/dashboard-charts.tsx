'use client';

import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell,
} from 'recharts';

const STATUS_LABELS: Record<string, string> = {
  bookmarked: 'Saved',
  applied: 'Applied',
  online_assessment: 'OA',
  phone_screen: 'Phone',
  interview: 'Interview',
  offer: 'Offer',
  rejected: 'Rejected',
  withdrawn: 'Withdrawn',
};

const STATUS_COLORS: Record<string, string> = {
  bookmarked: '#9ca3af',
  applied: '#3b82f6',
  online_assessment: '#a855f7',
  phone_screen: '#f59e0b',
  interview: '#f59e0b',
  offer: '#10b981',
  rejected: '#ef4444',
  withdrawn: '#6b7280',
};

const BADGE_VARIANT: Record<string, 'gray' | 'blue' | 'purple' | 'amber' | 'green' | 'red'> = {
  bookmarked: 'gray',
  applied: 'blue',
  online_assessment: 'purple',
  phone_screen: 'amber',
  interview: 'amber',
  offer: 'green',
  rejected: 'red',
  withdrawn: 'gray',
};

interface PipelineItem {
  status: string;
  count: number;
}

interface ActivityItem {
  id: string;
  company_name: string;
  role_title: string;
  status: string;
  updated_at: string;
}

interface WeeklyItem {
  week: string;
  count: number;
}

function formatRelative(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 60) return mins <= 1 ? 'just now' : `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return days === 1 ? 'yesterday' : `${days}d ago`;
}

export function PipelineChart({ data }: { data: PipelineItem[] }) {
  const chartData = data
    .filter((d) => d.count > 0)
    .map((d) => ({ name: STATUS_LABELS[d.status] || d.status, count: d.count, status: d.status }));

  if (chartData.length === 0) {
    return (
      <p className="py-8 text-center text-sm text-gray-400">
        Add applications to see your pipeline breakdown
      </p>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={200}>
      <BarChart data={chartData} margin={{ top: 4, right: 4, bottom: 0, left: -20 }}>
        <XAxis dataKey="name" tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
        <YAxis allowDecimals={false} tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
        <Tooltip
          contentStyle={{ fontSize: 12, borderRadius: 8, border: '1px solid #e5e7eb' }}
          cursor={{ fill: 'rgba(0,0,0,0.04)' }}
        />
        <Bar dataKey="count" radius={[4, 4, 0, 0]}>
          {chartData.map((entry) => (
            <Cell key={entry.status} fill={STATUS_COLORS[entry.status] || '#9ca3af'} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}

export function WeeklyChart({ data }: { data: WeeklyItem[] }) {
  if (data.every((d) => d.count === 0)) {
    return (
      <p className="py-8 text-center text-sm text-gray-400">
        No applications in the last 4 weeks
      </p>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={200}>
      <BarChart data={data} margin={{ top: 4, right: 4, bottom: 0, left: -20 }}>
        <XAxis dataKey="week" tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
        <YAxis allowDecimals={false} tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
        <Tooltip
          contentStyle={{ fontSize: 12, borderRadius: 8, border: '1px solid #e5e7eb' }}
          cursor={{ fill: 'rgba(0,0,0,0.04)' }}
        />
        <Bar dataKey="count" fill="#185FA5" radius={[4, 4, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}

export function ActivityFeed({ items }: { items: ActivityItem[] }) {
  if (items.length === 0) {
    return (
      <p className="py-8 text-center text-sm text-gray-400">
        No recent activity yet
      </p>
    );
  }

  return (
    <ul className="divide-y divide-gray-100">
      {items.map((item) => (
        <li key={item.id} className="flex items-center justify-between py-3">
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-gray-900">{item.company_name}</p>
            <p className="truncate text-xs text-gray-500">{item.role_title}</p>
          </div>
          <div className="ml-3 flex items-center gap-2">
            <Badge variant={BADGE_VARIANT[item.status] || 'gray'}>
              {STATUS_LABELS[item.status] || item.status}
            </Badge>
            <span className="whitespace-nowrap text-xs text-gray-400">
              {formatRelative(item.updated_at)}
            </span>
          </div>
        </li>
      ))}
    </ul>
  );
}
