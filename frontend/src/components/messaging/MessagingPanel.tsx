'use client';

import { useState, useEffect } from 'react';
import { useMessaging } from '../../contexts/MessagingContext';
import { 
  XMarkIcon, 
  PaperAirplaneIcon, 
  UserCircleIcon,
  PhoneIcon,
  EnvelopeIcon,
  ClockIcon,
  CheckIcon,
  CheckCircleIcon
} from '@heroicons/react/24/outline';

export default function MessagingPanel() {
  const {
    messages,
    users,
    selectedUser,
    isMessagingOpen,
    unreadCount,
    sendMessage,
    selectUser,
    toggleMessaging,
    markAsRead,
    markAllAsRead
  } = useMessaging();

  const [newMessage, setNewMessage] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  // Filter users based on search term
  const filteredUsers = users.filter(user =>
    user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.contactNumber.includes(searchTerm) ||
    user.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Get messages for selected user
  const userMessages = selectedUser 
    ? messages.filter(msg => 
        (msg.senderId === selectedUser.id && msg.receiverId === 'admin') ||
        (msg.senderId === 'admin' && msg.receiverId === selectedUser.id)
      )
    : [];

  const handleSendMessage = () => {
    if (newMessage.trim() && selectedUser) {
      sendMessage(selectedUser.id, newMessage.trim());
      setNewMessage('');
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const formatTime = (timestamp: string) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const formatDate = (timestamp: string) => {
    const date = new Date(timestamp);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    if (date.toDateString() === today.toDateString()) {
      return 'Today';
    } else if (date.toDateString() === yesterday.toDateString()) {
      return 'Yesterday';
    } else {
      return date.toLocaleDateString();
    }
  };

  if (!isMessagingOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black bg-opacity-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-6xl h-[80vh] flex">
        {/* Users List */}
        <div className="w-1/3 border-r border-gray-200 flex flex-col">
          {/* Header */}
          <div className="p-4 border-b border-gray-200">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-gray-900">Messages</h2>
              <button
                onClick={toggleMessaging}
                className="p-2 text-gray-400 hover:text-gray-600 transition-colors"
              >
                <XMarkIcon className="w-5 h-5" />
              </button>
            </div>
            
            {/* Search */}
            <input
              type="text"
              placeholder="Search users..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-teal-500"
            />
          </div>

          {/* Users List */}
          <div className="flex-1 overflow-y-auto">
            {filteredUsers.map((user) => {
              const userUnreadCount = messages.filter(msg => 
                msg.receiverId === 'admin' && 
                msg.senderId === user.id && 
                !msg.isRead
              ).length;

              const lastMessage = messages
                .filter(msg => 
                  (msg.senderId === user.id && msg.receiverId === 'admin') ||
                  (msg.senderId === 'admin' && msg.receiverId === user.id)
                )
                .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())[0];

              return (
                <div
                  key={user.id}
                  onClick={() => selectUser(user)}
                  className={`p-4 border-b border-gray-100 cursor-pointer hover:bg-gray-50 transition-colors ${
                    selectedUser?.id === user.id ? 'bg-teal-50 border-teal-200' : ''
                  }`}
                >
                  <div className="flex items-center space-x-3">
                    <div className="relative">
                      <UserCircleIcon className="w-10 h-10 text-gray-400" />
                      {userUnreadCount > 0 && (
                        <div className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                          {userUnreadCount}
                        </div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <p className="text-sm font-medium text-gray-900 truncate">
                          {user.name}
                        </p>
                        {lastMessage && (
                          <p className="text-xs text-gray-500">
                            {formatTime(lastMessage.timestamp)}
                          </p>
                        )}
                      </div>
                      <div className="flex items-center space-x-2 mt-1">
                        <PhoneIcon className="w-3 h-3 text-gray-400" />
                        <p className="text-xs text-gray-500 truncate">
                          {user.contactNumber}
                        </p>
                      </div>
                      {lastMessage && (
                        <p className="text-xs text-gray-600 truncate mt-1">
                          {lastMessage.content}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Chat Area */}
        <div className="flex-1 flex flex-col">
          {selectedUser ? (
            <>
              {/* Chat Header */}
              <div className="p-4 border-b border-gray-200 bg-gray-50">
                <div className="flex items-center space-x-3">
                  <UserCircleIcon className="w-8 h-8 text-gray-400" />
                  <div>
                    <h3 className="text-lg font-medium text-gray-900">{selectedUser.name}</h3>
                    <div className="flex items-center space-x-4 text-sm text-gray-500">
                      <div className="flex items-center space-x-1">
                        <PhoneIcon className="w-4 h-4" />
                        <span>{selectedUser.contactNumber}</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <EnvelopeIcon className="w-4 h-4" />
                        <span>{selectedUser.email}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Messages */}
              <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {userMessages.length === 0 ? (
                  <div className="text-center text-gray-500 py-8">
                    <UserCircleIcon className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                    <p>No messages yet. Start a conversation!</p>
                  </div>
                ) : (
                  userMessages.map((message, index) => {
                    const isAdmin = message.senderId === 'admin';
                    const showDate = index === 0 || 
                      formatDate(message.timestamp) !== formatDate(userMessages[index - 1].timestamp);

                    return (
                      <div key={message.id}>
                        {showDate && (
                          <div className="text-center text-xs text-gray-500 py-2">
                            {formatDate(message.timestamp)}
                          </div>
                        )}
                        <div className={`flex ${isAdmin ? 'justify-end' : 'justify-start'}`}>
                          <div
                            className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
                              isAdmin
                                ? 'bg-teal-600 text-white'
                                : 'bg-gray-100 text-gray-900'
                            }`}
                          >
                            <p className="text-sm">{message.content}</p>
                            <div className="flex items-center justify-between mt-1">
                              <p className="text-xs opacity-75">
                                {formatTime(message.timestamp)}
                              </p>
                              {isAdmin && (
                                <CheckIcon className="w-3 h-3 opacity-75" />
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

              {/* Message Input */}
              <div className="p-4 border-t border-gray-200">
                <div className="flex space-x-2">
                  <input
                    type="text"
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    onKeyPress={handleKeyPress}
                    placeholder="Type a message..."
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-teal-500"
                  />
                  <button
                    onClick={handleSendMessage}
                    disabled={!newMessage.trim()}
                    className="px-4 py-2 bg-teal-600 text-white rounded-md hover:bg-teal-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    <PaperAirplaneIcon className="w-5 h-5" />
                  </button>
                </div>
              </div>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center text-gray-500">
              <div className="text-center">
                <UserCircleIcon className="w-16 h-16 mx-auto mb-4 text-gray-300" />
                <p className="text-lg">Select a user to start messaging</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
