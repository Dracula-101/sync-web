import { useState } from 'react';
import { Button } from '../shared/Button';

interface CommentFormProps {
  onSubmit: (content: string) => Promise<void>;
  placeholder?: string;
  loading?: boolean;
  buttonText?: string;
  autoFocus?: boolean;
  onCancel?: () => void;
}

export function CommentForm({
  onSubmit,
  placeholder = 'What are your thoughts?',
  loading = false,
  buttonText = 'Comment',
  autoFocus = false,
  onCancel,
}: CommentFormProps) {
  const [content, setContent] = useState('');
  const [focused, setFocused] = useState(autoFocus);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim() || loading) return;

    try {
      await onSubmit(content.trim());
      setContent('');
      setFocused(false);
    } catch {
      // Error is handled by parent
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <div
        className={`border rounded-2xl transition-all duration-200 overflow-hidden ${
          focused
            ? 'border-brand-300 dark:border-brand-700 ring-2 ring-brand-500/10'
            : 'border-neutral-200 dark:border-neutral-700'
        }`}
      >
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder={placeholder}
          autoFocus={autoFocus}
          onFocus={() => setFocused(true)}
          rows={focused ? 4 : 2}
          className="w-full px-4 py-3 text-sm bg-transparent text-neutral-900 dark:text-neutral-100 placeholder-neutral-400 resize-none focus:outline-none"
        />
        {focused && (
          <div className="flex items-center justify-end gap-2 px-3 py-2 bg-neutral-50 dark:bg-neutral-800/50">
            {onCancel && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => {
                  setContent('');
                  setFocused(false);
                  onCancel();
                }}
              >
                Cancel
              </Button>
            )}
            <Button
              type="submit"
              size="sm"
              disabled={!content.trim() || loading}
              loading={loading}
            >
              {buttonText}
            </Button>
          </div>
        )}
      </div>
    </form>
  );
}
