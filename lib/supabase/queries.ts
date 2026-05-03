import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '@/types/supabase';

type Client = SupabaseClient<Database>;

const ACTIVE_STATUSES = [
  'applied',
  'online_assessment',
  'phone_screen',
  'interview',
] as const;

const RESPONDED_STATUSES = [
  'online_assessment',
  'phone_screen',
  'interview',
  'offer',
] as const;

export async function getDashboardStats(supabase: Client, userId: string) {
  const [totalRes, activeRes, respondedRes, bookmarkedRes] = await Promise.all([
    supabase
      .from('applications')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', userId),
    supabase
      .from('applications')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', userId)
      .in('status', [...ACTIVE_STATUSES]),
    supabase
      .from('applications')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', userId)
      .in('status', [...RESPONDED_STATUSES]),
    supabase
      .from('applications')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', userId)
      .eq('status', 'bookmarked'),
  ]);

  const total = totalRes.count ?? 0;
  const bookmarked = bookmarkedRes.count ?? 0;
  const appliedOrBeyond = total - bookmarked;
  const responded = respondedRes.count ?? 0;

  const responseRate = appliedOrBeyond > 0
    ? Math.round((responded / appliedOrBeyond) * 100)
    : 0;

  const today = new Date().toISOString().split('T')[0];
  const sevenDaysFromNow = new Date();
  sevenDaysFromNow.setDate(sevenDaysFromNow.getDate() + 7);
  const futureDate = sevenDaysFromNow.toISOString().split('T')[0];

  const { data: upcomingDeadlines } = await supabase
    .from('applications')
    .select('id, company_name, role_title, deadline')
    .eq('user_id', userId)
    .gte('deadline', today)
    .lte('deadline', futureDate)
    .not('status', 'in', '("rejected","withdrawn","offer")')
    .order('deadline', { ascending: true })
    .limit(5);

  const { data: allApps } = await supabase
    .from('applications')
    .select('id, status, updated_at')
    .eq('user_id', userId);

  const statusCounts: Record<string, number> = {};
  for (const app of allApps ?? []) {
    statusCounts[app.status] = (statusCounts[app.status] || 0) + 1;
  }

  const PIPELINE_ORDER = [
    'bookmarked', 'applied', 'online_assessment', 'phone_screen',
    'interview', 'offer', 'rejected', 'withdrawn',
  ];
  const pipelineBreakdown = PIPELINE_ORDER.map((status) => ({
    status,
    count: statusCounts[status] || 0,
  }));

  const { data: recentActivity } = await supabase
    .from('applications')
    .select('id, company_name, role_title, status, updated_at')
    .eq('user_id', userId)
    .order('updated_at', { ascending: false })
    .limit(8);

  const { data: weeklyData } = await supabase
    .from('applications')
    .select('created_at')
    .eq('user_id', userId)
    .gte('created_at', new Date(Date.now() - 28 * 86400000).toISOString());

  const weeklyActivity: { week: string; count: number }[] = [];
  const now = new Date();
  for (let i = 3; i >= 0; i--) {
    const weekStart = new Date(now);
    weekStart.setDate(now.getDate() - (i * 7 + now.getDay()));
    weekStart.setHours(0, 0, 0, 0);
    const weekEnd = new Date(weekStart);
    weekEnd.setDate(weekStart.getDate() + 7);
    const count = (weeklyData ?? []).filter((a) => {
      const d = new Date(a.created_at);
      return d >= weekStart && d < weekEnd;
    }).length;
    weeklyActivity.push({
      week: weekStart.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      count,
    });
  }

  return {
    totalApplications: total,
    activePipeline: activeRes.count ?? 0,
    responseRate,
    upcomingDeadlines: upcomingDeadlines ?? [],
    pipelineBreakdown,
    recentActivity: recentActivity ?? [],
    weeklyActivity,
  };
}
