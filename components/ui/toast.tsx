'use client';

import { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X, CheckCircle, AlertCircle, Info } from 'lucide-react';
import { useToastStore } from '@/lib/stores/toast-store';
import type { ToastType } from '@/lib/stores/toast-store';

const icons: Record<ToastType, typeof CheckCircle> = {
  success: CheckCircle,
  error: AlertCircle,
  info: Info,
};

const colors: Record<ToastType, { bg: string; icon: string; border: string }> = {
  success: { bg: 'bg-green-50', icon: 'text-green-600', border: 'border-green-200' },
  error: { bg: 'bg-red-50', icon: 'text-red-600', border: 'border-red-200' },
  info: { bg: 'bg-blue-50', icon: 'text-blue-600', border: 'border-blue-200' },
};

function ToastItem({ id, type, message, duration }: { id: string; type: ToastType; message: string; duration: number }) {
  const dismissToast = useToastStore((s) => s.dismissToast);
  const Icon = icons[type];
  const color = colors[type];

  useEffect(() => {
    const timer = setTimeout(() => dismissToast(id), duration);
    return () => clearTimeout(timer);
  }, [id, duration, dismissToast]);

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 16, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -8, scale: 0.95 }}
      transition={{ duration: 0.2 }}
      role="alert"
      className={`flex items-center gap-3 rounded-lg border ${color.border} ${color.bg} px-4 py-3 shadow-lg`}
    >
      <Icon className={`h-4.5 w-4.5 shrink-0 ${color.icon}`} />
      <p className="flex-1 text-sm font-medium text-gray-900">{message}</p>
      <button
        onClick={() => dismissToast(id)}
        className="shrink-0 rounded p-0.5 text-gray-400 hover:text-gray-600"
        aria-label="Dismiss notification"
      >
        <X className="h-3.5 w-3.5" />
      </button>
    </motion.div>
  );
}

export function Toaster() {
  const toasts = useToastStore((s) => s.toasts);

  return (
    <div
      aria-live="polite"
      aria-label="Notifications"
      className="pointer-events-none fixed bottom-0 right-0 z-[100] flex flex-col gap-2 p-4 sm:p-6"
    >
      <AnimatePresence mode="popLayout">
        {toasts.map((t) => (
          <div key={t.id} className="pointer-events-auto">
            <ToastItem {...t} />
          </div>
        ))}
      </AnimatePresence>
    </div>
  );
}
