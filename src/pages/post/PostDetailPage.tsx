import { useState, useEffect, useCallback } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { postService, commentService } from '../../services';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../hooks/useToast';
import { parseError, logError } from '../../utils/errorHandler';
import type { Post, Comment } from '../../types';
import { Card } from '../../components/shared/Card';
import { Button } from '../../components/shared/Button';
import { CommentCard } from '../../components/comment/CommentCard';
import { CommentForm } from '../../components/comment/CommentForm';
import {
  ArrowUpIcon,
  ArrowDownIcon,
  ShareIcon,
  BookmarkIcon,
  ChatBubbleLeftIcon,
  ArrowLeftIcon,
} from '@heroicons/react/24/outline';
import { BookmarkIcon as BookmarkSolidIcon } from '@heroicons/react/24/solid';

export function PostDetailPage() {
  const { postId } = useParams<{ postId: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const toast = useToast();

  const [post, setPost] = useState<Post | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [loading, setLoading] = useState(true);
  const [commentsLoading, setCommentsLoading] = useState(true);
  const [commentSubmitting, setCommentSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadPost = useCallback(async () => {
    if (!postId) return;
    setLoading(true);
    setError(null);

    try {
      const data = await postService.getPostById(postId);
      setPost(data);
    } catch (err) {
      const errorInfo = parseError(err);
      setError(errorInfo.message);
      logError('Load Post', err, { postId });
    } finally {
      setLoading(false);
    }
  }, [postId]);

  const loadComments = useCallback(async () => {
    if (!postId) return;
    setCommentsLoading(true);

    try {
      const data = await commentService.getPostComments(postId);
      setComments(data);
    } catch (err) {
      logError('Load Comments', err, { postId });
    } finally {
      setCommentsLoading(false);
    }
  }, [postId]);

  useEffect(() => {
    loadPost();
    loadComments();
  }, [loadPost, loadComments]);

  const handleLike = async () => {
    if (!post) return;
    try {
      await postService.likePost(post.id);
      setPost((prev) =>
        prev
          ? {
              ...prev,
              synergy: prev.synergy + (prev.isLiked ? -1 : prev.isDisliked ? 2 : 1),
              isLiked: !prev.isLiked,
              isDisliked: false,
            }
          : prev
      );
    } catch (err) {
      const errorInfo = parseError(err);
      logError('Like Post', err);
      toast.error(errorInfo.message);
    }
  };

  const handleDislike = async () => {
    if (!post) return;
    try {
      await postService.dislikePost(post.id);
      setPost((prev) =>
        prev
          ? {
              ...prev,
              synergy: prev.synergy + (prev.isDisliked ? 1 : prev.isLiked ? -2 : -1),
              isDisliked: !prev.isDisliked,
              isLiked: false,
            }
          : prev
      );
    } catch (err) {
      const errorInfo = parseError(err);
      logError('Dislike Post', err);
      toast.error(errorInfo.message);
    }
  };

  const handleSave = async () => {
    if (!post) return;
    try {
      await postService.savePost(post.id);
      setPost((prev) => (prev ? { ...prev, isSaved: !prev.isSaved } : prev));
      toast.success(post.isSaved ? 'Post unsaved' : 'Post saved');
    } catch (err) {
      const errorInfo = parseError(err);
      logError('Save Post', err);
      toast.error(errorInfo.message);
    }
  };

  const handleShare = async () => {
    if (!post) return;
    try {
      const url = `${window.location.origin}/post/${post.id}`;
      await navigator.clipboard.writeText(url);
      toast.success('Link copied to clipboard!');
      await postService.sharePost(post.id);
    } catch (err) {
      logError('Share Post', err);
      toast.error('Failed to copy link');
    }
  };

  const handleSubmitComment = async (content: string) => {
    if (!post || !postId) return;
    setCommentSubmitting(true);

    try {
      await commentService.createComment({
        post_id: postId,
        community_id: post.communityId || post.community?.id || '',
        comment: content,
      });
      toast.success('Comment posted!');
      await loadComments();
    } catch (err) {
      const errorInfo = parseError(err);
      logError('Create Comment', err);
      toast.error(errorInfo.message);
      throw err;
    } finally {
      setCommentSubmitting(false);
    }
  };

  const handleCommentLike = async (commentId: string) => {
    try {
      await commentService.likeComment(commentId);
      setComments((prev) =>
        prev.map((c) =>
          c.id === commentId
            ? { ...c, synergy: c.synergy + (c.isLiked ? -1 : c.isDisliked ? 2 : 1), isLiked: !c.isLiked, isDisliked: false }
            : c
        )
      );
    } catch (err) {
      logError('Like Comment', err);
    }
  };

  const handleCommentDislike = async (commentId: string) => {
    try {
      await commentService.dislikeComment(commentId);
      setComments((prev) =>
        prev.map((c) =>
          c.id === commentId
            ? { ...c, synergy: c.synergy + (c.isDisliked ? 1 : c.isLiked ? -2 : -1), isDisliked: !c.isDisliked, isLiked: false }
            : c
        )
      );
    } catch (err) {
      logError('Dislike Comment', err);
    }
  };

  const handleReply = async (commentId: string, content: string) => {
    try {
      await commentService.createReply({
        comment_id: commentId,
        reply: content,
      });
      toast.success('Reply posted!');
      await loadComments();
    } catch (err) {
      const errorInfo = parseError(err);
      logError('Create Reply', err);
      toast.error(errorInfo.message);
      throw err;
    }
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

  if (loading) {
    return (
      <div className="max-w-3xl mx-auto">
        <Card className="animate-pulse">
          <div className="space-y-3">
            <div className="h-4 bg-neutral-200 dark:bg-neutral-700 rounded w-1/3" />
            <div className="h-6 bg-neutral-200 dark:bg-neutral-700 rounded w-3/4" />
            <div className="h-4 bg-neutral-200 dark:bg-neutral-700 rounded w-full" />
            <div className="h-4 bg-neutral-200 dark:bg-neutral-700 rounded w-2/3" />
            <div className="h-64 bg-neutral-200 dark:bg-neutral-700 rounded" />
          </div>
        </Card>
      </div>
    );
  }

  if (error || !post) {
    return (
      <div className="max-w-3xl mx-auto">
        <Card className="text-center py-12">
          <h2 className="text-xl font-bold text-neutral-900 dark:text-white mb-2">Post not found</h2>
          <p className="text-sm text-neutral-500 dark:text-neutral-400 mb-4">{error || 'This post may have been removed.'}</p>
          <Button onClick={() => navigate('/')}>Go Home</Button>
        </Card>
      </div>
    );
  }

  const communityName = post.community?.name;
  const communityId = post.community?.id || post.communityId;
  const authorUsername = post.author?.username || post.authorId || 'unknown';

  return (
    <div className="max-w-3xl mx-auto">
      {/* Back button */}
      <button
        onClick={() => navigate(-1)}
        className="flex items-center gap-1 text-sm text-neutral-500 dark:text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-300 mb-3 transition-colors"
      >
        <ArrowLeftIcon className="w-4 h-4" />
        Back
      </button>

      {/* Post */}
      <Card>
        {/* Header */}
        <div className="flex items-center gap-1.5 text-xs text-neutral-500 dark:text-neutral-400 mb-3">
          {communityName && communityId && (
            <>
              {post.community?.avatar && (
                <img
                  src={post.community.avatar}
                  alt={communityName}
                  className="w-5 h-5 rounded-full"
                />
              )}
              <Link
                to={`/community/${communityId}`}
                className="font-semibold text-neutral-800 dark:text-neutral-200 hover:underline"
              >
                {communityName}
              </Link>
              <span className="text-neutral-400">&middot;</span>
            </>
          )}
          <Link to={`/user/${authorUsername}`} className="hover:underline">
            @{authorUsername}
          </Link>
          <span className="text-neutral-400">&middot;</span>
          <span>{formatTime(post.createdAt)}</span>
        </div>

        {/* Title */}
        <h1 className="text-xl font-bold text-neutral-900 dark:text-white mb-2 leading-snug">
          {post.title}
          {post.isNSFW && (
            <span className="ml-2 px-1.5 py-0.5 text-[10px] font-bold bg-red-500/90 text-white rounded align-middle">
              NSFW
            </span>
          )}
          {post.isSpoiler && (
            <span className="ml-2 px-1.5 py-0.5 text-[10px] font-bold bg-neutral-500 text-white rounded align-middle">
              SPOILER
            </span>
          )}
        </h1>

        {/* Content */}
        {post.content && (
          <div className="text-sm text-neutral-800 dark:text-neutral-200 leading-relaxed mb-3 whitespace-pre-wrap">
            {post.content}
          </div>
        )}

        {/* Media */}
        {post.media && post.media.length > 0 && (
          <div className="mb-3 space-y-2">
            {post.media.map((media) =>
              media.url ? (
                <img
                  key={media.id}
                  src={media.url}
                  alt={post.title}
                  className="max-w-full rounded-xl"
                  loading="lazy"
                />
              ) : null
            )}
          </div>
        )}

        {/* Action bar */}
        <div className="flex items-center gap-1 text-neutral-500 dark:text-neutral-400 text-xs font-medium border-t border-neutral-100 dark:border-neutral-800 pt-3 -mx-1">
          {/* Vote buttons inline */}
          <button
            onClick={handleLike}
            className={`p-1.5 rounded-lg hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors ${
              post.isLiked ? 'text-brand-600 dark:text-brand-500' : 'hover:text-brand-600 dark:hover:text-brand-500'
            }`}
          >
            <ArrowUpIcon className="w-5 h-5" strokeWidth={post.isLiked ? 2.5 : 1.5} />
          </button>
          <span
            className={`text-sm font-bold min-w-[1.5rem] text-center ${
              post.isLiked
                ? 'text-brand-600 dark:text-brand-500'
                : post.isDisliked
                  ? 'text-blue-500'
                  : 'text-neutral-600 dark:text-neutral-400'
            }`}
          >
            {post.synergy}
          </span>
          <button
            onClick={handleDislike}
            className={`p-1.5 rounded-lg hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors ${
              post.isDisliked ? 'text-blue-500' : 'hover:text-blue-500'
            }`}
          >
            <ArrowDownIcon className="w-5 h-5" strokeWidth={post.isDisliked ? 2.5 : 1.5} />
          </button>

          <div className="w-px h-5 bg-neutral-200 dark:bg-neutral-700 mx-1" />

          <button
            onClick={() => document.getElementById('comment-form')?.scrollIntoView({ behavior: 'smooth' })}
            className="flex items-center gap-1.5 hover:bg-neutral-100 dark:hover:bg-neutral-800 px-2.5 py-1.5 rounded-lg transition-colors"
          >
            <ChatBubbleLeftIcon className="w-4 h-4" />
            <span>{post.commentCount}</span>
          </button>

          <button
            onClick={handleShare}
            className="flex items-center gap-1.5 hover:bg-neutral-100 dark:hover:bg-neutral-800 px-2.5 py-1.5 rounded-lg transition-colors"
          >
            <ShareIcon className="w-4 h-4" />
            <span>Share</span>
          </button>

          <button
            onClick={handleSave}
            className={`flex items-center gap-1.5 hover:bg-neutral-100 dark:hover:bg-neutral-800 px-2.5 py-1.5 rounded-lg transition-colors ${
              post.isSaved ? 'text-brand-600 dark:text-brand-500' : ''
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
      </Card>

      {/* Comment Form */}
      {user && (
        <Card id="comment-form" className="mt-3">
          <p className="text-xs text-neutral-500 dark:text-neutral-400 mb-2">
            Comment as <span className="text-neutral-700 dark:text-neutral-300 font-medium">{user.username}</span>
          </p>
          <CommentForm onSubmit={handleSubmitComment} loading={commentSubmitting} />
        </Card>
      )}

      {/* Comments */}
      <Card className="mt-3">
        {commentsLoading ? (
          <div className="space-y-4 animate-pulse">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="space-y-2">
                <div className="h-3 bg-neutral-200 dark:bg-neutral-700 rounded w-1/4" />
                <div className="h-4 bg-neutral-200 dark:bg-neutral-700 rounded w-3/4" />
                <div className="h-3 bg-neutral-200 dark:bg-neutral-700 rounded w-1/2" />
              </div>
            ))}
          </div>
        ) : comments.length === 0 ? (
          <div className="text-center py-8">
            <ChatBubbleLeftIcon className="w-10 h-10 text-neutral-300 dark:text-neutral-600 mx-auto mb-2" />
            <p className="text-sm text-neutral-500 dark:text-neutral-400">No comments yet. Be the first to comment!</p>
          </div>
        ) : (
          <div className="space-y-1">
            {comments.map((comment) => (
              <CommentCard
                key={comment.id}
                comment={comment}
                onLike={handleCommentLike}
                onDislike={handleCommentDislike}
                onReply={handleReply}
              />
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
