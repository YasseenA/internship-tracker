'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import {
  Plus, Trash2, Sparkles, Loader2, ChevronDown, ChevronUp, BookOpen,
} from 'lucide-react';
import { useToast } from '@/lib/stores/toast-store';
import type { Tables } from '@/types/supabase';

type InterviewRound = Tables<'interview_rounds'>;

interface InterviewsTabProps {
  applicationId: string;
  hasJobDescription: boolean;
}

const ROUND_TYPES = [
  { value: 'phone', label: 'Phone Screen' },
  { value: 'technical', label: 'Technical' },
  { value: 'behavioral', label: 'Behavioral' },
  { value: 'final', label: 'Final Round' },
];

const OUTCOMES = [
  { value: 'pending', label: 'Pending' },
  { value: 'passed', label: 'Passed' },
  { value: 'failed', label: 'Failed' },
];

const OUTCOME_VARIANT: Record<string, 'amber' | 'green' | 'red'> = {
  pending: 'amber',
  passed: 'green',
  failed: 'red',
};

interface GeneratedQuestion {
  question: string;
  type: 'behavioral' | 'technical' | 'situational';
  tip: string;
}

const STAR_QUESTIONS = [
  {
    question: 'Tell me about a time you had to work under a tight deadline.',
    framework: 'Situation: Set the scene. Task: What was your responsibility? Action: What did you do? Result: What was the outcome?',
  },
  {
    question: 'Describe a situation where you had a conflict with a teammate.',
    framework: 'Situation: Who was involved and what happened? Task: What needed to be resolved? Action: How did you handle it? Result: How did the relationship/project improve?',
  },
  {
    question: 'Give an example of a time you showed leadership.',
    framework: 'Situation: What was the context? Task: What leadership was needed? Action: How did you step up? Result: What did the team achieve?',
  },
  {
    question: 'Tell me about a project you are most proud of.',
    framework: 'Situation: What was the project? Task: What was your role? Action: What technical decisions did you make? Result: What impact did it have?',
  },
  {
    question: 'Describe a time you had to learn something quickly.',
    framework: 'Situation: What was new to you? Task: Why did you need to learn it? Action: How did you approach learning? Result: How fast did you ramp up and what did you deliver?',
  },
];

