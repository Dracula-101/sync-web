import { useState, useEffect } from 'react';
import { PostCard } from '../../components/post/PostCard';
import { Card } from '../../components/shared/Card';
import { Button } from '../../components/shared/Button';
import { postService } from '../../services';
import type { Post } from '../../types';
import { useToast } from '../../hooks/useToast';
import { parseError, logError } from '../../utils/errorHandler';
import type { ErrorDetails } from '../../utils/errorHandler';
import { ErrorDisplay } from '../../components/shared/ErrorDisplay';
import { FireIcon, ChartBarIcon, ClockIcon, UserCircleIcon, BookmarkIcon, UserGroupIcon, Cog6ToothIcon } from '@heroicons/react/24/outline';
import { useNavigate, Link } from 'react-router-dom';

type FeedType = 'feed' | 'popular' | 'trending';

export function HomePage() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [feedType, setFeedType] = useState<FeedType>('feed');
  const [error, setError] = useState<ErrorDetails | null>(null);
  const toast = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    loadPosts();
  }, [feedType]);

  const loadPosts = async () => {
    setLoading(true);
    setError(null);

    try {
      let data: Post[];

      switch (feedType) {
        case 'popular':
          data = await postService.getPopularPosts();
          break;
        case 'trending':
          data = await postService.getTrendingPosts();
          break;
        default:
          data = await postService.getFeedPosts();
      }

      setPosts(data);
      setError(null);
    } catch (err) {
      const errorInfo = parseError(err);
      setError(errorInfo);
      logError('Load Posts', err, { feedType });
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
            ? {
                ...post,
                synergy: post.synergy + (post.isLiked ? -1 : post.isDisliked ? 2 : 1),
                isLiked: !post.isLiked,
                isDisliked: false,
              }
            : post
        )
      );
    } catch (err) {
      const errorInfo = parseError(err);
      logError('Like Post', err, { postId });
      toast.error(errorInfo.message);
    }
  };

  const handleDislike = async (postId: string) => {
    try {
      await postService.dislikePost(postId);
      setPosts((prev) =>
        prev.map((post) =>
          post.id === postId
            ? {
                ...post,
                synergy: post.synergy + (post.isDisliked ? 1 : post.isLiked ? -2 : -1),
                isDisliked: !post.isDisliked,
                isLiked: false,
              }
            : post
        )
      );
    } catch (err) {
      const errorInfo = parseError(err);
      logError('Dislike Post', err, { postId });
      toast.error(errorInfo.message);
    }
  };

  const handleSave = async (postId: string) => {
    try {
      await postService.savePost(postId);
      setPosts((prev) =>
        prev.map((post) =>
          post.id === postId ? { ...post, isSaved: !post.isSaved } : post
        )
      );
      toast.success(posts.find((p) => p.id === postId)?.isSaved ? 'Post unsaved' : 'Post saved');
    } catch (err) {
      const errorInfo = parseError(err);
      logError('Save Post', err, { postId });
      toast.error(errorInfo.message);
    }
  };

  const handleShare = async (postId: string) => {
    try {
      const post = posts.find((p) => p.id === postId);
      if (post) {
        const url = `${window.location.origin}/post/${postId}`;
        await navigator.clipboard.writeText(url);
        toast.success('Link copied to clipboard!');
        await postService.sharePost(postId);
      }
    } catch (err) {
      const errorInfo = parseError(err);
      logError('Share Post', err, { postId });
      toast.error(errorInfo.message);
    }
  };

  const feedTabs = [
    { key: 'feed' as FeedType, label: 'New', icon: ClockIcon },
    { key: 'popular' as FeedType, label: 'Popular', icon: ChartBarIcon },
    { key: 'trending' as FeedType, label: 'Trending', icon: FireIcon },
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[1fr_300px] gap-5">
      {/* Main Feed */}
      <div className="min-w-0">
        {/* Create Post Prompt */}
        <Card padding="sm" className="mb-3">
          <div className="flex items-center gap-3">
            <div className="shrink-0">
              <UserCircleIcon className="w-9 h-9 text-neutral-400 dark:text-neutral-500" />
            </div>
            <input
              type="text"
              placeholder="Create Post"
              readOnly
              onClick={() => navigate('/submit')}
              className="flex-1 px-4 py-1.5 bg-neutral-50 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-700 rounded-full cursor-pointer text-sm text-neutral-500 hover:border-brand-400 dark:hover:border-brand-500 transition-colors focus:outline-none"
            />
          </div>
        </Card>

        {/* Feed Type Selector */}
        <Card padding="none" className="mb-3">
          <div className="flex">
            {feedTabs.map(({ key, label, icon: Icon }) => (
              <button
                key={key}
                onClick={() => setFeedType(key)}
                className={`flex-1 flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium border-b-2 transition-colors ${
                  feedType === key
                    ? 'border-brand-500 text-brand-600 dark:text-brand-400'
                    : 'border-transparent text-neutral-500 dark:text-neutral-400 hover:bg-neutral-50 dark:hover:bg-neutral-800/50'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{label}</span>
              </button>
            ))}
          </div>
        </Card>

        {/* Error Display */}
        {error && !loading && (
          <ErrorDisplay
            error={error}
            title="Failed to Load Posts"
            onRetry={loadPosts}
            className="mb-3"
          />
        )}

        {/* Posts */}
        {loading ? (
          <div className="space-y-3">
            {[...Array(4)].map((_, i) => (
              <Card key={i} className="animate-pulse">
                <div className="flex gap-3">
                  <div className="w-10 h-24 bg-neutral-200 dark:bg-neutral-700 rounded" />
                  <div className="flex-1 space-y-2">
                    <div className="h-3 bg-neutral-200 dark:bg-neutral-700 rounded w-1/3" />
                    <div className="h-4 bg-neutral-200 dark:bg-neutral-700 rounded w-3/4" />
                    <div className="h-3 bg-neutral-200 dark:bg-neutral-700 rounded w-1/2" />
                  </div>
                </div>
              </Card>
            ))}
          </div>
        ) : error ? null : posts.length === 0 ? (
          <Card className="text-center py-16">
            <div className="w-16 h-16 mx-auto mb-4 bg-neutral-100 dark:bg-neutral-800 rounded-full flex items-center justify-center">
              <ClockIcon className="w-8 h-8 text-neutral-400" />
            </div>
            <h3 className="text-lg font-medium text-neutral-900 dark:text-white mb-2">No posts yet</h3>
            <p className="text-sm text-neutral-500 dark:text-neutral-400 mb-6 max-w-sm mx-auto">
              Be the first to share something with the community.
            </p>
            <Button onClick={() => navigate('/submit')}>Create Post</Button>
          </Card>
        ) : (
          <div>
            {posts.map((post) => (
              <PostCard
                key={post.id}
                post={post}
                onLike={handleLike}
                onDislike={handleDislike}
                onSave={handleSave}
                onShare={handleShare}
              />
            ))}
          </div>
        )}
      </div>

      {/* Sidebar */}
      <div className="hidden lg:block">
        <div className="sticky top-16 space-y-3">
          {/* Welcome Card */}
          <Card padding="none">
            <div className="px-4 py-4 bg-gradient-to-r from-brand-500 to-brand-600 rounded-t-2xl">
              <h2 className="text-base font-bold text-white">Home</h2>
              <p className="text-xs text-white/80 mt-0.5">Your personal frontpage</p>
            </div>
            <div className="p-4">
              <p className="text-sm text-neutral-600 dark:text-neutral-400 mb-4 leading-relaxed">
                Your personal Sync frontpage. Come here to check in with your favorite communities.
              </p>
              <div className="space-y-2">
                <Button fullWidth onClick={() => navigate('/submit')} size="sm">
                  Create Post
                </Button>
                <Button fullWidth variant="outline" onClick={() => navigate('/communities')} size="sm">
                  Create Community
                </Button>
              </div>
            </div>
          </Card>

          {/* Quick Links */}
          <Card padding="sm">
            <h3 className="text-xs font-semibold text-neutral-400 dark:text-neutral-500 uppercase tracking-wider px-2 mb-2">
              Quick Links
            </h3>
            <div className="space-y-0.5">
              <Link
                to="/saved"
                className="flex items-center gap-2.5 px-2 py-2 rounded-lg text-sm text-neutral-700 dark:text-neutral-300 hover:bg-brand-50 dark:hover:bg-brand-950/30 hover:text-brand-600 dark:hover:text-brand-400 transition-colors group"
              >
                <BookmarkIcon className="w-4 h-4 text-neutral-400 group-hover:text-brand-500 transition-colors" />
                Saved Posts
              </Link>
              <Link
                to="/communities"
                className="flex items-center gap-2.5 px-2 py-2 rounded-lg text-sm text-neutral-700 dark:text-neutral-300 hover:bg-brand-50 dark:hover:bg-brand-950/30 hover:text-brand-600 dark:hover:text-brand-400 transition-colors group"
              >
                <UserGroupIcon className="w-4 h-4 text-neutral-400 group-hover:text-brand-500 transition-colors" />
                Communities
              </Link>
              <Link
                to="/settings"
                className="flex items-center gap-2.5 px-2 py-2 rounded-lg text-sm text-neutral-700 dark:text-neutral-300 hover:bg-brand-50 dark:hover:bg-brand-950/30 hover:text-brand-600 dark:hover:text-brand-400 transition-colors group"
              >
                <Cog6ToothIcon className="w-4 h-4 text-neutral-400 group-hover:text-brand-500 transition-colors" />
                Settings
              </Link>
            </div>
          </Card>

          {/* Footer Links */}
          <div className="px-3 py-2">
            <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs text-neutral-400 dark:text-neutral-500">
              {['About', 'Help', 'Content Policy', 'Privacy', 'Terms'].map((label) => (
                <button
                  key={label}
                  onClick={() => toast.info(`${label} page coming soon`)}
                  className="hover:text-neutral-600 dark:hover:text-neutral-300 transition-colors"
                >
                  {label}
                </button>
              ))}
            </div>
            <p className="text-xs text-neutral-400 dark:text-neutral-500 mt-2">Sync Inc. &copy; {new Date().getFullYear()}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
