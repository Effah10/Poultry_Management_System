'use client';

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';

export interface Message {
  id: string;
  senderId: string;
  receiverId: string;
  content: string;
  timestamp: string;
  isRead: boolean;
  type: 'admin' | 'user';
}

export interface User {
  id: string;
  name: string;
  contactNumber: string;
  email: string;
  isActive: boolean;
  lastSeen: string;
}

interface MessagingContextType {
  messages: Message[];
  users: User[];
  selectedUser: User | null;
  isMessagingOpen: boolean;
  unreadCount: number;
  sendMessage: (receiverId: string, content: string) => void;
  selectUser: (user: User) => void;
  toggleMessaging: () => void;
  markAsRead: (messageId: string) => void;
  markAllAsRead: () => void;
  addUser: (user: Omit<User, 'id'>) => void;
  updateUser: (userId: string, updates: Partial<User>) => void;
}

const MessagingContext = createContext<MessagingContextType | undefined>(undefined);

export function MessagingProvider({ children }: { children: ReactNode }) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [isMessagingOpen, setIsMessagingOpen] = useState(false);

  // Load data from localStorage on mount
  useEffect(() => {
    const savedMessages = localStorage.getItem('messages');
    const savedUsers = localStorage.getItem('messagingUsers');
    
    if (savedMessages) {
      setMessages(JSON.parse(savedMessages));
    }
    
    if (savedUsers) {
      setUsers(JSON.parse(savedUsers));
    } else {
      // Initialize with some sample users
      const sampleUsers: User[] = [
        {
          id: '1',
          name: 'John Doe',
          contactNumber: '+1234567890',
          email: 'john@example.com',
          isActive: true,
          lastSeen: new Date().toISOString()
        },
        {
          id: '2',
          name: 'Jane Smith',
          contactNumber: '+0987654321',
          email: 'jane@example.com',
          isActive: true,
          lastSeen: new Date().toISOString()
        }
      ];
      setUsers(sampleUsers);
      localStorage.setItem('messagingUsers', JSON.stringify(sampleUsers));
    }
  }, []);

  // Save messages to localStorage whenever messages change
  useEffect(() => {
    localStorage.setItem('messages', JSON.stringify(messages));
  }, [messages]);

  // Save users to localStorage whenever users change
  useEffect(() => {
    localStorage.setItem('messagingUsers', JSON.stringify(users));
  }, [users]);

  const unreadCount = messages.filter(msg => !msg.isRead && msg.type === 'user').length;

  const sendMessage = (receiverId: string, content: string) => {
    const newMessage: Message = {
      id: Date.now().toString(),
      senderId: 'admin',
      receiverId,
      content,
      timestamp: new Date().toISOString(),
      isRead: true,
      type: 'admin'
    };

    setMessages(prev => [...prev, newMessage]);
  };

  const selectUser = (user: User) => {
    setSelectedUser(user);
    // Mark all messages from this user as read
    setMessages(prev => 
      prev.map(msg => 
        msg.receiverId === user.id && msg.type === 'user' 
          ? { ...msg, isRead: true }
          : msg
      )
    );
  };

  const toggleMessaging = () => {
    setIsMessagingOpen(prev => !prev);
  };

  const markAsRead = (messageId: string) => {
    setMessages(prev => 
      prev.map(msg => 
        msg.id === messageId ? { ...msg, isRead: true } : msg
      )
    );
  };

  const markAllAsRead = () => {
    setMessages(prev => 
      prev.map(msg => ({ ...msg, isRead: true }))
    );
  };

  const addUser = (userData: Omit<User, 'id'>) => {
    const newUser: User = {
      ...userData,
      id: Date.now().toString()
    };
    setUsers(prev => [...prev, newUser]);
  };

  const updateUser = (userId: string, updates: Partial<User>) => {
    setUsers(prev => 
      prev.map(user => 
        user.id === userId ? { ...user, ...updates } : user
      )
    );
  };

  const value = {
    messages,
    users,
    selectedUser,
    isMessagingOpen,
    unreadCount,
    sendMessage,
    selectUser,
    toggleMessaging,
    markAsRead,
    markAllAsRead,
    addUser,
    updateUser
  };

  return (
    <MessagingContext.Provider value={value}>
      {children}
    </MessagingContext.Provider>
  );
}

export function useMessaging() {
  const context = useContext(MessagingContext);
  if (context === undefined) {
    throw new Error('useMessaging must be used within a MessagingProvider');
  }
  return context;
}
