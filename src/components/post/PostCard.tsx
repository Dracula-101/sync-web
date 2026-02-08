import { Link } from 'react-router-dom';
import type { Post } from '../../types';
import { Card } from '../shared/Card';
import { ArrowUpIcon, ArrowDownIcon, ChatBubbleLeftIcon, ShareIcon, BookmarkIcon } from '@heroicons/react/24/outline';
import { BookmarkIcon as BookmarkSolidIcon } from '@heroicons/react/24/solid';

interface PostCardProps {
  post: Post;
  onLike?: (postId: string) => void;
  onDislike?: (postId: string) => void;
  onSave?: (postId: string) => void;
  onShare?: (postId: string) => void;
}

export function PostCard({ post, onLike, onDislike, onSave, onShare }: PostCardProps) {
  const handleLike = (e: React.MouseEvent) => {
    e.preventDefault();
    onLike?.(post.postId);
  };

  const handleDislike = (e: React.MouseEvent) => {
    e.preventDefault();
    onDislike?.(post.postId);
  };

  const handleSave = (e: React.MouseEvent) => {
    e.preventDefault();
    onSave?.(post.postId);
  };

  const handleShare = (e: React.MouseEvent) => {
    e.preventDefault();
    onShare?.(post.postId);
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

  return (
    <Card padding="none" className="mb-2 hover:border-gray-400 dark:hover:border-gray-600 transition-colors">
      <Link to={`/post/${post.postId}`} className="block">
        <div className="flex">
          {/* Vote Section */}
          <div className="flex flex-col items-center bg-gray-50 dark:bg-gray-900 p-2 rounded-l-md">
            <button
              onClick={handleLike}
              className={`p-1 rounded hover:bg-gray-200 dark:hover:bg-gray-800 ${
                post.userVote === 'like' ? 'text-orange-600' : 'text-gray-500'
              }`}
            >
              <ArrowUpIcon className="w-5 h-5" />
            </button>
            <span className={`text-xs font-bold ${
              post.userVote === 'like' ? 'text-orange-600' : post.userVote === 'dislike' ? 'text-blue-600' : 'text-gray-700 dark:text-gray-300'
            }`}>
              {post.synergy}
            </span>
            <button
              onClick={handleDislike}
              className={`p-1 rounded hover:bg-gray-200 dark:hover:bg-gray-800 ${
                post.userVote === 'dislike' ? 'text-blue-600' : 'text-gray-500'
              }`}
            >
              <ArrowDownIcon className="w-5 h-5" />
            </button>
          </div>

          {/* Content Section */}
          <div className="flex-1 p-3">
            {/* Header */}
            <div className="flex items-center text-xs text-gray-600 dark:text-gray-400 mb-1">
              <Link
                to={`/w/${post.community?.slug || post.communityId}`}
                className="font-bold hover:underline"
                onClick={(e) => e.stopPropagation()}
              >
                w/{post.community?.slug || post.communityId}
              </Link>
              <span className="mx-1">•</span>
              <span>Posted by</span>
              <Link
                to={`/user/${post.author?.username || post.authorId}`}
                className="mx-1 hover:underline"
                onClick={(e) => e.stopPropagation()}
              >
                u/{post.author?.username || post.authorId}
              </Link>
              <span className="mx-1">•</span>
              <span>{formatTime(post.createdAt)}</span>
            </div>

            {/* Title */}
            <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-1">
              {post.title}
              {post.isNSFW && (
                <span className="ml-2 px-2 py-0.5 text-xs bg-red-600 text-white rounded">NSFW</span>
              )}
              {post.isSpoiler && (
                <span className="ml-2 px-2 py-0.5 text-xs bg-gray-600 text-white rounded">SPOILER</span>
              )}
            </h2>

            {/* Content Preview */}
            {post.type === 'TEXT' && post.content && (
              <p className="text-sm text-gray-700 dark:text-gray-300 line-clamp-3 mb-2">
                {post.content}
              </p>
            )}

            {/* Media */}
            {post.media && post.media.length > 0 && (
              <div className="mb-2">
                <img
                  src={post.media[0].url}
                  alt={post.title}
                  className="max-h-96 rounded object-cover"
                />
              </div>
            )}

            {/* Actions */}
            <div className="flex items-center gap-4 text-gray-600 dark:text-gray-400 text-sm">
              <button className="flex items-center gap-1 hover:bg-gray-100 dark:hover:bg-gray-700 px-2 py-1 rounded">
                <ChatBubbleLeftIcon className="w-5 h-5" />
                <span>{post.commentCount} Comments</span>
              </button>
              <button onClick={handleShare} className="flex items-center gap-1 hover:bg-gray-100 dark:hover:bg-gray-700 px-2 py-1 rounded">
                <ShareIcon className="w-5 h-5" />
                <span>Share</span>
              </button>
              <button onClick={handleSave} className="flex items-center gap-1 hover:bg-gray-100 dark:hover:bg-gray-700 px-2 py-1 rounded">
                {post.isSaved ? (
                  <BookmarkSolidIcon className="w-5 h-5 text-orange-600" />
                ) : (
                  <BookmarkIcon className="w-5 h-5" />
                )}
                <span>Save</span>
              </button>
            </div>
          </div>
        </div>
      </Link>
    </Card>
  );
}
