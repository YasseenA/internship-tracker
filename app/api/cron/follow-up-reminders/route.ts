import { NextResponse } from 'next/server';
import { Resend } from 'resend';
import { createAdminClient } from '@/lib/supabase/admin';
import { FollowUpReminderEmail } from '@/emails/follow-up-reminder';

function getResend() {
  return new Resend(process.env.RESEND_API_KEY);
}

export async function GET(request: Request) {
  const authHeader = request.headers.get('authorization');
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const supabase = createAdminClient();
  const today = new Date().toISOString().split('T')[0];

  const { data: contacts, error: queryError } = await supabase
    .from('contacts')
    .select('id, name, role, application_id, follow_up_date')
    .eq('follow_up_date', today);

  if (queryError) {
    return NextResponse.json({ error: queryError.message }, { status: 500 });
  }

  if (!contacts || contacts.length === 0) {
    return NextResponse.json({ sent: 0 });
  }

  const applicationIds = [...new Set(contacts.map((c) => c.application_id).filter(Boolean))] as string[];

  const { data: applications } = await supabase
    .from('applications')
    .select('id, user_id, company_name, role_title')
    .in('id', applicationIds);

  if (!applications || applications.length === 0) {
    return NextResponse.json({ sent: 0 });
  }

  const appMap = new Map(applications.map((a) => [a.id, a]));

  const byUser = new Map<string, { contactName: string; contactRole: string; companyName: string; roleTitle: string }[]>();

  for (const contact of contacts) {
    const app = appMap.get(contact.application_id!);
    if (!app || !app.user_id) continue;

    const list = byUser.get(app.user_id) ?? [];
    list.push({
      contactName: contact.name ?? '',
      contactRole: contact.role ?? '',
      companyName: app.company_name,
      roleTitle: app.role_title,
    });
    byUser.set(app.user_id, list);
  }

  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? 'https://localhost:3000';
  let sent = 0;

  for (const [userId, userContacts] of byUser) {
    const { data: userData } = await supabase.auth.admin.getUserById(userId);
    if (!userData?.user?.email) continue;

    const { data: profile } = await supabase
      .from('profiles')
      .select('full_name')
      .eq('id', userId)
      .single();

    await getResend().emails.send({
      from: 'InternTracker <reminders@interntracker.app>',
      to: userData.user.email,
      subject: `Follow-up reminder: ${userContacts.length} contact${userContacts.length !== 1 ? 's' : ''} to reach out to`,
      react: FollowUpReminderEmail({
        userName: profile?.full_name ?? '',
        contacts: userContacts,
        appUrl,
      }),
    });

    sent++;
  }

  return NextResponse.json({ sent });
}
