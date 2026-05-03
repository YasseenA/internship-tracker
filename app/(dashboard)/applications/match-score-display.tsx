import { Loader2 } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

interface MatchScoreData {
  score: number;
  matching_keywords: string[];
  missing_keywords: string[];
  suggestions: string[];
}

interface MatchScoreDisplayProps {
  data: MatchScoreData | null;
  loading: boolean;
}

function scoreColor(score: number) {
  if (score >= 70) return { ring: 'text-green-500', bg: 'bg-green-50', label: 'text-green-700' };
  if (score >= 40) return { ring: 'text-amber-500', bg: 'bg-amber-50', label: 'text-amber-700' };
  return { ring: 'text-red-500', bg: 'bg-red-50', label: 'text-red-700' };
}

function ScoreRing({ score }: { score: number }) {
  const colors = scoreColor(score);
  const circumference = 2 * Math.PI * 40;
  const offset = circumference - (score / 100) * circumference;

  return (
    <div className="relative flex h-24 w-24 items-center justify-center">
      <svg className="h-24 w-24 -rotate-90" viewBox="0 0 96 96">
        <circle cx="48" cy="48" r="40" fill="none" stroke="currentColor" strokeWidth="6" className="text-gray-100" />
        <circle
          cx="48" cy="48" r="40" fill="none" stroke="currentColor" strokeWidth="6"
          strokeDasharray={circumference} strokeDashoffset={offset} strokeLinecap="round"
          className={`${colors.ring} transition-all duration-700`}
        />
      </svg>
      <div className="absolute flex flex-col items-center">
        <span className={`text-xl font-bold ${colors.label}`}>{score}</span>
        <span className="text-[10px] text-gray-400">/ 100</span>
      </div>
    </div>
  );
}

export function MatchScoreDisplay({ data, loading }: MatchScoreDisplayProps) {
  if (loading) {
    return (
      <div className="rounded-lg border border-gray-200 bg-gray-50 p-4">
        <div className="flex items-center gap-3">
          <Loader2 className="h-5 w-5 animate-spin text-blue-500" />
          <div>
            <p className="text-sm font-medium text-gray-700">Scoring match...</p>
            <p className="text-xs text-gray-400">Comparing your resume against this job</p>
          </div>
        </div>
      </div>
    );
  }

  if (!data) return null;

  return (
    <div className="rounded-lg border border-gray-200 bg-white p-4">
      <div className="flex items-start gap-4">
        <ScoreRing score={data.score} />
        <div className="flex-1 min-w-0 space-y-3">
          <p className="text-sm font-semibold text-gray-700">Resume Match Score</p>

          {data.matching_keywords.length > 0 && (
            <div>
              <p className="mb-1 text-xs font-medium text-gray-500">Matching</p>
              <div className="flex flex-wrap gap-1">
                {data.matching_keywords.map((kw) => (
                  <Badge key={kw} variant="green">{kw}</Badge>
                ))}
              </div>
            </div>
          )}

          {data.missing_keywords.length > 0 && (
            <div>
              <p className="mb-1 text-xs font-medium text-gray-500">Missing</p>
              <div className="flex flex-wrap gap-1">
                {data.missing_keywords.map((kw) => (
                  <Badge key={kw} variant="red">{kw}</Badge>
                ))}
              </div>
            </div>
          )}

          {data.suggestions.length > 0 && (
            <div>
              <p className="mb-1 text-xs font-medium text-gray-500">Suggestions</p>
              <ul className="space-y-1">
                {data.suggestions.slice(0, 3).map((s, i) => (
                  <li key={i} className="text-xs text-gray-600">
                    <span className="mr-1 text-gray-300">-</span>{s}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
