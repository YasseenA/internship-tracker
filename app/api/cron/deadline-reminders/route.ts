import { NextResponse } from 'next/server';
import { Resend } from 'resend';
import { createAdminClient } from '@/lib/supabase/admin';
import { DeadlineReminderEmail } from '@/emails/deadline-reminder';

function getResend() {
  return new Resend(process.env.RESEND_API_KEY);
}

function addDays(date: Date, days: number): string {
  const d = new Date(date);
  d.setDate(d.getDate() + days);
  return d.toISOString().split('T')[0];
}

function formatDate(dateStr: string): string {
  return new Date(dateStr + 'T00:00:00').toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
}

export async function GET(request: Request) {
  const authHeader = request.headers.get('authorization');
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const supabase = createAdminClient();
  const today = new Date();
  const targetDates = [1, 3, 7].map((days) => ({
    date: addDays(today, days),
    daysUntil: days,
  }));

  const dateValues = targetDates.map((t) => t.date);

  const { data: applications, error: queryError } = await supabase
    .from('applications')
    .select('id, user_id, company_name, role_title, deadline')
    .in('deadline', dateValues)
    .not('status', 'in', '("rejected","withdrawn")');

  if (queryError) {
    return NextResponse.json({ error: queryError.message }, { status: 500 });
  }

  if (!applications || applications.length === 0) {
    return NextResponse.json({ sent: 0 });
  }

  const byUser = new Map<string, typeof applications>();
  for (const app of applications) {
    if (!app.user_id) continue;
    const list = byUser.get(app.user_id) ?? [];
    list.push(app);
    byUser.set(app.user_id, list);
  }

  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? 'https://localhost:3000';
  let sent = 0;

  for (const [userId, userApps] of byUser) {
    const { data: userData } = await supabase.auth.admin.getUserById(userId);
    if (!userData?.user?.email) continue;

    const { data: profile } = await supabase
      .from('profiles')
      .select('full_name')
      .eq('id', userId)
      .single();

    const emailApps = userApps.map((app) => {
      const target = targetDates.find((t) => t.date === app.deadline);
      return {
        companyName: app.company_name,
        roleTitle: app.role_title,
        deadline: formatDate(app.deadline!),
        daysUntil: target?.daysUntil ?? 0,
      };
    });

    await getResend().emails.send({
      from: 'InternTracker <reminders@interntracker.app>',
      to: userData.user.email,
      subject: `Deadline reminder: ${emailApps.length} application${emailApps.length !== 1 ? 's' : ''} due soon`,
      react: DeadlineReminderEmail({
        userName: profile?.full_name ?? '',
        applications: emailApps,
        appUrl,
      }),
    });

    sent++;
  }

  return NextResponse.json({ sent });
}
