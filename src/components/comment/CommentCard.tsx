import { useState } from 'react';
import { Link } from 'react-router-dom';
import type { Comment } from '../../types';
import { ArrowUpIcon, ArrowDownIcon, ChatBubbleLeftIcon } from '@heroicons/react/24/outline';
import { CommentForm } from './CommentForm';

interface CommentCardProps {
  comment: Comment;
  onLike?: (commentId: string) => void;
  onDislike?: (commentId: string) => void;
  onReply?: (commentId: string, content: string) => Promise<void>;
  depth?: number;
}

export function CommentCard({ comment, onLike, onDislike, onReply, depth = 0 }: CommentCardProps) {
  const [showReplyForm, setShowReplyForm] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  const authorUsername = comment.author?.username || comment.authorId || 'unknown';

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);

    if (diffInSeconds < 60) return 'just now';
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`;
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h ago`;
    if (diffInSeconds < 604800) return `${Math.floor(diffInSeconds / 86400)}d ago`;
    return date.toLocaleDateString();
  };

  const handleReply = async (content: string) => {
    if (onReply) {
      await onReply(comment.id, content);
      setShowReplyForm(false);
    }
  };

  if (collapsed) {
    return (
      <div className={`${depth > 0 ? 'ml-4 pl-3 border-l-2 border-neutral-200 dark:border-neutral-700' : ''}`}>
        <div className="flex items-center gap-2 py-1">
          <button
            onClick={() => setCollapsed(false)}
            className="text-xs text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-300"
          >
            [+]
          </button>
          <Link
            to={`/user/${authorUsername}`}
            className="text-xs font-medium text-neutral-600 dark:text-neutral-400 hover:underline"
          >
            {authorUsername}
          </Link>
          <span className="text-xs text-neutral-400">{comment.synergy} points</span>
          <span className="text-xs text-neutral-400">{formatTime(comment.createdAt)}</span>
        </div>
      </div>
    );
  }

  return (
    <div className={`${depth > 0 ? 'ml-4 pl-3 border-l-2 border-neutral-200 dark:border-neutral-700' : ''}`}>
      <div className="py-2">
        {/* Comment Header */}
        <div className="flex items-center gap-1.5 text-xs mb-1">
          <button
            onClick={() => setCollapsed(true)}
            className="text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-300"
          >
            [-]
          </button>
          <Link
            to={`/user/${authorUsername}`}
            className="font-medium text-neutral-700 dark:text-neutral-300 hover:underline"
          >
            {authorUsername}
          </Link>
          <span className="text-neutral-400">&middot;</span>
          <span className={`font-medium ${
            comment.isLiked ? 'text-brand-500' : comment.isDisliked ? 'text-blue-500' : 'text-neutral-500 dark:text-neutral-400'
          }`}>
            {comment.synergy} points
          </span>
          <span className="text-neutral-400">&middot;</span>
          <span className="text-neutral-400">{formatTime(comment.createdAt)}</span>
          {comment.isEdited && (
            <span className="text-neutral-400 italic">edited</span>
          )}
        </div>

        {/* Comment Content */}
        <div className="text-sm text-neutral-800 dark:text-neutral-200 leading-relaxed mb-1.5 pl-4">
          {comment.content}
        </div>

        {/* Comment Actions */}
        <div className="flex items-center gap-0.5 text-xs text-neutral-500 dark:text-neutral-400 pl-4">
          <button
            onClick={() => onLike?.(comment.id)}
            className={`p-1 rounded-xl hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors ${
              comment.isLiked ? 'text-brand-500' : ''
            }`}
          >
            <ArrowUpIcon className="w-3.5 h-3.5" strokeWidth={comment.isLiked ? 2.5 : 1.5} />
          </button>
          <button
            onClick={() => onDislike?.(comment.id)}
            className={`p-1 rounded-xl hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors ${
              comment.isDisliked ? 'text-blue-500' : ''
            }`}
          >
            <ArrowDownIcon className="w-3.5 h-3.5" strokeWidth={comment.isDisliked ? 2.5 : 1.5} />
          </button>
          {depth < 4 && (
            <button
              onClick={() => setShowReplyForm(!showReplyForm)}
              className="flex items-center gap-1 px-2 py-1 rounded-xl hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors font-medium"
            >
              <ChatBubbleLeftIcon className="w-3.5 h-3.5" />
              Reply
            </button>
          )}
        </div>

        {/* Reply Form */}
        {showReplyForm && (
          <div className="mt-2 pl-4">
            <CommentForm
              onSubmit={handleReply}
              placeholder={`Reply to ${authorUsername}...`}
              buttonText="Reply"
              autoFocus
              onCancel={() => setShowReplyForm(false)}
            />
          </div>
        )}

        {/* Nested Replies */}
        {comment.replies && comment.replies.length > 0 && (
          <div className="mt-1">
            {comment.replies.map((reply) => (
              <CommentCard
                key={reply.id}
                comment={reply}
                onLike={onLike}
                onDislike={onDislike}
                onReply={onReply}
                depth={depth + 1}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
