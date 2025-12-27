
import React, { useState, useMemo, useRef } from 'react';
import { Target, CheckCircle2, Calendar as CalendarIcon, Image as ImageIcon, ChevronRight, Plus, ArrowLeft, MoreVertical, Search, Filter, Camera, Trash2, Sparkles, X, Clock, Pizza, Dumbbell, Banknote, HelpCircle, Award } from 'lucide-react';
import { Habit, Goal, CalendarEvent, PhotoEntry } from '../types';

interface ProgressTabProps {
  habits: Habit[];
  goals: Goal[];
  calendarEvents: CalendarEvent[];
  setCalendarEvents: React.Dispatch<React.SetStateAction<CalendarEvent[]>>;
  photos: PhotoEntry[];
  setPhotos: React.Dispatch<React.SetStateAction<PhotoEntry[]>>;
  streak: number;
  onToggleHabit: (id: string) => void;
  onAddHabit: (name: string, icon: string) => void;
  onRemoveHabit: (id: string) => void;
  onAddGoal: (title: string) => void;
  onRemoveGoal: (id: string) => void;
  onUpdateGoal: (id: string) => void;
}

type SubView = 'main' | 'cele' | 'zadania' | 'kalendarz' | 'zdjecia';

const ProgressTab: React.FC<ProgressTabProps> = ({ 
  habits, 
  goals, 
  calendarEvents,
  setCalendarEvents,
  photos,
  setPhotos,
  streak, 
  onToggleHabit, 
  onAddHabit, 
  onRemoveHabit,
  onAddGoal,
  onRemoveGoal,
  onUpdateGoal
}) => {
  const [activeSubView, setActiveSubView] = useState<SubView>('main');
  const [isAddingHabit, setIsAddingHabit] = useState(false);
  const [newHabitName, setNewHabitName] = useState('');
  const [newHabitIcon, setNewHabitIcon] = useState('✨');
  const [isAddingGoal, setIsAddingGoal] = useState(false);
  const [newGoalTitle, setNewGoalTitle] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  // Stats
  const totalCompletedTasks = useMemo(() => {
    return habits.reduce((acc, habit) => acc + habit.completedDays.length, 0);
  }, [habits]);

  const totalCompletedGoals = useMemo(() => {
    return goals.filter(g => g.isCompleted).length;
  }, [goals]);

  // Photos State
  const [selectedPhotoCategory, setSelectedPhotoCategory] = useState<PhotoEntry['category'] | 'wszystkie'>('wszystkie');
  const [isAddingPhoto, setIsAddingPhoto] = useState(false);
  const [tempPhotoUrl, setTempPhotoUrl] = useState<string | null>(null);
  const [tempPhotoCategory, setTempPhotoCategory] = useState<PhotoEntry['category']>('siłownia');
  const photoInputRef = useRef<HTMLInputElement>(null);

  // Calendar Detailed State
  const [currentCalendarDate, setCurrentCalendarDate] = useState(new Date());
  const [selectedDay, setSelectedDay] = useState<string>(new Date().toISOString().split('T')[0]);
  const [isAddingEvent, setIsAddingEvent] = useState(false);
  const [newEventTitle, setNewEventTitle] = useState('');
  const [newEventTime, setNewEventTime] = useState('12:00');

  const icons = ['🧘', '📚', '🏋️', '💧', '🥗', '🚶', '🍎', '💤', '💻', '🎨', '✨'];

  const categories = [
    { id: 'cele', title: 'Cele', description: 'Śledź i odhaczaj swoje cele osobiste i zawodowe.', icon: <Target size={28} />, bgImage: 'https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&q=80&w=800', accent: '#FF9F0A' },
    { id: 'zadania', title: 'Zadania', description: 'Monitoruj swoje codzienne zadania i ich wykonanie.', icon: <CheckCircle2 size={28} />, bgImage: 'https://images.unsplash.com/photo-1484480974693-6ca0a78fb36b?auto=format&fit=crop&q=80&w=800', accent: '#30D158' },
    { id: 'kalendarz', title: 'Kalendarz', description: 'Planuj swój dzień i zarządzaj wydarzeniami.', icon: <CalendarIcon size={28} />, bgImage: 'https://images.unsplash.com/photo-1506784983877-45594efa4cbe?auto=format&fit=crop&q=80&w=800', accent: '#0A84FF' },
    { id: 'zdjecia', title: 'Zdjęcia', description: 'Dodawaj zdjęcia sylwetki, posiłków lub sukcesów.', icon: <ImageIcon size={28} />, bgImage: 'https://images.unsplash.com/photo-1542038784456-1ea8e935640e?auto=format&fit=crop&q=80&w=800', accent: '#a78bfa' }
  ];

  const handleAddEvent = () => {
    if (!newEventTitle.trim()) return;
    const newEvent: CalendarEvent = {
      id: Math.random().toString(36).substr(2, 9),
      title: newEventTitle,
      time: newEventTime,
      date: selectedDay
    };
    setCalendarEvents(prev => [...prev, newEvent]);
    setNewEventTitle('');
    setIsAddingEvent(false);
  };

  const removeEvent = (id: string) => {
    setCalendarEvents(prev => prev.filter(e => e.id !== id));
  };

  const eventsForSelectedDay = useMemo(() => {
    return calendarEvents
      .filter(e => e.date === selectedDay)
      .sort((a, b) => a.time.localeCompare(b.time));
  }, [calendarEvents, selectedDay]);

  const handlePhotoUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setTempPhotoUrl(reader.result as string);
        setIsAddingPhoto(true);
      };
      reader.readAsDataURL(file);
    }
  };

  const savePhoto = () => {
    if (!tempPhotoUrl) return;
    const newPhoto: PhotoEntry = {
      id: Math.random().toString(36).substr(2, 9),
      url: tempPhotoUrl,
      category: tempPhotoCategory,
      date: new Date().toISOString()
    };
    setPhotos(prev => [newPhoto, ...prev]);
    setTempPhotoUrl(null);
    setIsAddingPhoto(false);
  };

  const removePhoto = (id: string) => {
    setPhotos(prev => prev.filter(p => p.id !== id));
  };

  const renderHeader = (title: string, onBack: () => void, showMore: boolean = true) => (
    <div className="flex justify-between items-center mb-8 pt-2">
      <button onClick={onBack} className="w-10 h-10 rounded-2xl bg-white/5 border border-[var(--border-color)] flex items-center justify-center active:scale-90 transition-transform"><ArrowLeft size={20} /></button>
      <h2 className="text-xl font-black">{title}</h2>
      {showMore ? (
        <button className="w-10 h-10 rounded-2xl bg-white/5 border border-[var(--border-color)] flex items-center justify-center"><MoreVertical size={20} /></button>
      ) : (
        <div className="w-10 h-10" />
      )}
    </div>
  );

  const renderCalendarView = () => {
    const monthNames = ["Styczeń", "Luty", "Marzec", "Kwiecień", "Maj", "Czerwiec", "Lipiec", "Sierpień", "Wrzesień", "Październik", "Listopad", "Grudzień"];
    const year = currentCalendarDate.getFullYear();
    const month = currentCalendarDate.getMonth();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    let firstDayOfMonth = new Date(year, month, 1).getDay();
    firstDayOfMonth = firstDayOfMonth === 0 ? 6 : firstDayOfMonth - 1;

    const todayStr = new Date().toISOString().split('T')[0];

    const prevMonth = () => setCurrentCalendarDate(new Date(year, month - 1, 1));
    const nextMonth = () => setCurrentCalendarDate(new Date(year, month + 1, 1));

    return (
      <div className="animate-in slide-in-from-right duration-500 pt-2 pb-32">
        {renderHeader('Kalendarz', () => setActiveSubView('main'))}
        
        <div className="bg-[var(--card-bg)] p-6 rounded-[32px] border border-[var(--border-color)] mb-6 shadow-sm">
          <div className="flex justify-between items-center mb-6">
            <h4 className="font-black text-lg">{monthNames[month]} {year}</h4>
            <div className="flex gap-2">
              <button onClick={prevMonth} className="w-8 h-8 rounded-lg bg-white/5 border border-[var(--border-color)] flex items-center justify-center active:scale-90"><ChevronRight size={18} className="rotate-180" /></button>
              <button onClick={nextMonth} className="w-8 h-8 rounded-lg bg-white/5 border border-[var(--border-color)] flex items-center justify-center active:scale-90"><ChevronRight size={18} /></button>
            </div>
          </div>
          <div className="grid grid-cols-7 gap-2 text-center mb-4">
            {['Pn', 'Wt', 'Śr', 'Cz', 'Pt', 'Sb', 'Nd'].map(d => <span key={d} className="text-[10px] font-black text-[#9AA0A6] uppercase">{d}</span>)}
          </div>
          <div className="grid grid-cols-7 gap-2">
            {Array.from({ length: firstDayOfMonth }).map((_, i) => <div key={`empty-${i}`} className="h-10" />)}
            {Array.from({ length: daysInMonth }, (_, i) => {
              const day = i + 1;
              const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
              const isSelected = selectedDay === dateStr;
              const isToday = todayStr === dateStr;
              const hasEvents = calendarEvents.some(e => e.date === dateStr);

              let itemClass = "h-10 relative flex items-center justify-center rounded-xl text-xs font-bold transition-all ";
              if (isToday) {
                itemClass += "bg-[#0A84FF] text-black shadow-lg shadow-[#0A84FF]/20 ";
                if (isSelected) {
                  itemClass += "ring-2 ring-[#FF9F0A] ring-offset-2 ring-offset-[#1C1F26] scale-110 ";
                }
              } else if (isSelected) {
                itemClass += "bg-[#FF9F0A] text-black shadow-lg shadow-[#FF9F0A]/20 scale-110 ";
              } else {
                itemClass += "text-[#9AA0A6] hover:bg-white/5 ";
              }

              return (
                <button 
                  key={day} 
                  onClick={() => setSelectedDay(dateStr)}
                  className={itemClass}
                >
                  {day}
                  {hasEvents && (
                    <div className={`absolute bottom-1 w-1 h-1 rounded-full ${
                      (isToday || isSelected) ? 'bg-black' : 'bg-[#0A84FF]'
                    }`} />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-4">
          <div className="flex justify-between items-center px-1">
            <h3 className="text-[10px] font-black text-[#9AA0A6] uppercase tracking-[0.2em]">
              Wydarzenia: {new Date(selectedDay).toLocaleDateString('pl-PL', { day: 'numeric', month: 'long' })}
            </h3>
            <button onClick={() => setIsAddingEvent(true)} className="w-8 h-8 bg-[#0A84FF] rounded-xl flex items-center justify-center text-black shadow-lg active:scale-90 transition-transform"><Plus size={16} strokeWidth={3} /></button>
          </div>

          {eventsForSelectedDay.length === 0 ? (
            <div className="text-center py-8 border border-dashed border-white/5 rounded-[28px] opacity-30">
              <p className="text-[10px] font-black uppercase tracking-widest">Brak wydarzeń na ten dzień</p>
            </div>
          ) : (
            eventsForSelectedDay.map(event => (
              <div key={event.id} className="bg-[var(--card-bg)] p-4 rounded-[24px] border border-[var(--border-color)] flex items-center justify-between group">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-xl bg-[#0A84FF]/10 text-[#0A84FF] flex items-center justify-center"><Clock size={18} /></div>
                  <div>
                    <h4 className="font-bold text-sm text-[#EDEDED]">{event.title}</h4>
                    <p className="text-[10px] text-[#9AA0A6] font-black uppercase tracking-widest">{event.time}</p>
                  </div>
                </div>
                <button onClick={() => removeEvent(event.id)} className="w-8 h-8 rounded-lg bg-red-500/10 text-red-500 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"><Trash2 size={14} /></button>
              </div>
            ))
          )}
        </div>

        {isAddingEvent && (
          <div className="fixed inset-0 z-[100] bg-black/90 backdrop-blur-md flex items-center justify-center p-6 animate-in fade-in duration-300">
            <div className="bg-[#1C1F26] w-full max-w-sm rounded-[40px] border border-white/5 p-8 space-y-6">
              <div className="flex justify-between items-center">
                <h3 className="text-xl font-black text-[#EDEDED]">Dodaj Wydarzenie</h3>
                <button onClick={() => setIsAddingEvent(false)} className="text-[#9AA0A6]"><X size={20} /></button>
              </div>
              <div className="space-y-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-[#9AA0A6] uppercase tracking-widest px-1">Nazwa</label>
                  <input autoFocus className="w-full bg-white/5 p-4 rounded-2xl border border-white/10 text-white focus:border-[#0A84FF] outline-none" placeholder="np. Trening nóg" value={newEventTitle} onChange={(e) => setNewEventTitle(e.target.value)} />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-[#9AA0A6] uppercase tracking-widest px-1">Godzina</label>
                  <input type="time" className="w-full bg-white/5 p-4 rounded-2xl border border-white/10 text-white focus:border-[#0A84FF] outline-none" value={newEventTime} onChange={(e) => setNewEventTime(e.target.value)} />
                </div>
              </div>
              <button onClick={handleAddEvent} className="w-full py-5 bg-[#0A84FF] text-black font-black rounded-2xl uppercase tracking-widest text-sm">DODAJ DO DNIA</button>
            </div>
          </div>
        )}
      </div>
    );
  };

  const renderMainView = () => (
    <div className="space-y-8 animate-in fade-in duration-500 pt-2">
      <div className="flex justify-between items-end px-1">
        <div>
          <h2 className="text-4xl font-black leading-tight">Centrum <span className="text-[#FF9F0A]">Progresu</span></h2>
          <p className="text-[#9AA0A6] mt-2 font-medium">Twój dziennik rozwoju</p>
        </div>
        <div className="bg-[var(--card-bg)] border border-[var(--border-color)] px-4 py-2 rounded-2xl text-center shadow-sm">
          <p className="text-[10px] font-black text-[#9AA0A6] uppercase tracking-widest">Seria</p>
          <p className="text-xl font-black">{streak}d</p>
        </div>
      </div>
      <div className="grid grid-cols-1 gap-5">
        {categories.map((cat) => (
          <button key={cat.id} onClick={() => setActiveSubView(cat.id as SubView)} className="relative w-full h-44 rounded-[32px] overflow-hidden group border border-[var(--border-color)] text-left transition-all hover:scale-[1.02] active:scale-95 shadow-xl">
            <div className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-110" style={{ backgroundImage: `url(${cat.bgImage})` }} />
            <div className="absolute inset-0 bg-gradient-to-r from-black via-black/80 to-transparent" />
            <div className="relative h-full p-6 flex flex-col justify-between z-10">
              <div className="flex justify-between items-start">
                <div className="w-14 h-14 rounded-2xl flex items-center justify-center text-white shadow-lg backdrop-blur-md bg-white/5 border border-white/10" style={{ color: cat.accent }}>{cat.icon}</div>
                <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"><Plus size={20} className="text-white" /></div>
              </div>
              <div className="space-y-1 pr-12">
                <div className="flex items-center gap-2"><h3 className="text-2xl font-black text-white tracking-tight">{cat.title}</h3><ChevronRight size={18} className="text-white/40 group-hover:translate-x-1 transition-transform" /></div>
                <p className="text-xs text-gray-400 font-medium leading-relaxed max-w-[240px]">{cat.description}</p>
              </div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );

  const renderGoalsView = () => {
    const filteredGoals = goals.filter(g => g.title.toLowerCase().includes(searchQuery.toLowerCase()));
    const handleAddGoal = () => { if (newGoalTitle.trim()) { onAddGoal(newGoalTitle); setNewGoalTitle(''); setIsAddingGoal(false); } };
    return (
      <div className="animate-in slide-in-from-right duration-500 relative pb-32">
        {renderHeader('Moje Cele', () => setActiveSubView('main'))}
        
        {/* Cumulative Stat Badge */}
        <div className="bg-gradient-to-br from-[#1C1F26] to-[#14161C] p-6 rounded-[32px] border border-white/5 mb-6 flex items-center gap-5 shadow-lg relative overflow-hidden group">
           <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:scale-110 transition-transform duration-500"><Award size={64} className="text-[#FF9F0A]" /></div>
           <div className="w-14 h-14 rounded-2xl bg-[#FF9F0A]/10 flex items-center justify-center text-[#FF9F0A]"><Target size={28} /></div>
           <div>
              <p className="text-[10px] font-black text-gray-500 uppercase tracking-widest">Suma ukończonych celów</p>
              <h4 className="text-2xl font-black">{totalCompletedGoals} <span className="text-xs text-gray-400">od początku</span></h4>
           </div>
        </div>

        <div className="flex gap-2 mb-6">
          <div className="bg-[var(--card-bg)] flex-1 p-4 rounded-[28px] border border-[var(--border-color)] flex items-center gap-3 shadow-sm">
            <Search size={20} className="text-[#9AA0A6]" /><input className="bg-transparent border-none focus:outline-none w-full text-sm font-medium" placeholder="Szukaj celu..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} />
          </div>
          <button onClick={() => setIsAddingGoal(true)} className="w-14 h-14 rounded-[24px] bg-[#FF9F0A] flex items-center justify-center text-black shadow-lg shadow-[#FF9F0A]/20 transition-transform active:scale-90"><Plus size={24} strokeWidth={3} /></button>
        </div>
        {isAddingGoal && (
          <div className="fixed inset-0 z-[100] bg-black/80 backdrop-blur-md p-8 flex items-center justify-center animate-in fade-in duration-300">
            <div className="bg-[var(--card-bg)] w-full max-w-sm p-8 rounded-[40px] border border-white/10 shadow-2xl space-y-6">
              <div className="flex justify-between items-center"><h3 className="text-xl font-black text-white">Nowy Cel</h3><button onClick={() => setIsAddingGoal(false)} className="text-[#9AA0A6]"><X size={20} /></button></div>
              <input autoFocus className="w-full bg-white/5 p-4 rounded-2xl border border-[var(--border-color)] focus:outline-none focus:border-[#FF9F0A]" placeholder="np. Przebiec maraton" value={newGoalTitle} onChange={(e) => setNewGoalTitle(e.target.value)} />
              <button onClick={handleAddGoal} disabled={!newGoalTitle} className="w-full py-4 bg-[#FF9F0A] text-black font-black rounded-2xl shadow-lg uppercase tracking-widest text-sm disabled:opacity-50">Dodaj Cel</button>
            </div>
          </div>
        )}
        <div className="space-y-4">
          {filteredGoals.length === 0 ? <div className="text-center py-12 opacity-40"><Sparkles className="mx-auto" size={40} /><p className="font-medium text-[#9AA0A6]">Brak celów</p></div> : filteredGoals.map(goal => (
            <div key={goal.id} className={`group bg-[var(--card-bg)] p-5 rounded-[28px] border transition-all shadow-sm ${goal.isCompleted ? 'border-[#30D158]/30 bg-[#30D158]/5' : 'border-[var(--border-color)]'}`}>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-xl border transition-colors ${goal.isCompleted ? 'bg-[#30D158] text-black border-transparent' : 'bg-white/5 border-[var(--border-color)] text-[#9AA0A6]'}`}><Target size={22} /></div>
                  <div><p className={`font-bold ${goal.isCompleted ? 'line-through opacity-50' : ''}`}>{goal.title}</p><p className="text-[10px] text-[#9AA0A6] font-black uppercase tracking-widest">{goal.isCompleted ? 'Ukończono!' : 'Cel aktywny'}</p></div>
                </div>
                <div className="flex items-center gap-2">
                  <button onClick={() => onRemoveGoal(goal.id)} className="w-10 h-10 rounded-2xl bg-white/5 flex items-center justify-center text-[#9AA0A6] hover:text-[#FF453A] opacity-0 group-hover:opacity-100"><Trash2 size={18} /></button>
                  <button onClick={() => onUpdateGoal(goal.id)} className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all ${goal.isCompleted ? 'bg-[#30D158] text-black shadow-lg shadow-[#30D158]/30' : 'bg-white/5 text-[#30D158] border border-[#30D158]/20 shadow-sm'}`}><CheckCircle2 size={24} strokeWidth={goal.isCompleted ? 3 : 2} /></button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  const renderTasksView = () => {
    const filteredHabits = habits.filter(h => h.name.toLowerCase().includes(searchQuery.toLowerCase()));
    const todayStr = new Date().toISOString().split('T')[0];
    const handleAdd = () => { if (newHabitName.trim()) { onAddHabit(newHabitName, newHabitIcon); setNewHabitName(''); setIsAddingHabit(false); } };
    return (
      <div className="animate-in slide-in-from-right duration-500 relative pb-32">
        {renderHeader('Twoje Zadania', () => setActiveSubView('main'))}

        {/* Cumulative Stat Badge */}
        <div className="bg-gradient-to-br from-[#1C1F26] to-[#14161C] p-6 rounded-[32px] border border-white/5 mb-6 flex items-center gap-5 shadow-lg relative overflow-hidden group">
           <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:scale-110 transition-transform duration-500"><Award size={64} className="text-[#30D158]" /></div>
           <div className="w-14 h-14 rounded-2xl bg-[#30D158]/10 flex items-center justify-center text-[#30D158] shadow-inner"><CheckCircle2 size={28} /></div>
           <div>
              <p className="text-[10px] font-black text-gray-500 uppercase tracking-widest">Suma wykonanych zadań</p>
              <h4 className="text-2xl font-black">{totalCompletedTasks} <span className="text-xs text-gray-400">od początku</span></h4>
           </div>
        </div>

        <div className="flex gap-2 mb-6">
          <div className="bg-[var(--card-bg)] flex-1 p-4 rounded-[28px] border border-[var(--border-color)] flex items-center gap-3 shadow-sm">
            <Search size={20} className="text-[#9AA0A6]" /><input className="bg-transparent border-none focus:outline-none w-full text-sm font-medium" placeholder="Szukaj zadania..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} />
          </div>
          <button onClick={() => setIsAddingHabit(true)} className="w-14 h-14 rounded-[24px] bg-[#30D158] flex items-center justify-center text-black shadow-lg shadow-[#30D158]/20"><Plus size={24} strokeWidth={3} /></button>
        </div>
        {isAddingHabit && (
          <div className="fixed inset-0 z-[100] bg-black/80 backdrop-blur-md p-8 flex items-center justify-center animate-in fade-in duration-300">
            <div className="bg-[var(--card-bg)] w-full max-w-sm p-8 rounded-[40px] border border-white/10 shadow-2xl space-y-6">
              <div className="flex justify-between items-center"><h3 className="text-xl font-black text-white">Nowe Zadanie</h3><button onClick={() => setIsAddingHabit(false)} className="text-[#9AA0A6]"><X size={20} /></button></div>
              <input autoFocus className="w-full bg-white/5 p-4 rounded-2xl border border-[var(--border-color)] focus:outline-none focus:border-[#30D158]" placeholder="Nazwa zadania..." value={newHabitName} onChange={(e) => setNewHabitName(e.target.value)} />
              <div className="grid grid-cols-5 gap-3">{icons.map(icon => <button key={icon} onClick={() => setNewHabitIcon(icon)} className={`text-2xl p-2 rounded-xl border transition-all ${newHabitIcon === icon ? 'bg-[#30D158]/20 border-[#30D158]' : 'border-[var(--border-color)] bg-white/5'}`}>{icon}</button>)}</div>
              <button onClick={handleAdd} className="w-full py-4 bg-[#30D158] text-black font-black rounded-2xl shadow-lg uppercase tracking-widest text-sm">Dodaj Zadanie</button>
            </div>
          </div>
        )}
        <div className="space-y-4">
          {filteredHabits.length === 0 ? <div className="text-center py-12 opacity-40"><Sparkles className="mx-auto" size={40} /><p className="font-medium text-[#9AA0A6]">Brak zadań</p></div> : filteredHabits.map(habit => {
            const isDone = habit.completedDays.includes(todayStr);
            return (
              <div key={habit.id} className={`group bg-[var(--card-bg)] p-5 rounded-[28px] border transition-all shadow-sm ${isDone ? 'border-[#30D158]/30 bg-[#30D158]/5' : 'border-[var(--border-color)]'}`}>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-2xl border transition-colors ${isDone ? 'bg-[#30D158] text-black border-transparent shadow-md' : 'bg-white/5 border-[var(--border-color)] text-[#9AA0A6]'}`}>{habit.icon}</div>
                    <div><p className="font-bold">{habit.name}</p><p className="text-[10px] text-[#9AA0A6] font-black uppercase tracking-widest">{isDone ? 'Ukończono dzisiaj' : 'Do zrobienia'}</p></div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button onClick={() => onRemoveHabit(habit.id)} className="w-10 h-10 rounded-2xl bg-white/5 flex items-center justify-center text-[#9AA0A6] hover:text-[#FF453A] opacity-0 group-hover:opacity-100"><Trash2 size={18} /></button>
                    <button onClick={() => onToggleHabit(habit.id)} className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all ${isDone ? 'bg-[#30D158] text-black shadow-lg shadow-[#30D158]/30' : 'bg-white/5 text-[#30D158] border border-[#30D158]/20 shadow-sm'}`}><CheckCircle2 size={24} strokeWidth={isDone ? 3 : 2} /></button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  const renderPhotosView = () => {
    const photoCategories = [
      { id: 'wszystkie', label: 'Wszystkie', icon: <Filter size={14} /> },
      { id: 'siłownia', label: 'Siłownia', icon: <Dumbbell size={14} /> },
      { id: 'jedzenie', label: 'Jedzenie', icon: <Pizza size={14} /> },
      { id: 'pieniądze', label: 'Pieniądze', icon: <Banknote size={14} /> },
      { id: 'inne', label: 'Inne', icon: <HelpCircle size={14} /> }
    ];

    const filteredPhotos = photos.filter(p => selectedPhotoCategory === 'wszystkie' || p.category === selectedPhotoCategory);

    return (
      <div className="animate-in slide-in-from-right duration-500 pt-2 pb-32">
        {renderHeader('Twoje Zdjęcia', () => setActiveSubView('main'), false)}
        
        <div className="grid grid-cols-2 gap-4 mb-8">
          <button 
            onClick={() => photoInputRef.current?.click()}
            className="bg-[var(--card-bg)] p-6 rounded-[32px] border border-[var(--border-color)] flex flex-col items-center gap-3 shadow-sm hover:border-[#a78bfa]/50 transition-colors group"
          >
            <div className="w-12 h-12 rounded-2xl bg-[#a78bfa]/10 flex items-center justify-center text-[#a78bfa] group-hover:scale-110 transition-transform"><Camera size={24} /></div>
            <p className="text-xs font-black uppercase tracking-widest">Dodaj zdjęcie</p>
            <input type="file" ref={photoInputRef} onChange={handlePhotoUpload} className="hidden" accept="image/*" />
          </button>
          
          <div className="bg-[var(--card-bg)] p-4 rounded-[32px] border border-[var(--border-color)] flex flex-col justify-center items-center shadow-sm">
            <p className="text-[10px] font-black uppercase tracking-widest text-[#9AA0A6] mb-1">Razem</p>
            <p className="text-2xl font-black text-white">{photos.length}</p>
          </div>
        </div>

        {/* Categories Bar */}
        <div className="flex gap-2 overflow-x-auto scrollbar-hide mb-6 px-1">
          {photoCategories.map(cat => (
            <button
              key={cat.id}
              onClick={() => setSelectedPhotoCategory(cat.id as any)}
              className={`flex items-center gap-2 px-5 py-3 rounded-full text-[10px] font-black uppercase tracking-widest transition-all whitespace-nowrap border ${
                selectedPhotoCategory === cat.id 
                  ? 'bg-[#a78bfa] text-black border-transparent shadow-lg shadow-[#a78bfa]/20' 
                  : 'bg-white/5 text-[#9AA0A6] border-white/5'
              }`}
            >
              {cat.icon} {cat.label}
            </button>
          ))}
        </div>

        {/* Photos Grid */}
        <div className="grid grid-cols-2 gap-4">
          {filteredPhotos.length === 0 ? (
            <div className="col-span-2 text-center py-20 opacity-30">
              <ImageIcon className="mx-auto mb-4" size={48} />
              <p className="text-xs font-black uppercase tracking-widest">Brak zdjęć w tej kategorii</p>
            </div>
          ) : (
            filteredPhotos.map(photo => (
              <div key={photo.id} className="relative aspect-square rounded-[24px] overflow-hidden border border-white/5 shadow-sm group">
                <img src={photo.url} alt="Progress" className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" />
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-4 backdrop-blur-[2px]">
                  <button onClick={() => removePhoto(photo.id)} className="w-10 h-10 rounded-full bg-red-500 flex items-center justify-center text-white shadow-lg active:scale-90"><Trash2 size={20} /></button>
                </div>
                <div className="absolute bottom-2 left-2 px-2 py-1 rounded-lg bg-black/60 backdrop-blur-md border border-white/10">
                   <p className="text-[8px] font-black uppercase text-white tracking-widest">{photo.category}</p>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Add Photo Modal */}
        {isAddingPhoto && tempPhotoUrl && (
          <div className="fixed inset-0 z-[120] bg-black/95 backdrop-blur-md flex items-center justify-center p-6 animate-in fade-in duration-300">
            <div className="bg-[#1C1F26] w-full max-w-sm rounded-[40px] border border-white/5 p-8 space-y-8 shadow-2xl">
              <div className="flex justify-between items-center">
                <h3 className="text-xl font-black text-white">Zapisz zdjęcie</h3>
                <button onClick={() => { setTempPhotoUrl(null); setIsAddingPhoto(false); }} className="text-[#9AA0A6]"><X size={24} /></button>
              </div>

              <div className="aspect-square rounded-[32px] overflow-hidden border border-white/10 shadow-lg">
                <img src={tempPhotoUrl} alt="Preview" className="w-full h-full object-cover" />
              </div>

              <div className="space-y-3">
                <label className="text-[10px] font-black text-[#9AA0A6] uppercase tracking-widest px-1">Kategoria</label>
                <div className="grid grid-cols-2 gap-2">
                  {(['siłownia', 'jedzenie', 'pieniądze', 'inne'] as const).map(cat => (
                    <button 
                      key={cat}
                      onClick={() => setTempPhotoCategory(cat)}
                      className={`py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest border transition-all ${
                        tempPhotoCategory === cat 
                          ? 'bg-[#a78bfa] text-black border-transparent shadow-lg' 
                          : 'bg-white/5 text-[#9AA0A6] border-white/5'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              <button 
                onClick={savePhoto}
                className="w-full py-5 bg-[#a78bfa] text-black font-black rounded-2xl uppercase tracking-widest text-sm shadow-xl shadow-[#a78bfa]/20 active:scale-95 transition-all"
              >
                DODAJ DO DZIENNIKA
              </button>
            </div>
          </div>
        )}
      </div>
    );
  };

  const renderContent = () => {
    switch (activeSubView) {
      case 'cele': return renderGoalsView();
      case 'zadania': return renderTasksView();
      case 'kalendarz': return renderCalendarView();
      case 'zdjecia': return renderPhotosView();
      default: return renderMainView();
    }
  };

  return <div className="p-6 pb-24 min-h-full">{renderContent()}</div>;
};

export default ProgressTab;
