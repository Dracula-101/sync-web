import { useState, useEffect } from 'react';
import { postService } from '../../services';
import { useToast } from '../../hooks/useToast';
import { parseError, logError } from '../../utils/errorHandler';
import type { Post } from '../../types';
import { Card } from '../../components/shared/Card';
import { PostCard } from '../../components/post/PostCard';
import { BookmarkIcon } from '@heroicons/react/24/outline';

export function SavedPostsPage() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const toast = useToast();

  useEffect(() => {
    loadSavedPosts();
  }, []);

  const loadSavedPosts = async () => {
    setLoading(true);

    try {
      const data = await postService.getSavedPosts();
      setPosts(data);
    } catch (err) {
      const errorInfo = parseError(err);
      logError('Load Saved Posts', err);
      toast.error(errorInfo.message);
    } finally {
      setLoading(false);
    }
  };

  const handleLike = async (postId: string) => {
    try {
      await postService.likePost(postId);
      setPosts((prev) =>
        prev.map((post) =>
          post.id === postId
            ? { ...post, synergy: post.synergy + (post.isLiked ? -1 : post.isDisliked ? 2 : 1), isLiked: !post.isLiked, isDisliked: false }
            : post
        )
      );
    } catch (err) {
      logError('Like Post', err);
    }
  };

  const handleDislike = async (postId: string) => {
    try {
      await postService.dislikePost(postId);
      setPosts((prev) =>
        prev.map((post) =>
          post.id === postId
            ? { ...post, synergy: post.synergy + (post.isDisliked ? 1 : post.isLiked ? -2 : -1), isDisliked: !post.isDisliked, isLiked: false }
            : post
        )
      );
    } catch (err) {
      logError('Dislike Post', err);
    }
  };

  const handleSave = async (postId: string) => {
    try {
      await postService.savePost(postId);
      const post = posts.find((p) => p.id === postId);
      if (post?.isSaved) {
        // If unsaving, remove from the list
        setPosts((prev) => prev.filter((p) => p.id !== postId));
        toast.success('Post unsaved');
      } else {
        setPosts((prev) =>
          prev.map((p) => (p.id === postId ? { ...p, isSaved: true } : p))
        );
      }
    } catch (err) {
      logError('Save Post', err);
    }
  };

  const handleShare = async (postId: string) => {
    try {
      const url = `${window.location.origin}/post/${postId}`;
      await navigator.clipboard.writeText(url);
      toast.success('Link copied!');
      await postService.sharePost(postId);
    } catch (err) {
      logError('Share Post', err);
    }
  };

  return (
    <div className="max-w-3xl mx-auto">
      <h1 className="text-lg font-bold text-neutral-900 dark:text-white mb-4">Saved Posts</h1>

      {loading ? (
        <div className="space-y-3">
          {[...Array(3)].map((_, i) => (
            <Card key={i} className="animate-pulse">
              <div className="flex gap-3">
                <div className="w-10 h-20 bg-neutral-200 dark:bg-neutral-700 rounded" />
                <div className="flex-1 space-y-2">
                  <div className="h-3 bg-neutral-200 dark:bg-neutral-700 rounded w-1/3" />
                  <div className="h-4 bg-neutral-200 dark:bg-neutral-700 rounded w-3/4" />
                  <div className="h-3 bg-neutral-200 dark:bg-neutral-700 rounded w-1/2" />
                </div>
              </div>
            </Card>
          ))}
        </div>
      ) : posts.length === 0 ? (
        <Card className="text-center py-12">
          <BookmarkIcon className="w-12 h-12 text-neutral-300 dark:text-neutral-600 mx-auto mb-3" />
          <h3 className="text-sm font-medium text-neutral-900 dark:text-white mb-1">No saved posts</h3>
          <p className="text-xs text-neutral-500 dark:text-neutral-400">
            Save posts by clicking the bookmark icon on any post.
          </p>
        </Card>
      ) : (
        posts.map((post) => (
          <PostCard
            key={post.id}
            post={post}
            onLike={handleLike}
            onDislike={handleDislike}
            onSave={handleSave}
            onShare={handleShare}
          />
        ))
      )}
    </div>
  );
}
