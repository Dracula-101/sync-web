import { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useTheme } from '../../contexts/ThemeContext';
import { userService } from '../../services';
import { useToast } from '../../hooks/useToast';
import { parseError, logError } from '../../utils/errorHandler';
import { Card } from '../../components/shared/Card';
import { Input } from '../../components/shared/Input';
import { Textarea } from '../../components/shared/Textarea';
import { Button } from '../../components/shared/Button';
import { EyeIcon, EyeSlashIcon } from '@heroicons/react/24/outline';

export function SettingsPage() {
  const { user } = useAuth();
  const { theme, setTheme } = useTheme();
  const toast = useToast();

  // Profile form
  const [username, setUsername] = useState(user?.username || '');
  const [bio, setBio] = useState(user?.bio || '');
  const [profileLoading, setProfileLoading] = useState(false);

  // Password form
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [passwordLoading, setPasswordLoading] = useState(false);


  const handleProfileSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileLoading(true);

    try {
      await userService.updateCurrentUser({
        username: username.trim() || undefined,
        bio: bio.trim() || undefined,
      });
      toast.success('Profile updated!');
    } catch (err) {
      const errorInfo = parseError(err);
      logError('Update Profile', err);
      toast.error(errorInfo.message);
    } finally {
      setProfileLoading(false);
    }
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();

    if (newPassword !== confirmPassword) {
      toast.error("Passwords don't match");
      return;
    }

    if (newPassword.length < 8) {
      toast.error('Password must be at least 8 characters');
      return;
    }

    setPasswordLoading(true);

    try {
      await userService.changePassword(currentPassword, newPassword);
      toast.success('Password changed!');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err) {
      const errorInfo = parseError(err);
      logError('Change Password', err);
      toast.error(errorInfo.message);
    } finally {
      setPasswordLoading(false);
    }
  };

  const handleDeleteAccount = () => {
    const confirmed = window.confirm(
      'Are you sure you want to delete your account? This cannot be undone.'
    );
    if (confirmed) {
      toast.info('Account deletion is not yet implemented');
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-lg font-bold text-neutral-900 dark:text-white mb-4">Settings</h1>

      {/* Profile Settings */}
      <Card className="mb-4">
        <h2 className="text-sm font-semibold text-neutral-900 dark:text-white mb-4">Profile</h2>
        <form onSubmit={handleProfileSave} className="space-y-3">
          <Input
            label="Username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="Your username"
          />
          <Textarea
            label="Bio"
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            placeholder="Tell us about yourself..."
            rows={3}
            helperText="Max 500 characters"
          />
          <div className="flex justify-end">
            <Button type="submit" size="sm" loading={profileLoading}>
              Save Profile
            </Button>
          </div>
        </form>
      </Card>

      {/* Password Settings */}
      <Card className="mb-4">
        <h2 className="text-sm font-semibold text-neutral-900 dark:text-white mb-4">Change Password</h2>
        <form onSubmit={handlePasswordChange} className="space-y-3">
          <div className="relative">
            <Input
              label="Current Password"
              type={showCurrentPassword ? 'text' : 'password'}
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              placeholder="Enter current password"
              autoComplete="current-password"
            />
            <button
              type="button"
              onClick={() => setShowCurrentPassword(!showCurrentPassword)}
              className="absolute right-3 top-[34px] text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-300 transition-colors"
              tabIndex={-1}
            >
              {showCurrentPassword ? (
                <EyeSlashIcon className="w-4 h-4" />
              ) : (
                <EyeIcon className="w-4 h-4" />
              )}
            </button>
          </div>

          <div className="relative">
            <Input
              label="New Password"
              type={showNewPassword ? 'text' : 'password'}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Enter new password"
              autoComplete="new-password"
              helperText="Min 8 chars with upper, lower & number"
            />
            <button
              type="button"
              onClick={() => setShowNewPassword(!showNewPassword)}
              className="absolute right-3 top-[34px] text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-300 transition-colors"
              tabIndex={-1}
            >
              {showNewPassword ? (
                <EyeSlashIcon className="w-4 h-4" />
              ) : (
                <EyeIcon className="w-4 h-4" />
              )}
            </button>
          </div>

          <Input
            label="Confirm New Password"
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="Confirm new password"
            autoComplete="new-password"
          />

          <div className="flex justify-end">
            <Button
              type="submit"
              size="sm"
              loading={passwordLoading}
              disabled={!currentPassword || !newPassword || !confirmPassword}
            >
              Change Password
            </Button>
          </div>
        </form>
      </Card>

      {/* Preferences */}
      <Card className="mb-4">
        <h2 className="text-sm font-semibold text-neutral-900 dark:text-white mb-4">Preferences</h2>
        <div className="space-y-4">
          {/* Theme */}
          <div>
            <label className="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-2">Theme</label>
            <div className="flex gap-2">
              {(['light', 'dark', 'auto'] as const).map((t) => (
                <button
                  key={t}
                  onClick={() => setTheme(t)}
                  className={`px-4 py-2 text-sm rounded-2xl border transition-colors capitalize ${
                    theme === t
                      ? 'border-brand-500 bg-brand-50 dark:bg-brand-900/20 text-brand-600'
                      : 'border-neutral-200 dark:border-neutral-700 text-neutral-600 dark:text-neutral-400 hover:bg-neutral-50 dark:hover:bg-neutral-800'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>
        </div>
      </Card>

      {/* Danger Zone */}
      <Card>
        <h2 className="text-sm font-semibold text-red-600 dark:text-red-400 mb-3">Danger Zone</h2>
        <p className="text-xs text-neutral-500 dark:text-neutral-400 mb-3">
          Once you delete your account, there is no going back. Please be certain.
        </p>
        <Button variant="danger" size="sm" onClick={handleDeleteAccount}>
          Delete Account
        </Button>
      </Card>
    </div>
  );
}
