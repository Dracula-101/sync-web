import type { ReactNode } from 'react';
import { ExclamationCircleIcon, WifiIcon, ShieldExclamationIcon, ExclamationTriangleIcon } from '@heroicons/react/24/outline';
import { Button } from './Button';
import type { ErrorDetails } from '../../utils/errorHandler';

interface ErrorDisplayProps {
  error: ErrorDetails;
  onRetry?: () => void;
  title?: string;
  compact?: boolean;
  className?: string;
}

export function ErrorDisplay({ error, onRetry, title, compact = false, className = '' }: ErrorDisplayProps) {
  const getIcon = () => {
    switch (error.type) {
      case 'network':
        return <WifiIcon className="w-5 h-5 text-red-600 dark:text-red-400" />;
      case 'auth':
        return <ShieldExclamationIcon className="w-5 h-5 text-red-600 dark:text-red-400" />;
      case 'server':
        return <ExclamationTriangleIcon className="w-5 h-5 text-amber-600 dark:text-amber-400" />;
      default:
        return <ExclamationCircleIcon className="w-5 h-5 text-red-600 dark:text-red-400" />;
    }
  };

  const getBackgroundColor = () => {
    if (error.type === 'server') {
      return 'bg-amber-50 dark:bg-amber-900/20 border-amber-200 dark:border-amber-800';
    }
    return 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800';
  };

  const getTextColor = () => {
    if (error.type === 'server') {
      return {
        title: 'text-amber-800 dark:text-amber-200',
        message: 'text-amber-700 dark:text-amber-300',
        code: 'text-amber-600 dark:text-amber-400',
      };
    }
    return {
      title: 'text-red-800 dark:text-red-200',
      message: 'text-red-700 dark:text-red-300',
      code: 'text-red-600 dark:text-red-400',
    };
  };

  const colors = getTextColor();
  const defaultTitle = error.type === 'network' ? 'Connection Error' :
                       error.type === 'auth' ? 'Authentication Error' :
                       error.type === 'server' ? 'Server Error' :
                       'Error';

  if (compact) {
    return (
      <div className={`p-3 ${getBackgroundColor()} border rounded-2xl ${className}`}>
        <div className="flex items-center gap-2">
          {getIcon()}
          <p className={`text-sm ${colors.message} flex-1`}>{error.message}</p>
          {onRetry && error.retryable && (
            <Button size="sm" variant="ghost" onClick={onRetry}>
              Retry
            </Button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className={`p-4 ${getBackgroundColor()} border rounded-2xl ${className}`}>
      <div className="flex items-start gap-3">
        <div className="flex-shrink-0 mt-0.5">{getIcon()}</div>
        <div className="flex-1 min-w-0">
          <h3 className={`text-sm font-medium ${colors.title} mb-1`}>
            {title || defaultTitle}
            {error.statusCode && (
              <span className="ml-2 text-xs font-normal opacity-75">
                (Status {error.statusCode})
              </span>
            )}
          </h3>
          <p className={`text-sm ${colors.message} break-words`}>{error.message}</p>

          {error.code && (
            <p className={`text-xs ${colors.code} mt-1 font-mono`}>
              Code: {error.code}
            </p>
          )}

          {error.type === 'server' && error.statusCode && error.statusCode >= 500 && (
            <p className="text-xs text-amber-600 dark:text-amber-400 mt-2">
              The server is experiencing issues. Please try again in a moment.
            </p>
          )}

          {onRetry && error.retryable && (
            <div className="mt-3">
              <Button size="sm" onClick={onRetry}>
                Try Again
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

interface InlineErrorProps {
  message: string;
  className?: string;
}

export function InlineError({ message, className = '' }: InlineErrorProps) {
  return (
    <div className={`flex items-center gap-2 text-red-600 dark:text-red-400 ${className}`}>
      <ExclamationCircleIcon className="w-4 h-4 flex-shrink-0" />
      <span className="text-sm">{message}</span>
    </div>
  );
}

interface ErrorBannerProps {
  children: ReactNode;
  onDismiss?: () => void;
  type?: 'error' | 'warning' | 'info';
}

export function ErrorBanner({ children, onDismiss, type = 'error' }: ErrorBannerProps) {
  const bgColor = type === 'error' ? 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800' :
                  type === 'warning' ? 'bg-amber-50 dark:bg-amber-900/20 border-amber-200 dark:border-amber-800' :
                  'bg-brand-50 dark:bg-brand-900/20 border-brand-200 dark:border-brand-800';

  const textColor = type === 'error' ? 'text-red-800 dark:text-red-200' :
                    type === 'warning' ? 'text-amber-800 dark:text-amber-200' :
                    'text-brand-800 dark:text-brand-200';

  return (
    <div className={`p-4 border ${bgColor} rounded-2xl mb-4`}>
      <div className="flex items-start justify-between gap-3">
        <div className={`text-sm ${textColor} flex-1`}>{children}</div>
        {onDismiss && (
          <button
            onClick={onDismiss}
            className={`${textColor} hover:opacity-70 transition-opacity`}
            aria-label="Dismiss"
          >
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
            </svg>
          </button>
        )}
      </div>
    </div>
  );
}
