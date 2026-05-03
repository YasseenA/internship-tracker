'use client';

import { useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { Button } from '@/components/ui/button';
import { ParsedResumeView } from './parsed-resume-view';
import { Upload, FileText, Trash2, Star, StarOff, Loader2, ChevronDown, ChevronUp, Sparkles } from 'lucide-react';
import type { Tables } from '@/types/supabase';

type Resume = Tables<'resumes'>;

const ACCEPTED_TYPES = [
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
];

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

function fileNameFromUrl(url: string | null): string {
  if (!url) return 'Unknown file';
  const parts = url.split('/');
  const full = parts[parts.length - 1];
  const dashIdx = full.indexOf('-');
  return dashIdx !== -1 ? full.slice(dashIdx + 1) : full;
}

interface ResumeManagerProps {
  resumes: Resume[];
  userId: string;
}

export function ResumeManager({ resumes, userId }: ResumeManagerProps) {
  const router = useRouter();
  const [uploading, setUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [error, setError] = useState('');
  const [parsing, setParsing] = useState<string | null>(null);
  const [expanded, setExpanded] = useState<string | null>(null);

  async function triggerParse(resumeId: string) {
    setParsing(resumeId);
    const res = await fetch('/api/resume/parse', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ resumeId }),
    });

    if (!res.ok) {
      const body = await res.json();
      setError(body.error ?? 'Failed to parse resume');
    }

    setParsing(null);
    setExpanded(resumeId);
    router.refresh();
  }

  const handleFile = useCallback(async (file: File) => {
    if (!ACCEPTED_TYPES.includes(file.type)) {
      setError('Only PDF and DOCX files are accepted.');
      return;
    }

    setError('');
    setUploading(true);

    const supabase = createClient();
    const path = `${userId}/${Date.now()}-${file.name}`;

    const { error: uploadError } = await supabase.storage
      .from('resumes')
      .upload(path, file, { contentType: file.type });

    if (uploadError) {
      setError(uploadError.message);
      setUploading(false);
      return;
    }

    const isFirst = resumes.length === 0;

    const { data: inserted, error: insertError } = await supabase
      .from('resumes')
      .insert({
        user_id: userId,
        file_url: path,
        is_primary: isFirst,
      })
      .select('id')
      .single();

    if (insertError || !inserted) {
      setError(insertError?.message ?? 'Failed to save resume');
      setUploading(false);
      return;
    }

    setUploading(false);
    router.refresh();
    triggerParse(inserted.id);
  }, [userId, resumes.length, router]);

  function handleDrop(e: React.DragEvent) {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  }

  function handleInputChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
    e.target.value = '';
  }

  async function handleSetPrimary(id: string) {
    const supabase = createClient();
    await supabase
      .from('resumes')
      .update({ is_primary: false })
      .eq('user_id', userId);
    await supabase
      .from('resumes')
      .update({ is_primary: true })
      .eq('id', id);
    router.refresh();
  }

  async function handleDelete(resume: Resume) {
    if (!confirm('Delete this resume?')) return;
    const supabase = createClient();

    if (resume.file_url) {
      await supabase.storage.from('resumes').remove([resume.file_url]);
    }
    await supabase.from('resumes').delete().eq('id', resume.id);
    router.refresh();
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Resumes</h1>
        <p className="mt-1 text-sm text-gray-500">
          Upload and manage your resumes. Set one as primary for AI matching.
        </p>
      </div>

      <label
        onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
        onDrop={handleDrop}
        className={`flex cursor-pointer flex-col items-center gap-3 rounded-xl border-2 border-dashed px-6 py-12 text-center transition-colors ${
          dragOver
            ? 'border-blue-400 bg-blue-50'
            : 'border-gray-300 bg-white hover:border-gray-400 hover:bg-gray-50'
        }`}
      >
        <div className={`rounded-full p-3 ${dragOver ? 'bg-blue-100' : 'bg-gray-100'}`}>
          <Upload className={`h-6 w-6 ${dragOver ? 'text-blue-600' : 'text-gray-500'}`} />
        </div>
        <div>
          <p className="text-sm font-medium text-gray-700">
            {uploading ? 'Uploading...' : 'Drop your resume here or click to browse'}
          </p>
          <p className="mt-1 text-xs text-gray-500">PDF or DOCX, max 10MB</p>
        </div>
        <input
          type="file"
          accept=".pdf,.docx"
          onChange={handleInputChange}
          className="hidden"
          disabled={uploading}
        />
      </label>

      {error && <p className="text-sm text-red-600">{error}</p>}

      {resumes.length === 0 && (
        <div className="rounded-xl border border-dashed border-gray-300 py-12 text-center">
          <FileText className="mx-auto h-10 w-10 text-gray-300" />
          <p className="mt-3 text-sm font-medium text-gray-700">No resumes uploaded yet</p>
          <p className="mt-1 text-xs text-gray-400">Upload your resume above to unlock AI matching and cover letter generation</p>
        </div>
      )}

      {resumes.length > 0 && (
        <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
          <div className="border-b border-gray-200 bg-gray-50 px-4 py-3">
            <p className="text-sm font-medium text-gray-600">
              {resumes.length} resume{resumes.length !== 1 ? 's' : ''} uploaded
            </p>
          </div>
          <ul className="divide-y divide-gray-100">
            {resumes.map((resume) => {
              const isParsing = parsing === resume.id;
              const hasParsed = resume.parsed_data !== null;
              const isExpanded = expanded === resume.id;

              return (
                <li key={resume.id}>
                  <div className="flex items-center gap-4 px-4 py-3">
                    <div className="rounded-lg bg-gray-100 p-2">
                      <FileText className="h-5 w-5 text-gray-500" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="truncate text-sm font-medium text-gray-900">
                        {fileNameFromUrl(resume.file_url)}
                      </p>
                      <p className="text-xs text-gray-500">
                        Uploaded {formatDate(resume.created_at)}
                        {hasParsed && <span className="ml-2 text-green-600">Parsed</span>}
                      </p>
                    </div>

                    {isParsing && (
                      <span className="flex items-center gap-1.5 rounded-full bg-purple-50 px-2.5 py-0.5 text-xs font-medium text-purple-700">
                        <Loader2 className="h-3 w-3 animate-spin" />
                        Parsing...
                      </span>
                    )}

                    {resume.is_primary && !isParsing && (
                      <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-medium text-blue-700">
                        Primary
                      </span>
                    )}

                    <div className="flex items-center gap-1">
                      {hasParsed && (
                        <button
                          onClick={() => setExpanded(isExpanded ? null : resume.id)}
                          className="rounded p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
                          title={isExpanded ? 'Collapse' : 'View parsed data'}
                        >
                          {isExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                        </button>
                      )}
                      {!hasParsed && !isParsing && (
                        <button
                          onClick={() => triggerParse(resume.id)}
                          className="rounded p-1.5 text-gray-400 hover:bg-purple-50 hover:text-purple-600"
                          title="Parse with AI"
                        >
                          <Sparkles className="h-4 w-4" />
                        </button>
                      )}
                      <button
                        onClick={() => handleSetPrimary(resume.id)}
                        title={resume.is_primary ? 'Primary resume' : 'Set as primary'}
                        className="rounded p-1.5 text-gray-400 hover:bg-gray-100 hover:text-amber-500"
                      >
                        {resume.is_primary ? (
                          <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                        ) : (
                          <StarOff className="h-4 w-4" />
                        )}
                      </button>
                      <button
                        onClick={() => handleDelete(resume)}
                        className="rounded p-1.5 text-gray-400 hover:bg-red-50 hover:text-red-600"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  {isParsing && (
                    <div className="border-t border-gray-100 px-4 py-6">
                      <div className="flex flex-col items-center gap-2 text-center">
                        <Loader2 className="h-6 w-6 animate-spin text-purple-500" />
                        <p className="text-sm font-medium text-gray-700">Parsing your resume with AI...</p>
                        <p className="text-xs text-gray-400">Extracting skills, experience, and education</p>
                      </div>
                    </div>
                  )}

                  {isExpanded && hasParsed && !isParsing && (
                    <div className="border-t border-gray-100 px-6 py-4">
                      <ParsedResumeView data={resume.parsed_data as Record<string, unknown>} />
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}
