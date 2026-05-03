import type { Metadata } from 'next';
import { RecommendationFeed } from './recommendation-feed';

export const metadata: Metadata = { title: 'Recommendations' };

export default function RecommendationsPage() {
  return (
    <div>
      <div className="mb-6">
        <h1 className="text-xl font-semibold text-gray-900">For You</h1>
        <p className="mt-1 text-sm text-gray-500">Internship recommendations matched to your resume</p>
      </div>
      <RecommendationFeed />
    </div>
  );
}
