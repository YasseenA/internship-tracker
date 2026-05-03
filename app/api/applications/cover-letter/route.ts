import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { getAnthropicClient } from '@/lib/anthropic/client';

export async function POST(request: Request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { applicationId } = await request.json();
  if (!applicationId) {
    return NextResponse.json({ error: 'applicationId is required' }, { status: 400 });
  }

  const { data: application } = await supabase
    .from('applications')
    .select('id, company_name, role_title, job_description, user_id')
    .eq('id', applicationId)
    .single();

  if (!application || application.user_id !== user.id) {
    return NextResponse.json({ error: 'Application not found' }, { status: 404 });
  }

  if (!application.job_description) {
    return NextResponse.json({ error: 'No job description' }, { status: 400 });
  }

  const { data: resume } = await supabase
    .from('resumes')
    .select('parsed_data')
    .eq('user_id', user.id)
    .eq('is_primary', true)
    .single();

  if (!resume?.parsed_data) {
    return NextResponse.json({ error: 'No parsed primary resume' }, { status: 400 });
  }

  const anthropic = getAnthropicClient();
  const message = await anthropic.messages.create({
    model: 'claude-sonnet-4-20250514',
    max_tokens: 2048,
    messages: [
      {
        role: 'user',
        content: `Write a cover letter for ${application.role_title} at ${application.company_name}.\nResume data: ${JSON.stringify(resume.parsed_data)}\nJob description: ${application.job_description}\nTone: professional but genuine. Max 3 paragraphs. Do not fabricate experience.`,
      },
    ],
  });

  const content = message.content
    .filter((block) => block.type === 'text')
    .map((block) => {
      if (block.type === 'text') return block.text;
      return '';
    })
    .join('');

  const { data: existing } = await supabase
    .from('cover_letters')
    .select('id')
    .eq('application_id', applicationId)
    .eq('user_id', user.id)
    .single();

  if (existing) {
    await supabase
      .from('cover_letters')
      .update({ content, is_ai_generated: true })
      .eq('id', existing.id);
  } else {
    await supabase
      .from('cover_letters')
      .insert({ user_id: user.id, application_id: applicationId, content, is_ai_generated: true });
  }

  return NextResponse.json({ data: { content } });
}

export async function PUT(request: Request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { applicationId, content } = await request.json();
  if (!applicationId || content === undefined) {
    return NextResponse.json({ error: 'applicationId and content are required' }, { status: 400 });
  }

  const { data: existing } = await supabase
    .from('cover_letters')
    .select('id')
    .eq('application_id', applicationId)
    .eq('user_id', user.id)
    .single();

  if (existing) {
    await supabase
      .from('cover_letters')
      .update({ content })
      .eq('id', existing.id);
  } else {
    await supabase
      .from('cover_letters')
      .insert({ user_id: user.id, application_id: applicationId, content, is_ai_generated: false });
  }

  return NextResponse.json({ data: { saved: true } });
}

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

  const { data: coverLetter } = await supabase
    .from('cover_letters')
    .select('id, content, is_ai_generated, created_at')
    .eq('application_id', applicationId)
    .eq('user_id', user.id)
    .single();

  return NextResponse.json({ data: coverLetter });
}
