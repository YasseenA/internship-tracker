'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { MatchScoreDisplay } from './match-score-display';
import { X } from 'lucide-react';
import { CoverLetterTab } from './cover-letter-tab';
import { InterviewsTab } from './interviews-tab';
import { ContactsTab } from './contacts-tab';
import { useToast } from '@/lib/stores/toast-store';
import type { Tables } from '@/types/supabase';

type Application = Tables<'applications'>;

interface MatchScoreData {
  score: number;
  matching_keywords: string[];
  missing_keywords: string[];
  suggestions: string[];
}

const STATUSES = [
  { value: 'bookmarked', label: 'Bookmarked' },
  { value: 'applied', label: 'Applied' },
  { value: 'online_assessment', label: 'Online Assessment' },
  { value: 'phone_screen', label: 'Phone Screen' },
  { value: 'interview', label: 'Interview' },
  { value: 'offer', label: 'Offer' },
  { value: 'rejected', label: 'Rejected' },
  { value: 'withdrawn', label: 'Withdrawn' },
] as const;

const REMOTE_TYPES = [
  { value: '', label: 'Not specified' },
  { value: 'remote', label: 'Remote' },
  { value: 'hybrid', label: 'Hybrid' },
  { value: 'onsite', label: 'On-site' },
] as const;

interface PanelProps {
  application: Application | null;
  open: boolean;
  onClose: () => void;
}

