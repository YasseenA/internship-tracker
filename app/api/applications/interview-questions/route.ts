import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { getAnthropicClient } from '@/lib/anthropic/client';

const SYSTEM_PROMPT = `You generate likely interview questions for a specific job role.
Given the role title, company, and job description, return ONLY valid JSON with this schema:
{
  "questions": [
    {
      "question": string,
      "type": "behavioral" | "technical" | "situational",
      "tip": string
    }
  ]
}
Generate exactly 5 questions. Mix behavioral and technical based on the role.
For behavioral questions, include a tip referencing the STAR method.
For technical questions, include a tip about what concept to review.
Be specific to the role and company, not generic.`;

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
    return NextResponse.json({ error: 'No job description available' }, { status: 400 });
  }

  const anthropic = getAnthropicClient();
  const message = await anthropic.messages.create({
    model: 'claude-sonnet-4-20250514',
    max_tokens: 2048,
    system: SYSTEM_PROMPT,
    messages: [
      {
        role: 'user',
        content: `Role: ${application.role_title}\nCompany: ${application.company_name}\nJob description:\n${application.job_description}`,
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

  return NextResponse.json({ data: result });
}
