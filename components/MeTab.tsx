
import React, { useState, useRef, useEffect } from 'react';
import { User, Bell, Shield, Moon, Sun, CircleHelp, LogOut, ChevronRight, Settings, X, Users, Lock, ArrowRight, Copy, Check, MessageSquare, Send, Trash2, UserPlus, Flame, Coins, Target, CheckCircle2, PieChart, Star, LayoutGrid, ArrowLeft, Search, BadgeCheck, Loader2, AlertCircle } from 'lucide-react';
import { Friend, ChatMessage, ProfileData, Investment } from '../types';

interface MeTabProps {
  profileImage: string | null;
  setProfileImage: (img: string | null) => void;
  userName: string;
  setUserName: (name: void) => void;
  streak: number;
  isDarkMode: boolean;
  setIsDarkMode: (val: boolean) => void;
  isClanEnabled: boolean;
  setIsClanEnabled: (val: boolean) => void;
  onLogout: () => void;
  friends: Friend[];
  setFriends: React.Dispatch<React.SetStateAction<Friend[]>>;
  userCode: string;
  profileData: ProfileData;
  setProfileData: React.Dispatch<React.SetStateAction<ProfileData>>;
  userNetWorth: number;
}

const GLOBAL_USER_REGISTRY: Friend[] = [
  { id: 'u-101', name: 'Adam Nowicki', code: 'ADAM-99', status: 'online', messages: [], streak: 12, netWorth: 45000, completedTasksCount: 120, completedGoalsCount: 4, investments: [{ id: 'i1', name: 'CD Projekt', amount: 15000, quantity: 100, category: 'akcje', date: '2024-01-05' }] },
  { id: 'u-102', name: 'Karolina Wójcik', code: 'KARI-07', status: 'offline', messages: [], streak: 45, netWorth: 128000, completedTasksCount: 840, completedGoalsCount: 12, investments: [{ id: 'i2', name: 'Złoto Inwestycyjne', amount: 35000, quantity: 1, category: 'złoto', date: '2023-11-12' }] },
  { id: 'u-103', name: 'Mateusz Borek', code: 'MB-2024', status: 'online', messages: [], streak: 156, netWorth: 8900, completedTasksCount: 2200, completedGoalsCount: 30, investments: [] },
  { id: 'u-104', name: 'Sandra Kubicka', code: 'SANDRA', status: 'online', messages: [], streak: 8, netWorth: 340000, completedTasksCount: 150, completedGoalsCount: 6, investments: [{ id: 'i3', name: 'S&P 500', amount: 200000, quantity: 10, category: 'akcje', date: '2023-01-15' }] },
  { id: 'u-105', name: 'Tomasz Działowy', code: 'GIMPER', status: 'online', messages: [], streak: 30, netWorth: 1500000, completedTasksCount: 4500, completedGoalsCount: 50, investments: [{ id: 'i4', name: 'Bitcoin (Proxy)', amount: 500000, quantity: 1, category: 'inne', date: '2024-02-01' }] }
];

const AMBASSADORS: Friend[] = [
  { id: 'amb-1', name: 'Robert Gryń', code: 'VEO-111', status: 'online', messages: [], streak: 842, netWorth: 12500000, completedTasksCount: 4200, completedGoalsCount: 88, investments: [{ id: 'd1', name: 'Metaverse Prop', amount: 5000000, quantity: 1, category: 'inne', date: '2023-01-01' }] },
  { id: 'amb-2', name: 'Michał Szafrański', code: 'FIN-101', status: 'online', messages: [], streak: 420, netWorth: 2100000, completedTasksCount: 1100, completedGoalsCount: 45, investments: [{ id: 'd3', name: 'Obligacje Skarbu', amount: 1000000, quantity: 1, category: 'inne', date: '2023-01-01' }] }
];