export function InterviewsTab({ applicationId, hasJobDescription }: InterviewsTabProps) {
  const toast = useToast();
  const [rounds, setRounds] = useState<InterviewRound[]>([]);
  const [loadingRounds, setLoadingRounds] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const [roundType, setRoundType] = useState('phone');
  const [scheduledAt, setScheduledAt] = useState('');
  const [outcome, setOutcome] = useState('pending');
  const [notes, setNotes] = useState('');

  const [editingId, setEditingId] = useState<string | null>(null);

  const [prepMode, setPrepMode] = useState(false);
  const [generatedQuestions, setGeneratedQuestions] = useState<GeneratedQuestion[]>([]);
  const [generating, setGenerating] = useState(false);
  const [expandedRound, setExpandedRound] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      setLoadingRounds(true);
      const res = await fetch(`/api/applications/interviews?applicationId=${applicationId}`);
      if (res.ok) {
        const { data } = await res.json();
        setRounds(data);
      }
      setLoadingRounds(false);
    }
    load();
  }, [applicationId]);

  function resetForm() {
    setRoundType('phone');
    setScheduledAt('');
    setOutcome('pending');
    setNotes('');
    setEditingId(null);
    setShowForm(false);
  }

  function startEdit(round: InterviewRound) {
    setEditingId(round.id);
    setRoundType(round.round_type || 'phone');
    setScheduledAt(round.scheduled_at ? round.scheduled_at.slice(0, 16) : '');
    setOutcome(round.outcome || 'pending');
    setNotes(round.notes || '');
    setShowForm(true);
  }

  async function handleSave() {
    setError('');
    setSaving(true);

    const payload = {
      round_type: roundType,
      scheduled_at: scheduledAt ? new Date(scheduledAt).toISOString() : null,
      outcome,
      notes: notes.trim() || null,
    };

    let res;
    if (editingId) {
      res = await fetch('/api/applications/interviews', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: editingId, ...payload }),
      });
    } else {
      res = await fetch('/api/applications/interviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ applicationId, ...payload }),
      });
    }

    if (!res.ok) {
      const body = await res.json();
      setError(body.error ?? 'Failed to save');
      setSaving(false);
      return;
    }

    const reloadRes = await fetch(`/api/applications/interviews?applicationId=${applicationId}`);
    if (reloadRes.ok) {
      const { data } = await reloadRes.json();
      setRounds(data);
    }

    toast.success(editingId ? 'Interview updated' : 'Interview added');
    resetForm();
    setSaving(false);
  }

  async function handleDelete(id: string) {
    const res = await fetch(`/api/applications/interviews?id=${id}`, { method: 'DELETE' });
    if (res.ok) {
      setRounds(rounds.filter((r) => r.id !== id));
      toast.success('Interview deleted');
    }
  }

  async function handleGenerateQuestions() {
    setGenerating(true);
    setError('');
    const res = await fetch('/api/applications/interview-questions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ applicationId }),
    });

    if (!res.ok) {
      const body = await res.json();
      setError(body.error ?? 'Failed to generate questions');
      setGenerating(false);
      return;
    }

    const { data } = await res.json();
    setGeneratedQuestions(data.questions ?? []);
    setGenerating(false);
  }

  if (loadingRounds) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-5 w-5 animate-spin text-gray-400" />
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div>
        <div className="flex items-center justify-between">
          <p className="text-sm font-medium text-gray-700">Interview Rounds</p>
          <Button
            size="sm"
            variant={showForm ? 'outline' : 'primary'}
            onClick={() => { if (showForm) resetForm(); else setShowForm(true); }}
          >
            <Plus className="mr-1.5 h-3.5 w-3.5" />
            {showForm ? 'Cancel' : 'Add Round'}
          </Button>
        </div>

        {error && <p className="mt-2 text-sm text-red-600">{error}</p>}

        {showForm && (
          <div className="mt-3 space-y-3 rounded-lg border border-gray-200 bg-gray-50 p-4">
            <div className="grid grid-cols-2 gap-3">
              <Select id="roundType" label="Type" value={roundType} onChange={(e) => setRoundType(e.target.value)}>
                {ROUND_TYPES.map((t) => (
                  <option key={t.value} value={t.value}>{t.label}</option>
                ))}
              </Select>
              <Select id="outcome" label="Outcome" value={outcome} onChange={(e) => setOutcome(e.target.value)}>
                {OUTCOMES.map((o) => (
                  <option key={o.value} value={o.value}>{o.label}</option>
                ))}
              </Select>
            </div>
            <Input
              id="scheduledAt"
              label="Date & time"
              type="datetime-local"
              value={scheduledAt}
              onChange={(e) => setScheduledAt(e.target.value)}
            />
            <Textarea
              id="roundNotes"
              label="Notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Interviewer name, topics discussed, how it went..."
              rows={3}
            />
            <Button size="sm" onClick={handleSave} loading={saving}>
              {editingId ? 'Update Round' : 'Save Round'}
            </Button>
          </div>
        )}

        {rounds.length === 0 && !showForm && (
          <div className="mt-3 rounded-lg border border-dashed border-gray-300 py-8 text-center">
            <p className="text-sm text-gray-500">No interview rounds logged yet</p>
            <p className="mt-1 text-xs text-gray-400">Click Add Round to track your interviews</p>
          </div>
        )}

        {rounds.length > 0 && (
          <div className="mt-3 space-y-2">
            {rounds.map((round) => (
              <div key={round.id} className="rounded-lg border border-gray-200 bg-white">
                <button
                  onClick={() => setExpandedRound(expandedRound === round.id ? null : round.id)}
                  className="flex w-full items-center justify-between px-4 py-3 text-left"
                >
                  <div className="flex items-center gap-2">
                    <Badge variant={OUTCOME_VARIANT[round.outcome ?? 'pending'] ?? 'amber'}>
                      {ROUND_TYPES.find((t) => t.value === round.round_type)?.label ?? round.round_type}
                    </Badge>
                    <Badge variant={OUTCOME_VARIANT[round.outcome ?? 'pending'] ?? 'amber'}>
                      {round.outcome ?? 'pending'}
                    </Badge>
                    {round.scheduled_at && (
                      <span className="text-xs text-gray-400">
                        {new Date(round.scheduled_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                      </span>
                    )}
                  </div>
                  {expandedRound === round.id
                    ? <ChevronUp className="h-4 w-4 text-gray-400" />
                    : <ChevronDown className="h-4 w-4 text-gray-400" />
                  }
                </button>
                {expandedRound === round.id && (
                  <div className="border-t border-gray-100 px-4 py-3">
                    {round.notes && (
                      <p className="text-sm text-gray-600">{round.notes}</p>
                    )}
                    {!round.notes && (
                      <p className="text-xs text-gray-400 italic">No notes</p>
                    )}
                    <div className="mt-3 flex gap-2">
                      <Button size="sm" variant="outline" onClick={() => startEdit(round)}>
                        Edit
                      </Button>
                      <Button size="sm" variant="outline" onClick={() => handleDelete(round.id)}>
                        <Trash2 className="mr-1 h-3 w-3" />
                        Delete
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="border-t border-gray-200" />

      <div>
        <button
          onClick={() => setPrepMode(!prepMode)}
          className="flex w-full items-center justify-between"
        >
          <div className="flex items-center gap-2">
            <BookOpen className="h-4 w-4 text-purple-500" />
            <p className="text-sm font-medium text-gray-700">Prep Mode</p>
          </div>
          {prepMode
            ? <ChevronUp className="h-4 w-4 text-gray-400" />
            : <ChevronDown className="h-4 w-4 text-gray-400" />
          }
        </button>

        {prepMode && (
          <div className="mt-3 space-y-3">
            <p className="text-xs font-medium uppercase tracking-wide text-gray-400">Common Behavioral Questions (STAR Format)</p>
            {STAR_QUESTIONS.map((q, i) => (
              <div key={i} className="rounded-lg border border-gray-200 bg-white p-3">
                <p className="text-sm font-medium text-gray-800">{q.question}</p>
                <div className="mt-2 rounded bg-purple-50 px-3 py-2">
                  <p className="text-xs leading-relaxed text-purple-700">{q.framework}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="border-t border-gray-200" />

      <div>
        <div className="flex items-center justify-between">
          <p className="text-sm font-medium text-gray-700">Role-Specific Questions</p>
          <Button
            size="sm"
            variant="outline"
            onClick={handleGenerateQuestions}
            loading={generating}
            disabled={!hasJobDescription}
          >
            <Sparkles className="mr-1.5 h-3.5 w-3.5" />
            Generate Questions
          </Button>
        </div>

        {!hasJobDescription && (
          <p className="mt-2 text-xs text-gray-400">Add a job description to generate role-specific questions</p>
        )}

        {generating && (
          <div className="mt-3 flex flex-col items-center gap-2 rounded-lg border border-gray-200 bg-gray-50 py-6">
            <Loader2 className="h-5 w-5 animate-spin text-purple-500" />
            <p className="text-sm text-gray-600">Generating interview questions...</p>
          </div>
        )}

        {!generating && generatedQuestions.length > 0 && (
          <div className="mt-3 space-y-2">
            {generatedQuestions.map((q, i) => (
              <div key={i} className="rounded-lg border border-gray-200 bg-white p-3">
                <div className="flex items-start gap-2">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-gray-100 text-xs font-medium text-gray-500">
                    {i + 1}
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-gray-800">{q.question}</p>
                    <Badge variant={q.type === 'behavioral' ? 'purple' : q.type === 'technical' ? 'blue' : 'amber'} className="mt-1">
                      {q.type}
                    </Badge>
                    <p className="mt-2 text-xs text-gray-500">{q.tip}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {!generating && generatedQuestions.length === 0 && hasJobDescription && (
          <p className="mt-2 text-xs text-gray-400">Click Generate to get questions tailored to this role</p>
        )}
      </div>
    </div>
  );
}
