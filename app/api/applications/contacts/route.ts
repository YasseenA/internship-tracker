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

  const { data: contacts } = await supabase
    .from('contacts')
    .select('*')
    .eq('application_id', applicationId)
    .order('name', { ascending: true });

  return NextResponse.json({ data: contacts ?? [] });
}

export async function POST(request: Request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { applicationId, name, role, email, linkedin_url, notes, follow_up_date } = await request.json();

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

  const { data: contact, error } = await supabase
    .from('contacts')
    .insert({
      application_id: applicationId,
      name: name || null,
      role: role || null,
      email: email || null,
      linkedin_url: linkedin_url || null,
      notes: notes || null,
      follow_up_date: follow_up_date || null,
    })
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ data: contact });
}

export async function PUT(request: Request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { id, name, role, email, linkedin_url, notes, follow_up_date } = await request.json();

  if (!id) {
    return NextResponse.json({ error: 'id is required' }, { status: 400 });
  }

  const { data: contact } = await supabase
    .from('contacts')
    .select('id, application_id')
    .eq('id', id)
    .single();

  if (!contact) {
    return NextResponse.json({ error: 'Contact not found' }, { status: 404 });
  }

  const { data: application } = await supabase
    .from('applications')
    .select('user_id')
    .eq('id', contact.application_id!)
    .single();

  if (!application || application.user_id !== user.id) {
    return NextResponse.json({ error: 'Not authorized' }, { status: 403 });
  }

  const { error } = await supabase
    .from('contacts')
    .update({
      name: name ?? undefined,
      role: role ?? undefined,
      email: email ?? undefined,
      linkedin_url: linkedin_url ?? undefined,
      notes: notes ?? undefined,
      follow_up_date: follow_up_date ?? undefined,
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

  const { data: contact } = await supabase
    .from('contacts')
    .select('id, application_id')
    .eq('id', id)
    .single();

  if (!contact) {
    return NextResponse.json({ error: 'Contact not found' }, { status: 404 });
  }

  const { data: application } = await supabase
    .from('applications')
    .select('user_id')
    .eq('id', contact.application_id!)
    .single();

  if (!application || application.user_id !== user.id) {
    return NextResponse.json({ error: 'Not authorized' }, { status: 403 });
  }

  await supabase.from('contacts').delete().eq('id', id);

  return NextResponse.json({ data: { deleted: true } });
}
