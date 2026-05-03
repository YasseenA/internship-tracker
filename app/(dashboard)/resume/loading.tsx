export default function ResumeLoading() {
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <div className="h-7 w-32 animate-pulse rounded bg-gray-200" />
        <div className="h-4 w-64 animate-pulse rounded bg-gray-100" />
      </div>
      <div className="flex flex-col items-center gap-3 rounded-xl border-2 border-dashed border-gray-200 px-6 py-12">
        <div className="h-12 w-12 animate-pulse rounded-full bg-gray-100" />
        <div className="h-4 w-56 animate-pulse rounded bg-gray-100" />
        <div className="h-3 w-36 animate-pulse rounded bg-gray-100" />
      </div>
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
        <div className="border-b border-gray-200 bg-gray-50 px-4 py-3">
          <div className="h-4 w-32 animate-pulse rounded bg-gray-200" />
        </div>
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="flex items-center gap-4 border-b border-gray-100 px-4 py-3 last:border-0">
            <div className="h-9 w-9 animate-pulse rounded-lg bg-gray-100" />
            <div className="flex-1 space-y-1.5">
              <div className="h-4 w-40 animate-pulse rounded bg-gray-100" />
              <div className="h-3 w-28 animate-pulse rounded bg-gray-100" />
            </div>
            <div className="flex gap-1">
              <div className="h-7 w-7 animate-pulse rounded bg-gray-100" />
              <div className="h-7 w-7 animate-pulse rounded bg-gray-100" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
