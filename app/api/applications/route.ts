import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';

export async function POST(request: Request) {
  const authHeader = request.headers.get('authorization');

  let userId: string;

  if (authHeader?.startsWith('Bearer ')) {
    const token = authHeader.slice(7);
    const admin = createAdminClient();
    const { data: { user }, error } = await admin.auth.getUser(token);
    if (error || !user) {
      return NextResponse.json({ error: 'Invalid token' }, { status: 401 });
    }
    userId = user.id;
  } else {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    userId = user.id;
  }

  const body = await request.json();

  const companyName = body.company_name?.trim();
  const roleTitle = body.role_title?.trim();

  if (!companyName || !roleTitle) {
    return NextResponse.json(
      { error: 'company_name and role_title are required' },
      { status: 400 }
    );
  }

  const admin = createAdminClient();
  const { data, error } = await admin
    .from('applications')
    .insert({
      user_id: userId,
      company_name: companyName,
      role_title: roleTitle,
      location: body.location?.trim() || null,
      remote_type: body.remote_type || null,
      status: body.status || 'bookmarked',
      date_applied: body.date_applied || null,
      deadline: body.deadline || null,
      source_url: body.source_url?.trim() || null,
      job_description: body.job_description?.trim() || null,
      notes: body.notes?.trim() || null,
    })
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ data });
}
