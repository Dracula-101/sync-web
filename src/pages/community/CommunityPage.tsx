import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { communityService, postService } from '../../services';
import { useToast } from '../../hooks/useToast';
import { parseError, logError } from '../../utils/errorHandler';
import type { Community, Post } from '../../types';
import { Card } from '../../components/shared/Card';
import { Button } from '../../components/shared/Button';
import { PostCard } from '../../components/post/PostCard';
import {
  UserGroupIcon,
  DocumentTextIcon,
  ShieldCheckIcon,
  CalendarDaysIcon,
} from '@heroicons/react/24/outline';

export function CommunityPage() {
  const { communityId } = useParams<{ communityId: string }>();
  const navigate = useNavigate();
  const toast = useToast();

  const [community, setCommunity] = useState<Community | null>(null);
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [postsLoading, setPostsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [joinLoading, setJoinLoading] = useState(false);

  const loadCommunity = useCallback(async () => {
    if (!communityId) return;
    setLoading(true);
    setError(null);

    try {
      const data = await communityService.getCommunityById(communityId);
      setCommunity(data);
    } catch (err) {
      const errorInfo = parseError(err);
      setError(errorInfo.message);
      logError('Load Community', err, { communityId });
    } finally {
      setLoading(false);
    }
  }, [communityId]);

  const loadPosts = useCallback(async () => {
    if (!communityId) return;
    setPostsLoading(true);

    try {
      const data = await postService.getCommunityPosts(communityId);
      setPosts(data);
    } catch (err) {
      logError('Load Community Posts', err, { communityId });
    } finally {
      setPostsLoading(false);
    }
  }, [communityId]);

  useEffect(() => {
    loadCommunity();
    loadPosts();
  }, [loadCommunity, loadPosts]);

  const handleJoinLeave = async () => {
    if (!community) return;
    setJoinLoading(true);

    try {
      if (community.isMember) {
        await communityService.leaveCommunity(community.id);
        setCommunity((prev) => prev ? { ...prev, isMember: false, memberCount: prev.memberCount - 1 } : prev);
        toast.success('Left community');
      } else {
        await communityService.joinCommunity(community.id);
        setCommunity((prev) => prev ? { ...prev, isMember: true, memberCount: prev.memberCount + 1 } : prev);
        toast.success('Joined community!');
      }
    } catch (err) {
      const errorInfo = parseError(err);
      logError('Join/Leave Community', err);
      toast.error(errorInfo.message);
    } finally {
      setJoinLoading(false);
    }
  };

  const handlePostLike = async (postId: string) => {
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

  const handlePostDislike = async (postId: string) => {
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

  const handlePostSave = async (postId: string) => {
    try {
      await postService.savePost(postId);
      setPosts((prev) =>
        prev.map((post) =>
          post.id === postId ? { ...post, isSaved: !post.isSaved } : post
        )
      );
    } catch (err) {
      logError('Save Post', err);
    }
  };

  const handlePostShare = async (postId: string) => {
    try {
      const url = `${window.location.origin}/post/${postId}`;
      await navigator.clipboard.writeText(url);
      toast.success('Link copied!');
      await postService.sharePost(postId);
    } catch (err) {
      logError('Share Post', err);
    }
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto">
        <Card className="animate-pulse mb-3">
          <div className="h-32 bg-neutral-200 dark:bg-neutral-700 rounded -mx-4 -mt-4 mb-4" />
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 bg-neutral-200 dark:bg-neutral-700 rounded-full" />
            <div className="flex-1 space-y-2">
              <div className="h-5 bg-neutral-200 dark:bg-neutral-700 rounded w-1/4" />
              <div className="h-4 bg-neutral-200 dark:bg-neutral-700 rounded w-1/2" />
            </div>
          </div>
        </Card>
      </div>
    );
  }

  if (error || !community) {
    return (
      <div className="max-w-4xl mx-auto">
        <Card className="text-center py-12">
          <UserGroupIcon className="w-16 h-16 text-neutral-300 dark:text-neutral-600 mx-auto mb-3" />
          <h2 className="text-xl font-bold text-neutral-900 dark:text-white mb-2">Community not found</h2>
          <p className="text-sm text-neutral-500 dark:text-neutral-400 mb-4">{error || 'This community may not exist.'}</p>
          <Button onClick={() => navigate('/communities')}>Browse Communities</Button>
        </Card>
      </div>
    );
  }

  const bannerUrl = community.media?.background?.url;
  const avatarUrl = community.media?.avatar?.url;

  return (
    <div className="max-w-4xl mx-auto">
      {/* Community Header */}
      <Card padding="none" className="mb-3 overflow-hidden">
        {/* Banner */}
        {bannerUrl ? (
          <div className="h-32 bg-cover bg-center" style={{ backgroundImage: `url(${bannerUrl})` }} />
        ) : (
          <div className="h-32 bg-gradient-to-r from-brand-400 to-brand-600" />
        )}

        <div className="px-4 pb-4">
          <div className="flex items-end gap-3 -mt-6">
            {avatarUrl ? (
              <img
                src={avatarUrl}
                alt={community.name}
                className="w-16 h-16 rounded-full object-cover border-4 border-white dark:border-neutral-900"
              />
            ) : (
              <div className="w-16 h-16 rounded-full bg-brand-100 dark:bg-brand-900/30 border-4 border-white dark:border-neutral-900 flex items-center justify-center">
                <span className="text-brand-600 font-bold text-2xl">{community.name[0]?.toUpperCase()}</span>
              </div>
            )}
            <div className="flex-1 min-w-0 pt-6">
              <div className="flex items-center gap-3">
                <h1 className="text-xl font-bold text-neutral-900 dark:text-white">{community.name}</h1>
                <Button
                  variant={community.isMember ? 'outline' : 'primary'}
                  size="sm"
                  onClick={handleJoinLeave}
                  loading={joinLoading}
                >
                  {community.isMember ? 'Joined' : 'Join'}
                </Button>
              </div>
              {community.shortDesc && (
                <p className="text-sm text-neutral-500 dark:text-neutral-400 mt-0.5">{community.shortDesc}</p>
              )}
            </div>
          </div>
        </div>
      </Card>

      {/* Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_300px] gap-4">
        {/* Posts */}
        <div className="min-w-0">
          {/* Create Post */}
          {community.isMember && (
            <Card padding="sm" className="mb-3">
              <input
                type="text"
                placeholder="Create Post"
                readOnly
                onClick={() => navigate(`/submit?community=${community.id}`)}
                className="w-full px-4 py-1.5 bg-neutral-50 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-700 rounded-full cursor-pointer text-sm text-neutral-500 hover:border-brand-400 dark:hover:border-brand-500 transition-colors focus:outline-none"
              />
            </Card>
          )}

          {postsLoading ? (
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
            <Card className="text-center py-8">
              <DocumentTextIcon className="w-10 h-10 text-neutral-300 dark:text-neutral-600 mx-auto mb-2" />
              <p className="text-sm text-neutral-500 dark:text-neutral-400">No posts in this community yet.</p>
              {community.isMember && (
                <Button size="sm" className="mt-3" onClick={() => navigate(`/submit?community=${community.id}`)}>
                  Create the first post
                </Button>
              )}
            </Card>
          ) : (
            posts.map((post) => (
              <PostCard
                key={post.id}
                post={post}
                onLike={handlePostLike}
                onDislike={handlePostDislike}
                onSave={handlePostSave}
                onShare={handlePostShare}
              />
            ))
          )}
        </div>

        {/* Sidebar */}
        <div className="hidden lg:block">
          <div className="sticky top-16 space-y-3">
            {/* About Community */}
            <Card>
              <h3 className="text-xs font-semibold text-neutral-500 dark:text-neutral-400 uppercase tracking-wider mb-3">About Community</h3>
              {community.description && (
                <p className="text-sm text-neutral-700 dark:text-neutral-300 mb-3">{community.description}</p>
              )}
              <div className="space-y-2 text-sm">
                <div className="flex items-center gap-2 text-neutral-600 dark:text-neutral-400">
                  <UserGroupIcon className="w-4 h-4" />
                  <span>{community.memberCount.toLocaleString()} Members</span>
                </div>
                {community.postCount > 0 && (
                  <div className="flex items-center gap-2 text-neutral-600 dark:text-neutral-400">
                    <DocumentTextIcon className="w-4 h-4" />
                    <span>{community.postCount.toLocaleString()} Posts</span>
                  </div>
                )}
                {community.createdAt && (
                  <div className="flex items-center gap-2 text-neutral-600 dark:text-neutral-400">
                    <CalendarDaysIcon className="w-4 h-4" />
                    <span>Created {new Date(community.createdAt).toLocaleDateString()}</span>
                  </div>
                )}
              </div>
              {community.isMember && (
                <Button
                  fullWidth
                  size="sm"
                  className="mt-3"
                  onClick={() => navigate(`/submit?community=${community.id}`)}
                >
                  Create Post
                </Button>
              )}
            </Card>

            {/* Rules */}
            {community.rules && community.rules.length > 0 && (
              <Card>
                <h3 className="text-xs font-semibold text-neutral-500 dark:text-neutral-400 uppercase tracking-wider mb-3 flex items-center gap-1">
                  <ShieldCheckIcon className="w-4 h-4" />
                  Rules
                </h3>
                <ol className="space-y-2">
                  {community.rules.map((rule, index) => (
                    <li key={rule.id} className="text-sm">
                      <span className="font-medium text-neutral-900 dark:text-white">{index + 1}. {rule.title}</span>
                      {rule.description && (
                        <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">{rule.description}</p>
                      )}
                    </li>
                  ))}
                </ol>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
