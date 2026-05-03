export default function SettingsLoading() {
  return (
    <div className="mx-auto max-w-2xl animate-pulse">
      <div className="h-6 w-32 rounded bg-gray-200" />
      <div className="mt-2 h-4 w-64 rounded bg-gray-100" />
      <div className="mt-8 space-y-6">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="space-y-3">
            <div className="h-5 w-24 rounded bg-gray-200" />
            <div className="grid grid-cols-2 gap-3">
              <div className="h-10 rounded-lg bg-gray-100" />
              <div className="h-10 rounded-lg bg-gray-100" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
