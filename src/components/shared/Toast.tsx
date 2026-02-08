import { useEffect } from 'react';
import { XMarkIcon, CheckCircleIcon, ExclamationCircleIcon, InformationCircleIcon, ExclamationTriangleIcon } from '@heroicons/react/24/outline';
import type { Toast as ToastType } from '../../hooks/useToast';

interface ToastProps {
  toast: ToastType;
  onRemove: (id: string) => void;
}

export function Toast({ toast, onRemove }: ToastProps) {
  useEffect(() => {
    const timer = setTimeout(() => {
      onRemove(toast.id);
    }, 5000);

    return () => clearTimeout(timer);
  }, [toast.id, onRemove]);

  const icons = {
    success: <CheckCircleIcon className="w-5 h-5 text-emerald-500" />,
    error: <ExclamationCircleIcon className="w-5 h-5 text-red-500" />,
    warning: <ExclamationTriangleIcon className="w-5 h-5 text-amber-500" />,
    info: <InformationCircleIcon className="w-5 h-5 text-brand-500" />,
  };

  const bgColors = {
    success: 'bg-white dark:bg-neutral-900 border-emerald-200 dark:border-emerald-800/50',
    error: 'bg-white dark:bg-neutral-900 border-red-200 dark:border-red-800/50',
    warning: 'bg-white dark:bg-neutral-900 border-amber-200 dark:border-amber-800/50',
    info: 'bg-white dark:bg-neutral-900 border-brand-200 dark:border-brand-800/50',
  };

  return (
    <div
      className={`max-w-sm w-full border rounded-2xl shadow-lg shadow-neutral-900/5 dark:shadow-neutral-900/30 p-4 pointer-events-auto ${bgColors[toast.type]} animate-slide-in`}
      role="alert"
    >
      <div className="flex items-start">
        <div className="flex-shrink-0">{icons[toast.type]}</div>
        <div className="ml-3 flex-1">
          <p className="text-sm font-medium text-neutral-900 dark:text-neutral-100">{toast.message}</p>
        </div>
        <button
          onClick={() => onRemove(toast.id)}
          className="ml-4 flex-shrink-0 inline-flex text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-300 transition-colors focus:outline-none"
        >
          <XMarkIcon className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
}

interface ToastContainerProps {
  toasts: ToastType[];
  onRemove: (id: string) => void;
}

export function ToastContainer({ toasts, onRemove }: ToastContainerProps) {
  return (
    <div className="fixed top-4 right-4 z-50 flex flex-col gap-2 pointer-events-none">
      {toasts.map((toast) => (
        <Toast key={toast.id} toast={toast} onRemove={onRemove} />
      ))}
    </div>
  );
}
