'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Bookmark, ExternalLink, X, MapPin, Calendar, ChevronLeft, ChevronRight, Check } from 'lucide-react';
import { MOCK_RECOMMENDATIONS, type MockRecommendation } from './mock-data';

const DISMISSED_KEY = 'dismissed-recommendations';
const SAVED_KEY = 'saved-recommendations';

function getDismissedIds(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    return JSON.parse(localStorage.getItem(DISMISSED_KEY) || '[]');
  } catch {
    return [];
  }
}

function getSavedIds(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    return JSON.parse(localStorage.getItem(SAVED_KEY) || '[]');
  } catch {
    return [];
  }
}

function scoreVariant(score: number): 'green' | 'amber' | 'red' {
  if (score >= 70) return 'green';
  if (score >= 40) return 'amber';
  return 'red';
}

function tierLabel(tier: MockRecommendation['tier']): { text: string; variant: 'blue' | 'purple' | 'green' } {
  if (tier === 'reach') return { text: 'Reach', variant: 'purple' };
  if (tier === 'safety') return { text: 'Safety', variant: 'green' };
  return { text: 'Match', variant: 'blue' };
}

function remoteLabel(type: MockRecommendation['remote_type']): string {
  if (type === 'remote') return 'Remote';
  if (type === 'hybrid') return 'Hybrid';
  return 'On-site';
}

export function RecommendationFeed() {
  const router = useRouter();
  const [dismissedIds, setDismissedIds] = useState<string[]>([]);
  const [savedIds, setSavedIds] = useState<string[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [saving, setSaving] = useState(false);
  const [animatingOut, setAnimatingOut] = useState<'left' | 'right' | null>(null);

  useEffect(() => {
    setDismissedIds(getDismissedIds());
    setSavedIds(getSavedIds());
  }, []);

  const visible = MOCK_RECOMMENDATIONS.filter(
    (r) => !dismissedIds.includes(r.id) && !savedIds.includes(r.id)
  );

  const current = visible[currentIndex] ?? null;

  const dismiss = useCallback((id: string) => {
    setAnimatingOut('left');
    setTimeout(() => {
      const next = [...dismissedIds, id];
      setDismissedIds(next);
      localStorage.setItem(DISMISSED_KEY, JSON.stringify(next));
      if (currentIndex >= visible.length - 1) {
        setCurrentIndex(Math.max(0, visible.length - 2));
      }
      setAnimatingOut(null);
    }, 200);
  }, [dismissedIds, currentIndex, visible.length]);

  const save = useCallback(async (rec: MockRecommendation) => {
    setSaving(true);
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      setSaving(false);
      return;
    }

    const { error } = await supabase.from('applications').insert({
      user_id: user.id,
      company_name: rec.company_name,
      role_title: rec.role_title,
      location: rec.location,
      remote_type: rec.remote_type as 'remote' | 'hybrid' | 'onsite',
      status: 'bookmarked' as const,
      source_url: rec.source_url,
      job_description: rec.job_description,
      match_score: rec.match_score,
    });

    if (!error) {
      setAnimatingOut('right');
      setTimeout(() => {
        const next = [...savedIds, rec.id];
        setSavedIds(next);
        localStorage.setItem(SAVED_KEY, JSON.stringify(next));
        if (currentIndex >= visible.length - 1) {
          setCurrentIndex(Math.max(0, visible.length - 2));
        }
        setAnimatingOut(null);
        router.refresh();
      }, 200);
    }

    setSaving(false);
  }, [savedIds, currentIndex, visible.length, router]);

  function goNext() {
    if (currentIndex < visible.length - 1) setCurrentIndex(currentIndex + 1);
  }

  function goPrev() {
    if (currentIndex > 0) setCurrentIndex(currentIndex - 1);
  }

  if (visible.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-gray-300 py-20">
        <Check className="mb-3 h-10 w-10 text-green-500" />
        <p className="text-lg font-medium text-gray-700">All caught up</p>
        <p className="mt-1 text-sm text-gray-400">You have reviewed all recommendations. Check back later for new ones.</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center">
      <div className="mb-4 flex items-center gap-3 text-sm text-gray-500">
        <button
          onClick={goPrev}
          disabled={currentIndex === 0}
          className="rounded-full p-1 hover:bg-gray-100 disabled:opacity-30"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>
        <span>{currentIndex + 1} of {visible.length}</span>
        <button
          onClick={goNext}
          disabled={currentIndex >= visible.length - 1}
          className="rounded-full p-1 hover:bg-gray-100 disabled:opacity-30"
        >
          <ChevronRight className="h-5 w-5" />
        </button>
      </div>

      {current && (
        <div
          className={`w-full max-w-xl transition-all duration-200 ${
            animatingOut === 'left'
              ? '-translate-x-full opacity-0'
              : animatingOut === 'right'
              ? 'translate-x-full opacity-0'
              : 'translate-x-0 opacity-100'
          }`}
        >
          <div className="rounded-xl border border-gray-200 bg-white shadow-sm">
            <div className="px-6 pt-6 pb-4">
              <div className="flex items-start justify-between">
                <div className="min-w-0 flex-1">
                  <h3 className="text-lg font-semibold text-gray-900">{current.company_name}</h3>
                  <p className="mt-0.5 text-sm text-gray-600">{current.role_title}</p>
                </div>
                <div className="ml-3 flex flex-col items-end gap-1.5">
                  <Badge variant={scoreVariant(current.match_score)}>
                    {current.match_score}% match
                  </Badge>
                  <Badge variant={tierLabel(current.tier).variant}>
                    {tierLabel(current.tier).text}
                  </Badge>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-sm text-gray-500">
                <span className="flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5" />
                  {current.location}
                </span>
                <span className="flex items-center gap-1">
                  <Calendar className="h-3.5 w-3.5" />
                  Deadline: {new Date(current.deadline + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                </span>
                <Badge variant="gray">{remoteLabel(current.remote_type)}</Badge>
              </div>

              <p className="mt-4 text-sm leading-relaxed text-gray-600">
                {current.job_description}
              </p>

              <p className="mt-3 text-xs text-gray-400">
                Posted {current.posted_days_ago === 1 ? '1 day ago' : `${current.posted_days_ago} days ago`}
              </p>
            </div>

            <div className="flex items-center gap-2 border-t border-gray-100 px-6 py-4">
              <Button
                onClick={() => dismiss(current.id)}
                variant="outline"
                size="sm"
                className="flex-1"
              >
                <X className="mr-1.5 h-3.5 w-3.5" />
                Dismiss
              </Button>
              <Button
                onClick={() => window.open(current.source_url, '_blank', 'noopener')}
                variant="outline"
                size="sm"
                className="flex-1"
              >
                <ExternalLink className="mr-1.5 h-3.5 w-3.5" />
                Apply
              </Button>
              <Button
                onClick={() => save(current)}
                size="sm"
                className="flex-1"
                loading={saving}
              >
                <Bookmark className="mr-1.5 h-3.5 w-3.5" />
                Save
              </Button>
            </div>
          </div>
        </div>
      )}

      <div className="mt-6 flex gap-1.5">
        {visible.map((_, i) => (
          <button
            key={i}
            onClick={() => setCurrentIndex(i)}
            className={`h-1.5 rounded-full transition-all ${
              i === currentIndex ? 'w-6 bg-[#185FA5]' : 'w-1.5 bg-gray-200 hover:bg-gray-300'
            }`}
          />
        ))}
      </div>
    </div>
  );
}
