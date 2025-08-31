import { useState, useCallback, useMemo } from 'react';
import { useAuth } from '../context/AuthContext';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { User, Lock, Save } from 'lucide-react';

const updateProfileSchema = z.object({
  username: z.string().min(3, 'Username must be at least 3 characters'),
  email: z.string().email('Invalid email format'),
});

const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required'),
  newPassword: z.string().min(6, 'New password must be at least 6 characters'),
  confirmPassword: z.string()
}).refine((data) => data.newPassword === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"]
});

const Settings = () => {
  const { user, updateProfile } = useAuth();
  const [activeTab, setActiveTab] = useState('profile');
  const [updateMessage, setUpdateMessage] = useState('');
  const [isUpdating, setIsUpdating] = useState(false);

  // Profile form configuration
  const profileFormConfig = useMemo(() => ({
    resolver: zodResolver(updateProfileSchema),
    defaultValues: {
      username: user?.username || '',
      email: user?.email || '',
    }
  }), [user]);

  const {
    handleSubmit: handleProfileSubmit,
    control: profileControl,
    formState: { errors: profileErrors },
  } = useForm(profileFormConfig);

  // Password form configuration  
  const passwordFormConfig = useMemo(() => ({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: {
      currentPassword: '',
      newPassword: '',
      confirmPassword: '',
    }
  }), []);

  const {
    handleSubmit: handlePasswordSubmit,
    control: passwordControl,
    formState: { errors: passwordErrors },
    reset: resetPasswordForm,
  } = useForm(passwordFormConfig);

  const onProfileSubmit = useCallback(async (data) => {
    setIsUpdating(true);
    setUpdateMessage('');
    try {
      await updateProfile(data);
      setUpdateMessage('Profile updated successfully!');
    } catch (error) {
      setUpdateMessage(`Error: ${error.message}`);
    } finally {
      setIsUpdating(false);
    }
  }, [updateProfile]);

  const onPasswordSubmit = useCallback(async (data) => {
    setIsUpdating(true);
    setUpdateMessage('');
    try {
      await updateProfile({ 
        password: data.newPassword,
        currentPassword: data.currentPassword 
      });
      setUpdateMessage('Password changed successfully!');
      resetPasswordForm();
    } catch (error) {
      setUpdateMessage(`Error: ${error.message}`);
    } finally {
      setIsUpdating(false);
    }
  }, [updateProfile, resetPasswordForm]);

  const tabs = useMemo(() => [
    { id: 'profile', label: 'Profile', icon: User },
    { id: 'password', label: 'Password', icon: Lock },
  ], []);

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Settings</h1>
        <p className="text-gray-600 mt-1">
          Manage your account settings and preferences
        </p>
      </div>

      {/* Tabs */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        <div className="border-b border-gray-200">
          <nav className="flex space-x-8 px-6" role="tablist">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`py-4 px-1 border-b-2 font-medium text-sm flex items-center gap-2 transition-colors ${
                    activeTab === tab.id
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                  role="tab"
                  aria-selected={activeTab === tab.id}
                >
                  <Icon size={16} />
                  {tab.label}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="p-6">
          {updateMessage && (
            <div className={`form-message mb-6 ${updateMessage.includes('Error') ? 'text-red-600' : 'text-green-600'}`}>
              <div className={`p-3 rounded-md ${updateMessage.includes('Error') ? 'bg-red-50' : 'bg-green-50'}`}>
                {updateMessage}
              </div>
            </div>
          )}

          {/* Profile Tab */}
          {activeTab === 'profile' && (
            <div className="max-w-lg">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Profile Information</h3>
              
              <form onSubmit={handleProfileSubmit(onProfileSubmit)} className="space-y-6">
                <div className="form-field">
                  <label htmlFor="username" className="form-label">Username</label>
                  <Controller
                    name="username"
                    control={profileControl}
                    render={({ field }) => (
                      <input
                        {...field}
                        id="username"
                        type="text"
                        className="form-input"
                      />
                    )}
                  />
                  {profileErrors.username && (
                    <span className="form-error">{profileErrors.username.message}</span>
                  )}
                </div>

                <div className="form-field">
                  <label htmlFor="email" className="form-label">Email</label>
                  <Controller
                    name="email"
                    control={profileControl}
                    render={({ field }) => (
                      <input
                        {...field}
                        id="email"
                        type="email"
                        className="form-input"
                      />
                    )}
                  />
                  {profileErrors.email && (
                    <span className="form-error">{profileErrors.email.message}</span>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={isUpdating}
                  className="form-button btn-inline flex items-center gap-2"
                >
                  <Save size={16} />
                  {isUpdating ? 'Updating...' : 'Update Profile'}
                </button>
              </form>
            </div>
          )}

          {/* Password Tab */}
          {activeTab === 'password' && (
            <div className="max-w-lg">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Change Password</h3>
              
              <form onSubmit={handlePasswordSubmit(onPasswordSubmit)} className="space-y-6">
                <div className="form-field">
                  <label htmlFor="currentPassword" className="form-label">Current Password</label>
                  <Controller
                    name="currentPassword"
                    control={passwordControl}
                    render={({ field }) => (
                      <input
                        {...field}
                        id="currentPassword"
                        type="password"
                        className="form-input"
                      />
                    )}
                  />
                  {passwordErrors.currentPassword && (
                    <span className="form-error">{passwordErrors.currentPassword.message}</span>
                  )}
                </div>

                <div className="form-field">
                  <label htmlFor="newPassword" className="form-label">New Password</label>
                  <Controller
                    name="newPassword"
                    control={passwordControl}
                    render={({ field }) => (
                      <input
                        {...field}
                        id="newPassword"
                        type="password"
                        className="form-input"
                      />
                    )}
                  />
                  {passwordErrors.newPassword && (
                    <span className="form-error">{passwordErrors.newPassword.message}</span>
                  )}
                </div>

                <div className="form-field">
                  <label htmlFor="confirmPassword" className="form-label">Confirm New Password</label>
                  <Controller
                    name="confirmPassword"
                    control={passwordControl}
                    render={({ field }) => (
                      <input
                        {...field}
                        id="confirmPassword"
                        type="password"
                        className="form-input"
                      />
                    )}
                  />
                  {passwordErrors.confirmPassword && (
                    <span className="form-error">{passwordErrors.confirmPassword.message}</span>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={isUpdating}
                  className="form-button btn-inline flex items-center gap-2"
                >
                  <Lock size={16} />
                  {isUpdating ? 'Changing...' : 'Change Password'}
                </button>
              </form>
            </div>
          )}
        </div>
      </div>

      {/* Wardrobe Stats */}
      <div className="mt-8 bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Account Information</h3>
        <div className="space-y-2 text-sm text-gray-600">
          <div className="flex justify-between">
            <span>Account created:</span>
            <span>{user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'Unknown'}</span>
          </div>
          <div className="flex justify-between">
            <span>Last updated:</span>
            <span>{user?.updatedAt ? new Date(user.updatedAt).toLocaleDateString() : 'Unknown'}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Settings;
