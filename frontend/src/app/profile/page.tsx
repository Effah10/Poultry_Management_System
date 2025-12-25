'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '../../components/AuthProvider';
import { useProfile } from '../../contexts/ProfileContext';
import DashboardLayout from '../../components/DashboardLayout';
import { 
  UserCircleIcon,
  CameraIcon,
  PencilIcon,
  CheckIcon,
  XMarkIcon,
  BellIcon,
  ShieldCheckIcon,
  ClockIcon
} from '@heroicons/react/24/outline';
import { EyeIcon, EyeSlashIcon } from '@heroicons/react/24/outline';

interface ProfileData {
  name: string;
  email: string;
  contactNumber: string;
  profilePicture?: string;
  notificationsEnabled: boolean;
  lastLogin: string;
  password?: string;
  lastPasswordChange?: string;
}

export default function ProfilePage() {
  const { authState, isLoading: authLoading } = useAuth();
  const { profileData, updateProfile, updatePassword, isLoading: profileLoading } = useProfile();
  const router = useRouter();
  
  const [localProfileData, setLocalProfileData] = useState<ProfileData>({
    name: '',
    email: '',
    contactNumber: '',
    profilePicture: '',
    notificationsEnabled: true,
    lastLogin: new Date().toLocaleString()
  });
  
  const [isEditing, setIsEditing] = useState(false);
  const [showPasswordChange, setShowPasswordChange] = useState(false);
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [showPasswords, setShowPasswords] = useState({
    current: false,
    new: false,
    confirm: false
  });
  const [toast, setToast] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [isLoadingProfile, setIsLoadingProfile] = useState(true);
  const [hasChanges, setHasChanges] = useState(false);

  // Redirect if not authenticated
  useEffect(() => {
    if (!authLoading && !profileLoading && !authState.isAuthenticated) {
      router.push('/login');
    }
  }, [authState.isAuthenticated, authLoading, profileLoading, router]);

  // Load profile data from shared context
  useEffect(() => {
    if (profileData && !profileLoading) {
      setLocalProfileData(profileData);
    }
  }, [profileData, profileLoading]);


  const showToast = (type: 'success' | 'error', message: string) => {
    setToast({ type, message });
    setTimeout(() => setToast(null), 5000);
  };

  const handleInputChange = (field: keyof ProfileData, value: string | boolean) => {
    setLocalProfileData(prev => ({
      ...prev,
      [field]: value
    }));
    setHasChanges(true);
  };

  const handlePasswordChange = (field: keyof typeof passwordData, value: string) => {
    setPasswordData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSaveChanges = () => {
    try {
      // Validate required fields
      if (!localProfileData.name.trim()) {
        showToast('error', 'Name is required');
        return;
      }
      
      if (!localProfileData.contactNumber.trim()) {
        showToast('error', 'Contact number is required');
        return;
      }

      // Update profile using shared context
      updateProfile(localProfileData);
      
      setIsEditing(false);
      setHasChanges(false);
      showToast('success', 'Profile updated successfully');
    } catch (error) {
      console.error('Error saving profile:', error);
      showToast('error', 'Failed to save profile');
    }
  };

  const handlePasswordUpdate = () => {
    // Validate password fields
    if (!passwordData.currentPassword) {
      showToast('error', 'Current password is required');
      return;
    }
    
    if (!passwordData.newPassword) {
      showToast('error', 'New password is required');
      return;
    }
    
    if (passwordData.newPassword.length < 6) {
      showToast('error', 'New password must be at least 6 characters');
      return;
    }
    
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      showToast('error', 'Passwords do not match');
      return;
    }

    try {
      // Update password using shared context
      updatePassword(passwordData.newPassword);
      
      showToast('success', 'Password updated successfully');
      setPasswordData({
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
      });
      setShowPasswordChange(false);
    } catch (error) {
      console.error('Error updating password:', error);
      showToast('error', 'Failed to update password');
    }
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      // Mock file upload - in real app, upload to server
      const reader = new FileReader();
      reader.onload = (e) => {
        const result = e.target?.result as string;
        updateProfile({
          ...localProfileData,
          profilePicture: result
        });
        setLocalProfileData(prev => ({
          ...prev,
          profilePicture: result
        }));
        showToast('success', 'Profile picture updated');
      };
      reader.readAsDataURL(file);
    }
  };

  if (authLoading || profileLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-teal-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading profile...</p>
        </div>
      </div>
    );
  }

  if (!authState.isAuthenticated) {
    return null; // Will redirect to login
  }

  return (
    <DashboardLayout>
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">My Profile</h1>
          <p className="text-gray-600 mt-2">Manage your account details and preferences</p>
        </div>

        {/* Main Profile Card */}
        <div className="bg-white rounded-lg shadow-lg overflow-hidden">
          <div className="p-6">
            <div className="flex flex-col lg:flex-row gap-8">
              {/* Left Side - Profile Picture */}
              <div className="flex-shrink-0 flex flex-col items-center">
                <div className="relative">
                  <div className="w-32 h-32 rounded-full bg-gray-200 flex items-center justify-center overflow-hidden">
                    {localProfileData.profilePicture ? (
                      <img
                        src={localProfileData.profilePicture}
                        alt="Profile" 
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <UserCircleIcon className="w-20 h-20 text-gray-400" />
                    )}
                  </div>
                  <button
                    onClick={() => document.getElementById('profile-picture-upload')?.click()}
                    className="absolute bottom-0 right-0 bg-teal-600 text-white p-2 rounded-full hover:bg-teal-700 transition-colors"
                  >
                    <CameraIcon className="w-4 h-4" />
                  </button>
                </div>
                <input
                  id="profile-picture-upload"
                  type="file"
                  accept="image/*"
                  onChange={handleFileUpload}
                  className="hidden"
                />
                <button
                  onClick={() => document.getElementById('profile-picture-upload')?.click()}
                  className="mt-4 text-sm text-teal-600 hover:text-teal-700 font-medium"
                >
                  Change Picture
                </button>
              </div>

              {/* Right Side - Profile Details */}
              <div className="flex-1">
                <div className="space-y-6">
                  {/* Name Field */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Full Name
                    </label>
                    <div className="flex items-center space-x-2">
                      <input
                        type="text"
                        value={localProfileData.name}
                        onChange={(e) => handleInputChange('name', e.target.value)}
                        disabled={!isEditing}
                        className={`flex-1 px-3 py-2 border rounded-md shadow-sm transition-colors ${
                          isEditing 
                            ? 'border-gray-300 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-teal-500 bg-white text-gray-900' 
                            : 'border-gray-300 bg-gray-50 text-gray-500'
                        }`}
                        placeholder="Enter your full name"
                      />
                      {!isEditing && (
                        <button
                          onClick={() => setIsEditing(true)}
                          className="p-2 text-gray-400 hover:text-teal-600 transition-colors"
                        >
                          <PencilIcon className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Email Field */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Email Address
                    </label>
                    <div className="flex items-center space-x-2">
                      <input
                        type="email"
                        value={localProfileData.email}
                        disabled
                        className="flex-1 px-3 py-2 border border-gray-300 rounded-md shadow-sm bg-gray-50 text-gray-500"
                        placeholder="Email address"
                      />
                      <span className="text-xs text-gray-500">Cannot be changed</span>
                    </div>
                  </div>

                  {/* Contact Number Field */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Contact Number
                    </label>
                    <div className="flex items-center space-x-2">
                      <input
                        type="tel"
                        value={localProfileData.contactNumber}
                        onChange={(e) => handleInputChange('contactNumber', e.target.value)}
                        disabled={!isEditing}
                        className={`flex-1 px-3 py-2 border rounded-md shadow-sm transition-colors ${
                          isEditing 
                            ? 'border-gray-300 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-teal-500 bg-white text-gray-900' 
                            : 'border-gray-300 bg-gray-50 text-gray-500'
                        }`}
                        placeholder="Enter your contact number"
                      />
                    </div>
                  </div>

                  {/* Password Section */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Password
                    </label>
                    <div className="flex items-center space-x-2">
                      <input
                        type="password"
                        value="••••••••"
                        disabled
                        className="flex-1 px-3 py-2 border border-gray-300 rounded-md shadow-sm bg-gray-50 text-gray-500"
                      />
                      <button
                        onClick={() => setShowPasswordChange(!showPasswordChange)}
                        className="px-4 py-2 text-sm text-teal-600 hover:text-teal-700 font-medium"
                      >
                        Change Password
                      </button>
                    </div>
                  </div>

                  {/* Password Change Form */}
                  {showPasswordChange && (
                    <div className="bg-gray-50 p-4 rounded-md space-y-4">
                      <h4 className="text-sm font-medium text-gray-700">Change Password</h4>
                      
                      {/* Current Password */}
                      <div>
                        <label className="block text-xs text-gray-600 mb-1">Current Password</label>
                        <div className="relative">
                          <input
                            type={showPasswords.current ? 'text' : 'password'}
                            value={passwordData.currentPassword}
                            onChange={(e) => handlePasswordChange('currentPassword', e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-teal-500 bg-white text-gray-900"
                            placeholder="Enter current password"
                          />
                          <button
                            type="button"
                            onClick={() => setShowPasswords(prev => ({ ...prev, current: !prev.current }))}
                            className="absolute inset-y-0 right-0 pr-3 flex items-center"
                          >
                            {showPasswords.current ? (
                              <EyeSlashIcon className="h-4 w-4 text-gray-400" />
                            ) : (
                              <EyeIcon className="h-4 w-4 text-gray-400" />
                            )}
                          </button>
                        </div>
                      </div>

                      {/* New Password */}
                      <div>
                        <label className="block text-xs text-gray-600 mb-1">New Password</label>
                        <div className="relative">
                          <input
                            type={showPasswords.new ? 'text' : 'password'}
                            value={passwordData.newPassword}
                            onChange={(e) => handlePasswordChange('newPassword', e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-teal-500 bg-white text-gray-900"
                            placeholder="Enter new password"
                          />
                          <button
                            type="button"
                            onClick={() => setShowPasswords(prev => ({ ...prev, new: !prev.new }))}
                            className="absolute inset-y-0 right-0 pr-3 flex items-center"
                          >
                            {showPasswords.new ? (
                              <EyeSlashIcon className="h-4 w-4 text-gray-400" />
                            ) : (
                              <EyeIcon className="h-4 w-4 text-gray-400" />
                            )}
                          </button>
                        </div>
                      </div>

                      {/* Confirm Password */}
                      <div>
                        <label className="block text-xs text-gray-600 mb-1">Confirm New Password</label>
                        <div className="relative">
                          <input
                            type={showPasswords.confirm ? 'text' : 'password'}
                            value={passwordData.confirmPassword}
                            onChange={(e) => handlePasswordChange('confirmPassword', e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-teal-500 bg-white text-gray-900"
                            placeholder="Confirm new password"
                          />
                          <button
                            type="button"
                            onClick={() => setShowPasswords(prev => ({ ...prev, confirm: !prev.confirm }))}
                            className="absolute inset-y-0 right-0 pr-3 flex items-center"
                          >
                            {showPasswords.confirm ? (
                              <EyeSlashIcon className="h-4 w-4 text-gray-400" />
                            ) : (
                              <EyeIcon className="h-4 w-4 text-gray-400" />
                            )}
                          </button>
                        </div>
                      </div>

                      {/* Password Action Buttons */}
                      <div className="flex space-x-2">
                        <button
                          onClick={handlePasswordUpdate}
                          className="flex items-center px-3 py-2 bg-teal-600 text-white text-sm rounded-md hover:bg-teal-700 transition-colors"
                        >
                          <CheckIcon className="w-4 h-4 mr-1" />
                          Update Password
                        </button>
                        <button
                          onClick={() => {
                            setShowPasswordChange(false);
                            setPasswordData({
                              currentPassword: '',
                              newPassword: '',
                              confirmPassword: ''
                            });
                          }}
                          className="flex items-center px-3 py-2 bg-gray-500 text-white text-sm rounded-md hover:bg-gray-600 transition-colors"
                        >
                          <XMarkIcon className="w-4 h-4 mr-1" />
                          Cancel
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Notifications Toggle */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <BellIcon className="w-5 h-5 text-gray-400" />
                      <span className="text-sm font-medium text-gray-700">Email/SMS Notifications</span>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={localProfileData.notificationsEnabled}
                        onChange={(e) => handleInputChange('notificationsEnabled', e.target.checked)}
                        className="sr-only peer"
                      />
                      <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-teal-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-teal-600"></div>
                    </label>
                  </div>

                  {/* Last Login */}
                  <div className="flex items-center space-x-2 text-sm text-gray-500">
                    <ClockIcon className="w-4 h-4" />
                    <span>Last login: {localProfileData.lastLogin}</span>
                  </div>

                  {/* Last Password Change */}
                  {localProfileData.lastPasswordChange && (
                    <div className="flex items-center space-x-2 text-sm text-gray-500">
                      <ShieldCheckIcon className="w-4 h-4" />
                      <span>Password last changed: {localProfileData.lastPasswordChange}</span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="mt-8 pt-6 border-t border-gray-200">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                {/* Status Indicator */}
                <div className="flex items-center space-x-2">
                  {isEditing && (
                    <div className="flex items-center space-x-2">
                      <div className={`w-2 h-2 rounded-full ${hasChanges ? 'bg-orange-500' : 'bg-gray-400'}`}></div>
                      <span className="text-sm text-gray-600">
                        {hasChanges ? 'You have unsaved changes' : 'No changes made'}
                      </span>
                    </div>
                  )}
                </div>

                {/* Action Buttons */}
                <div className="flex flex-col sm:flex-row gap-3">
                  {isEditing ? (
                    <>
                      <button
                        onClick={() => {
                          setIsEditing(false);
                          setHasChanges(false);
                          // Reset to saved data from context
                          if (profileData) {
                            setLocalProfileData(profileData);
                          }
                        }}
                        className="px-6 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 transition-colors"
                      >
                        Cancel
                      </button>
                      <button
                        onClick={handleSaveChanges}
                        className={`px-8 py-3 text-sm font-semibold text-white rounded-lg transition-all duration-200 flex items-center space-x-2 ${
                          hasChanges 
                            ? 'bg-teal-600 hover:bg-teal-700 shadow-lg hover:shadow-xl transform hover:scale-105' 
                            : 'bg-gray-400 cursor-not-allowed'
                        }`}
                        disabled={!hasChanges}
                      >
                        <CheckIcon className="w-5 h-5" />
                        <span className="font-bold">{hasChanges ? 'Save Changes' : 'No Changes'}</span>
                      </button>
                    </>
                  ) : (
                    <button
                      onClick={() => setIsEditing(true)}
                      className="px-6 py-2 text-sm font-medium text-white bg-teal-600 rounded-md hover:bg-teal-700 transition-colors flex items-center space-x-2 shadow-md"
                    >
                      <PencilIcon className="w-4 h-4" />
                      <span>Edit Profile</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Floating Save Button - Only shows when editing and has changes */}
        {isEditing && hasChanges && (
          <div className="fixed bottom-6 right-6 z-50">
            <button
              onClick={handleSaveChanges}
              className="bg-teal-600 hover:bg-teal-700 text-white px-6 py-3 rounded-full shadow-lg hover:shadow-xl transition-all duration-200 flex items-center space-x-2"
            >
              <CheckIcon className="w-5 h-5" />
              <span className="font-medium">Save Changes</span>
            </button>
          </div>
        )}

        {/* Floating Save Button */}
        {hasChanges && (
          <div className="fixed bottom-6 right-6 z-50">
            <button
              onClick={handleSaveChanges}
              className="bg-teal-600 hover:bg-teal-700 text-white px-6 py-3 rounded-full shadow-lg hover:shadow-xl transition-all duration-200 flex items-center space-x-2 transform hover:scale-105"
            >
              <CheckIcon className="w-5 h-5" />
              <span className="font-semibold">Save Changes</span>
            </button>
          </div>
        )}

        {/* Toast Notification */}
        {toast && (
          <div className={`fixed top-4 right-4 z-50 p-4 rounded-md shadow-lg ${
            toast.type === 'success' 
              ? 'bg-green-100 text-green-800 border border-green-200' 
              : 'bg-red-100 text-red-800 border border-red-200'
          }`}>
            <div className="flex items-center">
              {toast.type === 'success' ? (
                <CheckIcon className="w-5 h-5 mr-2" />
              ) : (
                <XMarkIcon className="w-5 h-5 mr-2" />
              )}
              <span className="text-sm font-medium">{toast.message}</span>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
