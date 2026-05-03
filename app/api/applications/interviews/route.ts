import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function GET(request: Request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const applicationId = searchParams.get('applicationId');

  if (!applicationId) {
    return NextResponse.json({ error: 'applicationId is required' }, { status: 400 });
  }

  const { data: application } = await supabase
    .from('applications')
    .select('id, user_id')
    .eq('id', applicationId)
    .single();

  if (!application || application.user_id !== user.id) {
    return NextResponse.json({ error: 'Application not found' }, { status: 404 });
  }

  const { data: rounds } = await supabase
    .from('interview_rounds')
    .select('*')
    .eq('application_id', applicationId)
    .order('scheduled_at', { ascending: true });

  return NextResponse.json({ data: rounds ?? [] });
}

export async function POST(request: Request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { applicationId, round_type, scheduled_at, outcome, notes } = await request.json();

  if (!applicationId) {
    return NextResponse.json({ error: 'applicationId is required' }, { status: 400 });
  }

  const { data: application } = await supabase
    .from('applications')
    .select('id, user_id')
    .eq('id', applicationId)
    .single();

  if (!application || application.user_id !== user.id) {
    return NextResponse.json({ error: 'Application not found' }, { status: 404 });
  }

  const { data: round, error } = await supabase
    .from('interview_rounds')
    .insert({
      application_id: applicationId,
      round_type: round_type || null,
      scheduled_at: scheduled_at || null,
      outcome: outcome || 'pending',
      notes: notes || null,
    })
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ data: round });
}

export async function PUT(request: Request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { id, round_type, scheduled_at, outcome, notes } = await request.json();

  if (!id) {
    return NextResponse.json({ error: 'id is required' }, { status: 400 });
  }

  const { data: round } = await supabase
    .from('interview_rounds')
    .select('id, application_id')
    .eq('id', id)
    .single();

  if (!round) {
    return NextResponse.json({ error: 'Round not found' }, { status: 404 });
  }

  const { data: application } = await supabase
    .from('applications')
    .select('user_id')
    .eq('id', round.application_id!)
    .single();

  if (!application || application.user_id !== user.id) {
    return NextResponse.json({ error: 'Not authorized' }, { status: 403 });
  }

  const { error } = await supabase
    .from('interview_rounds')
    .update({
      round_type: round_type ?? undefined,
      scheduled_at: scheduled_at ?? undefined,
      outcome: outcome ?? undefined,
      notes: notes ?? undefined,
    })
    .eq('id', id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ data: { updated: true } });
}

export async function DELETE(request: Request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id');

  if (!id) {
    return NextResponse.json({ error: 'id is required' }, { status: 400 });
  }

  const { data: round } = await supabase
    .from('interview_rounds')
    .select('id, application_id')
    .eq('id', id)
    .single();

  if (!round) {
    return NextResponse.json({ error: 'Round not found' }, { status: 404 });
  }

  const { data: application } = await supabase
    .from('applications')
    .select('user_id')
    .eq('id', round.application_id!)
    .single();

  if (!application || application.user_id !== user.id) {
    return NextResponse.json({ error: 'Not authorized' }, { status: 403 });
  }

  await supabase.from('interview_rounds').delete().eq('id', id);

  return NextResponse.json({ data: { deleted: true } });
}