const MeTab: React.FC<MeTabProps> = ({ 
  profileImage, setProfileImage, userName, setUserName, streak, isDarkMode, setIsDarkMode,
  isClanEnabled, setIsClanEnabled, onLogout, friends, setFriends, userCode, profileData, setProfileData, userNetWorth
}) => {
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isFriendsOpen, setIsFriendsOpen] = useState(false);
  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);
  const [passwordInput, setPasswordInput] = useState('');
  const [passwordError, setPasswordError] = useState(false);
  const [copied, setCopied] = useState(false);
  const [friendInput, setFriendInput] = useState('');
  const [activeChatFriend, setActiveChatFriend] = useState<Friend | null>(null);
  const [viewingFriendProfile, setViewingFriendProfile] = useState<Friend | null>(null);
  const [chatInput, setChatInput] = useState('');
  const [isEditProfileOpen, setIsEditProfileOpen] = useState(false);
  const [searchState, setSearchState] = useState<'idle' | 'searching' | 'error' | 'success'>('idle');
  const [searchErrorMessage, setSearchErrorMessage] = useState('');
  const [notificationsEnabled, setNotificationsEnabled] = useState(Notification.permission === 'granted');

  const [editCategory, setEditCategory] = useState(profileData.category);
  const [editBio, setEditBio] = useState(profileData.bio);
  const [editName, setEditName] = useState(userName);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);

  const handleRequestNotifications = async () => {
    if (Notification.permission === 'denied') {
      alert("Powiadomienia są zablokowane w Twojej przeglądarce. Odblokuj je w ustawieniach kłódki przy pasku adresu.");
      return;
    }

    if (Notification.permission !== 'granted') {
      const permission = await Notification.requestPermission();
      if (permission === 'granted') {
        setNotificationsEnabled(true);
        new Notification("TrackAI", { body: "Powiadomienia zostały pomyślnie włączone!", icon: profileImage || undefined });
      }
    } else {
      // Toggle off logic
      setNotificationsEnabled(!notificationsEnabled);
    }
  };

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setProfileImage(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const handleSaveProfile = () => {
    setProfileData({ category: editCategory, bio: editBio });
    setUserName(editName);
    setIsEditProfileOpen(false);
  };

  const handleCopyCode = () => {
    navigator.clipboard.writeText(userCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleAddFriend = () => {
    if (!friendInput.trim()) return;
    const inputCode = friendInput.trim().toUpperCase();
    setSearchState('searching');
    setTimeout(() => {
      if (inputCode === userCode) { setSearchState('error'); setSearchErrorMessage('Nie możesz dodać siebie.'); return; }
      if (friends.some(f => f.code === inputCode)) { setSearchState('error'); setSearchErrorMessage('Ten użytkownik jest już na liście.'); return; }
      const foundUser = [...GLOBAL_USER_REGISTRY, ...AMBASSADORS].find(u => u.code === inputCode);
      if (foundUser) {
        setFriends(prev => [...prev, { ...foundUser, messages: [] }]);
        setSearchState('success');
        setFriendInput('');
        setTimeout(() => setSearchState('idle'), 2000);
      } else {
        setSearchState('error');
        setSearchErrorMessage('Użytkownik o kodzie "' + inputCode + '" nie istnieje.');
      }
    }, 1500);
  };

  const removeFriend = (id: string) => { if (window.confirm("Usunąć ze znajomych?")) { setFriends(prev => prev.filter(f => f.id !== id)); } };

  const handleSendMessage = () => {
    if (!chatInput.trim() || !activeChatFriend) return;
    const newMessage: ChatMessage = { id: Math.random().toString(36).substr(2, 9), senderId: 'me', senderName: userName, type: 'text', content: chatInput, timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) };
    setFriends(prev => prev.map(f => f.id === activeChatFriend.id ? { ...f, messages: [...f.messages, newMessage] } : f));
    setChatInput('');
  };

  const verifyPassword = () => {
    if (passwordInput === 'Kartel') { setIsClanEnabled(true); setIsPasswordModalOpen(false); setPasswordError(false); } else { setPasswordError(true); }
  };

  const renderInvestmentIcon = (category: string) => {
    switch (category) { case 'akcje': return <PieChart size={16} />; case 'złoto': return <Star size={16} />; case 'srebro': return <Coins size={16} />; default: return <LayoutGrid size={16} />; }
  };

  const settingsItems = [
    { icon: <Bell size={20} />, label: 'Powiadomienia', accent: 'text-[#30D158] bg-[#30D158]/10', isToggle: true, value: notificationsEnabled, onToggle: handleRequestNotifications },
    { icon: <Shield size={20} />, label: 'Bezpieczeństwo', accent: 'text-[#0A84FF] bg-[#0A84FF]/10' },
    { icon: isDarkMode ? <Moon size={20} /> : <Sun size={20} />, label: isDarkMode ? 'Tryb ciemny' : 'Tryb jasny', accent: 'text-[#0A84FF] bg-[#0A84FF]/10', isToggle: true, value: isDarkMode, onToggle: () => setIsDarkMode(!isDarkMode) },
    { icon: <Users size={20} />, label: 'System Klanowy', accent: 'text-[#30D158] bg-[#30D158]/10', isToggle: true, value: isClanEnabled, onToggle: () => isClanEnabled ? setIsClanEnabled(false) : setIsPasswordModalOpen(true) },
    { icon: <CircleHelp size={20} />, label: 'Pomoc', accent: 'text-gray-400 bg-white/5' },
  ];

  return (
    <div className="relative min-h-full bg-[var(--app-bg)] text-[var(--text-main)]">
      {isSettingsOpen && (
        <div className="fixed inset-0 z-[105] bg-[var(--app-bg)] animate-in slide-in-from-right duration-300 p-8 flex flex-col">
          <div className="flex justify-between items-center mb-10">
            <h3 className="text-2xl font-black tracking-tight">Ustawienia</h3>
            <button onClick={() => setIsSettingsOpen(false)} className="w-10 h-10 rounded-2xl bg-white/5 border border-[var(--border-color)] flex items-center justify-center active:scale-90 transition-transform"><X size={24} /></button>
          </div>
          <div className="flex-1 space-y-3">
            <div className="bg-[var(--card-bg)] rounded-[40px] border border-[var(--border-color)] overflow-hidden">
              {settingsItems.map((item, idx) => (
                <div key={idx} onClick={item.isToggle ? undefined : (item.onToggle || undefined)} className="flex items-center p-6 border-b border-[var(--border-color)] last:border-0 hover:bg-white/[0.02] cursor-pointer group">
                  <div className={`w-12 h-12 rounded-2xl flex items-center justify-center mr-5 ${item.accent} transition-transform shadow-sm`}>{item.icon}</div>
                  <span className="flex-1 font-bold text-base">{item.label}</span>
                  {item.isToggle ? (
                    <button 
                      onClick={(e) => { e.stopPropagation(); item.onToggle?.(); }}
                      className={`w-[52px] h-[28px] rounded-full relative transition-all duration-300 ease-in-out ${item.value ? 'bg-[#30D158]' : 'bg-[#2C2C2E]'}`}
                    >
                      <div className={`absolute top-[4px] w-[20px] h-[20px] bg-white rounded-full transition-all duration-300 ease-in-out transform ${item.value ? 'translate-x-[26px]' : 'translate-x-[4px] shadow-lg'}`}></div>
                    </button>
                  ) : ( <ChevronRight size={18} className="text-gray-600" /> )}
                </div>
              ))}
            </div>
          </div>
          <div className="pt-6">
            <button onClick={onLogout} className="w-full py-5 bg-red-500/10 rounded-[28px] border border-red-500/10 flex items-center justify-center gap-3 text-red-500 font-black uppercase tracking-widest text-[10px] active:scale-95 transition-all"><LogOut size={16} /> Wyloguj i zresetuj</button>
          </div>
        </div>
      )}

      {isFriendsOpen && (
        <div className="fixed inset-0 z-[110] bg-[var(--app-bg)] animate-in slide-in-from-bottom duration-400 p-8 flex flex-col">
          <div className="flex justify-between items-center mb-8">
             <h3 className="text-2xl font-black tracking-tight">Znajomi</h3>
             <button onClick={() => setIsFriendsOpen(false)} className="w-10 h-10 rounded-2xl bg-white/5 flex items-center justify-center border border-[var(--border-color)]"><X size={24} /></button>
          </div>
          <div className="bg-[var(--card-bg)] p-6 rounded-[32px] border border-[var(--border-color)] space-y-4 mb-8 shadow-xl">
             <div className="flex justify-between items-center">
                <p className="text-[10px] font-black text-gray-500 uppercase tracking-widest">Twój Kod</p>
                <div className="flex items-center gap-2">
                   <span className="font-black tracking-widest text-sm text-[var(--text-main)]">{userCode}</span>
                   <button onClick={handleCopyCode} className={`p-2 rounded-lg ${copied ? 'bg-[#30D158]' : 'bg-white/5'}`}>{copied ? <Check size={14} className="text-black" /> : <Copy size={14} className="text-[var(--text-main)]" />}</button>
                </div>
             </div>
             <div className="flex gap-2">
                <input className={`flex-1 bg-white/5 border rounded-xl px-4 py-3 text-sm font-bold focus:outline-none focus:border-[#30D158] text-[var(--text-main)] ${searchState === 'error' ? 'border-red-500' : 'border-[var(--border-color)]'}`} placeholder="Wpisz kod..." value={friendInput} onChange={e => { setFriendInput(e.target.value); setSearchState('idle'); }} onKeyDown={e => e.key === 'Enter' && handleAddFriend()} />
                <button onClick={handleAddFriend} disabled={searchState === 'searching' || !friendInput.trim()} className="px-4 bg-[#30D158] rounded-xl flex items-center justify-center text-black active:scale-90 transition-transform shadow-lg shadow-[#30D158]/20 disabled:opacity-50">{searchState === 'searching' ? <Loader2 size={20} className="animate-spin" /> : <UserPlus size={20} />}</button>
             </div>
             {searchState === 'error' && <p className="text-[10px] font-black text-red-500 flex items-center gap-1"><AlertCircle size={12} /> {searchErrorMessage}</p>}
             {searchState === 'success' && <p className="text-[10px] font-black text-[#30D158] flex items-center gap-1"><BadgeCheck size={12} /> Dodano!</p>}
          </div>
          <div className="flex-1 overflow-y-auto space-y-6 scrollbar-hide pb-20">
             <section className="space-y-4">
                <h4 className="text-[10px] font-black text-gray-500 uppercase tracking-[0.2em] px-2">Lista ({friends.length})</h4>
                {friends.length === 0 ? <div className="bg-white/5 rounded-[32px] p-10 flex flex-col items-center justify-center opacity-30 text-center space-y-2"><Users size={48} /><p className="text-xs font-black uppercase tracking-widest">Pusto</p></div> : friends.map(friend => (
                  <div key={friend.id} onClick={() => setViewingFriendProfile(friend)} className="bg-[var(--card-bg)] p-5 rounded-[32px] border border-[var(--border-color)] flex flex-col gap-4 active:scale-[0.98] transition-all cursor-pointer shadow-sm group">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 rounded-2xl bg-white/5 border border-[var(--border-color)] flex items-center justify-center text-gray-500"><User size={24} /></div>
                            <div><h4 className="font-bold text-[var(--text-main)] group-hover:text-[#30D158] transition-colors">{friend.name}</h4><p className="text-[10px] text-gray-500 font-black uppercase tracking-widest">{friend.status}</p></div>
                        </div>
                        <div className="flex gap-2">
                            <button onClick={(e) => { e.stopPropagation(); setActiveChatFriend(friend); }} className="p-3 bg-white/5 rounded-2xl text-[#30D158] hover:bg-[#30D158]/10 transition-colors"><MessageSquare size={18} /></button>
                            <button onClick={(e) => { e.stopPropagation(); removeFriend(friend.id); }} className="p-3 bg-red-500/10 rounded-2xl text-red-500 hover:bg-red-500 hover:text-white transition-all"><Trash2 size={18} /></button>
                        </div>
                      </div>
                      <div className="flex gap-3 pt-2 border-t border-[var(--border-color)]">
                        <div className="flex-1 flex items-center gap-2"><Flame size={14} className="text-[#FF9F0A]" /><span className="text-xs font-black text-[var(--text-main)]">{friend.streak || 0}d</span></div>
                        <div className="flex-1 flex items-center gap-2 justify-end"><Coins size={14} className="text-[#30D158]" /><span className="text-xs font-black text-[var(--text-main)]">{friend.netWorth?.toLocaleString()} zł</span></div>
                      </div>
                  </div>
                ))}
             </section>
          </div>
        </div>
      )}

      {viewingFriendProfile && (
        <div className="fixed inset-0 z-[140] bg-[var(--app-bg)] flex flex-col animate-in slide-in-from-bottom duration-400 p-8 overflow-y-auto scrollbar-hide">
           <div className="flex justify-between items-center mb-10"><button onClick={() => setViewingFriendProfile(null)} className="w-10 h-10 rounded-2xl bg-white/5 border border-[var(--border-color)] flex items-center justify-center active:scale-90 transition-transform"><ArrowLeft size={24} /></button><h3 className="text-xl font-black uppercase tracking-widest">Profil</h3><div className="w-10" /></div>
           <div className="flex flex-col items-center space-y-6 mb-10">
              <div className="w-32 h-32 rounded-[40px] bg-white/5 border border-[var(--border-color)] flex items-center justify-center overflow-hidden shadow-2xl relative"><User size={64} className="text-gray-600" /></div>
              <div className="text-center"><h2 className="text-3xl font-black">{viewingFriendProfile.name}</h2><p className="text-[10px] font-black text-[#30D158] uppercase tracking-[0.2em] mt-2">KOD: {viewingFriendProfile.code}</p></div>
           </div>
           <div className="grid grid-cols-2 gap-4 mb-8">
              <div className="bg-[var(--card-bg)] p-6 rounded-[32px] border border-[var(--border-color)] text-center relative overflow-hidden"><p className="text-[10px] font-black text-gray-500 uppercase tracking-widest mb-1">Dni</p><h4 className="text-2xl font-black text-[#FF9F0A]">{viewingFriendProfile.streak || 0}d</h4></div>
              <div className="bg-[var(--card-bg)] p-6 rounded-[32px] border border-[var(--border-color)] text-center relative overflow-hidden"><p className="text-[10px] font-black text-gray-500 uppercase tracking-widest mb-1">Majątek</p><h4 className="text-2xl font-black text-[#30D158]">{Math.round((viewingFriendProfile.netWorth || 0) / 1000)}k <span className="text-xs">zł</span></h4></div>
           </div>
           <button onClick={() => { setActiveChatFriend(viewingFriendProfile); setViewingFriendProfile(null); }} className="w-full py-5 bg-[#30D158] text-black rounded-3xl text-sm font-black uppercase tracking-widest shadow-xl shadow-[#30D158]/20 active:scale-95 flex items-center justify-center gap-2"><MessageSquare size={18} /> Wyślij wiadomość</button>
        </div>
      )}

      {activeChatFriend && (
        <div className="fixed inset-0 z-[150] bg-[var(--app-bg)] flex flex-col animate-in slide-in-from-right duration-400">
          <div className="p-6 border-b border-[var(--border-color)] flex items-center justify-between bg-[var(--card-bg)]/50 backdrop-blur-xl">
             <div className="flex items-center gap-3"><div className="w-10 h-10 rounded-full bg-gray-800 flex items-center justify-center text-gray-400"><User size={20} /></div><div><h4 className="font-black">{activeChatFriend.name}</h4><p className="text-[10px] font-black uppercase text-[#30D158] tracking-widest">{activeChatFriend.status}</p></div></div>
             <button onClick={() => setActiveChatFriend(null)} className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center text-gray-400"><X size={24} /></button>
          </div>
          <div className="flex-1 overflow-y-auto p-6 space-y-4 scrollbar-hide">
             {activeChatFriend.messages.map(msg => (
               <div key={msg.id} className={`flex flex-col ${msg.senderId === 'me' ? 'items-end' : 'items-start'}`}>
                  <div className={`max-w-[80%] p-4 rounded-3xl text-sm font-medium ${msg.senderId === 'me' ? 'bg-[#30D158] text-black rounded-tr-none' : 'bg-white/5 text-[var(--text-main)] rounded-tl-none border border-[var(--border-color)]'}`}>{msg.content}</div>
                  <span className="text-[8px] text-gray-600 font-black mt-1 px-1">{msg.timestamp}</span>
               </div>
             ))}
             <div ref={chatEndRef} />
          </div>
          <div className="p-6 bg-[var(--card-bg)]/80 backdrop-blur-2xl border-t border-[var(--border-color)] pb-10">
             <div className="flex items-center gap-3">
                <input type="text" placeholder="Napisz..." className="flex-1 bg-white/5 border border-[var(--border-color)] rounded-2xl py-4 px-5 focus:outline-none focus:border-[#30D158] text-sm font-bold text-[var(--text-main)]" value={chatInput} onChange={e => setChatInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleSendMessage()} />
                <button onClick={handleSendMessage} disabled={!chatInput.trim()} className="w-12 h-12 bg-[#30D158] rounded-2xl flex items-center justify-center text-black shadow-lg disabled:opacity-30 active:scale-90"><Send size={20} /></button>
             </div>
          </div>
        </div>
      )}

      <div className="animate-in fade-in duration-700 p-8 space-y-10 pb-32">
        <div className="flex justify-between items-center">
          <h2 className="text-3xl font-black tracking-tight">Twój <span className="text-[#30D158]">Profil</span></h2>
          <button onClick={() => setIsSettingsOpen(true)} className="p-3 bg-white/5 rounded-2xl border border-[var(--border-color)]"><Settings size={22} /></button>
        </div>
        <div className="flex flex-col items-center space-y-6">
           <div className="relative" onClick={() => fileInputRef.current?.click()}>
              <div className="w-32 h-32 rounded-[40px] bg-white/5 border border-[var(--border-color)] flex items-center justify-center overflow-hidden cursor-pointer shadow-2xl relative">
                {profileImage ? <img src={profileImage} className="w-full h-full object-cover" /> : <User size={48} className="text-gray-600" />}
                <div className="absolute inset-0 bg-black/20 opacity-0 hover:opacity-100 flex items-center justify-center"><Settings className="text-white" size={24} /></div>
              </div>
              <input type="file" ref={fileInputRef} onChange={handleImageUpload} className="hidden" accept="image/*" />
           </div>
           <div className="text-center"><h3 className="text-2xl font-black">{userName}</h3><p className="text-xs font-black text-gray-500 uppercase tracking-widest mt-1">{profileData.category}</p></div>
        </div>
        <div className="grid grid-cols-2 gap-4">
           <div className="bg-[var(--card-bg)] p-6 rounded-[32px] border border-[var(--border-color)] text-center shadow-lg relative overflow-hidden group">
              <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:scale-110 transition-transform"><Flame size={48} className="text-[#FF9F0A]" /></div>
              <p className="text-[10px] font-black text-gray-500 uppercase tracking-widest mb-1">Seria</p>
              <h4 className="text-2xl font-black text-[#FF9F0A]">{streak}d</h4>
           </div>
           <div className="bg-[var(--card-bg)] p-6 rounded-[32px] border border-[var(--border-color)] text-center shadow-lg relative overflow-hidden group">
              <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:scale-110 transition-transform"><Coins size={48} className="text-[#30D158]" /></div>
              <p className="text-[10px] font-black text-gray-500 uppercase tracking-widest mb-1">Majątek</p>
              <h4 className="text-2xl font-black text-[#30D158]">{Math.round(userNetWorth / 1000)}k <span className="text-xs">zł</span></h4>
           </div>
        </div>
        <div className="flex gap-3">
           <button onClick={() => setIsEditProfileOpen(true)} className="flex-1 py-5 bg-white/5 rounded-3xl text-sm font-black uppercase tracking-widest border border-[var(--border-color)] active:scale-95 transition-all">Edytuj</button>
           <button onClick={() => setIsFriendsOpen(true)} className="flex-1 py-5 bg-[#30D158] text-black rounded-3xl text-sm font-black uppercase tracking-widest shadow-xl shadow-[#30D158]/20 active:scale-95 transition-all">Znajomi</button>
        </div>
      </div>

      {isEditProfileOpen && (
        <div className="fixed inset-0 z-[120] bg-black/95 backdrop-blur-md flex items-center justify-center p-6 animate-in fade-in duration-300">
          <div className="bg-[var(--card-bg)] w-full max-w-sm rounded-[40px] border border-[var(--border-color)] p-8 space-y-6">
            <div className="flex justify-between items-center"><h3 className="text-xl font-black">Edytuj Profil</h3><button onClick={() => setIsEditProfileOpen(false)} className="text-gray-500"><X size={24} /></button></div>
            <div className="space-y-4">
              <input className="w-full bg-white/5 p-4 rounded-xl border border-[var(--border-color)] focus:border-[#30D158] outline-none" value={editName} onChange={e => setEditName(e.target.value)} placeholder="Nick" />
              <textarea className="w-full bg-white/5 p-4 rounded-xl border border-[var(--border-color)] focus:border-[#30D158] min-h-[100px] outline-none" value={editBio} onChange={e => setEditBio(e.target.value)} placeholder="O mnie..." />
            </div>
            <button onClick={handleSaveProfile} className="w-full py-4 bg-[#30D158] text-black font-black rounded-xl uppercase tracking-widest text-xs active:scale-95">Zapisz</button>
          </div>
        </div>
      )}

      {isPasswordModalOpen && (
        <div className="fixed inset-0 z-[130] bg-black/90 backdrop-blur-md flex items-center justify-center p-6">
          <div className="bg-[var(--card-bg)] w-full max-w-sm rounded-[40px] border border-[var(--border-color)] p-8 space-y-6">
            <div className="flex justify-between items-center"><div className="w-12 h-12 rounded-2xl bg-[#30D158]/10 flex items-center justify-center text-[#30D158]"><Lock size={24} /></div><button onClick={() => setIsPasswordModalOpen(false)} className="text-gray-500"><X size={24} /></button></div>
            <h3 className="text-xl font-black uppercase tracking-tight">Klan AI</h3>
            <input type="password" autoFocus className={`w-full bg-white/5 p-5 rounded-2xl border ${passwordError ? 'border-red-500 animate-shake' : 'border-[var(--border-color)]'} text-center font-black tracking-[0.5em] focus:outline-none`} placeholder="••••••" value={passwordInput} onChange={(e) => setPasswordInput(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && verifyPassword()} />
            <button onClick={verifyPassword} className="w-full py-5 bg-[#30D158] text-black font-black rounded-2xl uppercase tracking-widest text-xs">Odblokuj</button>
          </div>
        </div>
      )}
    </div>
  );
};

export default MeTab;
