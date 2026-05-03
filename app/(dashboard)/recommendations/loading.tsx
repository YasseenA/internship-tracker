export default function RecommendationsLoading() {
  return (
    <div>
      <div className="mb-6">
        <div className="h-6 w-32 animate-pulse rounded bg-gray-200" />
        <div className="mt-2 h-4 w-64 animate-pulse rounded bg-gray-100" />
      </div>
      <div className="flex flex-col items-center">
        <div className="mb-4 h-5 w-20 animate-pulse rounded bg-gray-100" />
        <div className="w-full max-w-xl">
          <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="h-5 w-40 animate-pulse rounded bg-gray-200" />
                <div className="mt-2 h-4 w-56 animate-pulse rounded bg-gray-100" />
              </div>
              <div className="flex flex-col items-end gap-1.5">
                <div className="h-5 w-20 animate-pulse rounded-full bg-gray-100" />
                <div className="h-5 w-16 animate-pulse rounded-full bg-gray-100" />
              </div>
            </div>
            <div className="mt-4 flex gap-4">
              <div className="h-4 w-32 animate-pulse rounded bg-gray-100" />
              <div className="h-4 w-40 animate-pulse rounded bg-gray-100" />
            </div>
            <div className="mt-4 space-y-2">
              <div className="h-3 w-full animate-pulse rounded bg-gray-100" />
              <div className="h-3 w-full animate-pulse rounded bg-gray-100" />
              <div className="h-3 w-3/4 animate-pulse rounded bg-gray-100" />
            </div>
            <div className="mt-6 flex gap-2">
              <div className="h-8 flex-1 animate-pulse rounded bg-gray-100" />
              <div className="h-8 flex-1 animate-pulse rounded bg-gray-100" />
              <div className="h-8 flex-1 animate-pulse rounded bg-gray-100" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
