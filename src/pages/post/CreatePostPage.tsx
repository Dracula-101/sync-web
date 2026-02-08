import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { postService, communityService } from '../../services';
import { useToast } from '../../hooks/useToast';
import { parseError, logError } from '../../utils/errorHandler';
import type { Community, PostType } from '../../types';
import { Card } from '../../components/shared/Card';
import { Input } from '../../components/shared/Input';
import { Textarea } from '../../components/shared/Textarea';
import { Button } from '../../components/shared/Button';
import {
  DocumentTextIcon,
  PhotoIcon,
  LinkIcon,
} from '@heroicons/react/24/outline';

const createPostSchema = z.object({
  title: z.string().min(1, 'Title is required').max(300, 'Title must be at most 300 characters'),
  content: z.string().optional(),
  tags: z.string().optional(),
});

type CreatePostForm = z.infer<typeof createPostSchema>;

const postTypes: { key: PostType; label: string; icon: typeof DocumentTextIcon }[] = [
  { key: 'TEXT', label: 'Text', icon: DocumentTextIcon },
  { key: 'IMAGE', label: 'Image', icon: PhotoIcon },
  { key: 'LINK', label: 'Link', icon: LinkIcon },
];

export function CreatePostPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const toast = useToast();

  const [communities, setCommunities] = useState<Community[]>([]);
  const [selectedCommunity, setSelectedCommunity] = useState<string>(searchParams.get('community') || '');
  const [postType, setPostType] = useState<PostType>('TEXT');
  const [loading, setLoading] = useState(false);
  const [communitiesLoading, setCommunitiesLoading] = useState(true);
  const [mediaFiles, setMediaFiles] = useState<File[]>([]);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CreatePostForm>({
    resolver: zodResolver(createPostSchema),
  });

  useEffect(() => {
    const loadCommunities = async () => {
      try {
        const data = await communityService.getJoinedCommunities();
        setCommunities(data);
        if (!selectedCommunity && data.length > 0) {
          setSelectedCommunity(data[0].id);
        }
      } catch (err) {
        logError('Load Communities', err);
      } finally {
        setCommunitiesLoading(false);
      }
    };

    loadCommunities();
  }, [selectedCommunity]);

  const onSubmit = async (data: CreatePostForm) => {
    if (!selectedCommunity) {
      toast.error('Please select a community');
      return;
    }

    setLoading(true);

    try {
      const tags = data.tags
        ? data.tags.split(',').map((t) => t.trim()).filter(Boolean)
        : undefined;

      const result = await postService.createPost({
        title: data.title,
        content: data.content || '',
        communityId: selectedCommunity,
        type: postType,
        tags,
        media: mediaFiles.length > 0 ? mediaFiles : undefined,
      });

      toast.success('Post created!');
      navigate(`/post/${result.postId}`);
    } catch (err) {
      const errorInfo = parseError(err);
      logError('Create Post', err);
      toast.error(errorInfo.message);
    } finally {
      setLoading(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setMediaFiles(Array.from(e.target.files));
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-lg font-bold text-neutral-900 dark:text-white mb-4">Create a post</h1>

      {/* Community Selector */}
      <div className="mb-3">
        <select
          value={selectedCommunity}
          onChange={(e) => setSelectedCommunity(e.target.value)}
          disabled={communitiesLoading}
          className="w-full max-w-xs px-3 py-2 text-sm border border-neutral-300 dark:border-neutral-600 rounded-md bg-white dark:bg-neutral-800 text-neutral-900 dark:text-neutral-100 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent"
        >
          {communitiesLoading ? (
            <option>Loading communities...</option>
          ) : communities.length === 0 ? (
            <option value="">No communities joined</option>
          ) : (
            <>
              <option value="">Choose a community</option>
              {communities.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </>
          )}
        </select>
      </div>

      <Card padding="none">
        {/* Post Type Tabs */}
        <div className="flex border-b border-neutral-200 dark:border-neutral-700">
          {postTypes.map(({ key, label, icon: Icon }) => (
            <button
              key={key}
              onClick={() => setPostType(key)}
              className={`flex-1 flex items-center justify-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
                postType === key
                  ? 'border-brand-500 text-brand-600'
                  : 'border-transparent text-neutral-500 dark:text-neutral-400 hover:bg-neutral-50 dark:hover:bg-neutral-800/50'
              }`}
            >
              <Icon className="w-5 h-5" />
              {label}
            </button>
          ))}
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit(onSubmit)} className="p-4 space-y-3">
          <Input
            placeholder="Title"
            error={errors.title?.message}
            {...register('title')}
          />

          {postType === 'TEXT' && (
            <Textarea
              placeholder="Text (optional)"
              rows={6}
              error={errors.content?.message}
              {...register('content')}
            />
          )}

          {postType === 'LINK' && (
            <Input
              placeholder="URL"
              type="url"
              {...register('content')}
            />
          )}

          {postType === 'IMAGE' && (
            <div className="border-2 border-dashed border-neutral-300 dark:border-neutral-600 rounded-md p-6 text-center">
              <PhotoIcon className="w-10 h-10 text-neutral-400 mx-auto mb-2" />
              <p className="text-sm text-neutral-500 dark:text-neutral-400 mb-2">
                Drag and drop images or click to upload
              </p>
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={handleFileChange}
                className="text-sm text-neutral-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-medium file:bg-brand-50 file:text-brand-600 hover:file:bg-brand-100 dark:file:bg-brand-900/30 dark:file:text-brand-400"
              />
              {mediaFiles.length > 0 && (
                <p className="text-xs text-neutral-400 mt-2">
                  {mediaFiles.length} file{mediaFiles.length > 1 ? 's' : ''} selected
                </p>
              )}
            </div>
          )}

          <Input
            placeholder="Tags (comma separated, optional)"
            {...register('tags')}
          />

          <div className="flex items-center justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="ghost"
              onClick={() => navigate(-1)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              loading={loading}
              disabled={loading || !selectedCommunity}
            >
              Post
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
