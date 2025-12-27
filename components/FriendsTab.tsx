
import React, { useState, useMemo, useRef, useEffect } from 'react';
import { Users, Plus, X, Trophy, Medal, Crown, Flame, User, Search, Briefcase, ChevronRight, Camera, Image as ImageIcon, MessageSquare, Send, Mic, Play, Square, Paperclip, Globe, Wallet, Coins, Target, TrendingUp, PieChart, Star, LayoutGrid } from 'lucide-react';
import { Clan, ClanMember, ChatMessage, Investment } from '../types';

interface FriendsTabProps {
  userName: string;
  clans: Clan[];
  setClans: React.Dispatch<React.SetStateAction<Clan[]>>;
  userNetWorth: number;
  userStreak: number;
}

const MOCK_PUBLIC_CLANS: Clan[] = [
  {
    id: 'public-1',
    name: 'Wilki z Wall Street',
    tag: '#WOLF',
    description: 'Agresywne inwestowanie i maksymalne zyski.',
    icon: '🐺',
    members: [
      { 
        id: 'p1', 
        name: 'Jordan', 
        netWorth: 500000, 
        streak: 120, 
        role: 'Leader', 
        availableCash: 45000, 
        investedValue: 455000, 
        financialGoal: 1000000,
        investments: [
          { id: 'i1', name: 'Nvidia', quantity: 150, currentPrice: 2800, amount: 420000, category: 'akcje', date: '2024-01-01' },
          { id: 'i2', name: 'Złoto (sztabki)', quantity: 0.1, currentPrice: 350000, amount: 35000, category: 'złoto', date: '2024-02-15' }
        ]
      },
      { 
        id: 'p2', 
        name: 'Donnie', 
        netWorth: 120000, 
        streak: 45, 
        role: 'Elder', 
        availableCash: 12000, 
        investedValue: 108000, 
        financialGoal: 250000,
        investments: [
          { id: 'i3', name: 'Tesla', quantity: 20, currentPrice: 1500, amount: 30000, category: 'akcje', date: '2024-03-01' },
          { id: 'i4', name: 'Srebro', quantity: 5, currentPrice: 15600, amount: 78000, category: 'srebro', date: '2024-01-10' }
        ]
      }
    ],
    messages: []
  },
  {
    id: 'public-2',
    name: 'Klub Milionerów',
    tag: '#GOLD',
    description: 'Ekskluzywna grupa dla osób ceniących dyscyplinę.',
    icon: '💰',
    members: [
      { 
        id: 'p3', 
        name: 'Marek', 
        netWorth: 1000000, 
        streak: 365, 
        role: 'Leader', 
        availableCash: 150000, 
        investedValue: 850000, 
        financialGoal: 2000000,
        investments: [
          { id: 'i5', name: 'S&P 500 ETF', quantity: 400, currentPrice: 2125, amount: 850000, category: 'akcje', date: '2023-12-01' }
        ]
      }
    ],
    messages: []
  }
];

const FriendsTab: React.FC<FriendsTabProps> = ({ userName, clans, setClans, userNetWorth, userStreak }) => {
  const [activeClanId, setActiveClanId] = useState<string | null>(clans.length > 0 ? clans[0].id : null);
  const [isCreatingClan, setIsCreatingClan] = useState(false);
  const [isJoiningClan, setIsJoiningClan] = useState(false);
  const [joinSearchQuery, setJoinSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<'scoreboard' | 'chat'>('scoreboard');
  
  const [newClanName, setNewClanName] = useState('');
  const [newClanTag, setNewClanTag] = useState('');
  const [newClanIcon, setNewClanIcon] = useState('🏆');

  // Member profile preview state
  const [selectedMember, setSelectedMember] = useState<ClanMember | null>(null);
  
  // Chat states
  const [chatInput, setChatInput] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const chatEndRef = useRef<HTMLDivElement>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);
  
  const activeClan = useMemo(() => clans.find(c => c.id === activeClanId) || null, [clans, activeClanId]);

  useEffect(() => {
    if (viewMode === 'chat') {
      chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [viewMode, activeClan?.messages]);

  const sortedMembers = useMemo(() => {
    if (!activeClan) return [];
    
    const membersWithUser = [
      ...activeClan.members,
      { 
        id: 'me', 
        name: userName, 
        netWorth: userNetWorth, 
        streak: userStreak, 
        role: 'Member' as const, 
        isCurrentUser: true,
        availableCash: userNetWorth * 0.2, 
        investedValue: userNetWorth * 0.8,
        financialGoal: userNetWorth * 1.5,
        investments: [] // In actual app, this would come from a global state
      }
    ];
    const uniqueMembers = Array.from(new Map(membersWithUser.map(m => [m.id === 'me' ? 'me' : m.id, m])).values());
    return uniqueMembers.sort((a, b) => b.netWorth - a.netWorth);
  }, [activeClan, userName, userNetWorth, userStreak]);

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setNewClanIcon(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const handleSendImage = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file && activeClanId) {
      const reader = new FileReader();
      reader.onloadend = () => {
        addMessage({
          type: 'image',
          content: reader.result as string
        });
      };
      reader.readAsDataURL(file);
    }
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      mediaRecorderRef.current = recorder;
      audioChunksRef.current = [];

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) audioChunksRef.current.push(e.data);
      };

      recorder.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        const reader = new FileReader();
        reader.onloadend = () => {
          addMessage({
            type: 'audio',
            content: reader.result as string
          });
        };
        reader.readAsDataURL(audioBlob);
        stream.getTracks().forEach(track => track.stop());
      };

      recorder.start();
      setIsRecording(true);
    } catch (err) {
      console.error("Recording error:", err);
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  const addMessage = (msg: Partial<ChatMessage>) => {
    if (!activeClanId) return;
    const newMessage: ChatMessage = {
      id: Math.random().toString(36).substr(2, 9),
      senderId: 'me',
      senderName: userName,
      type: msg.type || 'text',
      content: msg.content || '',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setClans(prev => prev.map(c => {
      if (c.id === activeClanId) {
        return { ...c, messages: [...c.messages, newMessage] };
      }
      return c;
    }));
  };

  const handleSendMessage = () => {
    if (!chatInput.trim()) return;
    addMessage({ type: 'text', content: chatInput });
    setChatInput('');
  };

  const handleCreateClan = () => {
    if (!newClanName.trim() || !newClanTag.trim()) return;
    const newClan: Clan = {
      id: Math.random().toString(36).substr(2, 9),
      name: newClanName,
      tag: `#${newClanTag.toUpperCase()}`,
      description: 'Nowy klan aspirujących rekinów.',
      icon: newClanIcon,
      members: [],
      messages: [],
    };
    setClans(prev => [...prev, newClan]);
    setActiveClanId(newClan.id);
    setIsCreatingClan(false);
    setNewClanName('');
    setNewClanTag('');
    setNewClanIcon('🏆');
  };

  const handleJoinClan = (clan: Clan) => {
    const alreadyExists = clans.some(c => c.id === clan.id);
    if (!alreadyExists) {
      setClans(prev => [...prev, clan]);
    }
    setActiveClanId(clan.id);
    setIsJoiningClan(false);
  };

  const renderIcon = (icon: string, size: 'sm' | 'lg' | 'chat') => {
    const isImage = icon.startsWith('data:image');
    const sizeClasses = {
      'lg': 'w-24 h-24 text-4xl',
      'sm': 'w-10 h-10 text-xl',
      'chat': 'w-8 h-8 text-xs'
    }[size];
    
    return (
      <div className={`${sizeClasses} rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center overflow-hidden shrink-0 shadow-lg`}>
        {isImage ? (
          <img src={icon} alt="Clan Logo" className="w-full h-full object-cover" />
        ) : (
          <span>{icon}</span>
        )}
      </div>
    );
  };

  const renderInvestmentIcon = (category: string) => {
    switch (category) {
      case 'akcje': return <PieChart size={14} />;
      case 'złoto': return <Star size={14} />;
      case 'srebro': return <Coins size={14} />;
      default: return <LayoutGrid size={14} />;
    }
  };

  const renderChat = () => {
    if (!activeClan) return null;
    return (
      <div className="flex flex-col h-full bg-[#0F1115] animate-in slide-in-from-right duration-300">
        <div className="p-6 border-b border-white/5 flex items-center justify-between bg-[#1C1F26]/50 backdrop-blur-xl sticky top-0 z-20">
          <div className="flex items-center gap-3">
            <button onClick={() => setViewMode('scoreboard')} className="p-2 -ml-2 text-gray-400 hover:text-white transition-colors">
              <ChevronRight size={24} className="rotate-180" />
            </button>
            <div className="flex items-center gap-2">
              <h3 className="font-black text-lg">Czat: {activeClan.name}</h3>
              <span className="text-[10px] bg-[#ff7e00]/20 text-[#ff7e00] px-2 py-0.5 rounded-full font-black">{activeClan.messages.length}</span>
            </div>
          </div>
          <button onClick={() => setViewMode('scoreboard')} className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center text-gray-400">
            <X size={20} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-4 scrollbar-hide">
          {activeClan.messages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center opacity-20 text-center space-y-2">
              <MessageSquare size={48} />
              <p className="font-black uppercase tracking-widest text-xs">Początek historii klanu</p>
            </div>
          ) : (
            activeClan.messages.map((msg) => (
              <div key={msg.id} className={`flex flex-col ${msg.senderId === 'me' ? 'items-end' : 'items-start'}`}>
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-[9px] font-black uppercase text-gray-500">{msg.senderName}</span>
                  <span className="text-[8px] text-gray-600 font-bold">{msg.timestamp}</span>
                </div>
                <div className={`max-w-[80%] p-3 rounded-2xl text-sm font-medium ${
                  msg.senderId === 'me' 
                    ? 'bg-[#ff7e00] text-black rounded-tr-none' 
                    : 'bg-white/5 text-white rounded-tl-none border border-white/5'
                }`}>
                  {msg.type === 'text' && msg.content}
                  {msg.type === 'image' && (
                    <img src={msg.content} alt="Sent" className="max-w-full rounded-lg shadow-lg" />
                  )}
                  {msg.type === 'audio' && (
                    <div className="flex items-center gap-3 min-w-[120px]">
                      <button 
                        onClick={() => {
                          const audio = new Audio(msg.content);
                          audio.play();
                        }}
                        className={`w-8 h-8 rounded-full flex items-center justify-center ${msg.senderId === 'me' ? 'bg-black/20' : 'bg-[#ff7e00]/20 text-[#ff7e00]'}`}
                      >
                        <Play size={14} fill="currentColor" />
                      </button>
                      <div className={`h-1 flex-1 rounded-full ${msg.senderId === 'me' ? 'bg-black/20' : 'bg-white/10'}`}>
                        <div className={`h-full w-full rounded-full ${msg.senderId === 'me' ? 'bg-black/40' : 'bg-[#ff7e00]'}`} />
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ))
          )}
          <div ref={chatEndRef} />
        </div>

        <div className="p-6 bg-[#1C1F26]/80 backdrop-blur-2xl border-t border-white/5 space-y-4 pb-10">
          <div className="flex items-center gap-3">
            <button 
              onClick={() => imageInputRef.current?.click()}
              className="w-12 h-12 rounded-2xl bg-white/5 flex items-center justify-center text-gray-400 hover:text-white transition-all active:scale-90"
            >
              <Camera size={20} />
              <input type="file" ref={imageInputRef} onChange={handleSendImage} className="hidden" accept="image/*" />
            </button>
            <div className="flex-1 relative">
              <input 
                type="text"
                placeholder="Napisz do klanu..."
                className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-4 pr-12 focus:outline-none focus:border-[#ff7e00] text-sm font-bold"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
              />
              <button 
                onClick={handleSendMessage}
                disabled={!chatInput.trim()}
                className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 bg-[#ff7e00] rounded-xl flex items-center justify-center text-black disabled:opacity-30 transition-all"
              >
                <Send size={14} />
              </button>
            </div>
            <button 
              onMouseDown={startRecording}
              onMouseUp={stopRecording}
              onTouchStart={startRecording}
              onTouchEnd={stopRecording}
              className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all active:scale-90 ${isRecording ? 'bg-red-500 animate-pulse text-white' : 'bg-white/5 text-gray-400'}`}
            >
              {isRecording ? <Square size={20} /> : <Mic size={20} />}
            </button>
          </div>
        </div>
      </div>
    );
  };

  const renderScoreboard = () => {
    if (!activeClan) return null;
    return (
      <div className="flex flex-col flex-1 overflow-hidden animate-in fade-in duration-500">
        <div className="flex-1 overflow-y-auto px-6 pb-32 scrollbar-hide">
          <div className="space-y-6 pt-2">
            <div className="bg-[#1C1F26] rounded-[40px] border border-white/5 overflow-hidden shadow-2xl">
              <div className="bg-gradient-to-br from-[#1C1F26] to-[#0F1115] p-6 flex flex-col items-center">
                 <div className="relative mb-4 mt-4">
                   <div className="absolute inset-0 bg-[#ff7e00] blur-[40px] opacity-20" />
                   {renderIcon(activeClan.icon, 'lg')}
                 </div>
                 <h2 className="text-2xl font-black tracking-tight mb-1">{activeClan.name}</h2>
                 <span className="text-[10px] font-black text-[#ff7e00] bg-[#ff7e00]/10 px-3 py-1 rounded-full uppercase tracking-widest mb-4">{activeClan.tag}</span>
                 <p className="text-center text-xs text-gray-400 font-medium px-4 mb-6 leading-relaxed">
                   {activeClan.description}
                 </p>
              </div>

              <div className="grid grid-cols-2 gap-3 p-6 bg-[#14161C] border-t border-white/5">
                <button 
                  onClick={() => setViewMode('chat')}
                  className="flex items-center justify-center gap-2 py-4 bg-white/5 rounded-2xl font-black uppercase tracking-widest text-[10px] border border-white/5 active:scale-95 transition-all"
                >
                  <MessageSquare size={16} className="text-[#ff7e00]" /> Czat
                </button>
                <button 
                  onClick={() => setActiveClanId(null)}
                  className="flex items-center justify-center gap-2 py-4 bg-red-500/10 text-red-500 rounded-2xl font-black uppercase tracking-widest text-[10px] border border-red-500/10 active:scale-95 transition-all"
                >
                  <X size={16} /> Opuść
                </button>
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex justify-between items-center px-2">
                <h3 className="text-xs font-black text-gray-500 uppercase tracking-widest flex items-center gap-2">
                   <Users size={14} /> Członkowie ({sortedMembers.length}/50)
                </h3>
                <button onClick={() => setIsJoiningClan(true)} className="text-[10px] font-black text-[#ff7e00] uppercase tracking-widest flex items-center gap-1">
                  Szukaj klanów <ChevronRight size={10} />
                </button>
              </div>

              <div className="space-y-2">
                {sortedMembers.map((member, index) => {
                  const isTop3 = index < 3;
                  const rankColors = ['bg-yellow-400 text-black', 'bg-slate-300 text-black', 'bg-amber-600 text-white'];
                  return (
                    <div 
                      key={member.id} 
                      onClick={() => setSelectedMember(member)}
                      className={`flex items-center gap-4 p-4 rounded-[28px] border transition-all cursor-pointer active:scale-[0.98] ${
                        member.isCurrentUser 
                        ? 'bg-[#ff7e00]/10 border-[#ff7e00]/20' 
                        : 'bg-[#1C1F26] border-white/5'
                      }`}
                    >
                      <div className={`w-8 h-8 rounded-xl flex items-center justify-center font-black text-sm shadow-lg ${
                        isTop3 ? rankColors[index] : 'bg-white/5 text-gray-500'
                      }`}>
                        {index + 1}
                      </div>
                      
                      <div className="w-10 h-10 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center shrink-0">
                        <User size={18} className={member.isCurrentUser ? 'text-[#ff7e00]' : 'text-gray-500'} />
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <h4 className={`font-bold text-sm truncate ${member.isCurrentUser ? 'text-[#ff7e00]' : 'text-white'}`}>
                            {member.name}
                          </h4>
                          {index === 0 && <Crown size={12} className="text-yellow-400 shrink-0" fill="currentColor" />}
                        </div>
                        <p className="text-[9px] text-gray-500 font-black uppercase tracking-widest">
                          {member.role || 'Member'}
                        </p>
                      </div>

                      <div className="text-right shrink-0">
                        <div className="flex items-center justify-end gap-1.5">
                           <p className="font-black text-sm">{member.netWorth.toLocaleString()}</p>
                           <Trophy size={14} className="text-[#ff7e00]" fill="currentColor" />
                        </div>
                        <p className="text-[8px] text-gray-500 font-black uppercase mt-0.5">Networth</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const filteredPublicClans = useMemo(() => {
    return MOCK_PUBLIC_CLANS.filter(c => 
      c.name.toLowerCase().includes(joinSearchQuery.toLowerCase()) || 
      c.tag.toLowerCase().includes(joinSearchQuery.toLowerCase())
    );
  }, [joinSearchQuery]);

  return (
    <div className="flex flex-col h-full bg-[#0F1115] relative overflow-hidden">
      {activeClan && !isCreatingClan && !isJoiningClan && viewMode === 'scoreboard' && (
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[120%] h-auto opacity-[0.02] pointer-events-none select-none z-0 rotate-12 transition-opacity duration-1000">
          {activeClan.icon.startsWith('data:image') ? (
            <img src={activeClan.icon} alt="Watermark" className="w-full h-full object-contain grayscale brightness-200" />
          ) : (
            <div className="text-[300px] text-center leading-none">{activeClan.icon}</div>
          )}
        </div>
      )}

      {viewMode === 'scoreboard' && (
        <div className="relative z-10 p-8 pb-4">
          <h2 className="text-4xl font-black leading-tight">System <span className="text-[#ff7e00]">Klanowy</span></h2>
          <p className="text-[var(--text-muted)] mt-2 font-medium">Dołącz do najlepszych</p>
        </div>
      )}

      {!activeClan ? (
        <div className="relative z-10 px-8 flex-1 flex flex-col justify-center gap-4 animate-in fade-in duration-500">
          <div className="bg-[#1C1F26] p-8 rounded-[48px] border border-white/5 text-center space-y-6 shadow-2xl">
            <div className="w-20 h-20 bg-[#ff7e00]/10 rounded-full flex items-center justify-center mx-auto text-[#ff7e00] shadow-inner">
              <Trophy size={40} />
            </div>
            <div className="space-y-2">
              <h3 className="text-xl font-black">Wybierz swoją ścieżkę</h3>
              <p className="text-xs text-gray-400 font-medium leading-relaxed">Załóż własny klan i zostań liderem lub dołącz do istniejącej grupy.</p>
            </div>
            <div className="space-y-3">
              <button 
                onClick={() => setIsJoiningClan(true)}
                className="w-full py-4 bg-white/5 border border-white/10 text-white font-black rounded-2xl uppercase tracking-widest text-[10px] active:scale-95 transition-all flex items-center justify-center gap-2"
              >
                <Globe size={16} /> Przeglądaj klany
              </button>
              <button 
                onClick={() => setIsCreatingClan(true)}
                className="w-full py-4 bg-[#ff7e00] text-black font-black rounded-2xl shadow-xl shadow-[#ff7e00]/20 uppercase tracking-widest text-[10px] active:scale-95 transition-all flex items-center justify-center gap-2"
              >
                <Plus size={16} strokeWidth={3} /> Załóż klan
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="relative z-10 flex flex-col flex-1 overflow-hidden">
           {viewMode === 'chat' ? renderChat() : renderScoreboard()}
        </div>
      )}

      {/* Member Profile Modal */}
      {selectedMember && (
        <div className="fixed inset-0 z-[120] bg-black/95 backdrop-blur-md flex items-center justify-center p-6 animate-in fade-in zoom-in-95 duration-300">
          <div className="bg-[#1C1F26] w-full max-w-sm max-h-[90vh] rounded-[48px] border border-white/5 p-8 space-y-8 shadow-2xl relative overflow-y-auto scrollbar-hide">
             <div className="absolute -top-10 -right-10 opacity-[0.03] rotate-12">
               <TrendingUp size={240} />
             </div>
             
             <div className="flex justify-between items-start relative z-10">
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 rounded-[24px] bg-white/5 border border-white/10 flex items-center justify-center shadow-lg">
                    <User size={32} className={selectedMember.isCurrentUser ? 'text-[#ff7e00]' : 'text-gray-400'} />
                  </div>
                  <div>
                    <h3 className="text-2xl font-black text-white leading-tight">{selectedMember.name}</h3>
                    <p className="text-[10px] font-black text-[#ff7e00] uppercase tracking-widest mt-1">{selectedMember.role}</p>
                  </div>
                </div>
                <button 
                  onClick={() => setSelectedMember(null)}
                  className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center text-gray-500 hover:text-white transition-colors"
                >
                  <X size={20} />
                </button>
             </div>

             <div className="space-y-6 relative z-10">
                <div className="bg-gradient-to-br from-white/5 to-transparent p-6 rounded-[32px] border border-white/5">
                  <p className="text-[10px] text-gray-500 font-black uppercase tracking-[0.2em] mb-1">Majątek netto (Networth)</p>
                  <div className="flex items-baseline gap-2">
                    <h4 className="text-4xl font-black text-white">{selectedMember.netWorth.toLocaleString()}</h4>
                    <span className="text-xs font-black text-gray-500">PLN</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-white/5 p-5 rounded-[28px] border border-white/5">
                    <div className="flex items-center text-[#0A84FF] text-[9px] font-black uppercase tracking-widest mb-2"><Wallet size={12} className="mr-1.5" /> Gotówka</div>
                    <p className="font-black text-lg text-white">{(selectedMember.availableCash || 0).toLocaleString()} <span className="text-[10px] text-gray-600">zł</span></p>
                  </div>
                  <div className="bg-white/5 p-5 rounded-[28px] border border-white/5">
                    <div className="flex items-center text-[#ff7e00] text-[9px] font-black uppercase tracking-widest mb-2"><Coins size={12} className="mr-1.5" /> Inwestycje</div>
                    <p className="font-black text-lg text-white">{(selectedMember.investedValue || 0).toLocaleString()} <span className="text-[10px] text-gray-600">zł</span></p>
                  </div>
                </div>

                <div className="bg-white/5 p-5 rounded-[28px] border border-white/5 space-y-3">
                  <div className="flex justify-between items-center">
                    <div className="flex items-center text-[#30D158] text-[9px] font-black uppercase tracking-widest"><Target size={12} className="mr-1.5" /> Cel Finansowy</div>
                    <p className="text-[10px] font-black text-white">{(selectedMember.financialGoal || 0).toLocaleString()} zł</p>
                  </div>
                  <div className="space-y-1.5">
                    <div className="w-full h-2.5 bg-white/5 rounded-full overflow-hidden border border-white/5">
                      <div 
                        className="h-full bg-[#30D158] rounded-full transition-all duration-1000 ease-out shadow-[0_0_10px_rgba(48,209,88,0.3)]"
                        style={{ width: `${Math.min(100, (selectedMember.netWorth / (selectedMember.financialGoal || 1)) * 100)}%` }}
                      />
                    </div>
                    <div className="flex justify-between items-center text-[8px] font-black uppercase tracking-widest text-gray-600">
                      <span>Postęp: {Math.round(Math.min(100, (selectedMember.netWorth / (selectedMember.financialGoal || 1)) * 100))}%</span>
                      <span>Streak: {selectedMember.streak}d</span>
                    </div>
                  </div>
                </div>

                {/* Investment Details Section */}
                <div className="space-y-4">
                   <h4 className="text-[10px] font-black text-gray-500 uppercase tracking-[0.2em] px-2 flex items-center gap-2">
                     <Coins size={12} /> Szczegóły Inwestycji
                   </h4>
                   <div className="space-y-2">
                     {selectedMember.investments && selectedMember.investments.length > 0 ? (
                       selectedMember.investments.map(inv => (
                         <div key={inv.id} className="bg-white/5 border border-white/5 rounded-[24px] p-4 flex items-center justify-between group">
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 rounded-xl bg-white/5 flex items-center justify-center text-gray-400">
                                {renderInvestmentIcon(inv.category)}
                              </div>
                              <div>
                                <p className="text-xs font-bold text-white">{inv.name}</p>
                                <p className="text-[9px] text-gray-500 font-black uppercase">
                                  {inv.quantity} {inv.category === 'akcje' ? 'szt.' : 'j.'}
                                </p>
                              </div>
                            </div>
                            <div className="text-right">
                               <p className="text-xs font-black text-[#ff7e00]">{inv.amount.toLocaleString()} zł</p>
                               <p className="text-[8px] text-gray-600 font-black uppercase">Wartość</p>
                            </div>
                         </div>
                       ))
                     ) : (
                       <div className="text-center py-6 bg-white/[0.02] border border-dashed border-white/10 rounded-[28px] opacity-40">
                          <p className="text-[9px] font-black uppercase tracking-widest">Brak danych o aktywach</p>
                       </div>
                     )}
                   </div>
                </div>
             </div>

             <button 
                onClick={() => setSelectedMember(null)}
                className="w-full py-4 bg-white/10 text-white font-black rounded-2xl uppercase tracking-widest text-[10px] border border-white/10 active:scale-95 transition-all mt-4"
             >
               Zamknij podgląd
             </button>
          </div>
        </div>
      )}

      {/* Join Clan Modal */}
      {isJoiningClan && (
        <div className="fixed inset-0 z-[110] bg-black/95 backdrop-blur-md flex flex-col animate-in fade-in duration-300">
          <div className="p-8 pb-4 flex justify-between items-center">
            <h3 className="text-2xl font-black">Dołącz do Klanu</h3>
            <button onClick={() => setIsJoiningClan(false)} className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center text-gray-400"><X size={20} /></button>
          </div>
          
          <div className="px-8 mb-6">
            <div className="bg-white/5 border border-white/10 p-4 rounded-2xl flex items-center gap-3">
              <Search size={20} className="text-gray-500" />
              <input 
                className="bg-transparent border-none outline-none w-full text-sm font-bold" 
                placeholder="Szukaj po nazwie lub tagu..." 
                value={joinSearchQuery}
                onChange={(e) => setJoinSearchQuery(e.target.value)}
              />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto px-8 space-y-4 pb-12">
            <h4 className="text-[10px] font-black text-gray-500 uppercase tracking-widest px-2">Sugerowane Klany</h4>
            {filteredPublicClans.map(clan => (
              <div key={clan.id} className="bg-[#1C1F26] p-5 rounded-[32px] border border-white/5 flex items-center gap-4 group active:scale-95 transition-all">
                {renderIcon(clan.icon, 'sm')}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <h5 className="font-bold text-sm truncate">{clan.name}</h5>
                    <span className="text-[8px] font-black text-[#ff7e00] bg-[#ff7e00]/10 px-1.5 py-0.5 rounded uppercase">{clan.tag}</span>
                  </div>
                  <p className="text-[10px] text-gray-500 font-medium truncate">{clan.description}</p>
                </div>
                <button 
                  onClick={() => handleJoinClan(clan)}
                  className="px-4 py-2 bg-[#ff7e00] text-black font-black text-[10px] rounded-xl uppercase tracking-widest"
                >
                  Dołącz
                </button>
              </div>
            ))}
            {filteredPublicClans.length === 0 && (
              <div className="text-center py-12 opacity-30">
                <Search size={40} className="mx-auto mb-2" />
                <p className="text-xs font-black uppercase tracking-widest">Nie znaleziono klanów</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Create Clan Modal */}
      {isCreatingClan && (
        <div className="fixed inset-0 z-[100] bg-black/95 backdrop-blur-md flex items-center justify-center p-6 animate-in fade-in duration-300">
          <div className="bg-[#1C1F26] w-full max-w-sm rounded-[48px] border border-white/5 p-10 space-y-8 shadow-2xl relative">
            <button 
              onClick={() => setIsCreatingClan(false)} 
              className="absolute top-8 right-8 w-10 h-10 rounded-full bg-white/5 flex items-center justify-center text-gray-400 hover:text-white transition-colors"
            >
              <X size={20} />
            </button>
            
            <div className="space-y-2">
              <h3 className="text-2xl font-black text-white">Tworzenie Klanu</h3>
              <p className="text-xs text-gray-500 font-bold uppercase tracking-widest">Wpisowe: 1,000 PLN</p>
            </div>
            
            <div className="space-y-6">
              <div className="flex flex-col items-center gap-3">
                <div 
                  onClick={() => fileInputRef.current?.click()}
                  className="w-28 h-28 rounded-[40px] bg-white/5 border-2 border-dashed border-white/10 flex items-center justify-center cursor-pointer hover:border-[#ff7e00]/50 transition-all group overflow-hidden shadow-inner"
                >
                  {newClanIcon.startsWith('data:image') ? (
                    <img src={newClanIcon} className="w-full h-full object-cover" />
                  ) : (
                    <div className="flex flex-col items-center gap-1 text-gray-500 group-hover:text-[#ff7e00] transition-colors">
                      <Camera size={32} />
                      <span className="text-[10px] font-black uppercase tracking-widest">Ikona</span>
                    </div>
                  )}
                </div>
                <input type="file" ref={fileInputRef} onChange={handleImageUpload} className="hidden" accept="image/*" />
              </div>

              <div className="space-y-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest px-1">Nazwa</label>
                  <input 
                    type="text" 
                    placeholder="np. Shark Investors" 
                    className="w-full bg-white/5 border border-white/10 p-5 rounded-2xl font-bold focus:outline-none focus:border-[#ff7e00] transition-all text-white" 
                    value={newClanName} 
                    onChange={(e) => setNewClanName(e.target.value)} 
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest px-1">Tag (max 4 znaki)</label>
                  <input 
                    type="text" 
                    maxLength={4}
                    placeholder="BOSS" 
                    className="w-full bg-white/5 border border-white/10 p-5 rounded-2xl font-bold focus:outline-none focus:border-[#ff7e00] uppercase tracking-widest text-white" 
                    value={newClanTag} 
                    onChange={(e) => setNewClanTag(e.target.value.toUpperCase())} 
                  />
                </div>
              </div>
            </div>

            <button 
              onClick={handleCreateClan} 
              disabled={!newClanName || !newClanTag} 
              className="w-full py-5 bg-[#ff7e00] text-black font-black rounded-2xl uppercase tracking-widest text-xs shadow-xl shadow-[#ff7e00]/20 disabled:opacity-30 transition-all active:scale-[0.98]"
            >
              Potwierdź i Załóż
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default FriendsTab;
