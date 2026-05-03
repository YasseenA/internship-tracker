import { NextResponse } from 'next/server';
import { Resend } from 'resend';
import { createAdminClient } from '@/lib/supabase/admin';
import { WeeklyDigestEmail } from '@/emails/weekly-digest';

function getResend() {
  return new Resend(process.env.RESEND_API_KEY);
}

function formatDate(date: Date): string {
  return date.toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
}

function toDateString(date: Date): string {
  return date.toISOString().split('T')[0];
}

const ACTIVE_STATUSES = [
  'bookmarked',
  'applied',
  'online_assessment',
  'phone_screen',
  'interview',
  'offer',
] as const;

const PIPELINE_STAGES = [
  { key: 'bookmarked', label: 'Bookmarked', color: '#6b7280' },
  { key: 'applied', label: 'Applied', color: '#3b82f6' },
  { key: 'online_assessment', label: 'OA', color: '#8b5cf6' },
  { key: 'phone_screen', label: 'Phone Screen', color: '#f59e0b' },
  { key: 'interview', label: 'Interview', color: '#10b981' },
  { key: 'offer', label: 'Offer', color: '#059669' },
] as const;

export async function GET(request: Request) {
  const authHeader = request.headers.get('authorization');
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const supabase = createAdminClient();
  const now = new Date();
  const weekOf = formatDate(now);

  const endOfWeek = new Date(now);
  endOfWeek.setDate(endOfWeek.getDate() + (7 - endOfWeek.getDay()));
  const endOfWeekStr = toDateString(endOfWeek);
  const todayStr = toDateString(now);

  const staleThreshold = new Date(now);
  staleThreshold.setDate(staleThreshold.getDate() - 14);
  const staleThresholdStr = staleThreshold.toISOString();

  const { data: profiles } = await supabase
    .from('profiles')
    .select('id, full_name, preferences');

  if (!profiles || profiles.length === 0) {
    return NextResponse.json({ sent: 0 });
  }

  const digestUsers = profiles.filter((p) => {
    const prefs = p.preferences as Record<string, unknown> | null;
    return prefs?.weekly_digest === true;
  });

  if (digestUsers.length === 0) {
    return NextResponse.json({ sent: 0 });
  }

  const userIds = digestUsers.map((u) => u.id);

  const { data: allApps } = await supabase
    .from('applications')
    .select('user_id, company_name, role_title, status, deadline, updated_at')
    .in('user_id', userIds);

  const { data: allRecs } = await supabase
    .from('recommendations')
    .select('user_id, status')
    .in('user_id', userIds)
    .eq('status', 'unseen');

  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? 'https://localhost:3000';
  const resend = getResend();
  let sent = 0;

  for (const profile of digestUsers) {
    const { data: userData } = await supabase.auth.admin.getUserById(profile.id);
    if (!userData?.user?.email) continue;

    const userApps = (allApps ?? []).filter((a) => a.user_id === profile.id);
    const activeApps = userApps.filter((a) =>
      (ACTIVE_STATUSES as readonly string[]).includes(a.status)
    );

    const pipeline = PIPELINE_STAGES.map((stage) => ({
      label: stage.label,
      count: activeApps.filter((a) => a.status === stage.key).length,
      color: stage.color,
    }));

    const deadlines = activeApps
      .filter((a) => a.deadline && a.deadline >= todayStr && a.deadline <= endOfWeekStr)
      .map((a) => {
        const daysUntil = Math.ceil(
          (new Date(a.deadline + 'T00:00:00').getTime() - now.getTime()) / 86400000
        );
        return {
          companyName: a.company_name,
          roleTitle: a.role_title,
          deadline: formatDate(new Date(a.deadline + 'T00:00:00')),
          daysUntil: Math.max(0, daysUntil),
        };
      })
      .sort((a, b) => a.daysUntil - b.daysUntil);

    const newRecommendations = (allRecs ?? []).filter(
      (r) => r.user_id === profile.id
    ).length;

    const staleApps = activeApps
      .filter(
        (a) =>
          a.status !== 'offer' &&
          a.updated_at &&
          a.updated_at < staleThresholdStr
      )
      .map((a) => ({
        companyName: a.company_name,
        roleTitle: a.role_title,
        status: a.status,
        daysSinceUpdate: Math.floor(
          (now.getTime() - new Date(a.updated_at).getTime()) / 86400000
        ),
      }))
      .sort((a, b) => b.daysSinceUpdate - a.daysSinceUpdate)
      .slice(0, 5);

    await resend.emails.send({
      from: 'InternTracker <digest@interntracker.app>',
      to: userData.user.email,
      subject: `Weekly Digest: ${activeApps.length} active app${activeApps.length !== 1 ? 's' : ''}, ${deadlines.length} deadline${deadlines.length !== 1 ? 's' : ''} this week`,
      react: WeeklyDigestEmail({
        userName: profile.full_name ?? '',
        weekOf,
        pipeline,
        totalActive: activeApps.length,
        deadlines,
        newRecommendations,
        staleApps,
        appUrl,
      }),
    });

    sent++;
  }

  return NextResponse.json({ sent });
}
