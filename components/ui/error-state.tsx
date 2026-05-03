'use client';

import { AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface ErrorStateProps {
  message?: string;
  reset?: () => void;
}

export function ErrorState({
  message = 'Something went wrong. Please try again.',
  reset,
}: ErrorStateProps) {
  return (
    <div className="flex flex-col items-center justify-center gap-4 py-20 text-center" role="alert">
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-50">
        <AlertCircle className="h-6 w-6 text-red-500" />
      </div>
      <div>
        <p className="text-sm font-medium text-gray-900">Something went wrong</p>
        <p className="mt-1 text-sm text-gray-500">{message}</p>
      </div>
      {reset && (
        <Button variant="outline" size="sm" onClick={reset}>
          Try again
        </Button>
      )}
    </div>
  );
}
