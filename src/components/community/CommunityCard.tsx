import { Link } from 'react-router-dom';
import type { Community } from '../../types';
import { Card } from '../shared/Card';
import { Button } from '../shared/Button';
import { UserGroupIcon } from '@heroicons/react/24/outline';

interface CommunityCardProps {
  community: Community;
  onJoin?: (communityId: string) => void;
  onLeave?: (communityId: string) => void;
  compact?: boolean;
}

export function CommunityCard({ community, onJoin, onLeave, compact = false }: CommunityCardProps) {
  const avatarUrl = community.media?.avatar?.url;

  const handleAction = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (community.isMember) {
      onLeave?.(community.id);
    } else {
      onJoin?.(community.id);
    }
  };

  if (compact) {
    return (
      <Link
        to={`/community/${community.id}`}
        className="flex items-center gap-3 px-3 py-2 rounded-2xl hover:bg-neutral-50 dark:hover:bg-neutral-800/50 transition-colors"
      >
        {avatarUrl ? (
          <img src={avatarUrl} alt={community.name} className="w-8 h-8 rounded-full object-cover" />
        ) : (
          <div className="w-8 h-8 rounded-full bg-brand-100 dark:bg-brand-900/30 flex items-center justify-center">
            <span className="text-brand-600 font-bold text-sm">{community.name[0]?.toUpperCase()}</span>
          </div>
        )}
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-neutral-900 dark:text-white truncate">{community.name}</p>
          <p className="text-xs text-neutral-500 dark:text-neutral-400">
            {community.memberCount?.toLocaleString()} members
          </p>
        </div>
      </Link>
    );
  }

  return (
    <Card hover className="mb-3">
      <Link to={`/community/${community.id}`} className="block">
        <div className="flex items-start gap-3">
          {avatarUrl ? (
            <img src={avatarUrl} alt={community.name} className="w-12 h-12 rounded-full object-cover shrink-0" />
          ) : (
            <div className="w-12 h-12 rounded-full bg-brand-100 dark:bg-brand-900/30 flex items-center justify-center shrink-0">
              <span className="text-brand-600 font-bold text-lg">{community.name[0]?.toUpperCase()}</span>
            </div>
          )}
          <div className="flex-1 min-w-0">
            <h3 className="text-sm font-semibold text-neutral-900 dark:text-white">{community.name}</h3>
            {community.shortDesc && (
              <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5 line-clamp-2">{community.shortDesc}</p>
            )}
            <div className="flex items-center gap-3 mt-1.5 text-xs text-neutral-400 dark:text-neutral-500">
              <span className="flex items-center gap-1">
                <UserGroupIcon className="w-3.5 h-3.5" />
                {community.memberCount?.toLocaleString()} members
              </span>
              {community.postCount > 0 && (
                <span>{community.postCount?.toLocaleString()} posts</span>
              )}
            </div>
          </div>
          {(onJoin || onLeave) && (
            <Button
              variant={community.isMember ? 'outline' : 'primary'}
              size="sm"
              onClick={handleAction}
              className="shrink-0"
            >
              {community.isMember ? 'Joined' : 'Join'}
            </Button>
          )}
        </div>
      </Link>
    </Card>
  );
}
