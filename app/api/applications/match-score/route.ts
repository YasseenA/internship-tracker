import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { getAnthropicClient } from '@/lib/anthropic/client';

const SYSTEM_PROMPT = `You score how well a candidate's resume matches a job description.
Given the resume data and job description, return ONLY valid JSON with this exact schema:
{
  "score": number (0-100),
  "matching_keywords": string[],
  "missing_keywords": string[],
  "strengths": string[],
  "suggestions": string[]
}
Keep suggestions to exactly 3 items. Be specific and actionable.`;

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
    .select('id, job_description, user_id, match_score')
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
    system: SYSTEM_PROMPT,
    messages: [
      {
        role: 'user',
        content: `Resume data:\n${JSON.stringify(resume.parsed_data)}\n\nJob description:\n${application.job_description}`,
      },
    ],
  });

  const responseText = message.content
    .filter((block) => block.type === 'text')
    .map((block) => {
      if (block.type === 'text') return block.text;
      return '';
    })
    .join('');

  let result;
  try {
    result = JSON.parse(responseText);
  } catch {
    return NextResponse.json({ error: 'Failed to parse AI response' }, { status: 500 });
  }

  const score = Math.max(0, Math.min(100, Math.round(result.score)));

  await supabase
    .from('applications')
    .update({ match_score: score })
    .eq('id', applicationId);

  return NextResponse.json({ data: { ...result, score } });
}