export function ApplicationPanel({ application, open, onClose }: PanelProps) {
  const router = useRouter();
  const toast = useToast();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [tab, setTab] = useState<'details' | 'cover-letter' | 'interviews' | 'contacts'>('details');

  const [companyName, setCompanyName] = useState('');
  const [roleTitle, setRoleTitle] = useState('');
  const [location, setLocation] = useState('');
  const [remoteType, setRemoteType] = useState('');
  const [status, setStatus] = useState('bookmarked');
  const [dateApplied, setDateApplied] = useState('');
  const [deadline, setDeadline] = useState('');
  const [sourceUrl, setSourceUrl] = useState('');
  const [jobDescription, setJobDescription] = useState('');
  const [notes, setNotes] = useState('');

  const [matchLoading, setMatchLoading] = useState(false);
  const [matchData, setMatchData] = useState<MatchScoreData | null>(null);

  const isEdit = application !== null;

  useEffect(() => {
    if (application) {
      setCompanyName(application.company_name);
      setRoleTitle(application.role_title);
      setLocation(application.location ?? '');
      setRemoteType(application.remote_type ?? '');
      setStatus(application.status);
      setDateApplied(application.date_applied ?? '');
      setDeadline(application.deadline ?? '');
      setSourceUrl(application.source_url ?? '');
      setJobDescription(application.job_description ?? '');
      setNotes(application.notes ?? '');
    } else {
      setCompanyName('');
      setRoleTitle('');
      setLocation('');
      setRemoteType('');
      setStatus('bookmarked');
      setDateApplied('');
      setDeadline('');
      setSourceUrl('');
      setJobDescription('');
      setNotes('');
    }
    setError('');
    setMatchData(null);
    setMatchLoading(false);
    setTab('details');
  }, [application, open]);

  useEffect(() => {
    if (!open || !application || !application.job_description) return;
    if (application.match_score !== null) {
      setMatchData({ score: application.match_score, matching_keywords: [], missing_keywords: [], suggestions: [] });
      return;
    }

    let cancelled = false;
    async function fetchScore() {
      setMatchLoading(true);
      const res = await fetch('/api/applications/match-score', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ applicationId: application!.id }),
      });

      if (cancelled) return;

      if (res.ok) {
        const { data } = await res.json();
        setMatchData(data);
        router.refresh();
      }
      setMatchLoading(false);
    }

    fetchScore();
    return () => { cancelled = true; };
  }, [open, application, router]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);

    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      setError('Not authenticated');
      setLoading(false);
      return;
    }

    const payload = {
      company_name: companyName.trim(),
      role_title: roleTitle.trim(),
      location: location.trim() || null,
      remote_type: (remoteType || null) as Application['remote_type'],
      status: status as Application['status'],
      date_applied: dateApplied || null,
      deadline: deadline || null,
      source_url: sourceUrl.trim() || null,
      job_description: jobDescription.trim() || null,
      notes: notes.trim() || null,
    };

    if (isEdit) {
      const jdChanged = jobDescription.trim() !== (application.job_description ?? '');
      const updatePayload = jdChanged ? { ...payload, match_score: null } : payload;

      const { error: updateError } = await supabase
        .from('applications')
        .update(updatePayload)
        .eq('id', application.id);

      if (updateError) {
        setError(updateError.message);
        setLoading(false);
        return;
      }
    } else {
      const { error: insertError } = await supabase
        .from('applications')
        .insert({ ...payload, user_id: user.id });

      if (insertError) {
        setError(insertError.message);
        setLoading(false);
        return;
      }
    }

    setLoading(false);
    toast.success(isEdit ? 'Application updated' : 'Application created');
    onClose();
    router.refresh();
  }

  const handleEscape = useCallback((e: KeyboardEvent) => {
    if (e.key === 'Escape') onClose();
  }, [onClose]);

  useEffect(() => {
    if (!open) return;
    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [open, handleEscape]);

  if (!open) return null;

  return (
    <>
      <div className="fixed inset-0 z-40 bg-black/20" onClick={onClose} />
      <div role="dialog" aria-modal="true" aria-label={isEdit ? 'Edit Application' : 'New Application'} className="fixed inset-y-0 right-0 z-50 flex w-full max-w-lg flex-col bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4">
          <h2 className="text-lg font-semibold text-gray-900">
            {isEdit ? 'Edit Application' : 'New Application'}
          </h2>
          <button
            onClick={onClose}
            aria-label="Close panel"
            className="rounded p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {isEdit && (
          <div className="flex border-b border-gray-200 px-6">
            <button
              onClick={() => setTab('details')}
              className={`px-4 py-2.5 text-sm font-medium ${tab === 'details' ? 'border-b-2 border-blue-600 text-blue-600' : 'text-gray-500 hover:text-gray-700'}`}
            >
              Details
            </button>
            <button
              onClick={() => setTab('cover-letter')}
              className={`px-4 py-2.5 text-sm font-medium ${tab === 'cover-letter' ? 'border-b-2 border-blue-600 text-blue-600' : 'text-gray-500 hover:text-gray-700'}`}
            >
              Cover Letter
            </button>
            <button
              onClick={() => setTab('interviews')}
              className={`px-4 py-2.5 text-sm font-medium ${tab === 'interviews' ? 'border-b-2 border-blue-600 text-blue-600' : 'text-gray-500 hover:text-gray-700'}`}
            >
              Interviews
            </button>
            <button
              onClick={() => setTab('contacts')}
              className={`px-4 py-2.5 text-sm font-medium ${tab === 'contacts' ? 'border-b-2 border-blue-600 text-blue-600' : 'text-gray-500 hover:text-gray-700'}`}
            >
              Contacts
            </button>
          </div>
        )}

        {isEdit && tab === 'cover-letter' ? (
          <div className="flex-1 overflow-y-auto px-6 py-4">
            <CoverLetterTab applicationId={application!.id} companyName={application!.company_name} />
          </div>
        ) : isEdit && tab === 'interviews' ? (
          <div className="flex-1 overflow-y-auto px-6 py-4">
            <InterviewsTab applicationId={application!.id} hasJobDescription={!!application!.job_description} />
          </div>
        ) : isEdit && tab === 'contacts' ? (
          <div className="flex-1 overflow-y-auto px-6 py-4">
            <ContactsTab applicationId={application!.id} />
          </div>
        ) : (
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto px-6 py-4">
          <div className="space-y-4">
            {isEdit && (matchLoading || matchData) && (
              <MatchScoreDisplay data={matchData} loading={matchLoading} />
            )}

            <Input
              id="company"
              label="Company name"
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              placeholder="Google"
              required
            />
            <Input
              id="role"
              label="Role title"
              value={roleTitle}
              onChange={(e) => setRoleTitle(e.target.value)}
              placeholder="Software Engineering Intern"
              required
            />

            <div className="grid grid-cols-2 gap-3">
              <Select
                id="status"
                label="Status"
                value={status}
                onChange={(e) => setStatus(e.target.value)}
              >
                {STATUSES.map((s) => (
                  <option key={s.value} value={s.value}>
                    {s.label}
                  </option>
                ))}
              </Select>
              <Select
                id="remote"
                label="Work type"
                value={remoteType}
                onChange={(e) => setRemoteType(e.target.value)}
              >
                {REMOTE_TYPES.map((r) => (
                  <option key={r.value} value={r.value}>
                    {r.label}
                  </option>
                ))}
              </Select>
            </div>

            <Input
              id="location"
              label="Location"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="San Francisco, CA"
            />

            <div className="grid grid-cols-2 gap-3">
              <Input
                id="dateApplied"
                label="Date applied"
                type="date"
                value={dateApplied}
                onChange={(e) => setDateApplied(e.target.value)}
              />
              <Input
                id="deadline"
                label="Deadline"
                type="date"
                value={deadline}
                onChange={(e) => setDeadline(e.target.value)}
              />
            </div>

            <Input
              id="sourceUrl"
              label="Job posting URL"
              type="url"
              value={sourceUrl}
              onChange={(e) => setSourceUrl(e.target.value)}
              placeholder="https://..."
            />

            <Textarea
              id="jobDescription"
              label="Job description"
              value={jobDescription}
              onChange={(e) => setJobDescription(e.target.value)}
              placeholder="Paste the job description here..."
              rows={4}
            />

            <Textarea
              id="notes"
              label="Notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Any personal notes..."
              rows={3}
            />

            {error && <p className="text-sm text-red-600">{error}</p>}
          </div>
        </form>

        )}

        {!(isEdit && (tab === 'cover-letter' || tab === 'interviews' || tab === 'contacts')) && (
        <div className="flex items-center gap-3 border-t border-gray-200 px-6 py-4">
          <Button type="button" variant="outline" onClick={onClose} className="flex-1">
            Cancel
          </Button>
          <Button
            type="submit"
            loading={loading}
            className="flex-1"
            onClick={handleSubmit}
          >
            {isEdit ? 'Save changes' : 'Add application'}
          </Button>
        </div>
        )}
      </div>
    </>
  );
}
