import { useState, useEffect, useCallback } from 'react';
import { useParams } from 'react-router-dom';
import { userService, postService, commentService } from '../../services';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../hooks/useToast';
import { parseError, logError } from '../../utils/errorHandler';
import type { User, Post, Comment } from '../../types';
import { getUserId } from '../../types/user';
import { Card } from '../../components/shared/Card';
import { Button } from '../../components/shared/Button';
import { PostCard } from '../../components/post/PostCard';
import {
  UserCircleIcon,
  CalendarDaysIcon,
  ChatBubbleLeftIcon,
} from '@heroicons/react/24/outline';

type ProfileTab = 'posts' | 'comments';

function getUserAvatar(user: User): string | undefined {
  if (!user.avatar) return undefined;
  if (typeof user.avatar === 'string') return user.avatar;
  return user.avatar.profile?.url;
}

export function UserProfilePage() {
  const { username } = useParams<{ username: string }>();
  const { user: currentUser } = useAuth();
  const toast = useToast();

  const [profileUser, setProfileUser] = useState<User | null>(null);
  const [posts, setPosts] = useState<Post[]>([]);
  const [comments, setComments] = useState<Comment[]>([]);
  const [activeTab, setActiveTab] = useState<ProfileTab>('posts');
  const [loading, setLoading] = useState(true);
  const [postsLoading, setPostsLoading] = useState(false);
  const [commentsLoading, setCommentsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [followLoading, setFollowLoading] = useState(false);

  const isOwnProfile = currentUser?.username === username;

  const loadProfile = useCallback(async () => {
    if (!username) return;
    setLoading(true);
    setError(null);

    try {
      const data = await userService.getUserById(username);
      setProfileUser(data);
    } catch (err) {
      const errorInfo = parseError(err);
      setError(errorInfo.message);
      logError('Load Profile', err, { username });
    } finally {
      setLoading(false);
    }
  }, [username]);

  const loadPosts = useCallback(async () => {
    if (!profileUser) return;
    setPostsLoading(true);

    try {
      const userId = getUserId(profileUser);
      const data = await postService.getUserPosts(userId);
      setPosts(data);
    } catch (err) {
      logError('Load User Posts', err);
    } finally {
      setPostsLoading(false);
    }
  }, [profileUser]);

  const loadComments = useCallback(async () => {
    if (!profileUser) return;
    setCommentsLoading(true);

    try {
      const userId = getUserId(profileUser);
      const data = await commentService.getUserComments(userId);
      setComments(data);
    } catch (err) {
      logError('Load User Comments', err);
    } finally {
      setCommentsLoading(false);
    }
  }, [profileUser]);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  useEffect(() => {
    if (!profileUser) return;
    if (activeTab === 'posts') {
      loadPosts();
    } else {
      loadComments();
    }
  }, [activeTab, profileUser, loadPosts, loadComments]);

  const handleFollow = async () => {
    if (!profileUser) return;
    setFollowLoading(true);

    try {
      const userId = getUserId(profileUser);
      if (profileUser.isFollowing) {
        await userService.unfollowUser(userId);
        setProfileUser((prev) => prev ? { ...prev, isFollowing: false } : prev);
        toast.success('Unfollowed');
      } else {
        await userService.followUser(userId);
        setProfileUser((prev) => prev ? { ...prev, isFollowing: true } : prev);
        toast.success('Following!');
      }
    } catch (err) {
      const errorInfo = parseError(err);
      logError('Follow/Unfollow', err);
      toast.error(errorInfo.message);
    } finally {
      setFollowLoading(false);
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

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  if (loading) {
    return (
      <div className="max-w-3xl mx-auto">
        <Card className="animate-pulse">
          <div className="flex items-center gap-4">
            <div className="w-20 h-20 bg-neutral-200 dark:bg-neutral-700 rounded-full" />
            <div className="flex-1 space-y-2">
              <div className="h-5 bg-neutral-200 dark:bg-neutral-700 rounded w-1/4" />
              <div className="h-4 bg-neutral-200 dark:bg-neutral-700 rounded w-1/3" />
              <div className="h-3 bg-neutral-200 dark:bg-neutral-700 rounded w-1/2" />
            </div>
          </div>
        </Card>
      </div>
    );
  }

  if (error || !profileUser) {
    return (
      <div className="max-w-3xl mx-auto">
        <Card className="text-center py-12">
          <UserCircleIcon className="w-16 h-16 text-neutral-300 dark:text-neutral-600 mx-auto mb-3" />
          <h2 className="text-xl font-bold text-neutral-900 dark:text-white mb-2">User not found</h2>
          <p className="text-sm text-neutral-500 dark:text-neutral-400">{error || 'This user may not exist.'}</p>
        </Card>
      </div>
    );
  }

  const avatarUrl = getUserAvatar(profileUser);
  const followerCount = typeof profileUser.followers === 'number' ? profileUser.followers : (profileUser.followers?.length ?? 0);
  const followingCount = typeof profileUser.follows === 'number' ? profileUser.follows : (profileUser.follows?.length ?? 0);

  return (
    <div className="max-w-3xl mx-auto">
      {/* Profile Header */}
      <Card className="mb-3">
        <div className="flex items-start gap-4">
          {avatarUrl ? (
            <img src={avatarUrl} alt={profileUser.username} className="w-20 h-20 rounded-full object-cover" />
          ) : (
            <div className="w-20 h-20 rounded-full bg-brand-100 dark:bg-brand-900/30 flex items-center justify-center">
              <span className="text-brand-600 font-bold text-3xl">
                {profileUser.username[0]?.toUpperCase()}
              </span>
            </div>
          )}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-3">
              <h1 className="text-xl font-bold text-neutral-900 dark:text-white">@{profileUser.username}</h1>
              {!isOwnProfile && (
                <Button
                  variant={profileUser.isFollowing ? 'outline' : 'primary'}
                  size="sm"
                  onClick={handleFollow}
                  loading={followLoading}
                >
                  {profileUser.isFollowing ? 'Following' : 'Follow'}
                </Button>
              )}
            </div>
            {profileUser.bio && (
              <p className="text-sm text-neutral-600 dark:text-neutral-400 mt-1">{profileUser.bio}</p>
            )}
            <div className="flex items-center gap-4 mt-2 text-xs text-neutral-500 dark:text-neutral-400">
              {profileUser.synergy && (
                <span className="font-medium">
                  <span className="text-neutral-900 dark:text-white">{profileUser.synergy.total.toLocaleString()}</span> synergy
                </span>
              )}
              <span>
                <span className="text-neutral-900 dark:text-white font-medium">{followerCount.toLocaleString()}</span> followers
              </span>
              <span>
                <span className="text-neutral-900 dark:text-white font-medium">{followingCount.toLocaleString()}</span> following
              </span>
              {profileUser.createdAt && (
                <span className="flex items-center gap-1">
                  <CalendarDaysIcon className="w-3.5 h-3.5" />
                  Joined {formatDate(profileUser.createdAt)}
                </span>
              )}
            </div>
          </div>
        </div>
      </Card>

      {/* Tabs */}
      <Card padding="none" className="mb-3">
        <div className="flex">
          {(['posts', 'comments'] as ProfileTab[]).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`flex-1 px-4 py-2.5 text-sm font-medium border-b-2 transition-colors capitalize ${
                activeTab === tab
                  ? 'border-brand-500 text-brand-600'
                  : 'border-transparent text-neutral-500 dark:text-neutral-400 hover:bg-neutral-50 dark:hover:bg-neutral-800/50'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </Card>

      {/* Tab Content */}
      {activeTab === 'posts' && (
        <>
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
              <p className="text-sm text-neutral-500 dark:text-neutral-400">No posts yet.</p>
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
        </>
      )}

      {activeTab === 'comments' && (
        <>
          {commentsLoading ? (
            <div className="space-y-3 animate-pulse">
              {[...Array(3)].map((_, i) => (
                <Card key={i}>
                  <div className="space-y-2">
                    <div className="h-3 bg-neutral-200 dark:bg-neutral-700 rounded w-1/4" />
                    <div className="h-4 bg-neutral-200 dark:bg-neutral-700 rounded w-3/4" />
                  </div>
                </Card>
              ))}
            </div>
          ) : comments.length === 0 ? (
            <Card className="text-center py-8">
              <p className="text-sm text-neutral-500 dark:text-neutral-400">No comments yet.</p>
            </Card>
          ) : (
            <div className="space-y-2">
              {comments.map((comment) => (
                <Card key={comment.id} padding="sm">
                  <div className="flex items-center gap-1.5 text-xs text-neutral-500 dark:text-neutral-400 mb-1">
                    <ChatBubbleLeftIcon className="w-3.5 h-3.5" />
                    <span>commented on a post</span>
                    <span className="text-neutral-400">&middot;</span>
                    <span>{new Date(comment.createdAt).toLocaleDateString()}</span>
                  </div>
                  <p className="text-sm text-neutral-800 dark:text-neutral-200">{comment.content}</p>
                  <div className="flex items-center gap-2 mt-1 text-xs text-neutral-400">
                    <span>{comment.synergy} points</span>
                    {comment.replyCount > 0 && <span>{comment.replyCount} replies</span>}
                  </div>
                </Card>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
