import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function GET() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single();

  return NextResponse.json({
    data: {
      profile,
      email: user.email,
    },
  });
}

export async function PUT(request: Request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { full_name, university, graduation_year, gpa, major, preferences } = await request.json();

  const { error } = await supabase
    .from('profiles')
    .update({
      full_name: full_name ?? undefined,
      university: university ?? undefined,
      graduation_year: graduation_year ?? undefined,
      gpa: gpa ?? undefined,
      major: major ?? undefined,
      preferences: preferences ?? undefined,
    })
    .eq('id', user.id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ data: { updated: true } });
}
