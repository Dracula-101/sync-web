import { useState, useEffect, useCallback } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { communityService, userService } from '../../services';
import { logError } from '../../utils/errorHandler';
import type { Community, User } from '../../types';
import { getUserId } from '../../types/user';
import { Card } from '../../components/shared/Card';
import { CommunityCard } from '../../components/community/CommunityCard';
import {
  MagnifyingGlassIcon,
  UserCircleIcon,
} from '@heroicons/react/24/outline';

type SearchTab = 'communities' | 'users';

export function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const query = searchParams.get('q') || '';

  const [activeTab, setActiveTab] = useState<SearchTab>('communities');
  const [searchInput, setSearchInput] = useState(query);
  const [communities, setCommunities] = useState<Community[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);

  const performSearch = useCallback(async (q: string) => {
    if (!q.trim()) return;
    setLoading(true);
    setSearched(true);

    try {
      if (activeTab === 'communities') {
        const data = await communityService.searchCommunities(q);
        setCommunities(data);
      } else {
        const data = await userService.searchUsers(q);
        setUsers(data);
      }
    } catch (err) {
      logError('Search', err, { query: q, tab: activeTab });
    } finally {
      setLoading(false);
    }
  }, [activeTab]);

  useEffect(() => {
    if (query) {
      performSearch(query);
    }
  }, [query, performSearch]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchInput.trim()) {
      setSearchParams({ q: searchInput.trim() });
    }
  };

  const handleJoinCommunity = async (communityId: string) => {
    try {
      await communityService.joinCommunity(communityId);
      setCommunities((prev) =>
        prev.map((c) => (c.id === communityId ? { ...c, isMember: true, memberCount: c.memberCount + 1 } : c))
      );
    } catch (err) {
      logError('Join Community', err);
    }
  };

  const handleLeaveCommunity = async (communityId: string) => {
    try {
      await communityService.leaveCommunity(communityId);
      setCommunities((prev) =>
        prev.map((c) => (c.id === communityId ? { ...c, isMember: false, memberCount: c.memberCount - 1 } : c))
      );
    } catch (err) {
      logError('Leave Community', err);
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      {/* Search Bar */}
      <form onSubmit={handleSearch} className="mb-4">
        <div className="relative">
          <MagnifyingGlassIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-neutral-400" />
          <input
            type="text"
            placeholder="Search Sync..."
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-white dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent text-neutral-900 dark:text-white placeholder-neutral-400"
            autoFocus
          />
        </div>
      </form>

      {/* Tabs */}
      <Card padding="none" className="mb-3">
        <div className="flex">
          {(['communities', 'users'] as SearchTab[]).map((tab) => (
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

      {/* Results */}
      {loading ? (
        <div className="space-y-3">
          {[...Array(3)].map((_, i) => (
            <Card key={i} className="animate-pulse">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-neutral-200 dark:bg-neutral-700 rounded-full" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 bg-neutral-200 dark:bg-neutral-700 rounded w-1/3" />
                  <div className="h-3 bg-neutral-200 dark:bg-neutral-700 rounded w-1/2" />
                </div>
              </div>
            </Card>
          ))}
        </div>
      ) : !searched ? (
        <Card className="text-center py-12">
          <MagnifyingGlassIcon className="w-12 h-12 text-neutral-300 dark:text-neutral-600 mx-auto mb-3" />
          <p className="text-sm text-neutral-500 dark:text-neutral-400">
            Search for communities and users
          </p>
        </Card>
      ) : (
        <>
          {/* Community Results */}
          {activeTab === 'communities' && (
            <>
              {communities.length === 0 ? (
                <Card className="text-center py-8">
                  <p className="text-sm text-neutral-500 dark:text-neutral-400">
                    No communities found for &ldquo;{query}&rdquo;
                  </p>
                </Card>
              ) : (
                communities.map((community) => (
                  <CommunityCard
                    key={community.id}
                    community={community}
                    onJoin={handleJoinCommunity}
                    onLeave={handleLeaveCommunity}
                  />
                ))
              )}
            </>
          )}

          {/* User Results */}
          {activeTab === 'users' && (
            <>
              {users.length === 0 ? (
                <Card className="text-center py-8">
                  <p className="text-sm text-neutral-500 dark:text-neutral-400">
                    No users found for &ldquo;{query}&rdquo;
                  </p>
                </Card>
              ) : (
                <div className="space-y-2">
                  {users.map((u) => {
                    const avatarUrl = typeof u.avatar === 'string' ? u.avatar : u.avatar?.profile?.url;
                    return (
                      <Card key={getUserId(u)} hover>
                        <Link to={`/user/${u.username}`} className="flex items-center gap-3">
                          {avatarUrl ? (
                            <img src={avatarUrl} alt={u.username} className="w-10 h-10 rounded-full object-cover" />
                          ) : (
                            <UserCircleIcon className="w-10 h-10 text-neutral-400 dark:text-neutral-500" />
                          )}
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-neutral-900 dark:text-white">{u.username}</p>
                            {u.bio && (
                              <p className="text-xs text-neutral-500 dark:text-neutral-400 truncate">{u.bio}</p>
                            )}
                            {u.synergy && (
                              <p className="text-xs text-neutral-400 dark:text-neutral-500">{u.synergy.total.toLocaleString()} synergy</p>
                            )}
                          </div>
                        </Link>
                      </Card>
                    );
                  })}
                </div>
              )}
            </>
          )}
        </>
      )}
    </div>
  );
}
