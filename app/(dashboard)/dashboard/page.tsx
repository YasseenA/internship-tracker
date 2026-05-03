import type { Metadata } from 'next';
import { createClient } from '@/lib/supabase/server';
import { getDashboardStats } from '@/lib/supabase/queries';
import { redirect } from 'next/navigation';
import { StatCards, DeadlinesList } from './stat-cards';
import { QuickAddButton } from './quick-add-button';
import { PipelineChart, WeeklyChart, ActivityFeed } from './dashboard-charts';
import { Card } from '@/components/ui/card';

export const metadata: Metadata = { title: 'Dashboard' };

export default async function DashboardPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login');
  }

  const stats = await getDashboardStats(supabase, user.id);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
          <p className="mt-1 text-sm text-gray-500">
            Track your internship application progress
          </p>
        </div>
        <QuickAddButton />
      </div>

      <StatCards stats={stats} />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card className="p-5">
          <h2 className="mb-3 text-sm font-medium text-gray-900">Pipeline Breakdown</h2>
          <PipelineChart data={stats.pipelineBreakdown} />
        </Card>

        <Card className="p-5">
          <h2 className="mb-3 text-sm font-medium text-gray-900">Weekly Activity</h2>
          <WeeklyChart data={stats.weeklyActivity} />
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card className="p-5">
          <h2 className="mb-3 text-sm font-medium text-gray-900">Upcoming Deadlines</h2>
          <DeadlinesList deadlines={stats.upcomingDeadlines} />
        </Card>

        <Card className="p-5">
          <h2 className="mb-3 text-sm font-medium text-gray-900">Recent Activity</h2>
          <ActivityFeed items={stats.recentActivity} />
        </Card>
      </div>
    </div>
  );
}
