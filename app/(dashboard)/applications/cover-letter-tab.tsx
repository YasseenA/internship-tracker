'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Sparkles, Copy, Download, Save, Loader2, Check } from 'lucide-react';
import { Document, Packer, Paragraph, TextRun } from 'docx';
import { saveAs } from 'file-saver';

interface CoverLetterTabProps {
  applicationId: string;
  companyName: string;
}

export function CoverLetterTab({ applicationId, companyName }: CoverLetterTabProps) {
  const [content, setContent] = useState('');
  const [loadingExisting, setLoadingExisting] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [saving, setSaving] = useState(false);
  const [copied, setCopied] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    async function load() {
      setLoadingExisting(true);
      const res = await fetch(`/api/applications/cover-letter?applicationId=${applicationId}`);
      if (res.ok) {
        const { data } = await res.json();
        if (data?.content) {
          setContent(data.content);
        }
      }
      setLoadingExisting(false);
    }
    load();
  }, [applicationId]);

  async function handleGenerate() {
    if (content && !confirm('This will replace your current cover letter. Continue?')) return;
    setError('');
    setGenerating(true);
    const res = await fetch('/api/applications/cover-letter', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ applicationId }),
    });

    if (!res.ok) {
      const body = await res.json();
      setError(body.error ?? 'Failed to generate');
      setGenerating(false);
      return;
    }

    const { data } = await res.json();
    setContent(data.content);
    setDirty(false);
    setGenerating(false);
  }

  async function handleSave() {
    setSaving(true);
    const res = await fetch('/api/applications/cover-letter', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ applicationId, content }),
    });

    if (!res.ok) {
      const body = await res.json();
      setError(body.error ?? 'Failed to save');
    } else {
      setDirty(false);
    }
    setSaving(false);
  }

  async function handleCopy() {
    await navigator.clipboard.writeText(content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  async function handleDownloadDocx() {
    const paragraphs = content.split('\n\n').filter(Boolean).map(
      (text) =>
        new Paragraph({
          children: [new TextRun({ text, size: 24, font: 'Calibri' })],
          spacing: { after: 200 },
        })
    );

    const doc = new Document({
      sections: [{ children: paragraphs }],
    });

    const blob = await Packer.toBlob(doc);
    saveAs(blob, `Cover Letter - ${companyName}.docx`);
  }

  if (loadingExisting) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-5 w-5 animate-spin text-gray-400" />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-gray-700">Cover Letter</p>
        <Button onClick={handleGenerate} size="sm" loading={generating} variant={content ? 'outline' : 'primary'}>
          <Sparkles className="mr-1.5 h-3.5 w-3.5" />
          {content ? 'Regenerate' : 'Generate with AI'}
        </Button>
      </div>

      {error && <p className="text-sm text-red-600">{error}</p>}

      {generating && (
        <div className="flex flex-col items-center gap-2 rounded-lg border border-gray-200 bg-gray-50 py-8">
          <Loader2 className="h-6 w-6 animate-spin text-purple-500" />
          <p className="text-sm font-medium text-gray-700">Writing your cover letter...</p>
          <p className="text-xs text-gray-400">Tailoring to {companyName}</p>
        </div>
      )}

      {!generating && content && (
        <>
          <textarea
            value={content}
            onChange={(e) => { setContent(e.target.value); setDirty(true); }}
            className="min-h-[300px] w-full rounded-lg border border-gray-300 bg-white px-4 py-3 text-sm leading-relaxed text-gray-800 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-1"
          />

          <div className="flex items-center gap-2">
            <Button onClick={handleSave} size="sm" variant="outline" loading={saving} disabled={!dirty}>
              <Save className="mr-1.5 h-3.5 w-3.5" />
              Save
            </Button>
            <Button onClick={handleCopy} size="sm" variant="outline">
              {copied ? <Check className="mr-1.5 h-3.5 w-3.5" /> : <Copy className="mr-1.5 h-3.5 w-3.5" />}
              {copied ? 'Copied' : 'Copy'}
            </Button>
            <Button onClick={handleDownloadDocx} size="sm" variant="outline">
              <Download className="mr-1.5 h-3.5 w-3.5" />
              DOCX
            </Button>
          </div>
        </>
      )}

      {!generating && !content && (
        <div className="rounded-lg border border-dashed border-gray-300 py-12 text-center">
          <p className="text-sm text-gray-500">No cover letter yet</p>
          <p className="mt-1 text-xs text-gray-400">
            Click Generate to create one using your resume and the job description
          </p>
        </div>
      )}
    </div>
  );
}
