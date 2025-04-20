// components/ChatSidebar.tsx
'use client';

import React, { useState, useEffect } from 'react';
import { getSession } from '@/lib/session';
import { User, MessageSquare, PlusCircle } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import Link from 'next/link';

interface Chatroom {
  id: string;
  name: string;
  lastMessage?: string;
  lastMessageTime?: Date;
  unreadCount?: number;
  avatar?: string;
}

const ChatSidebar = ({ currentRoomId }: { currentRoomId: string }) => {
  const [userId, setUserId] = useState('');
  const [chatrooms, setChatrooms] = useState<Chatroom[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchUserSession = async () => {
      const session = await getSession();
      if (session?.user.id) {
        setUserId(session.user.id);
      }
    };
    fetchUserSession();
  }, []);

  useEffect(() => {
    if (!userId) return;


    const fetchChatrooms = async () => {
      try {
      
        await new Promise(resolve => setTimeout(resolve, 500));
        
        const mockChatrooms: Chatroom[] = [
          {
            id: '1',
            name: 'Legal Consultation',
            lastMessage: 'How can I help you today?',
            lastMessageTime: new Date(Date.now() - 1000 * 60 * 5),
            unreadCount: 2,
            avatar: '/lawyer-avatar.jpg'
          },
          {
            id: '2',
            name: 'Support Team',
            lastMessage: 'Your issue has been resolved',
            lastMessageTime: new Date(Date.now() - 1000 * 60 * 60),
            unreadCount: 0
          },
          {
            id: '3',
            name: 'John Doe',
            lastMessage: 'Thanks for the information!',
            lastMessageTime: new Date(Date.now() - 1000 * 60 * 60 * 24),
            unreadCount: 5
          }
        ];
        
        setChatrooms(mockChatrooms);
        setIsLoading(false);
      } catch (error) {
        console.error('Error fetching chatrooms:', error);
        setIsLoading(false);
      }
    };

    fetchChatrooms();
  }, [userId]);

  const formatTime = (date?: Date) => {
    if (!date) return '';
    return new Date(date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const formatDate = (date?: Date) => {
    if (!date) return '';
    const today = new Date();
    const messageDate = new Date(date);
    
    if (messageDate.toDateString() === today.toDateString()) {
      return formatTime(date);
    } else if (messageDate.getFullYear() === today.getFullYear()) {
      return messageDate.toLocaleDateString([], { month: 'short', day: 'numeric' });
    } else {
      return messageDate.toLocaleDateString([], { year: 'numeric', month: 'short', day: 'numeric' });
    }
  };

  return (
    <div className="w-72 h-full border-r border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 flex flex-col">
      {/* Sidebar Header */}
      <div className="p-4 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between">
        <h2 className="text-xl font-semibold">Chats</h2>
        <Button variant="ghost" size="icon" className="rounded-full">
          <PlusCircle className="h-5 w-5" />
        </Button>
      </div>

      {/* Chatrooms List */}
      <div className="flex-1 overflow-y-auto">
        {isLoading ? (
          <div className="flex justify-center items-center h-full">
            <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-primary"></div>
          </div>
        ) : (
          <div className="divide-y divide-gray-200 dark:divide-gray-700">
            {chatrooms.map((chatroom) => (
              <Link 
                key={chatroom.id} 
                href={`/chat/${chatroom.id}`}
                className={`block p-4 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors ${currentRoomId === chatroom.id ? 'bg-gray-100 dark:bg-gray-700' : ''}`}
              >
                <div className="flex items-center space-x-3">
                  <Avatar>
                    <AvatarImage src={chatroom.avatar} />
                    <AvatarFallback>
                      {chatroom.name.charAt(0).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-center">
                      <h3 className="font-medium truncate">{chatroom.name}</h3>
                      <span className="text-xs text-gray-500 dark:text-gray-400">
                        {formatDate(chatroom.lastMessageTime)}
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <p className="text-sm text-gray-500 dark:text-gray-400 truncate">
                        {chatroom.lastMessage}
                      </p>
                      {chatroom.unreadCount && chatroom.unreadCount > 0 ? (
                        <span className="bg-primary text-primary-foreground text-xs rounded-full h-5 w-5 flex items-center justify-center">
                          {chatroom.unreadCount}
                        </span>
                      ) : null}
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>

      {/* User Profile */}
      <div className="p-4 border-t border-gray-200 dark:border-gray-700">
        <div className="flex items-center space-x-3">
          <Avatar>
            <AvatarImage src="/user-avatar.jpg" />
            <AvatarFallback>
              <User className="h-5 w-5" />
            </AvatarFallback>
          </Avatar>
          <div>
            <h3 className="font-medium">Your Profile</h3>
            <p className="text-sm text-gray-500 dark:text-gray-400">Online</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChatSidebar;