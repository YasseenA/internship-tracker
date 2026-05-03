import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { getAnthropicClient } from '@/lib/anthropic/client';
const SYSTEM_PROMPT = `You are a resume parser. Extract structured data from the resume text.
Return ONLY valid JSON with this exact schema:
{
  "full_name": string,
  "email": string,
  "phone": string,
  "university": string,
  "graduation_year": number,
  "gpa": number | null,
  "major": string,
  "skills": string[],
  "languages": string[],
  "experience": [{ "company": string, "role": string, "start": string, "end": string, "bullets": string[] }],
  "projects": [{ "name": string, "description": string, "tech": string[] }],
  "education": [{ "institution": string, "degree": string, "year": number }],
  "certifications": string[]
}`;

async function extractText(buffer: Buffer, filePath: string): Promise<string> {
  if (filePath.toLowerCase().endsWith('.pdf')) {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const pdfParse = require('pdf-parse');
    const result = await pdfParse(buffer);
    return result.text;
  }
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const mammoth = require('mammoth');
  const result = await mammoth.extractRawText({ buffer });
  return result.value;
}

export async function POST(request: Request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { resumeId } = await request.json();
  if (!resumeId) {
    return NextResponse.json({ error: 'resumeId is required' }, { status: 400 });
  }

  const { data: resume } = await supabase
    .from('resumes')
    .select('id, file_url, user_id')
    .eq('id', resumeId)
    .single();

  if (!resume || resume.user_id !== user.id) {
    return NextResponse.json({ error: 'Resume not found' }, { status: 404 });
  }

  if (!resume.file_url) {
    return NextResponse.json({ error: 'No file attached' }, { status: 400 });
  }

  const { data: fileData, error: downloadError } = await supabase.storage
    .from('resumes')
    .download(resume.file_url);

  if (downloadError || !fileData) {
    return NextResponse.json({ error: 'Failed to download file' }, { status: 500 });
  }

  const buffer = Buffer.from(await fileData.arrayBuffer());
  const text = await extractText(buffer, resume.file_url);

  if (!text.trim()) {
    return NextResponse.json({ error: 'Could not extract text from file' }, { status: 422 });
  }

  const anthropic = getAnthropicClient();
  const message = await anthropic.messages.create({
    model: 'claude-sonnet-4-20250514',
    max_tokens: 4096,
    system: SYSTEM_PROMPT,
    messages: [{ role: 'user', content: text }],
  });

  const responseText = message.content
    .filter((block) => block.type === 'text')
    .map((block) => {
      if (block.type === 'text') return block.text;
      return '';
    })
    .join('');

  let parsed;
  try {
    parsed = JSON.parse(responseText);
  } catch {
    return NextResponse.json({ error: 'Failed to parse AI response' }, { status: 500 });
  }

  const { error: updateError } = await supabase
    .from('resumes')
    .update({ parsed_data: parsed })
    .eq('id', resumeId);

  if (updateError) {
    return NextResponse.json({ error: updateError.message }, { status: 500 });
  }

  return NextResponse.json({ data: parsed });
}
