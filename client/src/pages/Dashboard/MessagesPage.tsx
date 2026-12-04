import React, { useState, useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  MessageSquare,
  Send,
  User,
  ShieldCheck,
  Search,
  Repeat,
  Clock,
  Sparkles,
} from 'lucide-react';
import { api } from '../../api/client';
import { Message } from '../../types';

export const MessagesPage: React.FC = () => {
  const { user } = useAuth();
  const location = useLocation();

  const [conversations, setConversations] = useState<any[]>([]);
  const [selectedPeer, setSelectedPeer] = useState<any | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputContent, setInputContent] = useState('');
  const [isLoadingMessages, setIsLoadingMessages] = useState(false);
  const [isSending, setIsSending] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Load conversations list
  const fetchConversations = async () => {
    try {
      const data = await api.get<{ conversations: any[] }>('/messages/conversations');
      setConversations(data.conversations || []);
    } catch (err) {
      console.error('Failed to load conversations:', err);
    }
  };

  useEffect(() => {
    fetchConversations();
  }, [user]);

  // Handle URL query ?peer=<id>
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const peerId = params.get('peer');
    if (peerId) {
      loadPeerChat(peerId);
    } else if (conversations.length > 0 && !selectedPeer) {
      loadPeerChat(conversations[0].peer.id);
    }
  }, [location.search, conversations]);

  // Load specific peer chat
  const loadPeerChat = async (peerId: string) => {
    setIsLoadingMessages(true);
    try {
      const data = await api.get<{ peer: any; messages: Message[] }>(`/messages/${peerId}`);
      setSelectedPeer(data.peer);
      setMessages(data.messages || []);
      // Refresh conversations to update unread counts
      fetchConversations();
    } catch (err) {
      console.error('Failed to load peer messages:', err);
    } finally {
      setIsLoadingMessages(false);
    }
  };

  // Scroll to bottom on new message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Send message
  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputContent.trim() || !selectedPeer || isSending) return;

    const content = inputContent.trim();
    setInputContent('');
    setIsSending(true);

    try {
      const data = await api.post<{ message: Message }>('/messages', {
        receiverId: selectedPeer.id,
        content,
      });

      setMessages((prev) => [...prev, data.message]);
      fetchConversations();
    } catch (err) {
      alert('Failed to send message.');
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="pb-3 border-b border-cream-400">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-forest-900 tracking-tight">
          Peer Messaging & Session Coordination
        </h1>
        <p className="text-xs sm:text-sm text-forest-600 mt-1">
          Chat directly with tutors and learners to finalize session locations and discuss coursework.
        </p>
      </div>

      <div className="bg-white rounded-3xl border border-cream-400 shadow-card overflow-hidden grid grid-cols-1 md:grid-cols-3 min-h-[600px]">
        {/* Left Column: Conversations List */}
        <div className="border-r border-cream-300 flex flex-col bg-cream-100/50">
          <div className="p-4 border-b border-cream-300 font-bold text-xs text-forest-800">
            <span>Conversations</span>
          </div>

          <div className="flex-1 overflow-y-auto divide-y divide-cream-200">
            {conversations.length === 0 ? (
              <div className="p-8 text-center text-xs text-forest-500">
                No active chat conversations yet.
              </div>
            ) : (
              conversations.map((conv) => {
                const isSelected = selectedPeer?.id === conv.peer.id;
                return (
                  <div
                    key={conv.peer.id}
                    onClick={() => loadPeerChat(conv.peer.id)}
                    className={`p-4 cursor-pointer transition-colors flex items-center gap-3 ${
                      isSelected
                        ? 'bg-cream-300 border-l-4 border-forest-800'
                        : 'hover:bg-cream-200/60'
                    }`}
                  >
                    <div className="w-10 h-10 rounded-full overflow-hidden bg-forest-800 text-cream-200 flex items-center justify-center font-bold text-xs shrink-0">
                      {conv.peer.avatarUrl ? (
                        <img src={conv.peer.avatarUrl} alt={conv.peer.fullName} className="w-full h-full object-cover" />
                      ) : (
                        conv.peer.fullName.charAt(0)
                      )}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <p className="text-xs font-bold text-forest-900 truncate">
                          {conv.peer.fullName}
                        </p>
                        {conv.unreadCount > 0 && (
                          <span className="w-4 h-4 rounded-full bg-terracotta-500 text-white text-[10px] font-bold flex items-center justify-center">
                            {conv.unreadCount}
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-forest-600 truncate mt-0.5">
                        {conv.lastMessage.isSender ? 'You: ' : ''}
                        {conv.lastMessage.content}
                      </p>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Right Column: Chat History & Input */}
        <div className="md:col-span-2 flex flex-col bg-white">
          {selectedPeer ? (
            <>
              {/* Chat Peer Header */}
              <div className="p-4 border-b border-cream-300 flex items-center justify-between bg-cream-100/60">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full overflow-hidden bg-forest-800 text-cream-200 flex items-center justify-center font-bold text-xs">
                    {selectedPeer.avatarUrl ? (
                      <img src={selectedPeer.avatarUrl} alt={selectedPeer.fullName} className="w-full h-full object-cover" />
                    ) : (
                      selectedPeer.fullName.charAt(0)
                    )}
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5">
                      <p className="text-xs font-bold text-forest-900">{selectedPeer.fullName}</p>
                      {selectedPeer.isVerified && (
                        <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                      )}
                    </div>
                    <p className="text-[11px] text-forest-500">{selectedPeer.department}</p>
                  </div>
                </div>

                <span className="text-[11px] bg-forest-50 text-forest-800 px-2.5 py-1 rounded-full border border-forest-200 font-semibold">
                  {selectedPeer.collegeName || 'Verified Campus Peer'}
                </span>
              </div>

              {/* Messages Area */}
              <div className="flex-1 p-6 overflow-y-auto space-y-3 bg-cream-50/50">
                {isLoadingMessages ? (
                  <div className="text-center py-12 text-xs text-forest-500">
                    Loading conversation...
                  </div>
                ) : messages.length === 0 ? (
                  <div className="text-center py-12 text-xs text-forest-500 space-y-1">
                    <p>This is the start of your peer chat with {selectedPeer.fullName}.</p>
                    <p className="text-[11px] text-forest-400">Say hello and propose a study topic!</p>
                  </div>
                ) : (
                  messages.map((m) => {
                    const isMe = m.senderId === user?.id;
                    return (
                      <div
                        key={m.id}
                        className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}
                      >
                        <div
                          className={`max-w-md px-4 py-2.5 rounded-2xl text-xs sm:text-sm leading-relaxed shadow-subtle ${
                            isMe
                              ? 'bg-forest-800 text-cream-200 rounded-br-none'
                              : 'bg-white text-forest-900 border border-cream-400 rounded-bl-none'
                          }`}
                        >
                          {m.content}
                        </div>
                        <span className="text-[10px] text-forest-400 mt-1 px-1">
                          {new Date(m.createdAt).toLocaleTimeString([], {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </span>
                      </div>
                    );
                  })
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Chat Input */}
              <form onSubmit={handleSendMessage} className="p-4 border-t border-cream-300 bg-white flex items-center gap-2">
                <input
                  type="text"
                  placeholder={`Message ${selectedPeer.fullName}...`}
                  value={inputContent}
                  onChange={(e) => setInputContent(e.target.value)}
                  className="flex-1 px-4 py-2.5 rounded-2xl bg-cream-100 border border-cream-400 text-xs sm:text-sm text-forest-900 focus:outline-none focus:ring-2 focus:ring-forest-800 focus:bg-white"
                />
                <button
                  type="submit"
                  disabled={!inputContent.trim() || isSending}
                  className="px-4 py-2.5 rounded-2xl bg-forest-800 hover:bg-forest-900 text-cream-200 font-bold text-xs shadow-subtle transition-colors disabled:opacity-50 flex items-center gap-1.5"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Send</span>
                </button>
              </form>
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center text-forest-500 space-y-2">
              <MessageSquare className="w-10 h-10 text-forest-400" />
              <p className="text-sm font-bold text-forest-800">Select a conversation to start chatting</p>
              <p className="text-xs text-forest-500">Coordinate library study pods or virtual meetings with peer scholars.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
