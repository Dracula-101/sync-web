import { Link, useNavigate } from 'react-router-dom';
import type { Post } from '../../types';
import { Card } from '../shared/Card';
import {
  ArrowUpIcon,
  ArrowDownIcon,
  ChatBubbleLeftIcon,
  ShareIcon,
  BookmarkIcon,
} from '@heroicons/react/24/outline';
import {
  ArrowUpIcon as ArrowUpSolidIcon,
  ArrowDownIcon as ArrowDownSolidIcon,
  BookmarkIcon as BookmarkSolidIcon,
} from '@heroicons/react/24/solid';

interface PostCardProps {
  post: Post;
  onLike?: (postId: string) => void;
  onDislike?: (postId: string) => void;
  onSave?: (postId: string) => void;
  onShare?: (postId: string) => void;
}

function getAuthorUsername(post: Post): string {
  return post.author?.username || post.authorId || 'unknown';
}

export function PostCard({ post, onLike, onDislike, onSave, onShare }: PostCardProps) {
  const navigate = useNavigate();

  const handleLike = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    onLike?.(post.id);
  };

  const handleDislike = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    onDislike?.(post.id);
  };

  const handleSave = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    onSave?.(post.id);
  };

  const handleShare = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    onShare?.(post.id);
  };

  const handleComment = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    navigate(`/post/${post.id}`);
  };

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

  const communityName = post.community?.name;
  const communityId = post.community?.id || post.communityId;
  const authorUsername = getAuthorUsername(post);

  return (
    <Card padding="none" hover className="mb-3 cursor-pointer">
      <Link to={`/post/${post.id}`} className="block">
        {/* Content area */}
        <div className="p-4">
          {/* Header: avatar + community + username + time */}
          <div className="flex items-center gap-2 mb-3">
            {communityName && communityId && post.community?.avatar && (
              <img
                src={post.community.avatar}
                alt={communityName}
                className="w-6 h-6 rounded-full ring-1 ring-neutral-200 dark:ring-neutral-700"
              />
            )}
            {communityName && communityId && !post.community?.avatar && (
              <div className="w-6 h-6 rounded-full bg-brand-100 dark:bg-brand-900/40 flex items-center justify-center">
                <span className="text-[10px] font-bold text-brand-600 dark:text-brand-400">
                  {communityName.charAt(0).toUpperCase()}
                </span>
              </div>
            )}
            <div className="flex items-center gap-1.5 text-sm text-neutral-500 dark:text-neutral-400 min-w-0">
              {communityName && communityId && (
                <>
                  <Link
                    to={`/community/${communityId}`}
                    className="font-semibold text-neutral-800 dark:text-neutral-200 hover:text-brand-600 dark:hover:text-brand-400 transition-colors truncate"
                    onClick={(e) => e.stopPropagation()}
                  >
                    {communityName}
                  </Link>
                  <span className="text-neutral-300 dark:text-neutral-600">&middot;</span>
                </>
              )}
              <Link
                to={`/user/${authorUsername}`}
                className="hover:text-brand-600 dark:hover:text-brand-400 transition-colors truncate"
                onClick={(e) => e.stopPropagation()}
              >
                @{authorUsername}
              </Link>
              <span className="text-neutral-300 dark:text-neutral-600">&middot;</span>
              <span className="whitespace-nowrap text-neutral-400 dark:text-neutral-500">
                {formatTime(post.createdAt)}
              </span>
            </div>
          </div>

          {/* Title */}
          <h2 className="text-[15px] font-semibold text-neutral-900 dark:text-neutral-100 leading-snug mb-1">
            {post.title}
            {post.isNSFW && (
              <span className="ml-2 px-1.5 py-0.5 text-[10px] font-bold bg-red-500/90 text-white rounded-md align-middle">
                NSFW
              </span>
            )}
            {post.isSpoiler && (
              <span className="ml-2 px-1.5 py-0.5 text-[10px] font-bold bg-neutral-500 text-white rounded-md align-middle">
                SPOILER
              </span>
            )}
          </h2>

          {/* Content preview */}
          {post.type === 'TEXT' && post.content && (
            <p className="text-sm text-neutral-600 dark:text-neutral-400 line-clamp-3 leading-relaxed mt-1">
              {post.content}
            </p>
          )}

          {/* Media */}
          {post.media && post.media.length > 0 && post.media[0].url && (
            <div className="mt-3 rounded-xl overflow-hidden">
              <img
                src={post.media[0].url}
                alt={post.title}
                className="max-h-[512px] w-full object-cover"
                loading="lazy"
              />
            </div>
          )}
        </div>

        {/* Action bar */}
        <div className="flex items-center gap-1 px-4 pb-3 pt-2 border-t border-neutral-100 dark:border-neutral-800/60">
          {/* Vote group */}
          <div className="flex items-center gap-0.5 bg-neutral-100 dark:bg-neutral-800 rounded-full">
            <button
              onClick={handleLike}
              className={`p-1.5 rounded-full transition-colors ${
                post.isLiked
                  ? 'text-brand-600 dark:text-brand-400'
                  : 'text-neutral-500 hover:text-brand-600 dark:hover:text-brand-400 hover:bg-neutral-200 dark:hover:bg-neutral-700'
              }`}
              aria-label="Upvote"
            >
              {post.isLiked ? (
                <ArrowUpSolidIcon className="w-4 h-4" />
              ) : (
                <ArrowUpIcon className="w-4 h-4" strokeWidth={2} />
              )}
            </button>
            <span
              className={`text-xs font-semibold min-w-[1.5rem] text-center tabular-nums ${
                post.isLiked
                  ? 'text-brand-600 dark:text-brand-400'
                  : post.isDisliked
                    ? 'text-blue-500'
                    : 'text-neutral-600 dark:text-neutral-400'
              }`}
            >
              {post.synergy}
            </span>
            <button
              onClick={handleDislike}
              className={`p-1.5 rounded-full transition-colors ${
                post.isDisliked
                  ? 'text-blue-500'
                  : 'text-neutral-500 hover:text-blue-500 hover:bg-neutral-200 dark:hover:bg-neutral-700'
              }`}
              aria-label="Downvote"
            >
              {post.isDisliked ? (
                <ArrowDownSolidIcon className="w-4 h-4" />
              ) : (
                <ArrowDownIcon className="w-4 h-4" strokeWidth={2} />
              )}
            </button>
          </div>

          {/* Comment button */}
          <button
            onClick={handleComment}
            className="flex items-center gap-1.5 text-neutral-500 dark:text-neutral-400 hover:text-brand-600 dark:hover:text-brand-400 hover:bg-neutral-100 dark:hover:bg-neutral-800 px-3 py-1.5 rounded-full text-xs font-medium transition-colors"
          >
            <ChatBubbleLeftIcon className="w-4 h-4" />
            <span>{post.commentCount}</span>
          </button>

          {/* Share button */}
          <button
            onClick={handleShare}
            className="flex items-center gap-1.5 text-neutral-500 dark:text-neutral-400 hover:text-brand-600 dark:hover:text-brand-400 hover:bg-neutral-100 dark:hover:bg-neutral-800 px-3 py-1.5 rounded-full text-xs font-medium transition-colors"
          >
            <ShareIcon className="w-4 h-4" />
            <span>Share</span>
          </button>

          {/* Save button */}
          <button
            onClick={handleSave}
            className={`flex items-center gap-1.5 hover:bg-neutral-100 dark:hover:bg-neutral-800 px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
              post.isSaved
                ? 'text-brand-500'
                : 'text-neutral-500 dark:text-neutral-400 hover:text-brand-500'
            }`}
          >
            {post.isSaved ? (
              <BookmarkSolidIcon className="w-4 h-4" />
            ) : (
              <BookmarkIcon className="w-4 h-4" />
            )}
            <span>{post.isSaved ? 'Saved' : 'Save'}</span>
          </button>
        </div>
      </Link>
    </Card>
  );
}
