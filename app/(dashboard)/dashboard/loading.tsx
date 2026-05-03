import { StatCardsSkeleton } from './stat-cards';
import { Card } from '@/components/ui/card';

export default function DashboardLoading() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="space-y-2">
          <div className="h-7 w-40 animate-pulse rounded bg-gray-200" />
          <div className="h-4 w-64 animate-pulse rounded bg-gray-100" />
        </div>
        <div className="h-8 w-36 animate-pulse rounded-lg bg-gray-200" />
      </div>

      <StatCardsSkeleton />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card className="p-5">
          <div className="mb-3 h-4 w-36 animate-pulse rounded bg-gray-100" />
          <div className="space-y-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="flex items-center justify-between py-3">
                <div className="space-y-1.5">
                  <div className="h-3.5 w-32 animate-pulse rounded bg-gray-100" />
                  <div className="h-3 w-20 animate-pulse rounded bg-gray-100" />
                </div>
                <div className="h-5 w-14 animate-pulse rounded-full bg-gray-100" />
              </div>
            ))}
          </div>
        </Card>
        <Card className="p-5">
          <div className="mb-3 h-4 w-32 animate-pulse rounded bg-gray-100" />
          <div className="space-y-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="h-10 animate-pulse rounded bg-gray-100" />
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
