'use client';

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';

export interface ProfileData {
  name: string;
  email: string;
  contactNumber: string;
  role: string;
  profilePicture?: string;
  notificationsEnabled: boolean;
  lastLogin: string;
  password?: string;
  lastPasswordChange?: string;
  notificationSettings: {
    emailNotifications: boolean;
    smsNotifications: boolean;
    inAppNotifications: boolean;
    frequency: 'immediate' | 'daily' | 'weekly';
  };
}

interface ProfileContextType {
  profileData: ProfileData;
  updateProfile: (updates: Partial<ProfileData>) => void;
  updatePassword: (newPassword: string) => void;
  isLoading: boolean;
}

const ProfileContext = createContext<ProfileContextType | undefined>(undefined);

export function ProfileProvider({ children }: { children: ReactNode }) {
  const [profileData, setProfileData] = useState<ProfileData>({
    name: '',
    email: '',
    contactNumber: '',
    role: 'admin',
    profilePicture: '',
    notificationsEnabled: true,
    lastLogin: new Date().toISOString(),
    password: '',
    lastPasswordChange: new Date().toISOString(),
    notificationSettings: {
      emailNotifications: true,
      smsNotifications: false,
      inAppNotifications: true,
      frequency: 'immediate'
    }
  });
  const [isLoading, setIsLoading] = useState(true);

  // Load profile data from localStorage on mount
  useEffect(() => {
    const loadProfileData = () => {
      try {
        const savedProfile = localStorage.getItem('userProfile');
        const userName = localStorage.getItem('userName');
        const userEmail = localStorage.getItem('userEmail');
        const userRole = localStorage.getItem('userRole');
        const userContact = localStorage.getItem('userContactNumber');
        const userNotifications = localStorage.getItem('userNotificationsEnabled');
        const userLastLogin = localStorage.getItem('userLastLogin');
        const userPassword = localStorage.getItem('userPassword');
        const userLastPasswordChange = localStorage.getItem('userLastPasswordChange');

        if (savedProfile) {
          const parsedProfile = JSON.parse(savedProfile);
          setProfileData(parsedProfile);
        } else {
          // Initialize with default values or from individual localStorage items
          const defaultProfile: ProfileData = {
            name: userName || '',
            email: userEmail || '',
            contactNumber: userContact || '',
            role: userRole || 'admin',
            profilePicture: '',
            notificationsEnabled: userNotifications ? JSON.parse(userNotifications) : true,
            lastLogin: userLastLogin || new Date().toISOString(),
            password: userPassword || '',
            lastPasswordChange: userLastPasswordChange || new Date().toISOString(),
            notificationSettings: {
              emailNotifications: true,
              smsNotifications: false,
              inAppNotifications: true,
              frequency: 'immediate'
            }
          };
          setProfileData(defaultProfile);
          // Save the consolidated profile
          localStorage.setItem('userProfile', JSON.stringify(defaultProfile));
        }
      } catch (error) {
        console.error('Error loading profile data:', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadProfileData();
  }, []);

  // Save profile data to localStorage whenever it changes
  useEffect(() => {
    if (!isLoading) {
      localStorage.setItem('userProfile', JSON.stringify(profileData));
      
      // Also save individual items for backward compatibility
      localStorage.setItem('userName', profileData.name);
      localStorage.setItem('userEmail', profileData.email);
      localStorage.setItem('userRole', profileData.role);
      localStorage.setItem('userContactNumber', profileData.contactNumber);
      localStorage.setItem('userNotificationsEnabled', JSON.stringify(profileData.notificationsEnabled));
      localStorage.setItem('userLastLogin', profileData.lastLogin);
      if (profileData.password) {
        localStorage.setItem('userPassword', profileData.password);
      }
      if (profileData.lastPasswordChange) {
        localStorage.setItem('userLastPasswordChange', profileData.lastPasswordChange);
      }

      // Dispatch storage event to notify other components
      window.dispatchEvent(new Event('storage'));
    }
  }, [profileData, isLoading]);

  const updateProfile = (updates: Partial<ProfileData>) => {
    setProfileData(prev => ({ ...prev, ...updates }));
  };

  const updatePassword = (newPassword: string) => {
    setProfileData(prev => ({
      ...prev,
      password: newPassword,
      lastPasswordChange: new Date().toISOString()
    }));
  };

  const value = {
    profileData,
    updateProfile,
    updatePassword,
    isLoading
  };

  return (
    <ProfileContext.Provider value={value}>
      {children}
    </ProfileContext.Provider>
  );
}

export function useProfile() {
  const context = useContext(ProfileContext);
  if (context === undefined) {
    throw new Error('useProfile must be used within a ProfileProvider');
  }
  return context;
}
