import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { communityService } from '../../services';
import { useToast } from '../../hooks/useToast';
import { parseError, logError } from '../../utils/errorHandler';
import type { Community } from '../../types';
import { Card } from '../../components/shared/Card';
import { Button } from '../../components/shared/Button';
import { Input } from '../../components/shared/Input';
import { CommunityCard } from '../../components/community/CommunityCard';
import {
  UserGroupIcon,
  PlusIcon,
  MagnifyingGlassIcon,
  XMarkIcon,
} from '@heroicons/react/24/outline';

type CommTab = 'joined' | 'discover';

export function CommunitiesPage() {
  const navigate = useNavigate();
  const toast = useToast();

  const [activeTab, setActiveTab] = useState<CommTab>('joined');
  const [joinedCommunities, setJoinedCommunities] = useState<Community[]>([]);
  const [discoverCommunities, setDiscoverCommunities] = useState<Community[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [createLoading, setCreateLoading] = useState(false);

  // Create form state
  const [newName, setNewName] = useState('');
  const [newSlug, setNewSlug] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newPrivate, setNewPrivate] = useState(false);

  useEffect(() => {
    loadCommunities();
  }, [activeTab]);

  const loadCommunities = async () => {
    setLoading(true);

    try {
      if (activeTab === 'joined') {
        const data = await communityService.getJoinedCommunities();
        setJoinedCommunities(data);
      } else {
        const data = searchQuery
          ? await communityService.searchCommunities(searchQuery)
          : await communityService.searchCommunities('');
        setDiscoverCommunities(data);
      }
    } catch (err) {
      logError('Load Communities', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const data = await communityService.searchCommunities(searchQuery);
      setDiscoverCommunities(data);
    } catch (err) {
      logError('Search Communities', err);
    } finally {
      setLoading(false);
    }
  };

  const handleJoin = async (communityId: string) => {
    try {
      await communityService.joinCommunity(communityId);
      setDiscoverCommunities((prev) =>
        prev.map((c) => (c.id === communityId ? { ...c, isMember: true, memberCount: c.memberCount + 1 } : c))
      );
      toast.success('Joined community!');
    } catch (err) {
      const errorInfo = parseError(err);
      logError('Join Community', err);
      toast.error(errorInfo.message);
    }
  };

  const handleLeave = async (communityId: string) => {
    try {
      await communityService.leaveCommunity(communityId);
      if (activeTab === 'joined') {
        setJoinedCommunities((prev) => prev.filter((c) => c.id !== communityId));
      } else {
        setDiscoverCommunities((prev) =>
          prev.map((c) => (c.id === communityId ? { ...c, isMember: false, memberCount: c.memberCount - 1 } : c))
        );
      }
      toast.success('Left community');
    } catch (err) {
      const errorInfo = parseError(err);
      logError('Leave Community', err);
      toast.error(errorInfo.message);
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !newSlug.trim() || !newDesc.trim()) {
      toast.error('Please fill in all required fields');
      return;
    }

    setCreateLoading(true);

    try {
      const result = await communityService.createCommunity({
        name: newName.trim(),
        slug: newSlug.trim(),
        shortDesc: newDesc.trim(),
        isPrivate: newPrivate,
      });

      toast.success('Community created!');
      setShowCreateForm(false);
      setNewName('');
      setNewSlug('');
      setNewDesc('');
      setNewPrivate(false);
      navigate(`/community/${result.community_id}`);
    } catch (err) {
      const errorInfo = parseError(err);
      logError('Create Community', err);
      toast.error(errorInfo.message);
    } finally {
      setCreateLoading(false);
    }
  };

  const communities = activeTab === 'joined' ? joinedCommunities : discoverCommunities;

  return (
    <div className="max-w-2xl mx-auto">
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-lg font-bold text-neutral-900 dark:text-white">Communities</h1>
        <Button
          size="sm"
          onClick={() => setShowCreateForm(!showCreateForm)}
        >
          <PlusIcon className="w-4 h-4 mr-1" />
          Create
        </Button>
      </div>

      {/* Create Community Form */}
      {showCreateForm && (
        <Card className="mb-4">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-semibold text-neutral-900 dark:text-white">Create a Community</h2>
            <button onClick={() => setShowCreateForm(false)} className="text-neutral-400 hover:text-neutral-600">
              <XMarkIcon className="w-5 h-5" />
            </button>
          </div>
          <form onSubmit={handleCreate} className="space-y-3">
            <Input
              label="Name"
              placeholder="Community name"
              value={newName}
              onChange={(e) => {
                setNewName(e.target.value);
                setNewSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '-').replace(/-+/g, '-'));
              }}
            />
            <Input
              label="Slug"
              placeholder="community-slug"
              value={newSlug}
              onChange={(e) => setNewSlug(e.target.value)}
              helperText="URL-friendly name for your community"
            />
            <Input
              label="Short Description"
              placeholder="What's this community about?"
              value={newDesc}
              onChange={(e) => setNewDesc(e.target.value)}
            />
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={newPrivate}
                onChange={(e) => setNewPrivate(e.target.checked)}
                className="rounded border-neutral-300 text-brand-600 focus:ring-brand-500"
              />
              <label className="text-sm text-neutral-700 dark:text-neutral-300">Private community</label>
            </div>
            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setShowCreateForm(false)}
              >
                Cancel
              </Button>
              <Button type="submit" size="sm" loading={createLoading}>
                Create Community
              </Button>
            </div>
          </form>
        </Card>
      )}

      {/* Tabs */}
      <Card padding="none" className="mb-3">
        <div className="flex">
          {(['joined', 'discover'] as CommTab[]).map((tab) => (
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

      {/* Search (only in discover tab) */}
      {activeTab === 'discover' && (
        <form onSubmit={handleSearch} className="mb-3">
          <div className="relative">
            <MagnifyingGlassIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
            <input
              type="text"
              placeholder="Search communities..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-white dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 text-neutral-900 dark:text-white placeholder-neutral-400"
            />
          </div>
        </form>
      )}

      {/* Community List */}
      {loading ? (
        <div className="space-y-3">
          {[...Array(4)].map((_, i) => (
            <Card key={i} className="animate-pulse">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-neutral-200 dark:bg-neutral-700 rounded-full" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 bg-neutral-200 dark:bg-neutral-700 rounded w-1/3" />
                  <div className="h-3 bg-neutral-200 dark:bg-neutral-700 rounded w-2/3" />
                </div>
              </div>
            </Card>
          ))}
        </div>
      ) : communities.length === 0 ? (
        <Card className="text-center py-12">
          <UserGroupIcon className="w-12 h-12 text-neutral-300 dark:text-neutral-600 mx-auto mb-3" />
          <h3 className="text-sm font-medium text-neutral-900 dark:text-white mb-1">
            {activeTab === 'joined' ? 'No communities joined yet' : 'No communities found'}
          </h3>
          <p className="text-xs text-neutral-500 dark:text-neutral-400 mb-3">
            {activeTab === 'joined'
              ? 'Discover and join communities to see them here.'
              : 'Try a different search term.'}
          </p>
          {activeTab === 'joined' && (
            <Button size="sm" onClick={() => setActiveTab('discover')}>
              Discover Communities
            </Button>
          )}
        </Card>
      ) : (
        communities.map((community) => (
          <CommunityCard
            key={community.id}
            community={community}
            onJoin={handleJoin}
            onLeave={handleLeave}
          />
        ))
      )}
    </div>
  );
}
