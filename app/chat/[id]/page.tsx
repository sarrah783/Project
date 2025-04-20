'use client';
import React, { useEffect, useState, useMemo, useRef, use } from 'react';
import io from 'socket.io-client';
import { getSession } from '@/lib/session';
import { Send, Paperclip, User, Clock, ChevronDown, Loader2 } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import ChatSidebar from '../_components/chatsidebar';

interface ChatroomParams {
  id: string;
}

interface Message {
  id: string;
  content: string;
  createdAt: Date;
  sender: {
    id: string;
    name: string;
    avatar?: string;
  };

}

const ChatComponent = ({ params }: { params: Promise<ChatroomParams> }) => {
  const { id: roomId } = use(params);
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [userId, setUserId] = useState('');
  const [isConnected, setIsConnected] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [isLoadingHistory, setIsLoadingHistory] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const socket = useMemo(() => {
    if (!userId) return null;
    return io('http://localhost:4002', {
      withCredentials: true,
    });
  }, [userId]);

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
    if (!socket || !userId || !roomId) return;

    // Événements Socket.IO
    const onConnect = () => setIsConnected(true);
    const onMessageHistory = (historyMessages: Message[]) => {
      setMessages(historyMessages);
      setIsLoadingHistory(false);
    };
    const onNewMessage = (message: Message) => {
      setMessages(prev => [...prev, message]);
    };
    const onUserTyping = ({ isTyping }: { isTyping: boolean }) => {
      setIsTyping(isTyping);
    };
    const onError = (error: { message: string }) => {
      console.error('Error:', error.message);
    };

    socket.on('connect', onConnect);
    socket.on('messageHistory', onMessageHistory);
    socket.on('newMessage', onNewMessage);
    socket.on('userTyping', onUserTyping);
    socket.on('error', onError);

  
    socket.emit('joinRoom', { roomId, userId });

    return () => {
      socket.off('connect', onConnect);
      socket.off('messageHistory', onMessageHistory);
      socket.off('newMessage', onNewMessage);
      socket.off('userTyping', onUserTyping);
      socket.off('error', onError);
      socket.disconnect();
    };
  }, [socket, userId, roomId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = () => {
    if (!socket || !newMessage.trim()) return;

    const messageData = {
      roomId,
      senderId: userId,
      content: newMessage,
    };

    socket.emit('sendMessage', messageData);
    setNewMessage('');
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    } else {
      socket?.emit('typing', { roomId, isTyping: true });
    }
  };

  const formatTime = (date: Date) => {
    return new Date(date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className="flex h-screen bg-gray-50 dark:bg-gray-900">

    <ChatSidebar currentRoomId={roomId} />
    

    <div className="flex-1 flex flex-col">
   
     
      <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 p-4 flex items-center justify-between">
     
        <div className="flex items-center space-x-3">
          <Avatar>
            <AvatarImage src="/lawyer-avatar.jpg" />
            <AvatarFallback>L</AvatarFallback>
          </Avatar>
          <div>
            <h2 className="font-semibold text-lg">Legal Consultation</h2>
            <div className="flex items-center space-x-2">
              <span className={`h-3 w-3 rounded-full ${isConnected ? 'bg-green-500' : 'bg-red-500'}`}></span>
              <span className="text-sm text-gray-500 dark:text-gray-400">
                {isConnected ? 'Online' : 'Connecting...'}
              </span>
            </div>
          </div>
        </div>
        <Button variant="ghost" size="icon">
          <ChevronDown className="h-5 w-5" />
        </Button>
      </div>

      <div className="flex-1 p-4 overflow-y-auto" style={{ scrollBehavior: 'smooth' }}>
        {isLoadingHistory ? (
          <div className="flex justify-center items-center h-full">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : (
          <div className="space-y-4">
            {messages.map((message) => (
              <div
                key={message.id}
                className={`flex ${message.sender.id === userId ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-xs md:max-w-md lg:max-w-lg rounded-lg p-3 ${message.sender.id === userId 
                    ? 'bg-primary text-primary-foreground' 
                    : 'bg-gray-100 dark:bg-gray-700'}`}
                >
                  <div className="flex items-center space-x-2 mb-1">
                    {message.sender.id !== userId && (
                      <span className="font-semibold">{message.sender.name}</span>
                    )}
                    <span className="text-xs opacity-70 flex items-center">
                      <Clock className="h-3 w-3 mr-1" />
                      {formatTime(message.createdAt)}
                    </span>
                  </div>
                  <p className="whitespace-pre-wrap">{message.content}</p>
                </div>
              </div>
            ))}
            {isTyping && (
              <div className="flex justify-start">
                <div className="bg-gray-100 dark:bg-gray-700 rounded-lg p-3">
                  <div className="flex space-x-1">
                    <div className="h-2 w-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                    <div className="h-2 w-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                    <div className="h-2 w-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>
        )}
      </div>

      <div className="bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 p-4">
        <div className="flex items-end space-x-2">
          <Button 
            variant="ghost" 
            size="icon"
            className="relative group"
            aria-label="Attach file"
          >
            <Paperclip className="h-5 w-5" />
            <span className="absolute -top-8 bg-gray-800 text-white text-xs rounded py-1 px-2 opacity-0 group-hover:opacity-100 transition-opacity">
              Attach file
            </span>
          </Button>
          <div className="flex-1 relative">
            <Input
              value={newMessage}
              onChange={(e) => {
                setNewMessage(e.target.value);
                socket?.emit('typing', { roomId, isTyping: !!e.target.value });
              }}
              onKeyDown={handleKeyDown}
              placeholder="Type your message..."
              className="pr-12 resize-none"
            />
          </div>
          <Button 
            onClick={handleSendMessage} 
            disabled={!newMessage.trim()}
            className="h-10 w-10"
            aria-label="Send message"
          >
            <Send className="h-5 w-5" />
          </Button>
        </div>
      </div>
    </div>  </div>
  );
};

export default ChatComponent;