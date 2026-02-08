import { useState, useEffect } from 'react';
import { PostCard } from '../../components/post/PostCard';
import { Card } from '../../components/shared/Card';
import { Button } from '../../components/shared/Button';
import { postService, handleApiError } from '../../services';
import type { Post } from '../../types';
import { useToast } from '../../hooks/useToast';
import { FireIcon, ChartBarIcon, ClockIcon, PlusIcon } from '@heroicons/react/24/outline';
import { useNavigate } from 'react-router-dom';

type FeedType = 'feed' | 'popular' | 'trending';

export function HomePage() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [feedType, setFeedType] = useState<FeedType>('feed');
  const toast = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    loadPosts();
  }, [feedType]);

  const loadPosts = async () => {
    setLoading(true);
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
    } catch (error) {
      toast.error(handleApiError(error));
    } finally {
      setLoading(false);
    }
  };

  const handleLike = async (postId: string) => {
    try {
      await postService.likePost(postId);
      setPosts((prev) =>
        prev.map((post) =>
          post.postId === postId
            ? {
                ...post,
                synergy: post.synergy + (post.userVote === 'like' ? -1 : post.userVote === 'dislike' ? 2 : 1),
                userVote: post.userVote === 'like' ? null : ('like' as const),
              }
            : post
        )
      );
    } catch (error) {
      toast.error(handleApiError(error));
    }
  };

  const handleDislike = async (postId: string) => {
    try {
      await postService.dislikePost(postId);
      setPosts((prev) =>
        prev.map((post) =>
          post.postId === postId
            ? {
                ...post,
                synergy: post.synergy + (post.userVote === 'dislike' ? 1 : post.userVote === 'like' ? -2 : -1),
                userVote: post.userVote === 'dislike' ? null : ('dislike' as const),
              }
            : post
        )
      );
    } catch (error) {
      toast.error(handleApiError(error));
    }
  };

  const handleSave = async (postId: string) => {
    try {
      await postService.savePost(postId);
      setPosts((prev) =>
        prev.map((post) =>
          post.postId === postId ? { ...post, isSaved: !post.isSaved } : post
        )
      );
      toast.success(posts.find((p) => p.postId === postId)?.isSaved ? 'Post unsaved' : 'Post saved');
    } catch (error) {
      toast.error(handleApiError(error));
    }
  };

  const handleShare = async (postId: string) => {
    try {
      const post = posts.find((p) => p.postId === postId);
      if (post) {
        const url = `${window.location.origin}/post/${postId}`;
        await navigator.clipboard.writeText(url);
        toast.success('Link copied to clipboard!');
        await postService.sharePost(postId);
      }
    } catch (error) {
      toast.error(handleApiError(error));
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Main Feed */}
      <div className="lg:col-span-2">
        {/* Feed Type Selector */}
        <Card padding="none" className="mb-4">
          <div className="flex border-b border-gray-200 dark:border-gray-700">
            <button
              onClick={() => setFeedType('feed')}
              className={`flex-1 flex items-center justify-center gap-2 px-4 py-3 font-semibold border-b-2 transition-colors ${
                feedType === 'feed'
                  ? 'border-orange-600 text-orange-600'
                  : 'border-transparent text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800'
              }`}
            >
              <ClockIcon className="w-5 h-5" />
              <span>Latest</span>
            </button>
            <button
              onClick={() => setFeedType('popular')}
              className={`flex-1 flex items-center justify-center gap-2 px-4 py-3 font-semibold border-b-2 transition-colors ${
                feedType === 'popular'
                  ? 'border-orange-600 text-orange-600'
                  : 'border-transparent text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800'
              }`}
            >
              <ChartBarIcon className="w-5 h-5" />
              <span>Popular</span>
            </button>
            <button
              onClick={() => setFeedType('trending')}
              className={`flex-1 flex items-center justify-center gap-2 px-4 py-3 font-semibold border-b-2 transition-colors ${
                feedType === 'trending'
                  ? 'border-orange-600 text-orange-600'
                  : 'border-transparent text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800'
              }`}
            >
              <FireIcon className="w-5 h-5" />
              <span>Trending</span>
            </button>
          </div>
        </Card>

        {/* Create Post Prompt */}
        <Card padding="sm" className="mb-4 cursor-pointer" onClick={() => navigate('/submit')}>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gray-200 dark:bg-gray-700 rounded-full flex items-center justify-center">
              <PlusIcon className="w-5 h-5 text-gray-600 dark:text-gray-400" />
            </div>
            <input
              type="text"
              placeholder="Create Post"
              readOnly
              className="flex-1 px-4 py-2 bg-gray-50 dark:bg-gray-900 border border-gray-300 dark:border-gray-700 rounded-full cursor-pointer hover:border-blue-500 transition-colors"
            />
          </div>
        </Card>

        {/* Posts */}
        {loading ? (
          <div className="space-y-4">
            {[...Array(5)].map((_, i) => (
              <Card key={i} className="animate-pulse">
                <div className="h-32 bg-gray-200 dark:bg-gray-700 rounded"></div>
              </Card>
            ))}
          </div>
        ) : posts.length === 0 ? (
          <Card className="text-center py-12">
            <p className="text-gray-600 dark:text-gray-400 mb-4">No posts found. Be the first to post!</p>
            <Button onClick={() => navigate('/submit')}>Create Post</Button>
          </Card>
        ) : (
          <div className="space-y-0">
            {posts.map((post) => (
              <PostCard
                key={post.postId}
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
        <Card className="sticky top-20">
          <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-4">Welcome to Sync</h2>
          <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
            Your home for communities, conversations, and connections.
          </p>
          <Button fullWidth className="mb-2" onClick={() => navigate('/submit')}>
            Create Post
          </Button>
          <Button fullWidth variant="outline" onClick={() => navigate('/communities')}>
            Explore Communities
          </Button>
        </Card>
      </div>
    </div>
  );
}
